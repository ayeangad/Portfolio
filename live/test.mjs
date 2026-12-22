/*
 * Starts its own copy of the server on a spare port, with its own throwaway database, and checks
 * every rule against it. `npm test`, about half a minute.
 */
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';
import { WebSocket } from 'ws';

const here = fileURLToPath(new URL('.', import.meta.url));
const temp = mkdtempSync(join(tmpdir(), 'slope-test-'));
const HOME = 'http://localhost:5199';
const SITE = 'https://ayeangad.xyz';
const DAY = 24 * 60 * 60 * 1000;
const sleep = (ms) => new Promise((done) => setTimeout(done, ms));

/* ---- the server ---- */

const sparePort = async () => {
  const probe = createServer().listen(0, '127.0.0.1');
  await once(probe, 'listening');
  const { port } = probe.address();
  probe.close();
  return port;
};
const port = await sparePort();
let server;
let output = '';

const start = async (vars) => {
  const args = ['dev', '--ip', '127.0.0.1', '--port', port, '--inspector-port', await sparePort(), '--persist-to', temp];
  for (const [name, value] of Object.entries(vars)) args.push('--var', `${name}:${value}`);
  server = spawn(join(here, 'node_modules/.bin/wrangler'), args.map(String), {
    cwd: here,
    detached: true, // its own process group, so that stop() also reaches the programs it starts
    stdio: ['ignore', 'pipe', 'pipe'],
    env: { ...process.env, WRANGLER_LOG_PATH: join(temp, 'logs'), WRANGLER_HIDE_BANNER: 'true' },
  });
  for (const pipe of [server.stdout, server.stderr]) pipe.on('data', (text) => (output += text));
  for (let tries = 0; tries < 150; tries++) {
    if (server.exitCode !== null) break;
    if (await fetch(`http://127.0.0.1:${port}/`).then((r) => r.ok, () => false)) return;
    await sleep(100);
  }
  throw new Error('the server did not start');
};
const signal = (name) => {
  try {
    process.kill(-server.pid, name);
    return true;
  } catch {
    return false; // nobody left in the group
  }
};
const stop = async () => {
  if (!server) return;
  signal('SIGTERM');
  for (let tries = 0; tries < 50 && signal(0); tries++) await sleep(100);
  signal('SIGKILL');
  server = undefined;
};

/* ---- the visitors ---- */

const all = new Set();
/** Opens a socket and waits for its `hi`. Rejects with the HTTP status if it's turned away. */
const visit = (query = '', { origin = HOME, ip } = {}) =>
  new Promise((done, fail) => {
    const ws = new WebSocket(`ws://127.0.0.1:${port}/slope${query}`, { origin, headers: ip ? { 'CF-Connecting-IP': ip } : {} });
    const me = { ws, got: [], closed: undefined };
    me.send = (message) => ws.send(typeof message === 'string' || Buffer.isBuffer(message) ? message : JSON.stringify(message));
    me.move = (at) => me.send({ t: 'at', at });
    me.throw = (to, dx = 0, dy = 0) => me.send({ t: 'throw', to, dx, dy });
    me.all = (t, from) => me.got.filter((m) => m.t === t && (from === undefined || (m.id ?? m.person?.id) === from.id));
    me.wait = async (what, found, ms = 3000) => {
      for (const end = Date.now() + ms; Date.now() < end; await sleep(5)) if (found()) return;
      assert.fail(`waited too long for ${what}`);
    };
    me.sees = (from, at) => me.wait(`${from.id} at ${at}`, () => me.all('at', from).at(-1)?.at === at);
    ws.on('unexpected-response', (_, { statusCode }) => fail(statusCode));
    ws.on('error', () => {});
    ws.on('close', (code) => (me.closed = code));
    ws.on('message', (data) => {
      if (String(data) === 'pong') return void (me.pong = true);
      const message = JSON.parse(data);
      if (message.t !== 'hi') return void me.got.push(message);
      all.add(Object.assign(me, message, { hi: message }));
      done(me);
    });
  });
const refused = (query, options) => visit(query, options).then(() => 'let in', (status) => status);
const visits = async (n, options) => {
  const people = [];
  while (people.length < n) people.push(await visit('', options));
  return people;
};
/** Sends everyone home and waits until the server knows, so the next check starts on an empty slope. */
const clear = async () => {
  for (const { ws } of all) ws.terminate();
  all.clear();
  for (let tries = 0; tries < 50; tries++) {
    const last = await visit();
    last.ws.close();
    all.delete(last);
    await sleep(20);
    if (!last.here.length) return;
  }
  assert.fail('people were left on the slope');
};

