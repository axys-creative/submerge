import { mixColor, rrect } from '../util';

/** Px per unit of the reference drawing the topside is laid out in. */
const S = 4.4;
const MID = 307.5;
const SEA = 425;
const LEGS_ART = [145.5, 306, 466];

export const RIG_LEGS = LEGS_ART.map((x) => Math.round((x - MID) * S));
export const RIG_RISER = Math.round((393 - MID) * S);
export const RIG_GUARD_BOTTOM = 5000;
/** Height of the wellhead's middle above the sea floor. */
export const RIG_BIT_HEIGHT = 75;
/** Lamp depths on the riser guard, one every 50 m down to the guard's end. */
export const RIG_LAMPS = Array.from({ length: 15 }, (_, i) => (i + 1) * 500);
/** How far the rig reaches to either side of its center, moorings included. */
export const RIG_REACH = 3600;
const GUARD_HALF = 55;
const LEG_HALF = 136;
const BRACE = 220;
const PONTOON_TOP = 250;
const MOORINGS = [-3400, -2500, 2500, 3400];

const bob = (t: number) => Math.sin(t * 0.9) * 3;

export interface RigOpts {
  t: number;
  night: number;
  /** Sea floor y at an x offset from the rig's center. */
  floorAt: (dx: number) => number;
  /** Visible world y range, relative to the waterline. */
  top: number;
  bottom: number;
  /** Deep water color the steel fades into. */
  deep: string;
}

