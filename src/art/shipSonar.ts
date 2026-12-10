/** The ship's spinning mast antenna, which grows with the sonar level. */
export function drawSonarGear(ctx: CanvasRenderingContext2D, t: number, level: number, accent: string) {
  if (level < 1) return;
  const bar = (y: number, half: number, speed: number) => {
    const sweep = Math.abs(Math.cos(t * speed)) * half + 2;
    ctx.strokeStyle = accent;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(8 - sweep, y);
    ctx.lineTo(8 + sweep, y);
    ctx.stroke();
  };
  bar(-118, level > 1 ? 17 : 13, 2.2);
  if (level > 2) bar(-108, 11, 3.1);
}

/** The sonar pod under the keel that the downward pings come from. */
export function drawTransducer(ctx: CanvasRenderingContext2D, level: number, dark: string, accent: string) {
  if (level < 1) return;
  const half = 4 + level * 5;
  const deep = 4 + level * 2;
  ctx.fillStyle = dark;
  ctx.beginPath();
  ctx.roundRect(10 - half, 27, half * 2, deep, [0, 0, deep, deep]);
  ctx.fill();
  ctx.fillStyle = accent;
  for (let i = 0; i < level; i++) {
    ctx.beginPath();
    ctx.arc(10 + (i - (level - 1) / 2) * 7, 27 + deep / 2, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }
}
