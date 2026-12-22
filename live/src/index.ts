/*
 * The slope's server. It passes small messages between the people on the page and remembers who
 * reached the cabin today. One Durable Object holds everyone. When nobody moves it sleeps with the
 * sockets still open, and then only the database and each socket's attachment (a Skier) survive.
 */
import { DurableObject } from 'cloudflare:workers';
import { ANIMALS, CABIN_AT, GROUP, MOODS, SCARVES } from '../../src/components/slope/protocol';
import type { Earlier, FromPage, FromServer, Person, Who } from '../../src/components/slope/protocol';

interface Env {
  SLOPE: DurableObjectNamespace<Slope>;
  PER_ADDRESS: number;
  TOTAL: number;
  SILENT_SECONDS: number;
  ALLOW_LOCALHOST?: string; // only ever set by `npm run dev`
}

const DAY = 24 * 60 * 60 * 1000;
const SHORTEST_RUN = 5000;
const LONGEST_MESSAGE = 256;

/** Each allowance refills at `rate` a second, up to `burst`. */
const MOVES = { rate: 15, burst: 40 };
const THROWS = { rate: 2, burst: 5 };
const IGNORED = { rate: 1, burst: 300 }; // messages dropped before we hang up; refills, so a long visit can't add up to a flood

interface Allowance {
  left: number;
  since: number;
}
interface Skier extends Person {
  group: number;
  from: number; // see fingerprint()
  joined: number;
  heard: number;
  ran: boolean;
  moves: Allowance;
  throws: Allowance;
  ignored: Allowance;
}
interface Run {
  at: number; // when, in milliseconds
  who: Who;
}

const spend = (a: Allowance, { rate, burst }: typeof MOVES, now: number) => {
  a.left = Math.min(burst, a.left + ((now - a.since) / 1000) * rate);
  a.since = now;
  if (a.left < 1) return false;
  a.left -= 1;
  return true;
};

const tidy = (n: number, min: number, max: number, decimals: number) =>
  Math.round(Math.min(max, Math.max(min, n)) * 10 ** decimals) / 10 ** decimals;

/** What the page said, tidied up, or null if it isn't something a page says. */
const read = (data: string | ArrayBuffer): FromPage | null => {
  if (typeof data !== 'string' || data.length > LONGEST_MESSAGE) return null;
  try {
    const m = JSON.parse(data);
    if (m.t === 'at' && Number.isFinite(m.at)) return { t: 'at', at: tidy(m.at, 0, 1, 4) };
    if (m.t === 'throw' && (m.to === null || Number.isInteger(m.to)) && Number.isFinite(m.dx) && Number.isFinite(m.dy))
      return { t: 'throw', to: m.to, dx: tidy(m.dx, -2, 2, 3), dy: tidy(m.dy, -2, 2, 3) };
  } catch {
    // Not JSON, or JSON with nothing in it.
  }
  return null;
};

/** The name they asked for ("3,12,2") if it's real and free in their group, otherwise a random free one. */
const nameFor = (asked: string, here: Person[]): Who => {
  const free = ([mood, animal]: Who) => !here.some(({ who }) => who[0] === mood && who[1] === animal);
  if (/^\d+,\d+,\d+$/.test(asked)) {
    const who = asked.split(',').map(Number) as Who;
    if (who[0] < MOODS.length && who[1] < ANIMALS.length && who[2] < SCARVES.length && free(who)) return who;
  }
  const any = (list: string[]) => Math.floor(Math.random() * list.length);
  let who: Who;
  do who = [any(MOODS), any(ANIMALS), any(SCARVES)];
  while (!free(who));
  return who;
};

/** One home or phone gets a whole block of IPv6 addresses, and only the first half says whose it is. */
const network = (address: string) => {
  if (!address.includes(':')) return address;
  const [head = [], tail = []] = address.split('::').map((half) => half.split(':').filter(Boolean));
  return [...head, ...Array(Math.max(0, 8 - head.length - tail.length)).fill('0'), ...tail].slice(0, 4).join(':');
};

