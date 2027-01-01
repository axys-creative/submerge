/** The Triton 6600 skin, traced from a flat side view in that picture's own pixels, facing right. */
const K = 0.125;
const OX = 655;
const OY = 430;
const local = (x: number, y: number) => ({ x: (x - OX) * K, y: (y - OY) * K });

export const TRITON_EYE = local(800, 300);
const HULL_LIGHTS: [number, number][] = [[505, 608], [1152, 606]];
export const TRITON_HULL_LIGHTS = HULL_LIGHTS.map(([x, y]) => local(x, y));
export const TRITON_LAMP = TRITON_HULL_LIGHTS[1];
export const TRITON_REAR_LAMP = local(130, 555);
export const TRITON_HOOK = local(470, 118);

const DOME = { x: 680, y: 418, r: 290 };
const BLACK = '#121317';
const TAU = Math.PI * 2;

function inPicture(ctx: CanvasRenderingContext2D, draw: () => void) {
  ctx.save();
  ctx.scale(K, K);
  ctx.translate(-OX, -OY);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  draw();
  ctx.restore();
}

const circle = (ctx: CanvasRenderingContext2D, x: number, y: number, r: number, fill: string | CanvasGradient) => {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
};

const box = (ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number, fill: string) => {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
};

const line = (ctx: CanvasRenderingContext2D, color: string, width: number, path: () => void) => {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  path();
  ctx.stroke();
};

const metal = (ctx: CanvasRenderingContext2D, y0: number, y1: number, stops: [number, string][]) => {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  stops.forEach(([at, color]) => g.addColorStop(at, color));
  return g;
};

/** The frosted sphere, in the other subs' glass; the hull is drawn over its lower half. */
export function drawTritonDome(ctx: CanvasRenderingContext2D, shine: number, light: number) {
  inPicture(ctx, () => {
    const { x, y, r } = DOME;
    ctx.beginPath();
    ctx.rect(x - r - 10, y - r - 10, r * 2 + 20, 460 - (y - r - 10));
    ctx.clip();
    circle(ctx, x, y, r, '#A8E1F2');
    line(ctx, '#4A4E55', 32, () => ctx.arc(x, y, r - 16, 0, TAU));

    if (shine <= 0) return;
    // Squeezed into the part of the sphere the hull leaves showing.
    const at = -1.05 + (Math.atan2(Math.sin(light), Math.cos(light)) + Math.PI / 2) * 0.45;
    line(ctx, `rgba(255,255,255,${0.8 * shine})`, 20, () => ctx.arc(x, y, r * 0.7, at - 0.42, at + 0.42));
  });
}

function lowerHull(ctx: CanvasRenderingContext2D) {
  const path = () => {
    ctx.beginPath();
    ctx.moveTo(118, 494);
    ctx.bezierCurveTo(150, 466, 220, 448, 320, 446);
    ctx.lineTo(900, 444);
    ctx.bezierCurveTo(1000, 452, 1100, 466, 1170, 486);
    ctx.bezierCurveTo(1198, 494, 1210, 505, 1208, 528);
    ctx.lineTo(1206, 592);
    ctx.bezierCurveTo(1200, 630, 1188, 660, 1155, 668);
    ctx.bezierCurveTo(1060, 688, 960, 689, 880, 689);
    ctx.bezierCurveTo(680, 696, 440, 696, 300, 678);
    ctx.bezierCurveTo(195, 664, 122, 628, 118, 545);
    ctx.closePath();
  };
  path();
  ctx.fillStyle = metal(ctx, 445, 695, [[0, '#D5D9DD'], [0.18, '#A4A9AE'], [0.55, '#787C82'], [1, '#43464B']]);
  ctx.fill();

  ctx.save();
  path();
  ctx.clip();
  const side = ctx.createLinearGradient(118, 0, 1208, 0);
  side.addColorStop(0, 'rgba(20,22,26,0.55)');
  side.addColorStop(0.2, 'rgba(20,22,26,0)');
  side.addColorStop(0.55, 'rgba(255,255,255,0.16)');
  side.addColorStop(1, 'rgba(20,22,26,0.25)');
  ctx.fillStyle = side;
  ctx.fillRect(100, 440, 1120, 260);

  // Rows of the perforated panel: height, first and last x, spacing, hole radius.
  const holes = [[464, 585, 1190, 14, 6], [477, 592, 1188, 14, 6], [491, 585, 1190, 17, 5.5], [505, 678, 1180, 22, 5.5], [520, 690, 1170, 27, 5.5], [536, 800, 1140, 29, 5], [552, 855, 1110, 40, 5]];
  holes.forEach(([y, from, to, step, r]) => {
    for (let x = from; x <= to; x += step) circle(ctx, x, y + Math.max(0, x - 900) * 0.11, r, '#26282D');
  });

  line(ctx, 'rgba(255,255,255,0.85)', 8, () => {
    ctx.moveTo(122, 496);
    ctx.bezierCurveTo(153, 470, 222, 453, 320, 451);
    ctx.lineTo(900, 449);
    ctx.bezierCurveTo(1000, 456, 1100, 470, 1180, 494);
  });
  ctx.restore();
}

