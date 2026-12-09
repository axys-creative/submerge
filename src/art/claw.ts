export interface ClawPose {
  px: number;
  py: number;
  tx: number;
  ty: number;
  dirX: number;
  dirY: number;
  ext: number;
  open: number;
  reach: number;
}

const OUTLINE = '#2B303B';
const SEGMENTS = [
  { w: 9, fill: '#5E6674', shine: '#A9B2C0' },
  { w: 6.5, fill: '#6F7886', shine: '#B7C0CD' },
  { w: 4, fill: '#818B9B', shine: '#C4CCD8' },
];
const ease = (u: number) => u * u * (3 - 2 * u);

/** The sub's telescoping mechanical arm and its jaws, from the mount at (px, py) out to (tx, ty). */
export function drawClawArm(ctx: CanvasRenderingContext2D, claw: ClawPose) {
  const { px, py, tx, ty } = claw;
  const base = Math.atan2(claw.dirY, claw.dirX);
  const segLen = claw.reach / SEGMENTS.length;
  const along = (d: number): [number, number] => [px + claw.dirX * d, py + claw.dirY * d];
  ctx.lineCap = 'butt';
  for (let k = SEGMENTS.length - 1; k >= 0; k--) {
    const reach = ease(Math.min(1, Math.max(0, claw.ext * SEGMENTS.length - k)));
    if (reach <= 0) continue;
    const [x0, y0] = along(k * segLen - (k ? 5 : 0));
    const [x1, y1] = along((k + reach) * segLen);
    const [sx, sy] = along(k * segLen + 1);
    for (const [color, width, fromX, fromY] of [
      [OUTLINE, SEGMENTS[k].w + 1.2, x0, y0],
      [SEGMENTS[k].fill, SEGMENTS[k].w, x0, y0],
      [SEGMENTS[k].shine, SEGMENTS[k].w * 0.35, sx, sy],
    ] as const) {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.moveTo(fromX, fromY);
      ctx.lineTo(x1, y1);
      ctx.stroke();
    }
  }
  ctx.lineCap = 'round';
}

/** The jaws at the arm's tip and the pivot at its mount; call after any held item is drawn. */
export function drawClawHead(ctx: CanvasRenderingContext2D, claw: ClawPose) {
  const { px, py, tx, ty } = claw;
  const base = Math.atan2(claw.dirY, claw.dirX);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const pass of [0, 1]) {
    const grow = pass ? 0 : 1.2;
    ctx.fillStyle = pass ? '#4A505E' : OUTLINE;
    ctx.beginPath();
    ctx.arc(px, py, 5 + grow / 2, 0, Math.PI * 2);
    ctx.fill();
    if (claw.ext <= 0) continue;
    ctx.strokeStyle = pass ? '#8A93A3' : OUTLINE;
    ctx.lineWidth = 4 + grow;
    for (const side of [-1, 1]) {
      const a1 = base + side * (0.25 + claw.open * 0.7);
      const mx = tx + Math.cos(a1) * 14;
      const my = ty + Math.sin(a1) * 14;
      const a2 = base - side * (0.2 + claw.open * 0.1);
      ctx.beginPath();
      ctx.moveTo(tx, ty);
      ctx.lineTo(mx, my);
      ctx.lineTo(mx + Math.cos(a2) * 10, my + Math.sin(a2) * 10);
      ctx.stroke();
    }
    ctx.fillStyle = pass ? '#6C7482' : OUTLINE;
    ctx.beginPath();
    ctx.arc(tx, ty, 4 + grow / 2, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** The crane cable from its tip down to the hook that grips the sub. */
export function drawHook(ctx: CanvasRenderingContext2D, tipX: number, tipY: number, hx: number, hy: number) {
  ctx.strokeStyle = '#2B3A67';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(tipX, tipY);
  ctx.lineTo(hx, hy);
  ctx.stroke();
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(hx, hy + 3, 3.5, 0, Math.PI * 2);
  ctx.moveTo(hx, hy + 6.5);
  ctx.lineTo(hx, hy + 11);
  ctx.arc(hx + 6, hy + 11, 6, Math.PI, -Math.PI * 0.3, true);
  ctx.stroke();
}
