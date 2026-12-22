/*
 * What the page and the slope's server say to each other. Both sides import this file.
 *
 * Nobody ever types anything: a visitor is three small numbers (a mood, an animal, a scarf), so the
 * only words that can reach the page are the ones in these lists.
 *
 * `at` is how far down the page someone is, 0 (the top) to 1 (the cabin), counted in landmarks and not
 * in pixels, because the page is a different length on every screen. See `landmarks` in trail.ts.
 */
export const MOODS = [
  'sleepy', 'polite', 'brave', 'shy', 'cheerful', 'patient', 'curious', 'gentle', 'dizzy', 'stubborn',
  'hopeful', 'forgetful', 'speedy', 'careful', 'fancy', 'hungry', 'lucky', 'grumpy', 'wobbly', 'punctual',
];
export const ANIMALS = [
  'marmot', 'heron', 'otter', 'yak', 'ibex', 'lynx', 'badger', 'puffin', 'hare', 'moose',
  'owl', 'fox', 'penguin', 'goat', 'llama', 'walrus', 'magpie', 'beaver', 'gecko', 'sloth',
];
/** Scarf colours: the site's holiday palette, plus a few neighbours. All read on paper and on charcoal. */
export const SCARVES = ['#C4553F', '#C2913F', '#5F8A6B', '#5B82AB', '#9A6488', '#4B8C8A'];

/** Indexes into MOODS, ANIMALS and SCARVES. */
export type Who = [mood: number, animal: number, scarf: number];
export interface Person {
  id: number; // given out by the server; never chosen by a visitor
  who: Who;
  at: number;
}
export interface Earlier {
  who: Who;
  ago: number; // whole minutes since they reached the cabin
}

/** From the page. The socket opens at /slope?who=3,12,2&at=0 (who: what this tab was called last time). */
export type FromPage =
  | { t: 'at'; at: number }
  | { t: 'throw'; to: number | null; dx: number; dy: number }; // dx, dy: a miss, in screen heights from the thrower

/** From the server. */
export type FromServer =
  | { t: 'hi'; id: number; who: Who; here: Person[]; today: number; earlier: Earlier[] }
  | { t: 'in'; person: Person }
  | { t: 'out'; id: number }
  | { t: 'at'; id: number; at: number }
  | { t: 'throw'; id: number; to: number | null; dx: number; dy: number }
  | { t: 'today'; today: number; earlier: Earlier[] };

/** Most people who can see each other at once. Past this, a second group starts. */
export const GROUP = 30;
/** Close enough to the bottom to count as having reached the cabin. */
export const CABIN_AT = 0.985;