/** A floating oil rig: legs over a pontoon, a riser down to the sea floor and mooring lines to anchors, with a many-decked platform standing high above the water. The origin is the rig's center on the waterline. */
export function drawRig(ctx: CanvasRenderingContext2D, o: RigOpts) {
  const { t, night, floorAt, top, bottom, deep } = o;
  const d = (c: string) => (night > 0 ? mixColor(c, '#0B1430', night * 0.55) : c);
  ctx.save();
  ctx.translate(0, bob(t));
  ctx.lineJoin = 'round';
  ctx.lineCap = 'butt';

  const steel = ctx.createLinearGradient(0, 0, 0, 3000);
  steel.addColorStop(0, d('#6E7885'));
  steel.addColorStop(1, mixColor('#6E7885', deep, 0.85));
  const dark = ctx.createLinearGradient(0, 0, 0, 3000);
  dark.addColorStop(0, d('#3E4654'));
  dark.addColorStop(1, mixColor('#3E4654', deep, 0.9));

  if (bottom > 0) {
    for (const cx of RIG_LEGS) {
      const from = Math.max(0, top - BRACE);
      const to = Math.min(PONTOON_TOP, bottom + BRACE);
      if (to <= from) continue;
      ctx.fillStyle = steel;
      for (const dx of [-LEG_HALF, 0, LEG_HALF]) ctx.fillRect(cx + dx - 15, from, 30, to - from);
      ctx.strokeStyle = steel;
      ctx.lineWidth = 14;
      ctx.beginPath();
      for (let y = 0; y < PONTOON_TOP; y += BRACE) {
        const y1 = Math.min(y + BRACE, PONTOON_TOP);
        for (const x0 of [cx - LEG_HALF, cx]) {
          ctx.moveTo(x0, y);
          ctx.lineTo(x0 + LEG_HALF, y1);
          ctx.moveTo(x0 + LEG_HALF, y);
          ctx.lineTo(x0, y1);
        }
        ctx.moveTo(cx - LEG_HALF, y1);
        ctx.lineTo(cx + LEG_HALF, y1);
      }
      ctx.stroke();
    }

    ctx.fillStyle = dark;
    rrect(ctx, RIG_LEGS[0] - 230, PONTOON_TOP, RIG_LEGS[2] - RIG_LEGS[0] + 460, 150, 70);
    ctx.fill();
    ctx.fillStyle = steel;
    ctx.fillRect(RIG_LEGS[0] - 180, PONTOON_TOP + 55, RIG_LEGS[2] - RIG_LEGS[0] + 360, 24);

    ctx.strokeStyle = dark;
    ctx.lineWidth = 9;
    ctx.beginPath();
    for (const dx of MOORINGS) {
      const sx = dx < 0 ? RIG_LEGS[0] - 170 : RIG_LEGS[2] + 170;
      ctx.moveTo(sx, PONTOON_TOP + 120);
      ctx.lineTo(dx, floorAt(dx));
    }
    ctx.stroke();
    ctx.fillStyle = dark;
    for (const dx of MOORINGS) ctx.fillRect(dx - 45, floorAt(dx) - 30, 90, 40);

    const rb = floorAt(RIG_RISER) + 12;
    ctx.fillStyle = dark;
    ctx.fillRect(RIG_RISER - 31, 0, 62, rb);
    ctx.fillStyle = steel;
    for (let y = Math.ceil(Math.max(0, top - 20) / 300) * 300; y < Math.min(rb - 140, bottom + 20); y += 300) {
      ctx.fillRect(RIG_RISER - 40, y, 80, 18);
    }
    const gTop = Math.max(0, top - 20);
    const gBottom = Math.min(RIG_GUARD_BOTTOM, bottom + 20);
    if (gBottom > gTop) {
      ctx.fillStyle = steel;
      ctx.fillRect(RIG_RISER - GUARD_HALF - 7, gTop, 14, gBottom - gTop);
      ctx.fillRect(RIG_RISER + GUARD_HALF - 7, gTop, 14, gBottom - gTop);
      for (let y = Math.ceil(gTop / 125) * 125; y <= gBottom; y += 125) ctx.fillRect(RIG_RISER - GUARD_HALF - 7, y - 7, GUARD_HALF * 2 + 14, 14);
      if (gBottom >= RIG_GUARD_BOTTOM) ctx.fillRect(RIG_RISER - GUARD_HALF - 7, RIG_GUARD_BOTTOM - 7, GUARD_HALF * 2 + 14, 20);
    }
    for (const ly of RIG_LAMPS) {
      if (ly < top - 200 || ly > bottom + 200) continue;
      const glow = ctx.createRadialGradient(RIG_RISER, ly, 2, RIG_RISER, ly, 150);
      glow.addColorStop(0, 'rgba(255,226,140,0.5)');
      glow.addColorStop(1, 'rgba(255,226,140,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(RIG_RISER - 150, ly - 150, 300, 300);
      ctx.fillStyle = '#FFE08A';
      rrect(ctx, RIG_RISER - 22, ly - 12, 44, 24, 7);
      ctx.fill();
    }
    ctx.fillStyle = steel;
    rrect(ctx, RIG_RISER - 52, rb - 150, 104, 150, 10);
    ctx.fill();
    ctx.fillStyle = dark;
    ctx.fillRect(RIG_RISER - 60, rb - 110, 120, 16);
    ctx.fillRect(RIG_RISER - 60, rb - 60, 120, 16);
    ctx.fillStyle = '#E8603C';
    ctx.globalAlpha = 0.55;
    ctx.fillRect(RIG_RISER - 34, rb - 142, 68, 22);
    ctx.globalAlpha = 1;
  }

  if (top < 20) {
    ctx.scale(S, S);
    ctx.translate(-MID, -SEA);
    drawTopside(ctx, t, night, d);
  }
  ctx.restore();
}

/** The underwater structure as line work, for the sonar to light up. The caller sets the stroke and places the origin like `drawRig`. */
export function strokeRigOutline(ctx: CanvasRenderingContext2D, floorAt: (dx: number) => number) {
  const bit = floorAt(RIG_RISER) + 12;
  const line = (x0: number, y0: number, x1: number, y1: number) => {
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
  };
  ctx.beginPath();
  for (const cx of RIG_LEGS) for (const dx of [-LEG_HALF, LEG_HALF]) line(cx + dx, 0, cx + dx, PONTOON_TOP);
  ctx.roundRect(RIG_LEGS[0] - 230, PONTOON_TOP, RIG_LEGS[2] - RIG_LEGS[0] + 460, 150, 70);
  for (const dx of MOORINGS) {
    line(dx < 0 ? RIG_LEGS[0] - 170 : RIG_LEGS[2] + 170, PONTOON_TOP + 120, dx, floorAt(dx));
    ctx.rect(dx - 45, floorAt(dx) - 30, 90, 40);
  }
  for (const dx of [-31, 31]) line(RIG_RISER + dx, PONTOON_TOP + 150, RIG_RISER + dx, bit - 150);
  for (const dx of [-GUARD_HALF, GUARD_HALF]) line(RIG_RISER + dx, PONTOON_TOP + 150, RIG_RISER + dx, RIG_GUARD_BOTTOM);
  for (let y = 500; y <= RIG_GUARD_BOTTOM; y += 125) line(RIG_RISER - GUARD_HALF, y, RIG_RISER + GUARD_HALF, y);
  ctx.roundRect(RIG_RISER - 52, bit - 150, 104, 150, 10);
  ctx.rect(RIG_RISER - 60, bit - 110, 120, 16);
  ctx.rect(RIG_RISER - 60, bit - 60, 120, 16);
  ctx.stroke();
}

type Pt = [number, number];

/** The above-water platform, in the reference drawing's own units: x 60 to 585, the sea at y 425. */
function drawTopside(ctx: CanvasRenderingContext2D, t: number, night: number, d: (c: string) => string) {
  const red = d('#F1532A');
  const redDark = d('#C9431F');
  const white = d('#DCE3E8');
  const grey = d('#A9B7BE');
  const greyDark = d('#84969E');
  const steel = d('#697A83');
  const dark = d('#414D55');
  const yellow = d('#FDBB3F');
  const orange = d('#F8981D');
  const blue = d('#009BDF');
  const blueDark = d('#0781BE');
  const teal = d('#0B4F57');
  const glass = night > 0.05 ? mixColor('#58315A', '#FFD36B', night) : '#58315A';

  const box = (x: number, y: number, w: number, h: number, c: string) => {
    ctx.fillStyle = c;
    ctx.fillRect(x, y, w, h);
  };
  const lines = (c: string, width: number, segs: [number, number, number, number][]) => {
    ctx.strokeStyle = c;
    ctx.lineWidth = width;
    ctx.beginPath();
    for (const [x0, y0, x1, y1] of segs) {
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1);
    }
    ctx.stroke();
  };
  const poly = (c: string, pts: Pt[]) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.closePath();
    ctx.fill();
  };
  /** A box girder: two posts crossed in every cell. */
  const lattice = (x0: number, x1: number, y0: number, y1: number, cells: number, c: string, width: number) => {
    const h = (y1 - y0) / cells;
    const segs: [number, number, number, number][] = [
      [x0, y0, x0, y1],
      [x1, y0, x1, y1],
      [x0, y0, x1, y0],
    ];
    for (let i = 0; i < cells; i++) {
      const a = y0 + i * h;
      segs.push([x0, a, x1, a + h], [x1, a, x0, a + h], [x0, a + h, x1, a + h]);
    }
    lines(c, width, segs);
  };
  const tank = (x: number, y: number, w: number, h: number, c: string, shade: string) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, [w / 2, w / 2, 0, 0]);
    ctx.fill();
    box(x + w * 0.68, y + w * 0.4, w * 0.18, h - w * 0.4, shade);
  };
  const rail = (x0: number, x1: number, y: number, h: number, c: string) => {
    const segs: [number, number, number, number][] = [
      [x0, y - h, x1, y - h],
      [x0, y - h / 2, x1, y - h / 2],
    ];
    for (let x = x0; x <= x1; x += 6) segs.push([x, y - h, x, y]);
    lines(c, 0.7, segs);
  };

  // Legs, standing in the sea
  lines(dark, 3, [[180, 356.5, 272, 356.5]]);
  for (let x = 196; x <= 210; x += 3.5) box(x, 345, 1.6, 15, dark);
  for (const cx of LEGS_ART) {
    const l = cx - 31;
    const r = cx + 31;
    const segs: [number, number, number, number][] = [];
    for (const [y0, y1] of [[346, 366], [366, 391], [391, 415], [415, 432]]) {
      for (const x of [l, cx]) segs.push([x, y0, x + 31, y1], [x + 31, y0, x, y1]);
      segs.push([l, y1, r, y1]);
    }
    lines(steel, 3, segs);
    for (const x of [l, cx, r]) box(x - 3.4, 345, 6.8, 87, steel);
  }
  box(386, 345, 14, 87, dark);
  box(404, 345, 4, 87, dark);
  for (let y = 354; y < 425; y += 11) box(399, y, 6, 2, dark);

  // Flare tower
  box(134, 100, 23, 140, dark);
  lattice(114.5, 176.5, 114, 240, 6, steel, 2.6);
  for (const x of [114.5, 145.5, 176.5]) box(x - 3.4, 114, 6.8, 126, steel);
  box(107, 108, 78, 7, white);
  rail(107, 185, 108, 7, yellow);
  box(134, 76, 23, 32, dark);
  box(133, 70, 25, 6, greyDark);
  rail(133, 185, 108, 6, yellow);

  drawFlame(ctx, t, night);

  // Pipe run behind the towers
  box(180, 194, 150, 4, dark);

  // Red scrubber towers
  for (const x of [172, 201]) {
    box(x + 8, 149, 8, 91, grey);
    box(x + 8, 172, 8, 18, teal);
    lattice(x, x + 23, 160, 240, 4, red, 2.2);
  }

  // Crane mast and boom
  lines(steel, 3.2, [[251, 155, 265, 107], [266, 107, 266, 155], [256, 139, 266, 139]]);
  lines(steel, 2.4, [[268, 183, 402, 60]]);
  const rungs: [number, number, number, number][] = [];
  for (let i = 0; i <= 8; i++) {
    const k = i / 8;
    rungs.push([266 + 133 * k, 171 - 114 * k, 272 + 133 * k, 194 - 131 * k]);
  }
  lines(red, 2.6, rungs);
  lines(red, 3.6, [[266, 171, 399, 57], [272, 194, 405, 63]]);
  box(249, 160, 20, 85, grey);
  box(247, 154, 24, 7, red);
  const hook = Math.sin(t * 0.8) * 3;
  lines(dark, 0.9, [[402, 61, 402 + hook, 146]]);
  box(398 + hook, 146, 8, 6, yellow);
  lines(dark, 1.4, [[402 + hook, 152, 402 + hook, 156]]);
  box(391 + hook, 156, 22, 12, blueDark);
  lines(dark, 0.7, [[402 + hook, 152, 392 + hook, 156], [402 + hook, 152, 412 + hook, 156]]);

  // Twin stacks in white frames
  for (const x of [363, 395]) {
    box(x + 7, 149, 9, 91, grey);
    for (const y of [168, 188, 208]) poly(redDark, [[x + 11.5, y - 6], [x + 16, y + 3], [x + 11.5, y + 9], [x + 7, y + 3]]);
    lattice(x, x + 22, 160, 240, 4, white, 1.8);
  }

  // Second column and its blue vessels
  box(322, 188, 22, 52, grey);
  box(331, 190, 3, 50, dark);
  box(337, 190, 3, 50, dark);
  box(320, 183, 25, 7, red);
  tank(349, 194, 19, 46, blue, blueDark);
  tank(374, 194, 19, 46, blue, blueDark);

  // Pipe racks along the top deck
  for (const x of [297, 307, 317]) box(x - 1, 208, 2.4, 30, yellow);
  box(270, 218, 222, 2.2, white);
  box(270, 227, 222, 2, yellow);
  const zig: [number, number, number, number][] = [];
  for (const [a, b] of [[276, 318], [396, 417], [440, 466]]) {
    for (let x = a; x < b; x += 10) zig.push([x, 220, x + 5, 229], [x + 5, 229, x + 10, 220]);
  }
  lines(red, 1.6, zig);
  rail(292, 487, 220, 5, white);
  poly(white, [[417, 229], [487, 229], [493, 236], [417, 236]]);
  for (const x of [423, 433, 445, 453, 459]) box(x, 224, 3, 14, orange);

  // White silos and yellow pipework
  tank(106, 183, 21, 55, white, grey);
  tank(134, 183, 21, 55, white, grey);
  for (const y of [201, 218]) {
    box(106, y, 21, 2.5, grey);
    box(134, y, 21, 2.5, grey);
  }
  lines(yellow, 2.4, [
    [103, 238, 103, 180], [103, 180, 117, 180], [117, 180, 117, 187],
    [131, 238, 131, 180], [131, 180, 145, 180], [145, 180, 145, 187],
    [72, 235, 84, 235], [84, 235, 90, 226], [90, 226, 106, 226],
    [80, 239, 96, 239], [96, 239, 101, 231], [101, 231, 240, 231],
    [160, 214, 246, 214], [166, 214, 166, 238],
  ]);

  // Top deck slab
  box(64, 237, 206, 8, white);
  box(64, 243, 206, 2, grey);
  rail(64, 245, 237, 6, yellow);

  // Process level
  box(93, 245, 153, 48, grey);
  box(93, 245, 153, 14, greyDark);
  box(228, 249, 18, 4, dark);
  box(228, 267, 18, 4, dark);
  box(228, 280, 18, 4, dark);
  box(240, 245, 6, 38, teal);
  box(128, 266, 50, 5, redDark);
  for (const x of [114, 145, 175]) {
    box(x, 245, 14, 48, red);
    box(x, 245, 14, 5, redDark);
  }
  box(202, 245, 5, 48, white);
  box(211, 245, 5, 48, white);
  for (const x of [68, 84, 100]) tank(x, 262, 13, 31, blue, blueDark);
  for (const x of [216, 227, 237]) box(x, 282, 8, 11, red);
  for (const y of [276, 282, 288]) box(84, y, 162, 1.6, white);

  // Accommodation block
  box(272, 237, 180, 57, grey);
  for (const y of WINDOW_ROWS) {
    box(272, y - 2, 180, 14, white);
    drawWindows(ctx, y, glass);
  }
  for (const y of [237, 258, 277]) {
    box(272, y, 180, 8, white);
    box(272, y + 6, 180, 2, grey);
  }
  for (let x = 324; x < 424; x += 10.5) box(x, 285, 6, 9, red);
  box(451, 230, 3, 63, orange);
  box(457, 230, 3, 63, orange);

  // Red drill column rising through the decks
  box(246, 215, 26, 79, red);
  box(246, 215, 26, 7, redDark);

  // Main walkway
  box(64, 293, 518, 9, white);
  box(64, 296, 518, 1.5, grey);
  for (let x = 74; x < 575; x += 13) box(x, 299, 6, 3, greyDark);
  rail(64, 114, 293, 7, white);
  rail(456, 582, 293, 7, white);

  // Hull
  box(83, 302, 449, 36, red);
  box(83, 302, 449, 10, redDark);
  poly(redDark, [[83, 312], [65, 344], [65, 352], [83, 352]]);
  poly(redDark, [[532, 312], [550, 344], [550, 352], [532, 352]]);
  for (const [x0, n] of [[103, 2], [155, 6], [294, 12], [342, 9], [481, 4]]) {
    ctx.fillStyle = redDark;
    ctx.beginPath();
    for (let i = 0; i < n; i++) ctx.roundRect(x0 + i * 9, 319, 5, 19, [2.5, 2.5, 0, 0]);
    ctx.fill();
  }
  for (const x of [122, 223, 263, 425, 453]) {
    box(x, 302, 20, 36, red);
    box(x, 302, 20, 10, redDark);
    lattice(x + 1, x + 19, 303, 337, 2, white, 1.8);
  }
  box(93, 337.5, 428, 8.5, grey);
  box(93, 343, 428, 3, greyDark);

  drawBeacons(ctx, t, night);
}