/* ---- the checks ---- */

let failed = 0;
let passed = 0;
const check = async (name, run) => {
  try {
    await run();
    passed++;
    console.log(`  pass  ${name}`);
  } catch (error) {
    failed++;
    console.log(`  FAIL  ${name}\n        ${String(error?.message ?? error).replaceAll('\n', '\n        ')}`);
  }
};
const real = ([mood, animal, scarf]) =>
  [mood, animal, scarf].every((n) => Number.isInteger(n) && n >= 0) && mood < 20 && animal < 20 && scarf < 6;

const rules = async () => {
  await check('plain requests: 200 at /, 404 elsewhere, 426 for /slope without an upgrade', async () => {
    const status = async (path) => (await fetch(`http://127.0.0.1:${port}${path}`)).status;
    assert.deepEqual([await status('/'), await status('/nope'), await status('/slope')], [200, 404, 426]);
  });
  await check('only the site (and localhost, in dev) may connect', async () => {
    for (const origin of [SITE, 'https://www.ayeangad.xyz', HOME, 'http://127.0.0.1:4173', 'http://localhost'])
      assert.equal(await refused('', { origin }), 'let in', origin);
    for (const origin of [undefined, 'null', 'http://ayeangad.xyz', `${SITE}.evil.com`, 'https://evil.com', 'http://localhost.evil.com', 'http://localhost:80.evil.com'])
      assert.equal(await refused('', { origin: origin ?? '' }), 403, String(origin));
  });
  await clear();

  await check('names: keeps the one asked for, unless its mood and animal are taken in the group', async () => {
    const first = await visit('?who=3,12,2');
    const second = await visit('?who=3,12,4');
    assert.deepEqual(first.who, [3, 12, 2]);
    assert.ok(real(second.who) && `${second.who.slice(0, 2)}` !== '3,12', `got ${second.who}`);
  });
  await check('names: anything not on the lists gets a random real one', async () => {
    for (const who of ['20,0,0', '0,20,0', '0,0,6', '-1,0,0', '1.5,0,0', '1,2', '1,2,3,4', ',,', 'a,b,c', '<b>,1,1', '1e1,0,0', '99999999999999999999,0,0'])
      assert.ok(real((await visit(`?who=${encodeURIComponent(who)}`)).who), who);
  });
  await check('starting place is clamped and rounded', async () => {
    const places = [['0.123456', 0.1235], ['7', 1], ['-1', 0], ['abc', 0], ['Infinity', 1], ['', 0]];
    for (const [asked, given] of places) {
      const them = await visit(`?at=${asked}`);
      assert.equal((await visit()).here.find((p) => p.id === them.id).at, given, asked);
    }
  });
  await clear();

  const [ann, bob, cat] = await visits(3);
  await check('arriving: the newcomer hears who is here, the others hear about the newcomer, once', async () => {
    await ann.wait('cat', () => ann.all('in', cat).length);
    assert.deepEqual(ann.here, []);
    assert.deepEqual(cat.here.map((p) => p.id).sort(), [ann.id, bob.id].sort());
    assert.deepEqual(ann.got, [bob, cat].map(({ id, who }) => ({ t: 'in', person: { id, who, at: 0 } })));
    assert.equal(cat.got.length, 0);
    assert.equal(new Set([ann.id, bob.id, cat.id]).size, 3);
  });
  await check('moves: clamped, rounded, passed to the others and not back to the sender', async () => {
    for (const [sent, seen] of [[0.12345678, 0.1235], [-3, 0], [5, 1], [0.5, 0.5]]) {
      ann.move(sent);
      await Promise.all([bob.sees(ann, seen), cat.sees(ann, seen)]);
    }
    assert.equal(ann.all('at').length, 0);
  });
  await check('moves: standing still is not passed on, and newcomers see the latest place', async () => {
    const before = bob.all('at', ann).length;
    for (const at of [0.5, 0.50001, 0.5, 0.6]) ann.move(at);
    await bob.sees(ann, 0.6);
    assert.equal(bob.all('at', ann).length, before + 1);
    const dan = await visit();
    assert.equal(dan.here.find((p) => p.id === ann.id).at, 0.6);
  });
  await check('throws: hits and misses reach the others, clamped to 2 screens and 3 decimals', async () => {
    ann.throw(bob.id);
    ann.throw(null, 9, -0.12345);
    await cat.wait('both throws', () => cat.all('throw', ann).length === 2);
    assert.deepEqual(cat.all('throw'), [
      { t: 'throw', id: ann.id, to: bob.id, dx: 0, dy: 0 },
      { t: 'throw', id: ann.id, to: null, dx: 2, dy: -0.123 },
    ]);
    assert.equal(bob.all('throw').length, 2);
    assert.equal(ann.all('throw').length, 0);
  });
  await check('throws: not at yourself, nor at someone who is not there', async () => {
    const before = cat.all('throw').length;
    bob.throw(bob.id);
    bob.throw(123456);
    bob.move(0.11);
    await cat.sees(bob, 0.11);
    assert.equal(cat.all('throw').length, before);
  });
  await check('spoofing: the server says who it was, and only passes on what is in the contract', async () => {
    const before = bob.got.length;
    for (const t of ['hi', 'in', 'out', 'today']) cat.send({ t, id: ann.id, person: { id: ann.id, who: [0, 0, 0], at: 1 }, today: 9999, earlier: [] });
    cat.send({ t: 'throw', id: ann.id, to: null, dx: 0, dy: 0, text: 'hello' });
    cat.send({ t: 'at', id: ann.id, at: 0.33, who: [0, 0, 0], text: 'hello' });
    await bob.sees(cat, 0.33);
    assert.deepEqual(bob.got.slice(before), [
      { t: 'throw', id: cat.id, to: null, dx: 0, dy: 0 },
      { t: 'at', id: cat.id, at: 0.33 },
    ]);
  });
  await check('nonsense is ignored, and one mistake does not end the visit', async () => {
    const before = bob.got.length;
    const junk = ['', '{', 'null', '[]', '5', '{"t":"at"}', '{"t":"at","at":"0.5"}', '{"t":"at","at":null}', '{"t":"at","at":1e999}', '{"t":"shout"}'];
    junk.push('{"t":"throw","to":null}', '{"t":"throw","to":"1","dx":0,"dy":0}', '{"t":"throw","to":1.5,"dx":0,"dy":0}', '{"t":"throw","dx":0,"dy":0}');
    junk.push(Buffer.from('{"t":"at","at":0.9}'), `{"t":"at","at":0.9,"x":"${'x'.repeat(256)}"}`);
    for (const message of junk) cat.send(message);
    cat.move(0.44);
    await bob.sees(cat, 0.44);
    assert.deepEqual(bob.got.slice(before), [{ t: 'at', id: cat.id, at: 0.44 }]);
    assert.equal(cat.closed, undefined);
  });
  await check('"ping" gets "pong"', async () => {
    ann.send('ping');
    await ann.wait('pong', () => ann.pong);
  });
  await check('leaving: one "out", whether they said goodbye or just vanished', async () => {
    bob.ws.close();
    cat.ws.terminate();
    await ann.wait('both to leave', () => ann.all('out').length >= 2);
    await sleep(100);
    assert.deepEqual(ann.all('out').map((m) => m.id).sort(), [bob.id, cat.id].sort());
    assert.deepEqual((await visit()).here.filter((p) => [bob.id, cat.id].includes(p.id)), []);
  });
  await clear();

  await check('too many moves: a burst of about 40, then 15 a second, and the visit goes on', async () => {
    const [eve, fay] = await visits(2);
    for (let i = 1; i <= 200; i++) eve.move(i / 1000);
    await sleep(400);
    const burst = fay.all('at', eve).length;
    assert.ok(burst >= 40 && burst <= 50, `${burst} of 200 got through`);
    await sleep(1000);
    for (let i = 1; i <= 60; i++) eve.move(0.5 + i / 1000);
    await sleep(300);
    const later = fay.all('at', eve).length - burst;
    assert.ok(later >= 12 && later <= 30, `${later} of 60 got through a second later`);
    assert.equal(eve.closed, undefined);
  });
  await check('too many throws: a burst of 5', async () => {
    const [eve, fay] = await visits(2);
    for (let i = 0; i < 30; i++) eve.throw(null, 0.1, 0.1);
    eve.move(0.7);
    await fay.sees(eve, 0.7);
    const got = fay.all('throw', eve).length;
    assert.ok(got === 5 || got === 6, `${got} of 30 got through`);
  });
  await check('flooding: hung up on with 1008, and the others hear one "out"', async () => {
    const [eve, fay] = await visits(2);
    for (let i = 0; i < 280; i++) eve.send('junk');
    eve.move(0.2);
    await fay.sees(eve, 0.2);
    assert.equal(eve.closed, undefined, 'hung up too early');
    for (let i = 0; i < 200; i++) eve.send('junk');
    await fay.wait('the goodbye', () => fay.all('out', eve).length);
    await eve.wait('the hang-up', () => eve.closed);
    await sleep(100);
    assert.equal(eve.closed, 1008);
    assert.equal(fay.all('out', eve).length, 1);
  });
  await clear();

  /* Runs need five seconds on the slope, so these people wait while the groups fill up around them. */
  const [gus, hal] = await visits(2);
  const early = Date.now();
  const crowd = await visits(30);
  const [a, b] = [[gus, hal, ...crowd.slice(0, 28)], crowd.slice(28)];
  await check('groups: 30 to a group, then a new one, with no name twice in a group', async () => {
    assert.deepEqual([gus, hal, ...crowd].map((p) => p.here.length), [...Array(30).keys(), 0, 1]);
    assert.equal(new Set(a.map((p) => `${p.who.slice(0, 2)}`)).size, 30);
    assert.equal(new Set([...a, ...b].map((p) => p.id)).size, 32);
  });
  await check('groups: moves, throws, arrivals and goodbyes stay inside', async () => {
    const [ivy, jon] = b;
    const before = [a[5].got.length, ivy.got.length];
    a[4].throw(ivy.id);
    a[4].move(0.21);
    await a[5].sees(a[4], 0.21);
    jon.throw(a[4].id);
    jon.move(0.22);
    await ivy.sees(jon, 0.22);
    assert.deepEqual([a[5].got.length, ivy.got.length], [before[0] + 1, before[1] + 1]);
  });
  await check('groups: a newcomer joins the fullest group that has room', async () => {
    const gone = a.pop();
    gone.ws.close();
    await a[0].wait('a free place', () => a[0].all('out', gone).length);
    const kim = await visit();
    a.push(kim);
    assert.equal(kim.here.length, 29);
    assert.equal(b[0].all('out').length + b[0].all('in', kim).length, 0);
  });

  await check('runs: reaching the cabin within five seconds does not count', async () => {
    const lee = await visit('?at=0.9'); // b
    b.push(lee);
    lee.move(0.99);
    await b[0].sees(lee, 0.99);
    assert.equal(lee.all('today').length, 0);
  });
  const cheat = await visit('?at=1');
  const cheating = Date.now();
  b.push(cheat);
  await sleep(early + 5100 - Date.now());
  await check('runs: reaching it later counts once, and every group hears', async () => {
    for (const at of [0.9849, 0.985, 0.5, 1]) gus.move(at);
    await Promise.all([...a, ...b].map((p) => p.wait('today', () => p.all('today').length)));
    await hal.sees(gus, 1);
    for (const p of [...a, ...b]) assert.deepEqual(p.all('today'), [{ t: 'today', today: 1, earlier: [{ who: gus.who, ago: 0 }] }]);
  });
  await check('runs: the board shows the four latest, newest first', async () => {
    const five = a.slice(1, 6);
    for (const [i, p] of five.entries()) {
      p.move(1);
      await gus.wait('the next run', () => gus.all('today').at(-1).today === i + 2);
    }
    const { today, earlier } = await visit();
    assert.equal(today, 6);
    assert.deepEqual(earlier, five.slice(1).reverse().map(({ who }) => ({ who, ago: 0 })));
  });
  await check('runs: someone who connected at the cabin already is not counted again', async () => {
    await sleep(cheating + 5100 - Date.now());
    cheat.move(0.99);
    await b[0].sees(cheat, 0.99);
    assert.equal(cheat.all('today').at(-1).today, 6);
  });
  await clear();

  await check('sleep: after 12 quiet seconds places, names, ids and groups are intact', async () => {
    const [mia, ned, oda, pip] = await visits(4);
    for (let i = 1; i <= 10; i++) mia.move(i / 100);
    ned.move(0.7654);
    pip.ws.close();
    await mia.wait('pip to go', () => mia.all('out', pip).length);
    await sleep(6000);
    ned.send('ping'); // must not wake it
    await sleep(6000);
    const count = mia.got.length;
    oda.ws.terminate(); // the first thing it hears on waking is that someone has gone
    await mia.wait('oda to go', () => mia.all('out', oda).length);
    const quin = await visit(`?who=${mia.who}`);
    assert.equal(quin.id, oda.id + 1, 'it never slept: the counter should have restarted just above the ids in use');
    assert.deepEqual(quin.here.sort((x, y) => x.id - y.id), [{ id: mia.id, who: mia.who, at: 0.1 }, { id: ned.id, who: ned.who, at: 0.7654 }]);
    assert.notDeepEqual(quin.who.slice(0, 2), mia.who.slice(0, 2));
    assert.equal(quin.today, 6);
    mia.move(0.2);
    await Promise.all([ned.sees(mia, 0.2), quin.sees(mia, 0.2)]);
    assert.deepEqual(mia.got.slice(count).map((m) => m.t), ['out', 'in']);
  });
};