export class Slope extends DurableObject<Env> {
  private skiers = new Map<WebSocket, Skier>();
  private nextId = 1;
  private runs: Run[] | undefined; // the last day's, oldest first; read once per waking, when first needed
  private unsaved = new Set<WebSocket>();

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'));
    ctx.storage.sql.exec('CREATE TABLE IF NOT EXISTS runs (at INTEGER PRIMARY KEY, who TEXT NOT NULL)');
    for (const ws of ctx.getWebSockets()) {
      const skier: Skier | null = ws.deserializeAttachment();
      if (!skier) continue;
      this.skiers.set(ws, skier);
      this.nextId = Math.max(this.nextId, skier.id + 1);
    }
  }

  async fetch(request: Request): Promise<Response> {
    const from = await this.fingerprint(request.headers.get('CF-Connecting-IP') ?? '');
    // Nothing below waits for anything, so two people arriving together can't be given the same place.
    const now = Date.now();
    this.dropSilent(now);
    const everyone = [...this.skiers.values()];
    if (everyone.length >= this.env.TOTAL) return new Response('The slope is full.\n', { status: 503 });
    if (everyone.filter((s) => s.from === from).length >= this.env.PER_ADDRESS)
      return new Response('Too many from one place.\n', { status: 429 });

    const query = new URL(request.url).searchParams;
    const group = this.pickGroup();
    const here = everyone.filter((s) => s.group === group).map(({ id, who, at }): Person => ({ id, who, at }));
    const who = nameFor(query.get('who') ?? '', here);
    const person: Person = { id: this.nextId++, who, at: tidy(Number(query.get('at')) || 0, 0, 1, 4) };
    const skier: Skier = {
      ...person,
      group,
      from,
      joined: now,
      heard: now,
      ran: person.at >= CABIN_AT, // a reload or a reconnect at the cabin: that run was already counted
      moves: { left: MOVES.burst, since: now },
      throws: { left: THROWS.burst, since: now },
      ignored: { left: IGNORED.burst, since: now },
    };

    const { 0: client, 1: server } = new WebSocketPair();
    this.ctx.acceptWebSocket(server, [`group ${group}`]);
    server.serializeAttachment(skier);
    this.skiers.set(server, skier);
    const hi: FromServer = { t: 'hi', id: person.id, who, here, ...this.board(now) };
    server.send(JSON.stringify(hi));
    this.tell(group, { t: 'in', person }, server);
    return new Response(null, { status: 101, webSocket: client });
  }

  webSocketMessage(ws: WebSocket, data: string | ArrayBuffer) {
    const skier = this.skiers.get(ws);
    if (!skier) return; // we hung up, but some of what they sent was still on its way
    const now = Date.now();
    skier.heard = now;
    const message = read(data);
    if (!message || !(message.t === 'at' ? spend(skier.moves, MOVES, now) : spend(skier.throws, THROWS, now))) {
      if (!spend(skier.ignored, IGNORED, now)) this.hangUp(ws, 1008, 'too many messages');
      return;
    }

    if (message.t === 'throw') {
      const { to } = message;
      const hittable = (s: Skier) => s.id === to && s.group === skier.group && s !== skier;
      if (to === null || [...this.skiers.values()].some(hittable)) this.tell(skier.group, { ...message, id: skier.id }, ws);
      return;
    }

    if (message.at === skier.at) return;
    skier.at = message.at;
    this.saveSoon(ws);
    this.tell(skier.group, { ...message, id: skier.id }, ws);
    if (!skier.ran && skier.at >= CABIN_AT && now - skier.joined >= SHORTEST_RUN) {
      skier.ran = true;
      this.recordRun(now, skier.who);
    }
  }

  webSocketClose(ws: WebSocket) {
    this.leave(ws);
    ws.close(); // finishes the goodbye, which sockets that can sleep don't do by themselves
  }

  webSocketError(ws: WebSocket) {
    this.leave(ws);
  }

  private hangUp(ws: WebSocket, code: number, reason: string) {
    ws.close(code, reason);
    this.leave(ws);
  }

  /** Can run twice for one socket. The emptied attachment says it's done, even if we slept in between. */
  private leave(ws: WebSocket) {
    const skier: Skier | null = this.skiers.get(ws) ?? ws.deserializeAttachment();
    if (!skier) return;
    this.skiers.delete(ws);
    ws.serializeAttachment(null);
    this.tell(skier.group, { t: 'out', id: skier.id }, ws);
  }

  /** Connections can die without a goodbye. Checked when someone arrives, because a timer would keep us awake. */
  private dropSilent(now: number) {
    for (const [ws, skier] of this.skiers) {
      const pinged = this.ctx.getWebSocketAutoResponseTimestamp(ws)?.getTime() ?? 0;
      if (now - Math.max(pinged, skier.heard) > this.env.SILENT_SECONDS * 1000) this.hangUp(ws, 1001, 'silent');
    }
  }

  /** The fullest group with room, so people meet, or a new one. */
  private pickGroup() {
    const sizes = new Map<number, number>();
    for (const { group } of this.skiers.values()) sizes.set(group, (sizes.get(group) ?? 0) + 1);
    const [fullest] = [...sizes].filter(([, size]) => size < GROUP).sort((a, b) => b[1] - a[1]);
    if (fullest) return fullest[0];
    let group = 0;
    while (sizes.has(group)) group += 1;
    return group;
  }

  /** Tells a group, or everyone when it's null. */
  private tell(group: number | null, message: FromServer, except?: WebSocket) {
    const text = JSON.stringify(message);
    for (const ws of this.ctx.getWebSockets(group === null ? undefined : `group ${group}`)) {
      if (ws === except) continue;
      try {
        ws.send(text);
      } catch {
        // This one is closing. The rest still need to hear it.
      }
    }
  }

  /** We can't fall asleep while a timer is waiting, so saving once a second is enough to lose nothing. */
  private saveSoon(ws: WebSocket) {
    if (!this.unsaved.size) setTimeout(() => this.save(), 1000);
    this.unsaved.add(ws);
  }

  private save() {
    for (const ws of this.unsaved) {
      const skier = this.skiers.get(ws);
      if (skier) ws.serializeAttachment(skier);
    }
    this.unsaved.clear();
  }

  private recordRun(now: number, who: Who) {
    const runs = this.lastDay(now);
    const at = Math.max(now, (runs.at(-1)?.at ?? 0) + 1); // it's the key, so two in one millisecond must differ
    this.ctx.storage.sql.exec('INSERT INTO runs (at, who) VALUES (?, ?)', at, JSON.stringify(who));
    runs.push({ at, who });
    this.tell(null, { t: 'today', ...this.board(now) });
  }

  private board(now: number): { today: number; earlier: Earlier[] } {
    const runs = this.lastDay(now);
    const minutesAgo = (at: number) => Math.max(0, Math.floor((now - at) / 60_000));
    return { today: runs.length, earlier: runs.slice(-4).reverse().map(({ who, at }) => ({ who, ago: minutesAgo(at) })) };
  }

  private lastDay(now: number): Run[] {
    const { sql } = this.ctx.storage;
    this.runs ??= sql
      .exec<{ at: number; who: string }>('SELECT at, who FROM runs ORDER BY at')
      .toArray()
      .map(({ at, who }) => ({ at, who: JSON.parse(who) }));
    if (this.runs[0] && this.runs[0].at <= now - DAY) {
      sql.exec('DELETE FROM runs WHERE at <= ?', now - DAY);
      this.runs = this.runs.filter(({ at }) => at > now - DAY);
    }
    return this.runs;
  }

  /** Tells addresses apart without keeping them: a short hash, with a salt that is thrown away every day. */
  private async fingerprint(address: string) {
    const { kv } = this.ctx.storage;
    const day = Math.floor(Date.now() / DAY);
    let salt = kv.get<{ day: number; value: string }>('salt');
    if (salt?.day !== day) kv.put('salt', (salt = { day, value: crypto.randomUUID() }));
    const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(salt.value + network(address)));
    return new DataView(hash).getUint32(0);
  }
}

const SITES = ['https://ayeangad.xyz', 'https://www.ayeangad.xyz'];
const LOCALHOST = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;

export default {
  fetch(request, env) {
    const { pathname } = new URL(request.url);
    if (pathname === '/') return new Response('The slope is open.\n');
    if (pathname !== '/slope') return new Response('Nothing here.\n', { status: 404 });
    if (request.headers.get('Upgrade')?.toLowerCase() !== 'websocket')
      return new Response('Only WebSockets here.\n', { status: 426, headers: { Upgrade: 'websocket' } });
    const origin = request.headers.get('Origin') ?? '';
    if (!SITES.includes(origin) && !(env.ALLOW_LOCALHOST === '1' && LOCALHOST.test(origin)))
      return new Response('Not from here.\n', { status: 403 });
    return env.SLOPE.getByName('slope').fetch(request);
  },
} satisfies ExportedHandler<Env>;
