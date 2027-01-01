/** The hover tooltip that trails the mouse and swings with its sideways speed. */

export const TIP_GAP = 16;
const MAX_TILT = 22;

export function createTip(host: HTMLElement) {
  const tip = document.createElement("div");
  tip.className = "pos-tip";
  tip.setAttribute("aria-hidden", "true");
  host.append(tip);

  const mouse = { x: 0, y: 0 };
  let lastX = 0;
  let last = 0;
  let speed = 0;
  let angle = 0;
  let spin = 0;
  let raf = 0;

  const draw = () => {
    const half = tip.offsetWidth / 2;
    const x = Math.min(Math.max(mouse.x, half + 4), innerWidth - half - 4);
    let y = mouse.y - TIP_GAP - tip.offsetHeight;
    if (y < 4) y = mouse.y + TIP_GAP + 8;
    tip.style.translate = `${x - half}px ${y}px`;
    tip.style.rotate = `${angle}deg`;
  };
  // a damped spring, so the tip trails the mouse's sideways speed and settles with a little swing
  const tick = (now: number) => {
    const dt = Math.min(0.033, (now - last) / 1000 || 0.016);
    last = now;
    speed += ((mouse.x - lastX) / dt - speed) * Math.min(1, dt * 14);
    lastX = mouse.x;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const goal = still ? 0 : Math.max(-MAX_TILT, Math.min(MAX_TILT, speed * -0.035));
    spin += ((goal - angle) * 220 - spin * 16) * dt;
    angle += spin * dt;
    draw();
    raf = tip.isConnected && tip.classList.contains("show") ? requestAnimationFrame(tick) : 0;
  };

  const move = (x: number, y: number) => {
    mouse.x = x;
    mouse.y = y;
  };
  const show = (text: string, x: number, y: number, follow: boolean) => {
    tip.textContent = text;
    move(x, y);
    if (!tip.classList.contains("show")) {
      lastX = x;
      speed = angle = spin = 0;
      tip.classList.add("show");
    }
    draw();
    if (follow && !raf) {
      last = performance.now();
      raf = requestAnimationFrame(tick);
    }
  };
  const hide = () => {
    tip.classList.remove("show");
    cancelAnimationFrame(raf);
    raf = 0;
  };
  return { show, move, hide };
}

const ICON_BUTTONS =
  ".title-icon, .delete-back, .avatar-arrow, .icon-btn, .tut-close, #zen-prev, #zen-play, #zen-next";

/** Gives every icon button in scope the tooltip. */
export function tipIconButtons(scope: HTMLElement, host: HTMLElement = scope) {
  scope.querySelectorAll<HTMLElement>(ICON_BUTTONS).forEach((b) => hoverTip(b, host));
}

/** Gives one button the tooltip, on mouse hover and keyboard focus. */
function hoverTip(button: HTMLElement, host: HTMLElement) {
  const tip = createTip(host);
  // the native tooltip would double up
  const short = button.title;
  button.removeAttribute("title");
  const text = () => short || button.getAttribute("aria-label") || "";
  button.addEventListener("pointerenter", (e) => {
    if (e.pointerType !== "touch") tip.show(text(), e.clientX, e.clientY, true);
  });
  button.addEventListener("pointermove", (e) => tip.move(e.clientX, e.clientY));
  button.addEventListener("pointerleave", tip.hide);
  button.addEventListener("focus", () => {
    if (!button.matches(":focus-visible")) return;
    const r = button.getBoundingClientRect();
    const y = r.top < 48 ? r.bottom - TIP_GAP - 2 : r.top + TIP_GAP - 8;
    tip.show(text(), r.left + r.width / 2, y, false);
  });
  button.addEventListener("blur", tip.hide);
  button.addEventListener("click", tip.hide);
}
