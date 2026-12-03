import type { Creature } from '../game/world';
import { CRAB_LEGS, WALKERS } from '../data/creatures';

/** Crab shapes are the left side of the reference image in its own pixels, mirrored about x 490 for the right side. */
/** Shell colors as [bright, mid, dark, shine], one per size: orange, brown, then the reference's red on the largest. */
const SHADES = [
  ['#F5782A', '#CC5217', '#8C330E', '#FFA766'],
  ['#A9603A', '#824327', '#562917', '#CC8A60'],
  ['#EF412D', '#C1221D', '#831212', '#FF7B59'],
];
/** The colors of the crab being drawn. */
let [BRIGHT, MID, DARK, SHINE] = SHADES[2];

type Ctx = CanvasRenderingContext2D;

/** A filled shape: its start point, then each following segment as 2 (line), 4 (quadratic) or 6 (cubic) numbers. */
function shape(ctx: Ctx, color: string, start: [number, number], ...segments: number[][]) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(...start);
  for (const s of segments) {
    if (s.length === 2) ctx.lineTo(s[0], s[1]);
    else if (s.length === 4) ctx.quadraticCurveTo(s[0], s[1], s[2], s[3]);
    else ctx.bezierCurveTo(s[0], s[1], s[2], s[3], s[4], s[5]);
  }
  ctx.fill();
}

function turned(ctx: Ctx, x: number, y: number, angle: number, draw: () => void) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.translate(-x, -y);
  draw();
  ctx.restore();
}

/** The four legs of one side, top to bottom, in the order of `CRAB_LEGS`. */
const LEGS: ((ctx: Ctx) => void)[] = [
  (ctx) => {
    shape(ctx, DARK, [194, 503], [215, 498, 245, 508, 264, 515], [310, 550], [318, 572], [275, 552, 225, 540, 189, 526], [185, 512, 194, 503]);
    shape(ctx, MID, [122, 434], [140, 448, 170, 485, 196, 504], [189, 527], [165, 518, 140, 502, 122, 485], [112, 473, 103, 460, 101, 446]);
    shape(ctx, DARK, [107, 368], [113, 385, 118, 412, 123, 434], [116, 442, 108, 447, 101, 449], [94, 436, 93, 420, 94, 408], [95, 390, 101, 374, 107, 368]);
  },
  (ctx) => {
    shape(ctx, DARK, [306, 568], [345, 562], [395, 640], [345, 628], [325, 600]);
    shape(ctx, MID, [194, 551], [220, 549, 275, 558, 314, 570], [336, 601], [290, 598, 230, 592, 190, 580]);
    shape(ctx, MID, [194, 551], [165, 555, 125, 576, 105, 597], [90, 610], [108, 630], [135, 620, 165, 598, 190, 580]);
    shape(ctx, DARK, [186, 553], [195, 551], [193, 581], [185, 578]);
    shape(ctx, DARK, [90, 610], [100, 608, 108, 618, 107, 628], [101, 652, 96, 675, 91, 691], [84, 686, 79, 665, 78, 645], [78, 632, 82, 618, 90, 610]);
  },
  (ctx) => {
    shape(ctx, DARK, [332, 607], [375, 600], [400, 650], [342, 635]);
    shape(ctx, MID, [221, 612], [232, 605, 250, 605, 270, 605], [335, 607], [343, 634], [300, 636, 250, 643, 222, 638]);
    shape(ctx, MID, [217, 613], [205, 620, 195, 628, 186, 638], [165, 664, 148, 688, 142, 704], [164, 715], [175, 712, 182, 698, 195, 680], [224, 638]);
    shape(ctx, DARK, [214, 616], [221, 612], [226, 638], [219, 640]);
    shape(ctx, DARK, [142, 704], [150, 701, 160, 706, 164, 714], [168, 736, 172, 760, 173, 779], [166, 782, 153, 760, 147, 742], [142, 728, 141, 715, 142, 704]);
  },
  (ctx) => {
    shape(ctx, BRIGHT, [400, 638], [370, 646], [340, 645, 300, 649, 284, 661], [292, 676, 297, 684, 304, 692], [330, 693, 362, 689, 398, 662]);
    shape(ctx, MID, [285, 660], [270, 667, 261, 678, 262, 692], [263, 701, 268, 702, 263, 712], [254, 730, 252, 745, 258, 763], [275, 770, 300, 762, 309, 742], [311, 720, 306, 692, 285, 660]);
    shape(ctx, MID, [258, 761], [264, 785, 285, 809, 318, 809], [340, 809, 353, 798, 352, 784], [348, 768, 325, 752, 309, 741], [290, 760]);
    ctx.strokeStyle = DARK;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(259, 761);
    ctx.quadraticCurveTo(292, 772, 308, 742);
    ctx.stroke();
  },
];