const afterRestart = async (latest) => {
  await check('restart: runs are still there, and those from more than a day ago are not', async () => {
    const { today, earlier } = await visit('', { origin: SITE, ip: '203.0.113.1' });
    assert.equal(today, 4);
    assert.deepEqual(earlier.map(({ who }) => who), latest);
  });
  await check('localhost is turned away when the dev setting is off', async () => {
    assert.equal(await refused('', { origin: HOME }), 403);
  });
  await check('at most 8 sockets from one address, counting a home network on IPv6 as one', async () => {
    await visits(7, { origin: SITE, ip: '203.0.113.1' });
    assert.equal(await refused('', { origin: SITE, ip: '203.0.113.1' }), 429);
    for (let i = 1; i <= 8; i++) await visit('', { origin: SITE, ip: `2001:db8:1:2::${i}` });
    assert.equal(await refused('', { origin: SITE, ip: '2001:db8:1:2:3:4:5:6' }), 429);
    assert.equal(await refused('', { origin: SITE, ip: '2001:db8:1:3::1' }), 'let in');
  });
  await check('503 when the whole slope is full', async () => {
    await visits(3, { origin: SITE, ip: '203.0.113.2' }); // 20 now
    assert.equal(await refused('', { origin: SITE, ip: '203.0.113.3' }), 503);
  });
  await check('someone silent for too long makes way for the next arrival; someone pinging stays', async () => {
    const [alive, ...silent] = all;
    silent[0].move(0.5); // the local server is slow to finish closing on someone who never spoke
    for (let i = 0; i < 4; i++) {
      alive.send('ping');
      await sleep(900);
    }
    const next = await visit('', { origin: SITE, ip: '203.0.113.3' });
    assert.deepEqual(next.here.map((p) => p.id), [alive.id]);
    await alive.wait('the goodbyes', () => alive.all('out').length >= silent.length);
    await silent[0].wait('the hang-up', () => silent[0].closed);
    assert.equal(silent[0].closed, 1001);
    assert.equal(alive.closed, undefined);
    assert.equal(alive.all('out').length, silent.length);
  });
};