const WINDOW_ROWS = [247, 266];

const WINDOW_X0 = 275;
const WINDOW_STEP = 7.8;
const WINDOW_COUNT = 23;
const ROOM_SIZE = 2;
const DARK_ROOMS = [[1, 4, 8], [2, 6, 10]];
const ROOM_PERIOD = 20;
const SHADOW_SCALE = 0.77;
const SHADOWS = [
  { row: 0, from: 0, to: 14, period: 17, walk: 7, phase: 2 },
  { row: 1, from: 20, to: 6, period: 23, walk: 8, phase: 11 },
  { row: 0, from: 12, to: 22, period: 29, walk: 9, phase: 19 },
];

/** Rooms of two window columns, grouped separately on each row; some stay dark, others flip every 20 s. */
function roomLit(room: number, row: number, t: number) {
  if (DARK_ROOMS[row].includes(room)) return false;
  const n = Math.floor((t + room * 4.3 + row * 9.1) / ROOM_PERIOD);
  return (room + row) % 2 === 0 ? n % 2 === 0 : n % 3 !== 0;
}

function windowX(i: number) {
  return WINDOW_X0 + i * WINDOW_STEP;
}

function drawWindows(ctx: CanvasRenderingContext2D, y: number, color: string, row?: number, t = 0) {
  ctx.fillStyle = color;
  for (let i = 0; i < WINDOW_COUNT; i++) {
    if (row !== undefined && !roomLit(Math.floor(i / ROOM_SIZE), row, t)) continue;
    ctx.fillRect(windowX(i), y, 4, 10);
  }
}

