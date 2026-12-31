export interface Disc {
  x: number;
  y: number;
  r: number;
}

/** What a stretch of cave is cut from, before smoothing. */
export interface CaveCut {
  x0: number;
  x1: number;
  discs: Disc[];
  floorAt: (x: number) => number;
  /** An open cavern running the width of the stretch, if it has one. */
  cavern?: { top: (x: number) => number; bottom: (x: number) => number };
}

/** Radii that points of rock are rounded to, widest first. */
const ROUNDS = [130, 95, 65, 45, 25];
/** Deeper cuts than this share of the radius mean a thin wall or pillar is being eaten, so a tighter one is tried. */
const MAX_CUT = 0.75;
const CELL = 8;
/** More cells than any grid is across. */
const FAR = 1 << 15;
/** Distances are only needed this many cells out. */
const CAP = 48;
/** Radius in cells of each of the three box blurs that even out ripples in the walls. */
const BLUR = 3;
/** How far from a tunnel the outline is kept, so terrain elsewhere is left alone. */
const NEAR = 160;
const PAD = NEAR + ROUNDS[0];
/** Hair-thin openings along the sea floor are dropped so they don't streak it. */
const FLOOR_TRIM = 3;
const SIMPLIFY = 0.6;
/** Most cells a free-standing bit of rock can have and still count as a crumb. */
const PEBBLE = 90;
/** Rounding never wears a wall between two parts of a cave thinner than these, where it was thicker to begin with. */
const WALLS = [64, 130];
/** How nearly back to back the two sides of a wall must be, as the cosine of the angle between them. */
const OPPOSITE = -0.8;

/** One pass of the Felzenszwalb squared distance transform over a line. */
function transformLine(f: Float64Array, out: Float64Array, v: Int32Array, z: Float64Array, n: number) {
  let k = 0;
  v[0] = 0;
  z[0] = -Infinity;
  z[1] = Infinity;
  for (let q = 1; q < n; q++) {
    let s = 0;
    for (;;) {
      const p = v[k];
      s = (f[q] + q * q - f[p] - p * p) / (2 * q - 2 * p);
      if (s > z[k]) break;
      k--;
    }
    v[++k] = q;
    z[k] = s;
    z[k + 1] = Infinity;
  }
  k = 0;
  for (let q = 0; q < n; q++) {
    while (z[k + 1] < q) k++;
    out[q] = (q - v[k]) ** 2 + f[v[k]];
  }
}

/** Distance in px from each cell to the nearest cell holding `mark`. */
function distances(cells: Uint8Array, mark: number, w: number, h: number): Float32Array {
  const d = new Float32Array(w * h);
  // Down the columns the source is yes or no, so two sweeps give the distance.
  const run = new Int32Array(w).fill(FAR);
  for (let i = 0, row = 0; row < h; row++) {
    for (let col = 0; col < w; col++, i++) d[i] = run[col] = cells[i] === mark ? 0 : run[col] + 1;
  }
  run.fill(FAR);
  for (let i = w * h - 1, row = h - 1; row >= 0; row--) {
    for (let col = w - 1; col >= 0; col--, i--) {
      run[col] = cells[i] === mark ? 0 : run[col] + 1;
      const near = Math.min(d[i], run[col]);
      d[i] = near * near;
    }
  }
  const f = new Float64Array(w);
  const out = new Float64Array(w);
  const v = new Int32Array(w);
  const z = new Float64Array(w + 1);
  const cap = CAP * CAP;
  // Along the rows, only the stretch within CAP of something is worth working out.
  for (let row = 0; row < h; row++) {
    const start = row * w;
    let first = -1;
    let last = -1;
    for (let col = 0; col < w; col++) {
      if (d[start + col] >= cap) continue;
      if (first < 0) first = col;
      last = col;
    }
    if (first < 0) {
      d.fill(cap, start, start + w);
      continue;
    }
    const from = Math.max(0, first - CAP);
    const n = Math.min(w, last + CAP + 1) - from;
    let same = true;
    for (let k = 0; k < n; k++) {
      f[k] = Math.min(cap, d[start + from + k]);
      same &&= f[k] === f[0];
    }
    d.fill(cap, start, start + from);
    d.fill(cap, start + from + n, start + w);
    if (same) d.fill(f[0], start + from, start + from + n);
    else {
      transformLine(f, out, v, z, n);
      for (let k = 0; k < n; k++) d[start + from + k] = Math.min(cap, out[k]);
    }
  }
  for (let i = 0; i < d.length; i++) d[i] = Math.sqrt(d[i]) * CELL;
  return d;
}