const databases = () =>
  readdirSync(temp, { recursive: true, withFileTypes: true })
    .filter((f) => f.isFile() && f.parentPath.includes('Slope') && !f.name.startsWith('metadata'))
    .map((f) => join(f.parentPath, f.name));

let status = 1;
const started = Date.now();
for (const name of ['SIGINT', 'SIGTERM'])
  process.on(name, () => {
    if (server) signal('SIGKILL');
    rmSync(temp, { recursive: true, force: true });
    process.exit(1);
  });
try {
  await start({ ALLOW_LOCALHOST: 1, PER_ADDRESS: 100 });
  await rules();
  await stop();
  all.clear();

  // Two of the six runs become a day old. Then the server comes back with the limits it will really have.
  const db = new DatabaseSync(databases().find((file) => file.endsWith('.sqlite')));
  db.exec(`UPDATE runs SET at = at - ${DAY} WHERE at IN (SELECT at FROM runs ORDER BY at LIMIT 2)`);
  const latest = db.prepare('SELECT who FROM runs ORDER BY at DESC LIMIT 4').all().map(({ who }) => JSON.parse(who));
  db.close();
  await start({ TOTAL: 20, SILENT_SECONDS: 3 });
  await afterRestart(latest);
  await stop();
  await check('the database holds four runs and nobody\'s address', () => {
    const after = new DatabaseSync(databases().find((file) => file.endsWith('.sqlite')));
    assert.equal(after.prepare('SELECT count(*) AS n FROM runs').get().n, 4);
    after.close();
    for (const file of databases()) assert.doesNotMatch(readFileSync(file, 'latin1'), /127\.0\.0\.1|203\.0\.113|2001:db8/, file);
  });
  status = failed ? 1 : 0;
} catch (error) {
  console.error(error);
} finally {
  for (const { ws } of all) ws.terminate();
  await stop();
  rmSync(temp, { recursive: true, force: true });
}
if (/uncaught|exception|\[ERROR\]/i.test(output)) {
  status = 1;
  console.log(`\nThe server complained:\n${output}`);
}
console.log(`\n${passed} passed, ${failed} failed, ${Math.round((Date.now() - started) / 1000)} seconds`);
process.exit(status);