function drawDarkWindows(ctx: CanvasRenderingContext2D, y: number, row: number, t: number) {
  ctx.fillStyle = '#1E1024';
  for (let i = 0; i < WINDOW_COUNT; i++) {
    if (!roomLit(Math.floor(i / ROOM_SIZE), row, t)) ctx.fillRect(windowX(i), y, 4, 10);
  }
}

/** Dim silhouettes crossing the lit windows now and then. */
function drawShadows(ctx: CanvasRenderingContext2D, t: number) {
  ctx.save();
  ctx.beginPath();
  WINDOW_ROWS.forEach((y, row) => {
    for (let i = 0; i < WINDOW_COUNT; i++) {
      if (roomLit(Math.floor(i / ROOM_SIZE), row, t)) ctx.rect(windowX(i), y, 4, 10);
    }
  });
  ctx.clip();
  for (const sh of SHADOWS) {
    const k = ((t + sh.phase) % sh.period) / sh.walk;
    if (k >= 1) continue;
    const x = windowX(sh.from) + (windowX(sh.to) - windowX(sh.from)) * k;
    const y = WINDOW_ROWS[sh.row] + Math.sin(k * 40) * 0.25;
    const fade = Math.min(1, k * 6, (1 - k) * 6);
    ctx.save();
    ctx.translate(x, y + 11);
    ctx.scale(SHADOW_SCALE, SHADOW_SCALE);
    ctx.fillStyle = `rgba(70,40,10,${0.13 * fade})`;
    ctx.beginPath();
    ctx.ellipse(0, -3.5, 3.2, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = `rgba(70,40,10,${0.2 * fade})`;
    ctx.beginPath();
    ctx.arc(0, -7.8, 1.5, 0, Math.PI * 2);
    ctx.ellipse(0, -3, 2, 3.6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

function halo(ctx: CanvasRenderingContext2D, x: number, y: number, color: string, r: number, a: number) {
  const glow = ctx.createRadialGradient(x, y, 0, x, y, r);
  glow.addColorStop(0, `rgba(${color},${a})`);
  glow.addColorStop(1, `rgba(${color},0)`);
  ctx.fillStyle = glow;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

function drawFlame(ctx: CanvasRenderingContext2D, t: number, night: number) {
  const sway = Math.sin(t * 7) * 2.5 + Math.sin(t * 13) * 1.2;
  const lick = Math.sin(t * 9 + 1) * 3;
  if (night > 0.05) halo(ctx, 142, 45, '255,160,60', 130, 0.55 * night);
  ctx.fillStyle = '#F47B20';
  ctx.beginPath();
  ctx.moveTo(137, 70);
  ctx.bezierCurveTo(128, 60, 131, 52, 112 + sway, 45 + lick * 0.5);
  ctx.quadraticCurveTo(122, 47, 128, 48);
  ctx.bezierCurveTo(124, 38, 116, 36, 101 + sway * 1.5, 26 + lick);
  ctx.quadraticCurveTo(112, 29, 121, 31);
  ctx.quadraticCurveTo(116, 28, 115 + sway, 25 - lick * 0.6);
  ctx.bezierCurveTo(134, 28 - lick, 156 + sway * 0.5, 38, 156, 59);
  ctx.quadraticCurveTo(156, 67, 152, 70);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#FDB515';
  ctx.beginPath();
  ctx.moveTo(141, 70);
  ctx.bezierCurveTo(131, 62, 143, 56, 133 + sway, 40 + lick);
  ctx.bezierCurveTo(147, 43, 154, 54, 153, 63);
  ctx.quadraticCurveTo(152, 68, 149, 70);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#FFE27A';
  ctx.beginPath();
  ctx.ellipse(147, 63, 4, 7 + Math.sin(t * 11), -0.35, 0, Math.PI * 2);
  ctx.fill();
}

/** Red warning beacons, and at night the work lights along the decks. */
function drawBeacons(ctx: CanvasRenderingContext2D, t: number, night: number) {
  const blink = Math.sin(t * 3) > 0.4 ? 1 : 0.15;
  for (const [x, y] of [[402, 57], [266, 106], [185, 100]]) {
    halo(ctx, x, y, '255,60,40', 12, (0.35 + 0.55 * night) * blink);
    ctx.fillStyle = blink > 0.5 ? '#FF6A4A' : '#C9431F';
    ctx.fillRect(x - 1.6, y - 1.6, 3.2, 3.2);
  }
  if (night <= 0.05) return;
  for (const x of [70, 150, 230, 310, 390, 470, 575]) {
    halo(ctx, x, 291, '255,214,120', 20, 0.6 * night);
    ctx.fillStyle = '#FFE6A0';
    ctx.fillRect(x - 1.5, 289.5, 3, 3);
  }
  for (const x of [111, 180, 272, 340, 432, 500]) halo(ctx, x, 348, '255,214,120', 26, 0.45 * night);
  halo(ctx, 362, 262, '255,200,110', 100, 0.22 * night);
}

/** Redraws the rig's own lights over the night shading, so the flare and windows stay bright. */
export function drawRigGlow(ctx: CanvasRenderingContext2D, t: number, night: number) {
  ctx.save();
  ctx.translate(0, bob(t));
  ctx.scale(S, S);
  ctx.translate(-MID, -SEA);
  ctx.globalAlpha = night;
  drawFlame(ctx, t, night);
  WINDOW_ROWS.forEach((y, row) => {
    drawWindows(ctx, y, '#FFD36B', row, t);
    drawDarkWindows(ctx, y, row, t);
  });
  drawShadows(ctx, t);
  drawBeacons(ctx, t, night);
  ctx.restore();
}