/** Cells down the middle of walls with open space on opposite sides, thick enough to hold on to. */
function wallMiddles(open: Uint8Array, w: number, h: number): Uint8Array[] {
  // The column and row of the nearest open cell, found along the columns and then along the rows.
  const above = new Int32Array(w * h).fill(-FAR);
  for (let col = 0; col < w; col++) {
    let last = -FAR;
    for (let row = 0; row < h; row++) {
      if (open[row * w + col]) last = row;
      above[row * w + col] = last;
    }
    last = FAR;
    for (let row = h - 1; row >= 0; row--) {
      const i = row * w + col;
      if (open[i]) last = row;
      if (last - row < row - above[i]) above[i] = last;
    }
  }
  const dx = new Int32Array(w * h);
  const dy = new Int32Array(w * h);
  const f = new Float64Array(w);
  const v = new Int32Array(w);
  const z = new Float64Array(w + 1);
  const out = new Float64Array(w);
  const reach = Math.ceil(WALLS[WALLS.length - 1] / CELL) + 1;
  for (let row = 0; row < h; row++) {
    let useful = false;
    for (let col = 0; col < w; col++) {
      const gap = Math.abs(above[row * w + col] - row);
      useful ||= gap > 0 && gap <= reach;
      f[col] = gap ** 2;
    }
    // Rows that are all open, or all deep in rock, have no thin wall in them.
    if (!useful && !open.subarray(row * w, row * w + w).includes(1)) continue;
    transformLine(f, out, v, z, w);
    for (let col = 0, k = 0; col < w; col++) {
      while (z[k + 1] < col) k++;
      dx[row * w + col] = v[k] - col;
      dy[row * w + col] = above[row * w + v[k]] - row;
    }
  }
  const middles = WALLS.map(() => new Uint8Array(w * h));
  const widest = WALLS[WALLS.length - 1];
  for (let i = w; i < w * h - w; i++) {
    const a = Math.hypot(dx[i], dy[i]);
    if (a * CELL < WALLS[0] / 2 || a * CELL > widest) continue;
    for (const j of [i - 1, i + 1, i - w, i + w]) {
      const b = Math.hypot(dx[j], dy[j]);
      if (!b || (dx[i] * dx[j] + dy[i] * dy[j]) / (a * b) >= OPPOSITE) continue;
      WALLS.forEach((wall, k) => {
        if (a * CELL >= wall / 2) middles[k][i] = 1;
      });
    }
  }
  return middles;
}

/** Running-sum box blur, along rows then columns. */
function blur(field: Float32Array, w: number, h: number) {
  const line = new Float64Array(Math.max(w, h) + BLUR * 2 + 1);
  const size = BLUR * 2 + 1;
  for (let pass = 0; pass < 3; pass++) {
    for (const [lines, length, along, across] of [[h, w, 1, w], [w, h, w, 1]]) {
      for (let a = 0; a < lines; a++) {
        const start = a * across;
        // Padded with the end values, so the sum never has to check the edges.
        for (let b = 0; b < length; b++) line[b + BLUR] = field[start + b * along];
        line.fill(line[BLUR], 0, BLUR);
        line.fill(line[BLUR + length - 1], BLUR + length, BLUR * 2 + 1 + length);
        let sum = 0;
        for (let b = 0; b < size; b++) sum += line[b];
        for (let b = 0; b < length; b++) {
          field[start + b * along] = sum / size;
          sum += line[b + size] - line[b];
        }
      }
    }
  }
}

/** Opens the rock that no circle of a wide enough radius can fit around, leaving walls too thin to spare. */
function roundPoints(open: Uint8Array, tunnel: Uint8Array, w: number, h: number) {
  const out = open.slice();
  const toOpen = distances(open, 1, w, h);
  const seen = new Uint8Array(w * h);
  const core = new Uint8Array(w * h);
  const piece: number[] = [];
  for (const [level, round] of ROUNDS.entries()) {
    for (let i = 0; i < core.length; i++) core[i] = toOpen[i] >= round ? 1 : 0;
    const toCore = distances(core, 1, w, h);
    const cut = (i: number) => !open[i] && toCore[i] > round;
    seen.fill(0);
    let spared = false;
    for (let start = 0; start < seen.length; start++) {
      if (seen[start] || !cut(start)) continue;
      piece.length = 0;
      piece.push(start);
      seen[start] = 1;
      let deepest = 0;
      let byTunnel = false;
      for (let k = 0; k < piece.length; k++) {
        const i = piece[k];
        deepest = Math.max(deepest, toCore[i] - round);
        for (const j of [i - 1, i + 1, i - w, i + w]) {
          if (j < 0 || j >= seen.length) continue;
          if (tunnel[j]) byTunnel = true;
          if (!seen[j] && cut(j)) {
            seen[j] = 1;
            piece.push(j);
          }
        }
      }
      // Humps on the sea floor away from any tunnel are terrain, not cave.
      if (!byTunnel) continue;
      if (deepest > round * MAX_CUT && level < ROUNDS.length - 1) spared = true;
      else for (const i of piece) out[i] = 1;
    }
    if (!spared) break;
  }
  return out;
}

