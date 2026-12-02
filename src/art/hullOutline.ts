import type { SkinId } from '../data/skins';

type Pt = [number, number];
interface Outline {
  pts: Pt[];
  normals: Pt[];
}

const STEP = 2;
const HALF_PI = Math.PI / 2;

const arc = (cx: number, cy: number, r: number, a0: number, a1: number): Pt[] => {
  const n = Math.max(4, Math.ceil((Math.abs(a1 - a0) * r) / STEP));
  return Array.from({ length: n + 1 }, (_, i) => {
    const a = a0 + ((a1 - a0) * i) / n;
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
  });
};

const bezier = (p0: Pt, p1: Pt, p2: Pt, p3: Pt): Pt[] =>
  Array.from({ length: 25 }, (_, i) => {
    const t = i / 24;
    const u = 1 - t;
    const w = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
    return [w[0] * p0[0] + w[1] * p1[0] + w[2] * p2[0] + w[3] * p3[0], w[0] * p0[1] + w[1] * p1[1] + w[2] * p2[1] + w[3] * p3[1]];
  });

/** Each skin's hull as a closed clockwise loop in the sub's local space, at a given stern stretch. A skin without one shows no bumpers. */
const HULLS: Partial<Record<SkinId, (e: number) => Pt[]>> = {
  standard: (e) => [[-34 - e, -22], [34, -22], ...arc(34, 0, 22, -HALF_PI, HALF_PI), [-34 - e, 22], ...arc(-34 - e, 0, 22, HALF_PI, HALF_PI * 3)],
  capsule: (e) => [
    [-42 - e, -22],
    [34, -22],
    ...arc(34, 0, 22, -HALF_PI, HALF_PI),
    [-42 - e, 22],
    ...bezier([-42 - e, 22], [-54 - e, 21], [-62 - e, 12], [-66 - e, 3]),
    ...bezier([-66 - e, 3], [-67.5 - e, -1.5], [-67.5 - e, -6], [-64 - e, -12]),
    ...bezier([-64 - e, -12], [-58 - e, -19], [-50 - e, -22], [-42 - e, -22]),
  ],
  oceangate: (e) => {
    const tail = -66 - e;
    const edge = Math.asin(8 / 22);
    const inner = 34 + 22 * Math.cos(edge);
    return [
      [tail, -22],
      [34, -22],
      ...arc(34, 0, 22, -HALF_PI, -edge),
      [inner, -8],
      [59, -8],
      [59, 8],
      [inner, 8],
      ...arc(34, 0, 22, edge, HALF_PI),
      ...bezier([tail + 48, 22], [tail + 20, 22], [tail + 2, 6], [tail, -22]),
    ];
  },
};

/** Spaces the loop's points evenly along its length. */
function resample(loop: Pt[]): Pt[] {
  const closed = [...loop, loop[0]];
  const out: Pt[] = [];
  let next = 0;
  let start = 0;
  for (let i = 1; i < closed.length; i++) {
    const [ax, ay] = closed[i - 1];
    const [bx, by] = closed[i];
    const len = Math.hypot(bx - ax, by - ay);
    for (; next < start + len; next += STEP) {
      const f = (next - start) / len;
      out.push([ax + (bx - ax) * f, ay + (by - ay) * f]);
    }
    start += len;
  }
  return out;
}

const outlines = new Map<string, Outline | null>();

function outlineOf(skin: SkinId, stretch: number): Outline | null {
  const key = `${skin}:${stretch}`;
  if (outlines.has(key)) return outlines.get(key)!;
  const hull = HULLS[skin];
  let result: Outline | null = null;
  if (hull) {
    const pts = resample(hull(stretch));
    const n = pts.length;
    const normals = pts.map((_, i): Pt => {
      const a = pts[(i - 3 + n) % n];
      const b = pts[(i + 3) % n];
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      return [(b[1] - a[1]) / len, -(b[0] - a[0]) / len];
    });
    result = { pts, normals };
  }
  outlines.set(key, result);
  return result;
}

export const hasBumpers = (skin: SkinId) => skin in HULLS;

/** Which span of the hull each bumper piece hugs: bow and stern are arcs around where the ray from the middle leaves the hull, the keel is the underside. */
const SPANS = [
  { ray: 1, length: 38, offset: 2, half: 3 },
  { ray: -1, length: 31, offset: 2, half: 3 },
  { ray: 0, length: 0, offset: -1, half: 2 },
];

const shapes = new Map<string, BumperShape | null>();

export interface BumperShape {
  pts: Pt[];
  center: Pt;
  hw: number;
  flat: number;
  period: number;
}

/** A bumper piece's outline points, its half thickness, the angle (repeating every `period`) at which it lies flat on the floor, and its center, all following the skin's own hull. Pieces come in the order they are bought: bow, stern, keel. */
export function bumperShape(skin: SkinId, piece: number, stretch: number): BumperShape | null {
  const key = `${skin}:${piece}:${stretch}`;
  if (shapes.has(key)) return shapes.get(key)!;
  const o = outlineOf(skin, stretch);
  let result: BumperShape | null = null;
  if (o) {
    const { pts, normals } = o;
    const n = pts.length;
    const span = SPANS[piece];
    let picked: number[];
    if (span.ray === 0) {
      picked = pts.map((_, i) => i).filter((i) => normals[i][1] > 0.85 && pts[i][0] >= -30 - stretch && pts[i][0] <= 24);
      picked.sort((a, b) => pts[a][0] - pts[b][0]);
    } else {
      let mid = 0;
      let best = Infinity;
      pts.forEach(([x, y], i) => {
        if (x * span.ray > 0 && Math.abs(y) < best) {
          best = Math.abs(y);
          mid = i;
        }
      });
      const half = Math.round(span.length / 2 / STEP);
      picked = Array.from({ length: half * 2 + 1 }, (_, k) => (mid - half + k + n) % n);
    }
    const out = picked.map((i): Pt => [pts[i][0] + normals[i][0] * span.offset, pts[i][1] + normals[i][1] * span.offset]);
    const nx = picked.reduce((s, i) => s + normals[i][0], 0);
    const ny = picked.reduce((s, i) => s + normals[i][1], 0);
    result = {
      pts: out,
      center: [out.reduce((s, q) => s + q[0], 0) / out.length, out.reduce((s, q) => s + q[1], 0) / out.length],
      hw: span.half,
      flat: HALF_PI - Math.atan2(ny, nx),
      period: Math.PI,
    };
  }
  shapes.set(key, result);
  return result;
}
