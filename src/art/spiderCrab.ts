import type { Creature } from '../game/world';
import { WALKERS } from '../data/creatures';
import { mulberry32 } from '../util';

/** Spider crab shapes are in the reference image's own pixels (608 x 444); the two sides differ, as they do in the picture. */
/** Shell colors as [main, deep], one per size: orange, brown, then the reference's red on the largest. */
const SHADES = [
  ['#E5652A', '#99380F'],
  ['#A5573A', '#693020'],
  ['#DE2B24', '#8F1712'],
];
/** The colors of the crab being drawn. */
let [RED, DEEP] = SHADES[2];
const CLAW = '#EFE2D6';
const PALE = '#D3C9BF';
const BLACK = '#1A0B0B';

type Ctx = CanvasRenderingContext2D;
/** A joint of a leg as [x, y, thickness]. */
type Node = [number, number, number];

interface Limb {
  nodes: Node[];
  /** How much of each segment is speckled pale, 0..1. */
  pale: number[];
  hook?: [number, number, number, number];
}

const LEFT: Limb[] = [
  { nodes: [[240, 142, 15], [96, 135, 12], [68, 198, 11], [56, 285, 11], [48, 348, 8]], pale: [0.2, 0.35, 0.7, 0.6], hook: [48, 348, 53, 363] },
  { nodes: [[238, 138, 16], [123, 128, 13], [97, 189, 11], [88, 262, 11], [78, 330, 9], [79, 358, 7]], pale: [0.2, 0.45, 0.35, 0.65, 0.15], hook: [79, 359, 82, 371] },
  { nodes: [[240, 148, 15], [147, 157, 13], [131, 202, 10], [122, 268, 12], [112, 326, 11], [118, 357, 7]], pale: [0.12, 0.6, 0.55, 0.65, 0.45], hook: [119, 360, 131, 368] },
  { nodes: [[256, 155, 15], [204, 170, 13], [185, 209, 10], [178, 262, 11], [167, 322, 9], [175, 345, 7]], pale: [0.3, 0.45, 0.65, 0.45, 0.3], hook: [176, 347, 186, 355] },
];
const RIGHT: Limb[] = [
  { nodes: [[392, 150, 17], [518, 124, 11], [555, 172, 14], [563, 220, 12], [588, 304, 15], [592, 346, 10], [585, 380, 7]], pale: [0.4, 0.15, 0.2, 0.2, 0.35, 0.15], hook: [586, 379, 580, 391] },
  { nodes: [[392, 155, 17], [517, 147, 10], [546, 195, 13], [551, 232, 10], [567, 316, 14], [568, 346, 9], [562, 362, 7]], pale: [0.75, 0.5, 0.3, 0.2, 0.15, 0.1], hook: [562, 362, 556, 369] },
  { nodes: [[392, 160, 18], [498, 180, 11], [512, 219, 13], [515, 250, 12], [524, 305, 13], [522, 336, 9], [518, 352, 7]], pale: [0.55, 0.65, 0.4, 0.55, 0.45, 0.3], hook: [518, 351, 514, 361] },
  { nodes: [[392, 164, 16], [468, 190, 11], [483, 227, 9], [482, 240, 10], [492, 304, 11], [496, 326, 9], [492, 343, 6]], pale: [0.4, 0.45, 0.3, 0.5, 0.45, 0.3], hook: [492, 342, 488, 349] },
];
/** The two long front legs that end in pincers: the arm, then the pincer's outer and inner fingers. */
const ARMS: (Limb & { wrist: [number, number]; fingers: number[][][] })[] = [
  {
    nodes: [[262, 152, 20], [74, 36, 16], [22, 66, 21], [20, 80, 13], [32, 250, 21], [44, 354, 17]],
    pale: [0.45, 0.5, 0, 0.3, 0.65],
    wrist: [44, 352],
    fingers: [
      [[35, 354], [48, 357], [49, 382], [48, 395, 47, 408, 45, 417], [41, 417], [38, 400, 35, 385, 34, 369]],
      [[45, 355], [56, 358], [62, 372, 66, 395, 68, 413], [64, 417], [60, 405, 55, 390, 49, 381]],
    ],
  },
  {
    nodes: [[386, 150, 21], [530, 22, 16], [539, 28, 21], [577, 86, 24], [576, 95, 14], [553, 205, 17], [527, 354, 20]],
    pale: [0.7, 0, 0.5, 0, 0.45, 0.45],
    wrist: [527, 354],
    fingers: [
      [[524, 354], [538, 357], [541, 385, 538, 408, 532, 426], [529, 427], [526, 410, 522, 392, 521, 380]],
      [[516, 355], [528, 358], [520, 381], [512, 400, 502, 415, 498, 427], [494, 426], [497, 410, 506, 385, 510, 368]],
    ],
  },
];