/** One claw arm; `lift` (0..1) raises it and `snap` (0..1) closes the moving finger onto the fixed one. */
function claw(ctx: Ctx, lift: number, snap: number) {
  shape(ctx, MID, [220, 404], [245, 402, 266, 420, 290, 435], [276, 456, 272, 480, 254, 490], [230, 488, 192, 466, 187, 452], [185, 434, 200, 413, 220, 404]);
  shape(ctx, DARK, [264, 420], [290, 435], [284, 449, 268, 450, 269, 465], [272, 478, 266, 487, 254, 490], [250, 470, 252, 456, 257, 444], [262, 434, 267, 428, 264, 420]);
  turned(ctx, 240, 440, -0.16 * lift, () => {
    shape(ctx, BRIGHT, [155, 346], [142, 350, 141, 368, 143, 386], [147, 420, 162, 440, 190, 453], [196, 434, 206, 418, 224, 406], [220, 382], [205, 362, 180, 346, 155, 346]);
    shape(ctx, DARK, [220, 404], [229, 402, 232, 406, 227, 413], [220, 430, 206, 448, 190, 454], [186, 440, 197, 421, 220, 404]);
    turned(ctx, 188, 360, -0.1 * lift, () => {
      shape(ctx, DARK, [305, 252], [325, 257, 338, 248, 348, 244], [363, 248], [377, 241], [395, 241, 406, 232, 421, 227], [426, 242, 406, 268, 381, 284], [366, 293, 346, 300, 326, 304], [310, 280]);
      turned(ctx, 285, 236, 0.2 * snap, () => {
        shape(ctx, MID, [262, 208], [292, 184, 326, 171, 362, 171], [396, 171, 421, 185, 430, 199], [405, 198, 385, 196, 364, 205], [340, 216, 320, 236, 304, 256], [285, 250, 270, 232, 262, 208]);
        shape(ctx, DARK, [352, 171], [396, 170, 421, 186, 430, 199], [396, 196, 372, 202, 346, 218], [328, 230, 315, 243, 305, 255], [310, 236, 330, 221, 340, 213], [364, 196, 362, 182, 352, 171]);
      });
      shape(ctx, MID, [156, 346], [157, 300, 180, 260, 215, 231], [235, 213, 250, 205, 263, 209], [272, 231], [288, 248, 305, 255, 317, 265], [331, 284, 333, 300, 323, 316], [296, 353, 256, 376, 219, 382], [206, 358, 182, 339, 156, 346]);
      shape(ctx, BRIGHT, [157, 335], [164, 290, 214, 226, 262, 209], [272, 236, 286, 250, 306, 259], [320, 268, 316, 282, 310, 292], [285, 332, 246, 357, 210, 352], [194, 340, 176, 333, 157, 335]);
      shape(ctx, DARK, [156, 333], [181, 333, 207, 346, 216, 363], [220, 383], [204, 362, 180, 347, 155, 347]);
      ctx.strokeStyle = SHINE;
      ctx.lineWidth = 13;
      ctx.beginPath();
      ctx.moveTo(190, 301);
      ctx.quadraticCurveTo(205, 260, 245, 234);
      ctx.stroke();
    });
  });
}

