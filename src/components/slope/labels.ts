/* Names are drawn once and then stamped: setting type on a canvas every frame is slow. */
const PAD = 4;
interface Stamp {
  image: HTMLCanvasElement;
  w: number;
}
const stamps = new Map<string, Stamp>();
export const forgetLabels = () => stamps.clear();
document.fonts?.ready.then(forgetLabels);

const make = (text: string, color: string, paper: string): Stamp => {
  const image = document.createElement('canvas');
  const c = image.getContext('2d')!;
  const dpr = Math.min(3, Math.max(2, window.devicePixelRatio || 1));
  const font = '500 9px "IBM Plex Mono", Menlo, monospace';
  c.font = font;
  const w = Math.ceil(c.measureText(text).width);
  image.width = (w + PAD * 2) * dpr;
  image.height = (10 + PAD * 2) * dpr;
  c.scale(dpr, dpr);
  c.font = font;
  c.lineJoin = 'round';
  c.lineWidth = 3.5;
  c.strokeStyle = `rgba(${paper}, 0.9)`;
  c.strokeText(text, PAD, PAD + 8); // keeps tracks and cables from cutting through the letters
  c.fillStyle = color;
  c.fillText(text, PAD, PAD + 8);
  return { image, w };
};

/** (x, y): the middle of the text's baseline. Kept inside `width`. Returns half its width. */
export const label = (c: CanvasRenderingContext2D, text: string, x: number, y: number, color: string, paper: string, alpha: number, width: number) => {
  const key = `${text}/${color}`;
  let s = stamps.get(key);
  if (!s) {
    if (stamps.size > 160) stamps.clear();
    s = make(text, color, paper);
    stamps.set(key, s);
  }
  const left = Math.min(width - s.w - 5, Math.max(5, x - s.w / 2));
  c.globalAlpha = alpha;
  c.drawImage(s.image, left - PAD, y - PAD - 8, s.w + PAD * 2, 10 + PAD * 2);
  c.globalAlpha = 1;
  return s.w / 2;
};