/** Segment outlines and their pale flecks, built once per limb. */
const baked = new Map<Limb, { body: Path2D; flecks: Path2D; dusting: Path2D }>();

function fleck(path: Path2D, r: () => number, x: number, y: number, size: number) {
  path.moveTo(x + size, y);
  for (let i = 1; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const d = size * (0.45 + r() * 0.8);
    path.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d);
  }
  path.closePath();
}

function bake(limb: Limb) {
  let made = baked.get(limb);
  if (made) return made;
  const r = mulberry32(Math.round(limb.nodes[1][0] * 97 + limb.nodes[1][1]));
  const body = new Path2D();
  const flecks = new Path2D();
  const dusting = new Path2D();
  for (let i = 0; i < limb.nodes.length - 1; i++) {
    const [x0, y0, w0] = limb.nodes[i];
    const [x1, y1, w1] = limb.nodes[i + 1];
    const len = Math.hypot(x1 - x0, y1 - y0) || 1;
    const nx = (y0 - y1) / len;
    const ny = (x1 - x0) / len;
    // segments swell slightly toward their middle
    const mx = (x0 + x1) / 2;
    const my = (y0 + y1) / 2;
    const mw = (w0 + w1) * 0.56;
    body.moveTo(x0 + (nx * w0) / 2, y0 + (ny * w0) / 2);
    body.quadraticCurveTo(mx + (nx * mw) / 2, my + (ny * mw) / 2, x1 + (nx * w1) / 2, y1 + (ny * w1) / 2);
    body.lineTo(x1 - (nx * w1) / 2, y1 - (ny * w1) / 2);
    body.quadraticCurveTo(mx - (nx * mw) / 2, my - (ny * mw) / 2, x0 - (nx * w0) / 2, y0 - (ny * w0) / 2);
    body.closePath();
    const share = limb.pale[i] ?? 0.3;
    const put = (path: Path2D, t: number, across: number, size: number) => fleck(path, r, x0 + (x1 - x0) * t + nx * across, y0 + (y1 - y0) * t + ny * across, size);
    // blotches in clusters, mostly along one side, then a fine grain
    for (let n = Math.round((len * share) / 6.5); n > 0; n--) {
      const t = r();
      const across = (r() - 0.72) * mw * 0.75;
      // each patch is a short streak running along the leg
      for (let k = 0; k < 9; k++) put(flecks, t + ((k - 4) * 2.6 + (r() - 0.5) * 3) / len, across + (r() - 0.5) * 3.5, 1.1 + r() * 2.2);
    }
    for (let n = Math.round(len / 3.5); n > 0; n--) put(dusting, r(), (r() - 0.5) * mw, 0.4 + r() * 0.9);
  }
  made = { body, flecks, dusting };
  baked.set(limb, made);
  return made;
}

function drawLimb(ctx: Ctx, limb: Limb, pale: string) {
  const { body, flecks, dusting } = bake(limb);
  ctx.fillStyle = RED;
  ctx.fill(body);
  ctx.save();
  ctx.clip(body);
  ctx.fillStyle = pale;
  ctx.fill(flecks);
  ctx.fill(dusting);
  ctx.restore();
  ctx.fillStyle = DEEP;
  for (let i = 1; i < limb.nodes.length - 1; i++) {
    const [x, y, w] = limb.nodes[i];
    ctx.beginPath();
    ctx.arc(x, y, w * 0.23, 0, Math.PI * 2);
    ctx.fill();
  }
  if (limb.hook) {
    const [x0, y0, x1, y1] = limb.hook;
    ctx.strokeStyle = BLACK;
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo(x0, (y0 + y1) / 2, x1, y1);
    ctx.stroke();
  }
}

function turned(ctx: Ctx, x: number, y: number, angle: number, draw: () => void) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.translate(-x, -y);
  draw();
  ctx.restore();
}

