/*
 * The line to the slope's server. If it can't be reached the page is simply quiet: you ski alone,
 * and it tries again later, less and less often.
 */
import type { FromPage, FromServer, Who } from './protocol';

export interface Line {
  send: (m: FromPage) => void;
  close: () => void;
}
export interface Listener {
  onMessage: (m: FromServer) => void;
  onLost: () => void;
  where: () => number; // your place, 0 to 1, when (re)joining
}

const KEY = 'slope-who';
const PING_MS = 25000;
const AWAY_MS = 90000; // a tab left in the background this long gives up its place

export const openLine = (url: string, { onMessage, onLost, where }: Listener): Line => {
  let ws: WebSocket | null = null;
  let tries = 0;
  let retry = 0;
  let away = 0;
  let heard = 0;
  let closed = false;

  const lastWho = () => {
    try {
      return sessionStorage.getItem(KEY) ?? '';
    } catch {
      return '';
    }
  };
  const keepWho = (who: Who) => {
    try {
      sessionStorage.setItem(KEY, who.join());
    } catch {
      /* private mode: a new name after each reload */
    }
  };

  const drop = () => {
    const old = ws;
    ws = null;
    old?.close();
  };
  const later = () => {
    if (closed || document.hidden || tries > 9) return;
    window.clearTimeout(retry);
    retry = window.setTimeout(connect, Math.min(60000, 1000 * 2 ** tries++) * (0.7 + Math.random() * 0.6));
  };
  const connect = () => {
    window.clearTimeout(retry);
    if (closed || ws || document.hidden) return;
    let mine: WebSocket;
    try {
      const who = lastWho();
      mine = new WebSocket(`${url}?at=${where().toFixed(4)}${who ? `&who=${who}` : ''}`);
    } catch {
      return;
    }
    ws = mine;
    mine.onmessage = (e) => {
      if (ws !== mine) return;
      heard = performance.now();
      if (typeof e.data !== 'string' || e.data === 'pong') return;
      let m: FromServer;
      try {
        m = JSON.parse(e.data);
      } catch {
        return;
      }
      if (m.t === 'hi') {
        tries = 0;
        keepWho(m.who);
      }
      onMessage(m);
    };
    mine.onclose = (e) => {
      if (ws !== mine) return;
      ws = null;
      onLost();
      if (e.code === 1008) tries = 6; // told to slow down
      later();
    };
  };

  const ping = window.setInterval(() => {
    if (ws?.readyState !== WebSocket.OPEN) return;
    if (heard && performance.now() - heard > PING_MS * 2.5) {
      // the network went away without saying so
      drop();
      onLost();
      later();
    } else ws.send('ping');
  }, PING_MS);

  const onVisible = () => {
    window.clearTimeout(away);
    if (document.hidden) {
      away = window.setTimeout(() => {
        drop();
        onLost();
      }, AWAY_MS);
    } else if (!ws) {
      tries = 0;
      connect();
    }
  };
  const onHide = () => {
    drop();
    onLost();
  };
  document.addEventListener('visibilitychange', onVisible);
  window.addEventListener('pagehide', onHide);
  window.addEventListener('pageshow', onVisible);
  connect();

  return {
    send: (m) => {
      if (ws?.readyState === WebSocket.OPEN) ws.send(JSON.stringify(m));
    },
    close: () => {
      closed = true;
      window.clearTimeout(retry);
      window.clearTimeout(away);
      window.clearInterval(ping);
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('pagehide', onHide);
      window.removeEventListener('pageshow', onVisible);
      drop();
    },
  };
};
