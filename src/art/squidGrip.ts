import type { Host } from '../game/clingers';
import { gripScale, UNWRAP_TIME, WRAP_TIME, type Grip } from '../game/squidGrip';
import { clamp, lerp } from '../util';
import { drawCreature, squidPalette } from './creatures';

interface Arm {
  /** Where on the squid's head it starts, from -1 to 1 across. */
  lane: number;
  /** Where it crosses the sub, as a share of half its length. */
  at: number;
  curl: 1 | -1;
  long?: boolean;
  /** Hooks around the front of the sub instead of crossing it. */
  nose?: boolean;
}

/** Arms passing behind the sub, peeking out past its edges. */
const BACK: Arm[] = [
  { lane: -1, at: -1.3, curl: -1, long: true },
  { lane: -0.6, at: -1.05, curl: -1 },
  { lane: -0.1, at: -0.6, curl: 1 },
  { lane: 0.5, at: 0.22, curl: 1 },
  { lane: 0.8, at: 0.7, curl: 1 },
];
/** Arms across the hull, kept clear of the nose glass. */
const FRONT: Arm[] = [
  { lane: -0.85, at: -0.8, curl: -1 },
  { lane: -0.3, at: -0.4, curl: 1 },
  { lane: 0.3, at: 0.02, curl: -1 },
  { lane: 0.85, at: 0.4, curl: 1 },
  { lane: 1, at: 0.9, curl: 1, nose: true },
];

const SEGMENTS = 18;

type Point = [number, number];

const bezier = (p: Point[], t: number): Point => {
  const s = 1 - t;
  const k = [s * s * s, 3 * s * s * t, 3 * s * t * t, t * t * t];
  return [k.reduce((sum, w, i) => sum + w * p[i][0], 0), k.reduce((sum, w, i) => sum + w * p[i][1], 0)];
};

/** The arm's curve: trailing from the head at `wrap` 0, around the hull at 1. */
function curve(arm: Arm, i: number, grip: Grip, host: Host, wrap: number): Point[] {
  const scale = gripScale(grip.c);
  const { du, dv, lie, t } = grip;
  const off = arm.lane * 12 * scale;
  const root: Point = [grip.u - du * 10 * scale - dv * off, grip.v - dv * 10 * scale + du * off];
  const under = (lie + 1) / 2;
  const near = lerp(-host.above, host.below, under);
  const far = lerp(host.below, -host.above, under);
  const u = arm.at * host.half;
  const squeeze = Math.sin(t * 4 + i * 1.3) * 3;
  const slant = arm.curl * host.half * 0.22;
  const wrapped: Point[] = arm.nose
    ? [root, [u, near + lie * 12], [u + host.half * 0.22 + squeeze, far * 0.9], [u - host.half * 0.18, far * 0.7]]
    : [
        root,
        [u - slant, near + lie * 14],
        [u + slant + squeeze, far - lie * (22 + squeeze)],
        [u + slant - arm.curl * 24, far + lie * 2],
      ];
  const length = (arm.long ? 150 : 80) * scale;
  return wrapped.map(([x, y], k) => {
    const d = (length * k) / 3;
    const sway = Math.sin(t * 5 + i + k * 1.4) * k * 5 + off * k * 0.3;
    return [lerp(root[0] - du * d - dv * sway, x, wrap), lerp(root[1] - dv * d + du * sway, y, wrap)];
  });
}

function drawArm(ctx: CanvasRenderingContext2D, pts: Point[], arm: Arm, width: number, color: string, sucker: string) {
  const at = Array.from({ length: SEGMENTS + 1 }, (_, i) => bezier(pts, i / SEGMENTS));
  ctx.strokeStyle = color;
  for (let i = 0; i < SEGMENTS; i++) {
    ctx.lineWidth = width * (1 - (i / SEGMENTS) * (arm.long ? 0.5 : 0.72));
    ctx.beginPath();
    ctx.moveTo(...at[i]);
    ctx.lineTo(...at[i + 1]);
    ctx.stroke();
  }
  if (arm.long) {
    const [x, y] = at[SEGMENTS];
    const [px, py] = at[SEGMENTS - 1];
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(x, y, width * 0.9, width * 0.55, Math.atan2(y - py, x - px), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = sucker;
  for (let i = 2; i < SEGMENTS; i += 2) {
    const [x, y] = at[i];
    const [nx, ny] = at[i + 1];
    const len = Math.hypot(nx - x, ny - y) || 1;
    const half = width * (1 - (i / SEGMENTS) * 0.72) * 0.22;
    ctx.beginPath();
    ctx.arc(x - ((ny - y) / len) * half * arm.curl, y + ((nx - x) / len) * half * arm.curl, half * 0.8, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** Draws a gripping squid: `back` before the sub, `front` after it. */
export function drawSquidGrip(ctx: CanvasRenderingContext2D, grip: Grip, host: Host, layer: 'back' | 'front') {
  const k = clamp(Math.min(grip.t / WRAP_TIME, grip.left / UNWRAP_TIME), 0, 1);
  const wrap = k * k * (3 - 2 * k);
  const pal = squidPalette(grip.c);
  const scale = gripScale(grip.c);
  ctx.save();
  ctx.translate(host.x, host.y);
  ctx.scale(host.facing, 1);
  ctx.rotate(host.tilt);
  ctx.lineCap = 'round';
  const arms = layer === 'back' ? BACK : FRONT;
  arms.forEach((arm, i) => {
    const n = layer === 'back' ? i : i + BACK.length;
    drawArm(ctx, curve(arm, n, grip, host, wrap), arm, (arm.long ? 7 : 11) * scale, layer === 'back' ? pal.spot : pal.arm, pal.sucker);
  });
  ctx.restore();
  if (layer === 'front') drawCreature(ctx, grip.c, 'body');
}