const whiteLight = (ctx: CanvasRenderingContext2D, x: number, y: number) => {
  box(ctx, x - 21, y - 29, 42, 58, 10, BLACK);
  box(ctx, x - 11, y - 20, 22, 40, 5, '#B9C2C9');
};

/** The two hull lights switched on; drawn over the darkness. */
export function drawTritonLamps(ctx: CanvasRenderingContext2D, on: number) {
  if (on <= 0.01) return;
  inPicture(ctx, () => {
    ctx.globalAlpha *= on;
    HULL_LIGHTS.forEach(([x, y]) => {
      const halo = ctx.createRadialGradient(x, y, 0, x, y, 90);
      halo.addColorStop(0, 'rgba(255,244,208,0.6)');
      halo.addColorStop(1, 'rgba(255,244,208,0)');
      ctx.globalCompositeOperation = 'lighter';
      circle(ctx, x, y, 90, halo);
      ctx.globalCompositeOperation = 'source-over';
      box(ctx, x - 11, y - 20, 22, 40, 5, '#FFF9E8');
    });
  });
}

function topThruster(ctx: CanvasRenderingContext2D, spin: number) {
  circle(ctx, 509, 310, 50, '#3A3D43');
  ctx.fillStyle = '#8B9096';
  for (let i = 0; i < 3; i++) {
    const a = spin + (i * TAU) / 3;
    ctx.beginPath();
    ctx.ellipse(509 + Math.cos(a) * 21, 310 + Math.sin(a) * 21, 22, 10, a + 0.5, 0, TAU);
    ctx.fill();
  }
  line(ctx, BLACK, 15, () => ctx.arc(509, 310, 47, 0, TAU));
  line(ctx, 'rgba(255,255,255,0.4)', 4, () => ctx.arc(509, 310, 51, 3.6, 4.9));
  circle(ctx, 509, 308, 17, BLACK);
  box(ctx, 490, 314, 38, 66, 9, BLACK);
  box(ctx, 487, 322, 44, 10, 3, '#9BA0A6');
  box(ctx, 487, 364, 44, 8, 3, '#55595F');
}

function sternThruster(ctx: CanvasRenderingContext2D, spin: number) {
  box(ctx, 195, 403, 62, 46, 9, BLACK);
  box(ctx, 212, 400, 10, 52, 3, '#8B9096');
  box(ctx, 238, 405, 7, 42, 3, '#55595F');
  ctx.fillStyle = BLACK;
  ctx.beginPath();
  ctx.moveTo(148, 381);
  ctx.bezierCurveTo(178, 376, 200, 392, 200, 425);
  ctx.bezierCurveTo(200, 460, 180, 477, 150, 470);
  ctx.bezierCurveTo(138, 445, 137, 405, 148, 381);
  ctx.fill();
  for (let i = 0; i < 3; i++) {
    const a = spin + (i * TAU) / 3;
    if (Math.cos(a) < 0) continue;
    box(ctx, 146, 421 + Math.sin(a) * 34, 24, 8 * Math.cos(a), 3, '#4A4E55');
  }
}

function emblem(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, flip: boolean) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip ? -size : size, size);
  line(ctx, '#23252B', 5, () => {
    ctx.moveTo(-36, -8);
    ctx.quadraticCurveTo(-20, 2, 0, -2);
    ctx.quadraticCurveTo(20, 2, 36, -8);
    ctx.moveTo(-14, -17);
    ctx.quadraticCurveTo(-12, -6, 0, -6);
    ctx.quadraticCurveTo(12, -6, 14, -17);
    ctx.moveTo(0, -22);
    ctx.lineTo(0, -4);
  });
  ctx.fillStyle = '#23252B';
  ctx.font = '26px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText('TRITON', 0, 25);
  ctx.restore();
}

