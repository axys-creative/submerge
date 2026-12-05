// Liquid distort after Blotter.js's LiquidDistortMaterial (MIT); simplex noise by Ashima Arts (MIT).

const PAD = 0.5;
const RIPPLE = 0.032;
const SURGE = 0.16;
const SETTLE = 1.8;

const VERT = `
attribute vec2 p;
varying vec2 uv;
void main() {
  uv = vec2(p.x, -p.y) * 0.5 + 0.5;
  gl_Position = vec4(p, 0.0, 1.0);
}`;

const FRAG = `
precision mediump float;
varying vec2 uv;
uniform sampler2D text;
uniform vec2 size;
uniform float time, amp;

vec3 mod289(vec3 x) { return x - floor(x / 289.0) * 289.0; }
vec4 mod289(vec4 x) { return x - floor(x / 289.0) * 289.0; }
vec4 permute(vec4 x) { return mod289((x * 34.0 + 1.0) * x); }
float snoise(vec3 v) {
  const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
  vec3 i = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);
  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g, l.zxy);
  vec3 i2 = max(g, l.zxy);
  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy;
  vec3 x3 = x0 - 0.5;
  i = mod289(i);
  vec4 p = permute(permute(permute(i.z + vec4(0.0, i1.z, i2.z, 1.0))
    + i.y + vec4(0.0, i1.y, i2.y, 1.0)) + i.x + vec4(0.0, i1.x, i2.x, 1.0));
  vec4 j = p - 49.0 * floor(p / 49.0);
  vec4 gx = floor(j / 7.0);
  vec4 gy = floor(j - 7.0 * gx);
  vec4 x = (gx * 2.0 + 0.5) / 7.0 - 1.0;
  vec4 y = (gy * 2.0 + 0.5) / 7.0 - 1.0;
  vec4 h = 1.0 - abs(x) - abs(y);
  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);
  vec4 s0 = floor(b0) * 2.0 + 1.0;
  vec4 s1 = floor(b1) * 2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));
  vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);
  vec4 norm = 1.79284291400159 - 0.85373472095314 * vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3));
  p0 *= norm.x;
  p1 *= norm.y;
  p2 *= norm.z;
  p3 *= norm.w;
  vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
}

void main() {
  vec2 em = uv * size;
  float nx = snoise(vec3(em * 1.6, time));
  float ny = snoise(vec3(em * 1.6 + 7.3, time));
  vec4 c = texture2D(text, uv + vec2(nx, ny) * amp / size);
  float glint = smoothstep(0.3, 1.0, snoise(vec3(em * vec2(2.2, 4.5), time * 1.7)));
  // Only the near-white letter faces take the aqua tint, not the coral shadow.
  float face = smoothstep(0.7, 1.0, c.g);
  c.rgb = mix(c.rgb, c.rgb * vec3(0.78, 0.95, 1.0), glint * face * 0.8);
  gl_FragColor = c;
}`;

let canvas: HTMLCanvasElement | null = null;
let draw: ((logo: HTMLElement, text: string) => void) | null = null;
let frame = 0;
let surgeFrom = -Infinity;

function setup() {
  const el = document.createElement("canvas");
  el.className = "logo-liquid";
  el.setAttribute("aria-hidden", "true");
  const gl = el.getContext("webgl");
  if (!gl) return null;

  const program = gl.createProgram()!;
  for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, src);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

  const uSize = gl.getUniformLocation(program, "size");
  const uTime = gl.getUniformLocation(program, "time");
  const uAmp = gl.getUniformLocation(program, "amp");
  const flat = document.createElement("canvas");
  let drawn = "";

  el.addEventListener("webglcontextlost", () => {
    el.parentElement?.classList.remove("liquid");
    el.remove();
    canvas = draw = null;
  });
  canvas = el;

  return (logo: HTMLElement, text: string) => {
    const style = getComputedStyle(logo);
    const font = parseFloat(style.fontSize);
    const w = logo.offsetWidth + font * PAD * 2;
    const h = logo.offsetHeight + font * PAD * 2;
    const dpr = Math.min(window.devicePixelRatio || 1, 2) * (logo.getBoundingClientRect().width / logo.offsetWidth || 1);
    const key = `${w}x${h}@${dpr}:${font}`;

    if (key !== drawn) {
      drawn = key;
      el.width = flat.width = Math.round(w * dpr);
      el.height = flat.height = Math.round(h * dpr);
      gl.viewport(0, 0, el.width, el.height);

      const ctx = flat.getContext("2d")!;
      ctx.scale(dpr, dpr);
      ctx.font = `700 ${font}px ${style.fontFamily}`;
      ctx.letterSpacing = style.letterSpacing;
      ctx.textAlign = "center";
      const m = ctx.measureText(text);
      const x = w / 2;
      const y = font * PAD + (logo.offsetHeight + m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2;
      const drop = font <= 64 ? 4 : 6;
      const coral = style.getPropertyValue("--coral").trim();

      ctx.shadowColor = "rgba(10, 18, 50, 0.4)";
      ctx.shadowBlur = drop * 4 * dpr;
      ctx.shadowOffsetY = drop * 2 * dpr;
      ctx.fillStyle = coral;
      ctx.fillText(text, x, y + drop);
      ctx.shadowColor = "transparent";
      ctx.fillText(text, x, y + drop);
      ctx.fillStyle = "#fff";
      ctx.fillText(text, x, y);

      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, flat);
      gl.uniform2f(uSize, w / font, h / font);
    }

    const now = performance.now() / 1000;
    const surge = Math.max(0, 1 - (now - surgeFrom) / SETTLE);
    gl.uniform1f(uTime, now * 0.45);
    gl.uniform1f(uAmp, RIPPLE + SURGE * surge * surge);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
}

/** Draws the title as rippling water; the plain heading stays if WebGL or motion is unavailable. */
export function liquidTitle(logo: HTMLElement, surge: boolean) {
  cancelAnimationFrame(frame);
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  draw ??= setup();
  const el = canvas;
  if (!draw || !el) return;
  const text = logo.textContent!;
  logo.append(el);
  if (surge) surgeFrom = performance.now() / 1000;

  const tick = () => {
    if (!el.isConnected || !draw) return;
    if (logo.offsetWidth) {
      draw(logo, text);
      logo.classList.add("liquid");
    }
    frame = requestAnimationFrame(tick);
  };
  void document.fonts.load("700 100px Fredoka").finally(() => {
    cancelAnimationFrame(frame);
    tick();
  });
}
