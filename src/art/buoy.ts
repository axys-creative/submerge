import { rrect } from '../util';

const LAMP_Y = -106;
const PERIOD = 2.4;
const FLASH = 0.5;

/** 0 while dark, rising and falling over each flash. */
const flash = (t: number) => {
  const p = t % PERIOD;
  return p < FLASH ? Math.sin((p / FLASH) * Math.PI) ** 0.6 : 0;
};

const sway = (t: number) => Math.sin(t * 1.7) * 0.05;

function quad(ctx: CanvasRenderingContext2D, color: string, pts: number[]) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(pts[0], pts[1]);
  for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]);
  ctx.closePath();
  ctx.fill();
}

function dome(ctx: CanvasRenderingContext2D, color: string) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(-8, -98);
  ctx.lineTo(-8, -108);
  ctx.arc(0, -108, 8, Math.PI, 0);
  ctx.lineTo(8, -98);
  ctx.closePath();
  ctx.fill();
}

export function drawBuoy(ctx: CanvasRenderingContext2D, t: number) {
  ctx.save();
  ctx.rotate(sway(t));

  ctx.strokeStyle = '#B93538';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-17, -28);
  ctx.lineTo(13, -54);
  ctx.moveTo(17, -28);
  ctx.lineTo(-13, -54);
  ctx.stroke();
  for (const [foot, top, w] of [[-22, -10, 7], [0, 0, 6], [22, 10, 7]]) {
    quad(ctx, '#FF6B6B', [foot - w / 2, -11, top - w / 2, -86, top + w / 2, -86, foot + w / 2, -11]);
    quad(ctx, '#B93538', [foot - w / 2, -11, foot - w * 0.42, -17, foot + w * 0.58, -17, foot + w / 2, -11]);
  }
  quad(ctx, '#B93538', [-14, -86, 14, -86, 14, -83, -14, -83]);

  ctx.fillStyle = '#FF6B6B';
  rrect(ctx, -20, -95, 40, 9, 2);
  ctx.fill();
  ctx.fillStyle = '#D3D3D3';
  ctx.fillRect(-11, -99, 22, 4);
  dome(ctx, '#B93538');
  ctx.fillStyle = '#FF6B6B';
  ctx.beginPath();
  ctx.arc(-3, -108, 2.6, 0, Math.PI * 2);
  ctx.fill();

  const hull = () => {
    ctx.beginPath();
    ctx.moveTo(-31, -12);
    ctx.lineTo(31, -12);
    ctx.lineTo(31, -3);
    ctx.bezierCurveTo(31, 8, 18, 12, 0, 12);
    ctx.bezierCurveTo(-18, 12, -31, 8, -31, -3);
    ctx.closePath();
  };
  ctx.fillStyle = '#D3D3D3';
  hull();
  ctx.fill();
  ctx.save();
  hull();
  ctx.clip();
  ctx.fillStyle = '#979797';
  ctx.beginPath();
  ctx.moveTo(34, -12);
  ctx.lineTo(18, -12);
  ctx.bezierCurveTo(17, 2, 6, 10, -6, 14);
  ctx.lineTo(34, 14);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  ctx.restore();
}

/** The lamp, drawn over the night shading; only a small blink by day. */
export function drawBuoyLamp(ctx: CanvasRenderingContext2D, t: number, night: number) {
  const on = flash(t);
  const lit = Math.max(on * (0.55 + 0.45 * night), 0.3 * night);
  if (lit <= 0) return;
  ctx.save();
  ctx.rotate(sway(t));
  ctx.globalAlpha = lit;
  dome(ctx, '#FF5A4A');
  ctx.fillStyle = '#FFE3D6';
  ctx.beginPath();
  ctx.arc(0, LAMP_Y - 1, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'lighter';
  const halo = (r: number, a: number) => {
    const g = ctx.createRadialGradient(0, LAMP_Y, 0, 0, LAMP_Y, r);
    g.addColorStop(0, `rgba(255,80,60,${a})`);
    g.addColorStop(1, 'rgba(255,80,60,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, LAMP_Y, r, 0, Math.PI * 2);
    ctx.fill();
  };
  halo(16, on * (0.25 + 0.5 * night) + 0.2 * night);
  if (night > 0.05) halo(75, on * 0.5 * night);
  ctx.restore();
}
