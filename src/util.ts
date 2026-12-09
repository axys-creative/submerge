export type Rng = () => number;

export function mulberry32(seed: number): Rng {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const rand = (rng: Rng, lo: number, hi: number) => lo + (hi - lo) * rng();

/** Frame-rate independent smoothing factor. */
export const damp = (k: number, dt: number) => 1 - Math.exp(-k * dt);

export const money = (n: number) => '$' + Math.floor(n).toLocaleString('en-US');

export const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export interface Chop {
  from: number;
  full: number;
}

let chop: Chop | undefined;
export const setSea = (c?: Chop) => (chop = c);

/** How choppy the sea is at x, from 0 (calm) to 1. */
export function chopAt(x: number) {
  if (!chop) return 0;
  const u = clamp((x - chop.from) / (chop.full - chop.from), 0, 1);
  return u * u * (3 - 2 * u);
}

// pointed crests over broad troughs
const peaked = (phase: number) => 0.64 - Math.abs(Math.cos(phase / 2));

export function swellY(x: number, t: number) {
  const c = chopAt(x);
  return c && c * (peaked(x * 0.008 + t * 1.3) * 36 + peaked(x * 0.0165 - t * 1.9) * 22 + Math.sin(x * 0.033 + t * 3) * 3.5);
}

export function waveY(x: number, t: number) {
  return Math.sin(x * 0.012 + t * 1.6) * 5 + Math.sin(x * 0.031 - t * 2.2) * 2.5 + swellY(x, t);
}

export function rrect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number | number[]) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function toRgb(c: string): number[] {
  if (c.startsWith('#')) {
    const n = parseInt(c.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  return c.match(/\d+/g)!.map(Number);
}

/** Blends two #hex or rgb() colors; t = 0 gives a, t = 1 gives b. */
export function mixColor(a: string, b: string, t: number) {
  const [r1, g1, b1] = toRgb(a);
  const [r2, g2, b2] = toRgb(b);
  return `rgb(${Math.round(lerp(r1, r2, t))},${Math.round(lerp(g1, g2, t))},${Math.round(lerp(b1, b2, t))})`;
}

export const BUBBLE_CHARS = 40;

/** Breaks a speech bubble's text at spaces once a line passes about 40 characters; a `{K}` key counts as 3. */
export function wrapBubble(text: string): string[] {
  const lines: string[] = [];
  let line = '';
  let len = 0;
  for (const word of text.split(' ')) {
    const wl = word.replace(/\{[^}]+\}/g, 'xxx').length;
    if (line && len + 1 + wl > BUBBLE_CHARS) {
      lines.push(line);
      line = word;
      len = wl;
    } else {
      line = line ? `${line} ${word}` : word;
      len += (line === word ? 0 : 1) + wl;
    }
  }
  lines.push(line);
  return lines;
}
