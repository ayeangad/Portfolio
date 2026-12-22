# The slope, live

The small server behind the skiers on ayeangad.xyz. It lets everyone on the page see everyone else,
passes snowballs between them, and remembers who reached the cabin in the last day.

It is one Cloudflare Worker with one Durable Object: a single small program that holds everyone's
connection and a little database. When nobody moves it goes to sleep with the connections still open. What the page and the server say to each other is written down in
`../src/components/slope/protocol.ts`, and both sides use that file.

Nobody can type anything, and visitors' addresses are never saved or logged.

## Run it here

```sh
cd live
npm install
npm run dev
```

The page can then connect to `ws://localhost:8787/slope`. Nothing leaves this computer and no
Cloudflare account is needed.

`npm test` checks every rule against a throwaway copy (about half a minute). `npm run check` checks
the types.

## Put it online, later

```sh
npx wrangler login    # once, opens the browser
npx wrangler deploy
```

It prints an address like `slope-live.<your name>.workers.dev`. The page connects to that with
`wss://` in front and `/slope` at the end.

- It fits the free plan: about 100,000 connections a day, or 2 million small messages.
- Only ayeangad.xyz and www.ayeangad.xyz may connect. Connecting from localhost only works with
  `npm run dev`.
- The limits (people per address, people in total) are in `wrangler.jsonc`.
- Every deploy drops the open connections for a moment, so the page has to reconnect by itself.
