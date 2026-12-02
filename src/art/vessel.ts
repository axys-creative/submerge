import { rrect } from '../util';
import { CRANE_TIP } from './shipMounts';

const HULL = '#C8352E';
const HULL_DARK = '#8E211D';
const WHITE = '#EEF5FA';
const SHADE = '#B7C6D2';
const DARK = '#25324D';
const GLASS = '#7FD3F2';

/** The polar research vessel moored east of the ice shelf: a red icebreaker with a white wheelhouse, snow on the deck and an A-frame crane at the stern with the same tip as the player's ship. */
export function drawVessel(ctx: CanvasRenderingContext2D, t: number, night: number) {
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  const lit = night > 0.3;

  ctx.strokeStyle = DARK;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(-118, -44);
  ctx.lineTo(-118, -112);
  ctx.lineTo(CRANE_TIP.x, CRANE_TIP.y);
  ctx.stroke();
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-90, -44);
  ctx.lineTo(-118, -98);
  ctx.stroke();
  ctx.fillStyle = HULL;
  ctx.beginPath();
  ctx.arc(CRANE_TIP.x, CRANE_TIP.y, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = DARK;
  ctx.beginPath();
  ctx.arc(CRANE_TIP.x, CRANE_TIP.y, 2.4, 0, Math.PI * 2);
  ctx.fill();

  // Hull: a tall, sloped icebreaker bow.
  const hull = ctx.createLinearGradient(0, -46, 0, 28);
  hull.addColorStop(0, HULL);
  hull.addColorStop(1, HULL_DARK);
  ctx.fillStyle = hull;
  ctx.beginPath();
  ctx.moveTo(-150, -46);
  ctx.lineTo(160, -46);
  ctx.lineTo(196, -6);
  ctx.lineTo(160, 28);
  ctx.lineTo(-136, 28);
  ctx.lineTo(-150, 12);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = WHITE;
  ctx.fillRect(-150, -46, 330, 6);
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.fillRect(-136, 18, 296, 4);
  ctx.fillStyle = WHITE;
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.arc(-100 + i * 50, -22, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Aft deck: a snow-capped orange crate and a winch.
  ctx.fillStyle = '#E8892B';
  rrect(ctx, -92, -66, 44, 22, 3);
  ctx.fill();
  ctx.fillStyle = WHITE;
  rrect(ctx, -94, -70, 48, 7, 3);
  ctx.fill();
  ctx.fillStyle = DARK;
  ctx.fillRect(-36, -58, 10, 14);

  // Wheelhouse: two white tiers with a wide window band, a funnel and a radar.
  ctx.fillStyle = WHITE;
  rrect(ctx, -10, -92, 110, 48, 4);
  ctx.fill();
  rrect(ctx, 14, -122, 62, 32, 4);
  ctx.fill();
  ctx.fillStyle = SHADE;
  ctx.fillRect(-10, -50, 110, 6);
  ctx.fillStyle = lit ? '#FFE9A8' : GLASS;
  ctx.fillRect(0, -82, 90, 12);
  ctx.fillRect(22, -113, 46, 11);
  ctx.fillStyle = HULL;
  ctx.fillRect(104, -96, 20, 52);
  ctx.fillStyle = DARK;
  ctx.fillRect(104, -96, 20, 7);
  ctx.fillStyle = WHITE;
  ctx.fillRect(10, -126, 70, 5);
  ctx.strokeStyle = DARK;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(46, -126);
  ctx.lineTo(46, -142);
  ctx.stroke();
  const sweep = Math.sin(t * 2.2) * 16;
  ctx.beginPath();
  ctx.moveTo(46 - sweep, -144);
  ctx.lineTo(46 + sweep, -144);
  ctx.stroke();

  // Bow deck rail and a beacon.
  ctx.strokeStyle = WHITE;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(130, -46);
  ctx.lineTo(130, -58);
  ctx.lineTo(176, -58);
  ctx.moveTo(150, -46);
  ctx.lineTo(150, -58);
  ctx.stroke();
  if (Math.sin(t * 3) > 0) {
    ctx.fillStyle = '#FF5A4F';
    ctx.beginPath();
    ctx.arc(46, -146, 3, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** A jagged chunk of ice of radius r, centered on the origin; seed varies its outline. */
export function drawIceChunk(ctx: CanvasRenderingContext2D, r: number, seed: number) {
  const pts: [number, number][] = [];
  const n = 8;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const k = 0.72 + 0.34 * Math.abs(Math.sin(seed * 5.3 + i * 2.1));
    pts.push([Math.cos(a) * r * k, Math.sin(a) * r * k * 0.85]);
  }
  const g = ctx.createLinearGradient(0, -r, 0, r);
  g.addColorStop(0, 'rgba(234,248,255,0.95)');
  g.addColorStop(1, 'rgba(120,196,235,0.85)');
  ctx.fillStyle = g;
  ctx.strokeStyle = 'rgba(70,150,205,0.9)';
  ctx.lineWidth = 2;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.8)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(pts[6][0] * 0.7, pts[6][1] * 0.7);
  ctx.lineTo(pts[7][0] * 0.4, pts[7][1] * 0.4);
  ctx.lineTo(pts[1][0] * 0.6, pts[1][1] * 0.6);
  ctx.stroke();
}

/** The thin sheet of ice frozen around the waterline of the stuck vessel. */
export function drawVesselCrust(ctx: CanvasRenderingContext2D, alpha: number) {
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#EAF8FF';
  ctx.strokeStyle = 'rgba(70,150,205,0.8)';
  ctx.lineWidth = 2;
  rrect(ctx, -178, 0, 390, 12, 6);
  ctx.fill();
  ctx.stroke();
  ctx.globalAlpha = 1;
}
