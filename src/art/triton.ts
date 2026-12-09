/** The Triton 6600 skin, drawn facing right and centered on the origin. */
export const TRITON_DOME = { x: 17, y: -9, r: 22 };
export const TRITON_LAMP = { x: 64, y: 4 };

const RED_HI = '#FF6A3D';
const RED = '#E8401C';
const RED_LO = '#B52A12';
const RED_DEEP = '#7E1B0C';
const BLACK = '#14161B';

/** One red body shaped like a letter C: a flat stern, a thin top panel reaching over the glass, and a bulging lower hull. */
const TOP = [[-70, -14], [-66, -26], [-30, -36], [13.8, -34.8]];
/** A point along the curved top, from the stern (0) to the peak over the glass (1). */
const topAt = (t: number) => {
  const u = 1 - t;
  const w = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
  return { x: TOP.reduce((n, p, i) => n + p[0] * w[i], 0), y: TOP.reduce((n, p, i) => n + p[1] * w[i], 0) };
};
export const TRITON_HOOK = (() => {
  const p = topAt(0.45);
  return { x: p.x, y: p.y - 7 };
})();

/** One red body shaped like a letter C: a flat stern, a top that curves up from the stern and stops over the middle of the glass, and a bulging lower hull. */
const bodyPath = (ctx: CanvasRenderingContext2D) => {
  const { x, y, r } = TRITON_DOME;
  const rad = (d: number) => (d * Math.PI) / 180;
  const at = (rr: number, a: number): [number, number] => [x + Math.cos(a) * rr, y + Math.sin(a) * rr];
  ctx.beginPath();
  ctx.moveTo(-70, -14);
  ctx.bezierCurveTo(-66, -26, -30, -36, 13.8, -34.8);
  for (let i = 1; i <= 12; i++) {
    const t = i / 12;
    ctx.lineTo(...at(r + 4 - 3 * t, rad(-97 + 27 * t)));
  }
  ctx.lineTo(...at(r, rad(-70)));
  ctx.arc(x, y, r, rad(-70), rad(-140), true);
  ctx.quadraticCurveTo(-6, -21, -6, -17);
  ctx.lineTo(-6, -8);
  ctx.lineTo(40, -8);
  ctx.bezierCurveTo(54, -8, 64, -5, 68, 2);
  ctx.bezierCurveTo(70, 8, 66, 12, 58, 16);
  ctx.bezierCurveTo(44, 25, 24, 28, 0, 28);
  ctx.lineTo(-36, 28);
  ctx.bezierCurveTo(-46, 28, -52, 26, -57, 22);
  ctx.lineTo(-70, 10);
  ctx.closePath();
};