function upperDeck(ctx: CanvasRenderingContext2D, flip: boolean) {
  line(ctx, '#3D4046', 7, () => {
    ctx.moveTo(536, 150);
    ctx.lineTo(536, 60);
    ctx.moveTo(547, 160);
    ctx.lineTo(547, 35);
  });
  box(ctx, 530, 120, 24, 12, 3, '#6B7077');
  box(ctx, 542, 68, 10, 12, 2, '#D8322A');

  ctx.fillStyle = BLACK;
  ctx.beginPath();
  ctx.moveTo(345, 119);
  ctx.lineTo(638, 116);
  ctx.quadraticCurveTo(642, 128, 622, 132);
  ctx.lineTo(560, 152);
  ctx.lineTo(400, 182);
  ctx.lineTo(384, 140);
  ctx.lineTo(346, 131);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = metal(ctx, 150, 295, [[0, '#DDE0E3'], [0.4, '#A9AEB3'], [1, '#80858B']]);
  ctx.beginPath();
  ctx.moveTo(143, 292);
  ctx.lineTo(146, 274);
  ctx.quadraticCurveTo(160, 266, 185, 268);
  ctx.lineTo(400, 179);
  ctx.lineTo(572, 148);
  ctx.lineTo(505, 238);
  ctx.lineTo(485, 292);
  ctx.closePath();
  ctx.fill();
  line(ctx, '#C9CDD2', 7, () => ctx.arc(172, 261, 9, 0, TAU));

  ctx.fillStyle = BLACK;
  ctx.beginPath();
  ctx.moveTo(463, 286);
  ctx.bezierCurveTo(482, 228, 540, 168, 598, 140);
  ctx.quadraticCurveTo(622, 134, 625, 152);
  ctx.lineTo(617, 184);
  ctx.lineTo(646, 182);
  ctx.lineTo(640, 197);
  ctx.lineTo(600, 205);
  ctx.bezierCurveTo(562, 232, 535, 258, 522, 290);
  ctx.closePath();
  ctx.fill();
  line(ctx, 'rgba(255,255,255,0.75)', 5, () => {
    ctx.moveTo(505, 232);
    ctx.bezierCurveTo(540, 192, 580, 162, 612, 150);
  });
  [[508, 213], [519, 205], [514, 224], [525, 216], [505, 225]].forEach(([x, y]) => circle(ctx, x, y, 4, '#AEB3B8'));

  emblem(ctx, 395, 234, 1.08, flip);
}

function sidePod(ctx: CanvasRenderingContext2D, flip: boolean) {
  ctx.fillStyle = metal(ctx, 286, 388, [[0, '#F1F3F5'], [0.3, '#B9BEC3'], [0.72, '#777C82'], [1, '#B4B8BD']]);
  ctx.beginPath();
  ctx.moveTo(102, 312);
  ctx.quadraticCurveTo(102, 290, 130, 289);
  ctx.lineTo(450, 284);
  ctx.lineTo(565, 294);
  ctx.lineTo(640, 299);
  ctx.lineTo(640, 368);
  ctx.quadraticCurveTo(636, 386, 610, 387);
  ctx.lineTo(462, 388);
  ctx.lineTo(446, 382);
  ctx.lineTo(122, 383);
  ctx.quadraticCurveTo(102, 381, 102, 360);
  ctx.closePath();
  ctx.fill();

  box(ctx, 108, 285, 345, 12, 5, '#2C2F34');
  for (let x = 118; x < 448; x += 14) circle(ctx, x, 291, 3, '#73787F');
  line(ctx, 'rgba(30,32,36,0.45)', 5, () => {
    ctx.moveTo(447, 298);
    ctx.lineTo(447, 380);
  });
  line(ctx, 'rgba(255,255,255,0.8)', 7, () => {
    ctx.moveTo(115, 305);
    ctx.lineTo(440, 301);
  });
  circle(ctx, 160, 281, 11, '#3D4046');
  line(ctx, '#C9CDD2', 6, () => ctx.arc(172, 261, 9, 0.2, 2.9));

  emblem(ctx, 606, 335, 0.82, flip);
}

/** The silver pontoon, cockpit sill, side pod, fairing, thrusters, antennas and hull lights. */
export function drawTritonBody(ctx: CanvasRenderingContext2D, spin: number, flip: boolean) {
  inPicture(ctx, () => {
    ctx.fillStyle = metal(ctx, 365, 450, [[0, '#55595F'], [0.5, '#8D9298'], [1, '#6C7177']]);
    ctx.beginPath();
    ctx.moveTo(116, 362);
    ctx.lineTo(570, 370);
    ctx.lineTo(570, 450);
    ctx.lineTo(320, 452);
    ctx.lineTo(116, 500);
    ctx.closePath();
    ctx.fill();

    upperDeck(ctx, flip);
    sternThruster(ctx, spin);
    box(ctx, 270, 670, 78, 22, 8, BLACK);
    lowerHull(ctx);
    sidePod(ctx, flip);
    topThruster(ctx, spin);

    [[1062, 455], [1142, 473]].forEach(([x, y]) => {
      line(ctx, '#3D4046', 6, () => ctx.arc(x, y - 3, 7, 0, TAU));
    });
    whiteLight(ctx, 505, 608);
    whiteLight(ctx, 1152, 606);
    box(ctx, 1200, 572, 12, 38, 5, '#C9CDD2');
  });
}
