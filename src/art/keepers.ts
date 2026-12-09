import ukulele from '../assets/svgs/shopkeeper.svg?raw';
import aloha from '../assets/svgs/keeper-aloha.svg?raw';
import curls from '../assets/svgs/keeper-curls.svg?raw';
import mustache from '../assets/svgs/keeper-mustache.svg?raw';
import violet from '../assets/svgs/keeper-violet.svg?raw';
import type { KeeperId } from '../data/zones';
import { KEEPER_VARIANTS } from './keeperVariants';

const SVGS = { curls, violet, aloha, mustache };

export function keeperSvg(id?: KeeperId): string {
  if (!id) return ukulele;
  if (id !== 'redcurls' && id !== 'blonde' && id !== 'blueshirt') return SVGS[id];
  const { base, colors } = KEEPER_VARIANTS[id];
  return SVGS[base].replace(/#[0-9a-f]{6}/gi, (c) => colors[c.toUpperCase()] ?? c);
}

const images = new Map<string, HTMLImageElement>();

/** Draws a shop owner standing with their feet at (x, y). */
export function drawKeeper(ctx: CanvasRenderingContext2D, id: KeeperId | undefined, x: number, y: number, height: number) {
  let img = images.get(id ?? '');
  if (!img) {
    img = new Image();
    // some browsers need a size on the root to draw an SVG to a canvas
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(keeperSvg(id).replace('<svg ', '<svg width="600" height="960" '))}`;
    images.set(id ?? '', img);
  }
  const width = height * 0.625;
  if (img.complete && img.naturalWidth) ctx.drawImage(img, x - width / 2, y - height * 0.972, width, height);
}