/** The clear acrylic sphere at the front; drawn before the body so the panel and deck frame it. */
export function drawTritonDome(ctx: CanvasRenderingContext2D) {
  const { x, y, r } = TRITON_DOME;
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  const glass = ctx.createRadialGradient(x + 6, y - 6, 2, x, y, r);
  glass.addColorStop(0, 'rgba(235,248,255,0.55)');
  glass.addColorStop(1, 'rgba(140,195,225,0.4)');
  ctx.fillStyle = glass;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, r - 1, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = 'rgba(18,28,42,0.6)';
  ctx.beginPath();
  ctx.arc(x - 13, y - 1, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(10,14,20,0.75)';
  ctx.beginPath();
  ctx.moveTo(x - 5, y + 4);
  ctx.quadraticCurveTo(x - 7, y - 10, x + 3, y - 8);
  ctx.quadraticCurveTo(x + 7, y - 3, x + 9, y + 4);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = 'rgba(255,255,255,0.7)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(x, y, r, Math.PI * 1.7, Math.PI * 2.25);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(x, y, r - 5, Math.PI * 0.1, Math.PI * 0.45);
  ctx.stroke();
  ctx.restore();
}

/** The red body with its side tube, small propeller, bow deck stripes and black fin. */
export function drawTritonBody(ctx: CanvasRenderingContext2D) {
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const grad = ctx.createLinearGradient(0, -36, 0, 28);
  grad.addColorStop(0, RED_HI);
  grad.addColorStop(0.35, RED);
  grad.addColorStop(0.75, RED_LO);
  grad.addColorStop(1, RED_DEEP);
  bodyPath(ctx);
  ctx.fillStyle = grad;
  ctx.fill();

  ctx.save();
  bodyPath(ctx);
  ctx.clip();

  const sheen = ctx.createLinearGradient(-50, 0, 44, 0);
  sheen.addColorStop(0, 'rgba(255,190,150,0)');
  sheen.addColorStop(0.35, 'rgba(255,190,150,0.4)');
  sheen.addColorStop(1, 'rgba(255,190,150,0.05)');
  ctx.fillStyle = sheen;
  ctx.beginPath();
  ctx.moveTo(-56, 12);
  ctx.bezierCurveTo(-30, 6, 20, 6, 58, 10);
  ctx.bezierCurveTo(30, 21, -20, 22, -56, 14);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = 'rgba(255,170,130,0.45)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(-70, 10);
  ctx.lineTo(-57, 22);
  ctx.stroke();

  ctx.strokeStyle = BLACK;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(30, -8);
  ctx.bezierCurveTo(46, -7, 58, -5, 65, 1);
  ctx.moveTo(30, -5.5);
  ctx.bezierCurveTo(46, -4.5, 57, -2.5, 64, 3);
  ctx.stroke();
  ctx.restore();

  ctx.strokeStyle = '#C9CED6';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  const r1 = topAt(0.12);
  ctx.moveTo(r1.x, r1.y + 1);
  ctx.lineTo(r1.x + 3, r1.y - 5);
  ctx.lineTo(r1.x + 11, r1.y - 5);
  const r2 = topAt(0.62);
  ctx.moveTo(r2.x, r2.y + 1);
  ctx.lineTo(r2.x, r2.y - 6);
  ctx.stroke();
  ctx.fillStyle = '#C9CED6';
  ctx.beginPath();
  ctx.arc(r2.x, r2.y - 6, 1.4, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = RED_DEEP;
  ctx.beginPath();
  ctx.roundRect(-64, -14, 68, 12, 6);
  ctx.fill();
  const tube = ctx.createLinearGradient(0, -16, 0, -4);
  tube.addColorStop(0, RED_HI);
  tube.addColorStop(1, RED);
  ctx.fillStyle = tube;
  ctx.beginPath();
  ctx.roundRect(-64, -15, 68, 11, 5.5);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(-58, -12.5);
  ctx.lineTo(-2, -12.5);
  ctx.stroke();

  ctx.fillStyle = BLACK;
  ctx.beginPath();
  ctx.roundRect(-66, 0, 20, 7, 2);
  ctx.fill();
  ctx.fillStyle = RED_LO;
  ctx.fillRect(-56, 0, 3, 7);
  ctx.strokeStyle = BLACK;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-68, -2);
  ctx.lineTo(-68, 9);
  ctx.stroke();

  ctx.strokeStyle = BLACK;
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(-24, 19);
  ctx.quadraticCurveTo(-20, 13, -16, 19);
  ctx.moveTo(-21, 19);
  ctx.quadraticCurveTo(-20, 15, -19, 19);
  ctx.moveTo(-27, 18);
  ctx.quadraticCurveTo(-24, 16, -22, 19);
  ctx.moveTo(-18, 19);
  ctx.quadraticCurveTo(-16, 16, -13, 18);
  ctx.stroke();

  ctx.fillStyle = BLACK;
  ctx.beginPath();
  ctx.roundRect(-4, -10.5, 48, 3.5, 1.5);
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(50, -7);
  ctx.lineTo(55, -19);
  ctx.lineTo(60, -19);
  ctx.lineTo(63, -2);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.3)';
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(55.5, -18);
  ctx.lineTo(51.5, -7.5);
  ctx.stroke();
  ctx.restore();
}