function polygon(segments: number[][]) {
  const p = new Path2D();
  p.moveTo(segments[0][0], segments[0][1]);
  for (const s of segments.slice(1)) {
    if (s.length === 2) p.lineTo(s[0], s[1]);
    else p.bezierCurveTo(s[0], s[1], s[2], s[3], s[4], s[5]);
  }
  p.closePath();
  return p;
}

let shell: ReturnType<typeof buildShell> | null = null;
function buildShell() {
  const outline = polygon([
    [244, 125], [245, 105, 258, 95, 278, 89], [284, 82, 292, 75, 305, 73], [310, 68], [315, 71], [320, 70, 325, 70, 329, 68], [334, 72], [345, 73, 354, 80, 358, 88],
    [381, 92, 398, 108, 398, 124], [398, 135, 388, 148, 370, 157], [350, 161, 300, 161, 285, 158], [265, 155, 244, 143, 244, 125],
  ]);
  const r = mulberry32(41);
  const grain = new Path2D();
  // speckles gather along the lower rim and on the two side lobes
  for (let n = 0; n < 260; n++) {
    const where = r();
    const [x, y] = where < 0.55 ? [250 + r() * 144, 140 + r() * 18 - r() * 8] : where < 0.72 ? [250 + r() * 30, 94 + r() * 30] : where < 0.89 ? [362 + r() * 30, 94 + r() * 30] : [246 + r() * 150, 72 + r() * 84];
    fleck(grain, r, x, y, 0.5 + r() * (where < 0.89 ? 1.5 : 0.8));
  }
  return {
    outline,
    grain,
    underside: polygon([[266, 148], [290, 138, 350, 138, 378, 149], [372, 158, 350, 160, 322, 160], [296, 160, 275, 157, 266, 148]]),
    creases: [
      polygon([[286, 87], [282, 99, 276, 109, 267, 114], [272, 103, 274, 94, 286, 87]]),
      polygon([[357, 87], [361, 99, 367, 109, 377, 114], [371, 103, 369, 94, 357, 87]]),
    ],
    mouth: polygon([[278, 132], [287, 122, 300, 115, 321, 114], [341, 114, 354, 121, 364, 130], [361, 133], [350, 126, 340, 125, 333, 127], [329, 134, 329, 142, 340, 156], [304, 156], [314, 142, 315, 134, 310, 126], [302, 126, 292, 129, 282, 134]]),
    palps: [
      polygon([[281, 134], [290, 125, 305, 123, 316, 127], [318, 134, 312, 142, 303, 145], [294, 144, 284, 141, 281, 134]]),
      polygon([[334, 127], [346, 123, 359, 128, 367, 137], [362, 143, 352, 145, 343, 143], [336, 139, 332, 133, 334, 127]]),
    ],
    jaws: [
      polygon([[286, 140], [296, 141, 307, 139, 316, 135], [312, 145, 305, 152, 297, 157], [290, 152, 287, 147, 286, 140]]),
      polygon([[330, 136], [340, 141, 352, 143, 364, 141], [361, 149, 354, 155, 346, 157], [339, 151, 333, 144, 330, 136]]),
    ],
    shoulders: [polygon([[244, 139], [258, 143], [274, 156], [262, 161], [246, 150]]), polygon([[398, 138], [384, 146], [374, 157], [384, 164], [400, 156]])],
  };
}