/** The left half of the shell, ending just past the middle so the mirrored half overlaps it. */
function shell(ctx: Ctx, color: string, bottom: number[][]) {
  shape(
    ctx, color, [491, 343],
    [484, 343, 478, 353, 471, 353], [462, 354, 455, 350, 445, 351], [437, 353, 432, 356, 420, 355], [391, 364], [380, 370], [363, 366], [350, 384], [327, 383], [321, 399], [318, 406, 311, 406], [296, 406, 295, 415], [290, 435], [285, 446, 268, 451], [262, 462, 271, 478, 262, 490], [253, 496, 254, 506, 262, 511],
    ...bottom,
    [491, 400],
  );
}

/** The shell's layers, back to front, each with the curves along its lower edge. */
const SHELL: number[][][] = [
  [[292, 540, 322, 562, 345, 590], [370, 625, 390, 657, 425, 664], [450, 670, 470, 670, 491, 670]],
  [[292, 532, 332, 550, 356, 571], [388, 598, 396, 634, 424, 647], [444, 656, 466, 656, 491, 656]],
  [[300, 535, 336, 552, 366, 581], [396, 610, 406, 633, 446, 638], [460, 639, 476, 638, 491, 638]],
];

export function drawCrab(ctx: Ctx, c: Creature) {
  [BRIGHT, MID, DARK, SHINE] = SHADES[Math.floor(c.tint * 3) % 3];
  const spec = WALKERS.crab!;
  const k = spec.scale(c.tint);
  ctx.scale(k, k);
  ctx.translate(-spec.center[0], -spec.center[1]);
  const lift = c.alarm ?? 0;
  const stride = c.stride ?? 0;
  // an occasional lazy snap, and quick ones while alarmed
  const idle = Math.max(0, Math.sin(c.phase * 1.1 + c.tint * 9)) ** 12;
  const snap = Math.max(idle, lift * (0.5 + 0.5 * Math.sin(c.phase * 11)));

  const sides = (draw: (side: number) => void) => {
    for (const side of [0, 1]) {
      ctx.save();
      if (side) {
        ctx.translate(980, 0);
        ctx.scale(-1, 1);
      }
      draw(side);
      ctx.restore();
    }
  };
  ctx.lineCap = 'round';
  sides((side) => {
    for (let i = LEGS.length - 1; i >= 0; i--) {
      const leg = CRAB_LEGS[i];
      const drop = c.feet?.[side * 4 + i] ?? 0;
      const step = Math.sin(stride + i * 1.7 + side * Math.PI) * 0.13 * (c.gait ?? 0);
      const reach = leg.root[0] - leg.tip[0];
      turned(ctx, leg.root[0], leg.root[1], step - Math.asin(Math.max(-0.7, Math.min(0.7, drop / reach))), () => LEGS[i](ctx));
    }
  });
  sides((side) => {
    const wave = Math.sin(c.phase * 2 + side * 2) * 0.025;
    turned(ctx, 270, 455, -0.14 * lift + wave, () => claw(ctx, lift, side ? Math.max(idle, lift * (0.5 - 0.5 * Math.sin(c.phase * 11))) : snap));
    ctx.strokeStyle = DARK;
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(414, 304);
    ctx.quadraticCurveTo(439, 320, 450, 354);
    ctx.stroke();
  });
  [DARK, MID, BRIGHT].forEach((color, i) => sides(() => shell(ctx, color, SHELL[i])));
  sides(() => {
    ctx.fillStyle = SHINE;
    for (const [x, y, rx, ry, tilt] of [[381, 420, 14.5, 8, -0.45], [449, 402, 30, 13, -0.08]]) {
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, tilt, 0, Math.PI * 2);
      ctx.fill();
    }
    shape(ctx, SHINE, [418, 466], [438, 476, 457, 502, 452, 546], [445, 532, 444, 500, 418, 466]);
  });
  for (const x of [404.5, 575.5]) {
    ctx.fillStyle = '#231328';
    ctx.beginPath();
    ctx.arc(x, 353, 15.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(x - 3, 347.5, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }
}
