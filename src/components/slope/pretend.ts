/*
 * INVENTED people, for trying things out: open the page with ?pretend (or ?pretend=20) while
 * developing. It stands in for the server and speaks the same messages. Never in production builds.
 */
import type { Line, Listener } from './live';
import { ANIMALS, MOODS, SCARVES, type FromServer, type Who } from './protocol';

const between = (a: number, b: number) => a + Math.random() * (b - a);

export const openPretend = (count: number, { onMessage }: Listener): Line => {
  let you = 0;
  let today = 12;
  const say = (m: FromServer) => window.setTimeout(onMessage, 30 + Math.random() * 50, m);
  const people = Array.from({ length: count }, (_, i) => ({
    id: i + 2,
    who: (i === 0 ? [0, 0, 3] : [(i * 7) % MOODS.length, (i * 3) % ANIMALS.length, i % SCARVES.length]) as Who,
    company: i === 0, // keeps near you; the rest read at their own pace
    at: i < 2 || i % 4 === 0 ? 0 : (i % 10) / 10,
    from: 0,
    to: 0,
    t0: 0,
    ms: 1,
    until: performance.now() + between(4000, 12000),
    grudge: 0,
  }));
  const earlier = ([[3, 2, 3], [16, 7, 1], [17, 4, 4], [7, 9, 2]] as Who[]).map((who, i) => ({ who, ago: 50 + i * 63 }));
  say({ t: 'hi', id: 1, who: [6, 11, 0], here: people.slice(1).map(({ id, who, at }) => ({ id, who, at })), today, earlier });
  const first = people[0];
  if (first) window.setTimeout(() => onMessage({ t: 'in', person: { id: first.id, who: first.who, at: 0 } }), 2600);

  const tick = window.setInterval(() => {
    const now = performance.now();
    for (const p of people) {
      const u = Math.min(1, (now - p.t0) / p.ms);
      if (p.t0 && u <= 1) {
        const at = p.from + (p.to - p.from) * (u * u * (3 - 2 * u));
        if (Math.abs(at - p.at) > 1e-4) onMessage({ t: 'at', id: p.id, at: (p.at = at) });
        if (u === 1) {
          p.t0 = 0;
          p.until = now + (p.at > 0.98 ? 15000 : between(4000, 11000));
          if (p.at > 0.985) say({ t: 'today', today: ++today, earlier: [{ who: p.who, ago: 0 }, ...earlier.slice(0, 3)] });
        }
      } else if (p.company ? Math.abs(you - p.at) > 0.04 && now > p.until - 6000 : now > p.until) {
        p.from = p.at;
        p.to = p.company ? you : p.at > 0.98 ? 0 : Math.min(1, Math.ceil(p.at * 10 + 0.5 + Math.random()) / 10);
        p.t0 = now;
        p.ms = Math.max(700, Math.abs(p.to - p.from) * 14000);
      }
      if (p.grudge && now > p.grudge) {
        p.grudge = 0;
        onMessage({ t: 'throw', id: p.id, to: 1, dx: 0, dy: 0 });
      }
    }
  }, 120);

  return {
    send: (m) => {
      if (m.t === 'at') you = m.at;
      const hit = m.t === 'throw' && people.find((p) => p.id === m.to);
      if (hit) hit.grudge = performance.now() + between(2100, 2800);
    },
    close: () => window.clearInterval(tick),
  };
};