/** Crumbs of rock left in the middle of a junction are cleared. */
function clearPebbles(open: Uint8Array, w: number) {
  const seen = new Uint8Array(open.length);
  const queue = new Int32Array(open.length);
  let end = 0;
  const visit = (j: number) => {
    if (j < 0 || j >= open.length || open[j] || seen[j]) return;
    seen[j] = 1;
    queue[end++] = j;
  };
  for (let start = 0; start < open.length; start++) {
    if (open[start] || seen[start]) continue;
    end = 0;
    visit(start);
    for (let k = 0; k < end; k++) {
      const i = queue[k];
      visit(i - 1);
      visit(i + 1);
      visit(i - w);
      visit(i + w);
    }
    if (end <= PEBBLE) for (let k = 0; k < end; k++) open[queue[k]] = 1;
  }
}

/** Drops points that sit on the line between their neighbors. */
function simplify(loop: [number, number][]) {
  const out = [loop[0]];
  let from = 0;
  for (let i = 2; i < loop.length; i++) {
    const [ax, ay] = loop[from];
    const [bx, by] = loop[i];
    const len = Math.hypot(bx - ax, by - ay) || 1;
    for (let k = from + 1; k < i; k++) {
      if (Math.abs((loop[k][0] - ax) * (by - ay) - (loop[k][1] - ay) * (bx - ax)) / len <= SIMPLIFY) continue;
      from = i - 1;
      out.push(loop[from]);
      break;
    }
  }
  out.push(loop[loop.length - 1]);
  return out;
}

/** Marching squares around the positive cells, wound the same way as canvas arcs so their fills add up. */
function contour(field: Float32Array, w: number, h: number, x0: number, y0: number): [number, number][][] {
  const points = new Map<number, [number, number]>();
  const next = new Map<number, number>();
  const cross = (a: number, b: number) => {
    const flat = b - a === 1;
    const key = a * 2 + (flat ? 0 : 1);
    const u = field[a] / (field[a] - field[b]);
    points.set(key, [x0 + ((a % w) + (flat ? u : 0)) * CELL, y0 + (Math.floor(a / w) + (flat ? 0 : u)) * CELL]);
    return key;
  };
  const corners = [0, 0, 0, 0];
  const exits: number[] = [];
  const entries: number[] = [];
  for (let row = 0; row < h - 1; row++) {
    for (let col = 0; col < w - 1; col++) {
      const i = row * w + col;
      corners[0] = i;
      corners[1] = i + 1;
      corners[2] = i + w + 1;
      corners[3] = i + w;
      const first = field[i] > 0;
      if (field[i + 1] > 0 === first && field[i + w] > 0 === first && field[i + w + 1] > 0 === first) continue;
      exits.length = entries.length = 0;
      for (let k = 0; k < 4; k++) {
        const a = corners[k];
        const b = corners[(k + 1) % 4];
        if (field[a] > 0 === field[b] > 0) continue;
        (field[a] > 0 ? exits : entries).push(cross(Math.min(a, b), Math.max(a, b)));
      }
      // Each run of positive corners is closed from where the walk leaves it back to where it entered.
      exits.forEach((from, k) => next.set(from, entries[first ? (k + entries.length - 1) % entries.length : k]));
    }
  }
  const loops: [number, number][][] = [];
  for (const start of next.keys()) {
    const loop: [number, number][] = [];
    for (let k: number | undefined = start; k !== undefined && next.has(k); ) {
      loop.push(points.get(k)!);
      const to: number = next.get(k)!;
      next.delete(k);
      k = to;
    }
    if (loop.length > 2) loops.push(simplify(loop));
  }
  return loops;
}

/** The smoothed outline of a stretch of cave: what collision, drawing, sonar and the map all go by. */
export class CaveShape {
  readonly left: number;
  readonly right: number;
  readonly loops: [number, number][][];
  private readonly top: number;
  private readonly cols: number;
  private readonly rows: number;
  private readonly field: Float32Array;
  private cached?: Path2D;

