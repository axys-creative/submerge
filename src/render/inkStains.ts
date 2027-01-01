const COLOR = '#14101F';
/** Seconds over which the stains fade away at the end. */
export const INK_STAIN_FADE = 3;

/** Where each splotch sits (shares of the sub's half length and hull height) and its radius. */
const SPLOTCHES = [
  [-0.7, -0.4, 7],
  [-0.4, 0.5, 9],
  [-0.15, -0.9, 6],
  [0.05, 0.25, 8],
  [0.35, -0.55, 7],
  [0.45, 0.75, 6],
  [0.75, -0.25, 4],
];
const HULL_HEIGHT = 24;

const layer = document.createElement('canvas');

/** Splatters ink over the sub, only where `paint` draws something; `main` is already in the sub's local space. */
export function drawInkStains(main: CanvasRenderingContext2D, paint: (c: CanvasRenderingContext2D) => void, half: number, alpha: number) {
  const tf = main.getTransform();
  const r = (half + 30) * Math.hypot(tf.a, tf.b);
  const size = Math.ceil(r * 2);
  if (layer.width !== size) layer.width = layer.height = size;
  const c = layer.getContext('2d')!;
  const x = Math.floor(tf.e - r);
  const y = Math.floor(tf.f - r);
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.globalCompositeOperation = 'source-over';
  c.clearRect(0, 0, size, size);
  c.setTransform(tf.a, tf.b, tf.c, tf.d, tf.e - x, tf.f - y);
  paint(c);
  c.globalCompositeOperation = 'source-in';
  // one path, so overlapping blobs don't darken twice
  c.fillStyle = COLOR;
  c.beginPath();
  SPLOTCHES.forEach(([u, v, radius], i) => {
    const px = u * half;
    const py = v * HULL_HEIGHT;
    for (let k = 0; k < 6; k++) {
      const a = i * 2.4 + k * 1.9;
      const d = k ? radius * (0.8 + (k % 3) * 0.3) : 0;
      const dot = k ? radius * (0.5 - k * 0.06) : radius;
      const dx = px + Math.cos(a) * d;
      const dy = py + Math.sin(a) * d;
      c.moveTo(dx + dot, dy);
      c.arc(dx, dy, dot, 0, Math.PI * 2);
    }
  });
  c.fill();
  main.save();
  main.setTransform(1, 0, 0, 1, 0, 0);
  main.globalAlpha *= alpha;
  main.drawImage(layer, x, y);
  main.restore();
}