export function drawSpiderCrab(ctx: Ctx, c: Creature) {
  [RED, DEEP] = SHADES[Math.floor(c.tint * 3) % 3];
  const spec = WALKERS.spidercrab!;
  const k = spec.scale(c.tint);
  ctx.scale(k, k);
  ctx.translate(-spec.center[0], -spec.center[1]);
  const s = (shell ??= buildShell());
  const lift = c.alarm ?? 0;
  const stride = c.stride ?? 0;
  const gait = c.gait ?? 0;
  /** Draws a limb stepping about where it joins the shell, stretched and sheared so its foot meets the ground. */
  const posed = (limb: Limb, foot: number, phase: number, raise: number, draw: () => void) => {
    const [x, y] = limb.nodes[0];
    const [tx, ty] = limb.nodes[limb.nodes.length - 1];
    const dx = tx - x;
    const dy = ty - y;
    const drop = c.feet?.[foot] ?? 0;
    const stretch = 1 + Math.max(-0.28, Math.min(0.28, (drop * 0.65) / dy));
    const shear = Math.max(-0.45, Math.min(0.45, (drop - (stretch - 1) * dy) / dx));
    ctx.save();
    ctx.translate(x, y);
    ctx.transform(1, shear, 0, stretch, 0, 0);
    ctx.rotate(Math.sin(stride + phase) * 0.055 * gait + raise);
    ctx.translate(-x, -y);
    draw();
    ctx.restore();
  };
  ctx.lineCap = 'round';

  for (const [side, legs] of [LEFT, RIGHT].entries()) {
    for (let i = legs.length - 1; i >= 0; i--) {
      posed(legs[i], side * 5 + i + 1, i * 1.7 + side * Math.PI, 0, () => drawLimb(ctx, legs[i], PALE));
    }
  }

  ctx.fillStyle = PALE;
  for (const p of s.shoulders) ctx.fill(p);
  ctx.fillStyle = RED;
  ctx.fill(s.outline);
  ctx.save();
  ctx.clip(s.outline);
  ctx.fillStyle = DEEP;
  ctx.fill(s.underside);
  ctx.fillStyle = `${DEEP}BF`;
  for (const p of s.creases) ctx.fill(p);
  ctx.fillStyle = 'rgba(236,222,210,0.75)';
  ctx.fill(s.grain);
  ctx.restore();
  ctx.fillStyle = DEEP;
  ctx.fill(s.mouth);
  ctx.fillStyle = PALE;
  for (const p of s.palps) ctx.fill(p);
  ctx.fillStyle = RED;
  for (const p of s.jaws) ctx.fill(p);
  ctx.save();
  const mouthparts = new Path2D();
  for (const p of [...s.palps, ...s.jaws]) mouthparts.addPath(p);
  ctx.clip(mouthparts);
  ctx.fillStyle = `${RED}CC`;
  ctx.translate(0, 9);
  ctx.fill(s.grain);
  ctx.translate(0, -9);
  ctx.restore();
  ctx.fillStyle = DEEP;
  for (const [x, tilt] of [[312, 0.5], [336, -0.5]]) {
    ctx.beginPath();
    ctx.ellipse(x, 100, 9.5, 4.5, tilt, 0, Math.PI * 2);
    ctx.fill();
  }
  for (const x of [305, 341]) {
    ctx.fillStyle = BLACK;
    ctx.beginPath();
    ctx.ellipse(x, 84.5, 2.8, 4.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(x - 0.8, 82, 1.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // the pincer arms, raised and clacking when alarmed
  const idle = Math.max(0, Math.sin(c.phase * 0.9 + c.tint * 9)) ** 12;
  for (const [side, arm] of ARMS.entries()) {
    const raise = (side ? -1 : 1) * 0.13 * lift;
    const snap = Math.max(idle, lift * (0.5 + 0.5 * Math.sin(c.phase * 9 + side * Math.PI)));
    posed(arm, side * 5, side * Math.PI + 0.8, raise, () => {
      drawLimb(ctx, arm, side ? PALE : CLAW);
      const [wx, wy] = arm.wrist;
      arm.fingers.forEach((finger, i) => {
        turned(ctx, wx, wy, (i ? -1 : 1) * (side ? -1 : 1) * 0.12 * snap, () => {
          ctx.fillStyle = CLAW;
          ctx.fill(polygon(finger));
        });
      });
      const glow = ctx.createLinearGradient(0, wy - 6, 0, wy + 26);
      glow.addColorStop(0, RED);
      glow.addColorStop(1, `${RED}00`);
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.moveTo(wx - 9, wy - 2);
      ctx.lineTo(wx + 9, wy);
      ctx.lineTo(wx + 11, wy + 24);
      ctx.lineTo(wx - 11, wy + 22);
      ctx.fill();
      ctx.fillStyle = DEEP;
      ctx.beginPath();
      ctx.ellipse(wx - 1, wy - 1, 7, 3.5, 0.2, 0, Math.PI * 2);
      ctx.ellipse(wx + (side ? -4 : 7), wy + 20, 2.5, 7, side ? -0.4 : 0.4, 0, Math.PI * 2);
      ctx.fill();
    });
  }
}