  constructor({ x0, x1, discs, floorAt, cavern }: CaveCut) {
    let [left, right, top, bottom] = [Infinity, -Infinity, Infinity, -Infinity];
    for (const d of discs) {
      left = Math.min(left, d.x - d.r);
      right = Math.max(right, d.x + d.r);
      top = Math.min(top, d.y - d.r);
      bottom = Math.max(bottom, d.y + d.r);
    }
    if (cavern) {
      [left, right] = [x0, x1];
      for (let x = x0; x <= x1; x += 40) {
        top = Math.min(top, cavern.top(x));
        bottom = Math.max(bottom, cavern.bottom(x));
      }
    }
    left = Math.floor((left - PAD) / CELL) * CELL;
    top = Math.floor((top - PAD) / CELL) * CELL;
    const w = Math.ceil((right + PAD - left) / CELL);
    const h = Math.ceil((bottom + PAD - top) / CELL);
    this.left = left;
    this.right = left + w * CELL;
    this.top = top;
    this.cols = w;
    this.rows = h;

    const floors = Float32Array.from({ length: w }, (_, col) => floorAt(left + col * CELL));
    const open = new Uint8Array(w * h);
    const tunnel = new Uint8Array(w * h);
    const carve = (col: number, row: number) => {
      const x = left + col * CELL;
      if (x < x0 || x > x1 || top + row * CELL <= floors[col]) return;
      open[row * w + col] = tunnel[row * w + col] = 1;
    };
    for (let row = 0; row < h; row++) {
      for (let col = 0; col < w; col++) if (top + row * CELL <= floors[col]) open[row * w + col] = 1;
    }
    for (const d of discs) {
      for (let row = Math.ceil((d.y - d.r - top) / CELL); row * CELL + top <= d.y + d.r; row++) {
        const half = Math.sqrt(Math.max(0, d.r ** 2 - (top + row * CELL - d.y) ** 2));
        for (let col = Math.ceil((d.x - half - left) / CELL); col * CELL + left <= d.x + half; col++) carve(col, row);
      }
    }
    if (cavern) {
      for (let col = 0; col < w; col++) {
        const x = left + col * CELL;
        for (let row = Math.floor((cavern.top(x) - top) / CELL) + 1; top + row * CELL <= cavern.bottom(x); row++) carve(col, row);
      }
    }

    const rounded = roundPoints(open, tunnel, w, h);
    clearPebbles(rounded, w);
    const outside = distances(rounded, 1, w, h);
    const inside = distances(rounded, 0, w, h);
    const field = new Float32Array(w * h);
    for (let i = 0; i < field.length; i++) field[i] = rounded[i] ? inside[i] - CELL / 2 : CELL / 2 - outside[i];
    wallMiddles(open, w, h).forEach((middle, k) => {
      const d = distances(middle, 1, w, h);
      for (let i = 0; i < field.length; i++) field[i] = Math.min(field[i], d[i] - WALLS[k] / 2);
    });
    blur(field, w, h);
    const toTunnel = distances(tunnel, 1, w, h);
    for (let row = 0; row < h; row++) {
      for (let col = 0; col < w; col++) {
        const i = row * w + col;
        const depth = top + row * CELL - floors[col];
        const trim = FLOOR_TRIM * (1 - Math.min(1, Math.max(0, (depth - 10) / 30)));
        const edge = row === 0 || col === 0 || row === h - 1 || col === w - 1;
        // Stops just above the floor line: the sea over it needs no outline.
        field[i] = edge ? -CELL : Math.min(field[i] - trim, depth + 8, NEAR - toTunnel[i]);
      }
    }
    this.field = field;
    this.loops = contour(field, w, h, left, top);
  }

  /** True where the smoothed cave has no rock. */
  opens(x: number, y: number): boolean {
    const u = (x - this.left) / CELL;
    const v = (y - this.top) / CELL;
    if (u < 0 || v < 0 || u >= this.cols - 1 || v >= this.rows - 1) return false;
    const i = Math.floor(v) * this.cols + Math.floor(u);
    const fu = u % 1;
    const fv = v % 1;
    const f = this.field;
    const n = this.cols;
    return (f[i] * (1 - fu) + f[i + 1] * fu) * (1 - fv) + (f[i + n] * (1 - fu) + f[i + n + 1] * fu) * fv > 0;
  }

  get path(): Path2D {
    if (!this.cached) {
      this.cached = new Path2D();
      for (const loop of this.loops) {
        loop.forEach(([x, y], i) => (i ? this.cached!.lineTo(x, y) : this.cached!.moveTo(x, y)));
        this.cached.closePath();
      }
    }
    return this.cached;
  }
}

/** One path around several shapes, for filling and clipping. */
export function caveOutline(shapes: readonly CaveShape[]): Path2D {
  const path = new Path2D();
  for (const s of shapes) path.addPath(s.path);
  return path;
}
