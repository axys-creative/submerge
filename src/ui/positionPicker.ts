/** Sliding icon pickers for settings, with a tooltip that swings after the mouse and, for screen positions, an outline of where the part would go. */

export type MapPos = "left" | "center" | "right";
export type DepthPos = "left" | "right";
export type MusicShow = "always" | "sub" | "never";
type Kind = "map" | "depth" | "music";

interface Option {
  pos: string;
  label: string;
  icon: string;
}

const screen = (x: number, y: number, w: number, h: number) =>
  `<rect class="line" x="1.5" y="1.5" width="21" height="17" rx="3"/><rect class="fill" x="${x}" y="${y}" width="${w}" height="${h}" rx="1.2"/>`;

const PICKERS: Record<Kind, { title: string; options: Option[] }> = {
  map: {
    title: "Minimap position",
    options: [
      { pos: "left", label: "Bottom left", icon: screen(4, 10, 6, 6) },
      { pos: "center", label: "Bottom center", icon: screen(9, 10, 6, 6) },
      { pos: "right", label: "Top right", icon: screen(14, 4, 6, 6) },
    ],
  },
  depth: {
    title: "Depth meter position",
    options: [
      { pos: "left", label: "Left", icon: screen(4, 4, 4, 12) },
      { pos: "right", label: "Right", icon: screen(16, 4, 4, 12) },
    ],
  },
  music: {
    title: "Sub music player",
    options: [
      {
        pos: "always",
        label: "Always",
        icon: `<path class="line" d="M12 10C10 7 8.500 6 6.500 6a4 4 0 0 0 0 8c2 0 3.500-1 5.500-4s3.500-4 5.500-4a4 4 0 0 1 0 8c-2 0-3.500-1-5.500-4z"/>`,
      },
      {
        pos: "sub",
        label: "Sub only",
        icon: `<rect class="line" x="3" y="9" width="18" height="9" rx="4.500"/><path class="line" d="M9 9V5.500h5V9M11.500 5.500V2.500H15"/><circle class="fill" cx="9" cy="13.500" r="1.500"/><circle class="fill" cx="15" cy="13.500" r="1.500"/>`,
      },
      { pos: "never", label: "Never", icon: `<circle class="line" cx="12" cy="10" r="7.500"/><path class="line" d="M6.700 4.700l10.600 10.600"/>` },
    ],
  },
};
const MOVE_MS = 550;
const TIP_GAP = 16;
const MAX_TILT = 22;
const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

const indexOf = (kind: Kind, pos: string) => PICKERS[kind].options.findIndex((o) => o.pos === pos);

export function pickerRow(kind: Kind, current: string) {
  const { title, options } = PICKERS[kind];
  const buttons = options.map(
    ({ pos, label, icon }) =>
      `<button type="button" data-${kind}-pos="${pos}" data-label="${label}" aria-label="${label}" aria-pressed="${pos === current}"><svg viewBox="0 0 24 20" aria-hidden="true">${icon}</svg></button>`,
  );
  return `<div class="sound-row switch-row"><span>${title}</span><span class="pos-pick" data-pick="${kind}" role="group" aria-label="${title}" style="--i:${indexOf(kind, current)}"><span class="pos-pick-knob"></span>${buttons.join("")}</span></div>`;
}

export function syncPicker(scope: HTMLElement, kind: Kind, current: string) {
  scope.querySelector<HTMLElement>(`[data-pick="${kind}"]`)?.style.setProperty("--i", String(indexOf(kind, current)));
  scope
    .querySelectorAll<HTMLElement>(`[data-${kind}-pos]`)
    .forEach((b) => b.setAttribute("aria-pressed", String(b.getAttribute(`data-${kind}-pos`) === current)));
}

const parts = (root: HTMLElement) => [...root.querySelectorAll<HTMLElement>(":scope > .minimap, :scope > .minimap-tab")];
const movers = (root: HTMLElement) => [...parts(root), ...root.querySelectorAll<HTMLElement>(":scope > .depth-meter")];

/** Switches the position classes with the map's own transitions held off. */
function place(root: HTMLElement, apply: () => void) {
  root.classList.add("map-measure");
  apply();
  void root.offsetWidth;
  root.classList.remove("map-measure");
}

/** Glides the minimap and depth meter from where they are to where `apply` puts them. */
export function glide(root: HTMLElement, apply: () => void) {
  if (reducedMotion()) return apply();
  const els = movers(root);
  const from = els.map((el) => el.getBoundingClientRect());
  els.forEach((el) => el.getAnimations().forEach((a) => a.id === "hud-move" && a.cancel()));
  place(root, apply);
  els.forEach((el, i) => {
    const to = el.getBoundingClientRect();
    if (Math.abs(from[i].left - to.left) < 1 && Math.abs(from[i].top - to.top) < 1) return;
    const zoom = parseFloat(getComputedStyle(el).zoom) || 1;
    el.animate(
      [{ translate: `${(from[i].left - to.left) / zoom}px ${(from[i].top - to.top) / zoom}px` }, { translate: "0px 0px" }],
      { id: "hud-move", duration: MOVE_MS, easing: "cubic-bezier(0.3, 0, 0.2, 1)", composite: "add" },
    );
  });
}

/** The screen box the pinned minimap and its tab would fill at `pos`. */
function mapBox(root: HTMLElement, pos: MapPos) {
  const classes = ["map-center", "map-right", "map-unpinned"];
  const had = classes.map((c) => root.classList.contains(c));
  let rects: DOMRect[] = [];
  root.classList.add("map-measure");
  root.classList.toggle("map-center", pos === "center");
  root.classList.toggle("map-right", pos === "right");
  root.classList.remove("map-unpinned");
  const els = parts(root);
  els.forEach((el) => el.getAnimations().forEach((a) => a.id === "hud-move" && a.finish()));
  rects = els.map((el) => el.getBoundingClientRect()).filter((r) => r.width);
  classes.forEach((c, i) => root.classList.toggle(c, had[i]));
  void root.offsetWidth;
  root.classList.remove("map-measure");
  if (!rects.length) return null;
  const left = Math.min(...rects.map((r) => r.left));
  const top = Math.min(...rects.map((r) => r.top));
  return {
    left,
    top,
    width: Math.max(...rects.map((r) => r.right)) - left,
    height: Math.max(...rects.map((r) => r.bottom)) - top,
  };
}

/** The screen box the depth meter would fill on that side. */
function depthBox(root: HTMLElement, pos: DepthPos) {
  const meter = root.querySelector<HTMLElement>(":scope > .depth-meter");
  if (!meter) return null;
  const live = meter.getBoundingClientRect();
  const drawn = [...meter.querySelectorAll<HTMLElement>(".dm-frame, .dm-tag, .dm-depth")].map((el) => el.getBoundingClientRect()).filter((r) => r.width);
  if (!live.width || !drawn.length) return null;
  const mirrored = root.classList.contains("depth-right");
  const reach = Math.max(...drawn.map((r) => (mirrored ? live.right - r.left : r.right - live.left)));
  // an empty stand-in, so the meter's own fade-in neither moves the box nor gets cut short
  const probe = document.createElement("div");
  probe.className = "depth-meter";
  probe.style.visibility = "hidden";
  const had = mirrored;
  root.classList.toggle("depth-right", pos === "right");
  root.append(probe);
  const r = probe.getBoundingClientRect();
  probe.remove();
  root.classList.toggle("depth-right", had);
  return { left: pos === "right" ? r.right - reach : r.left, top: r.top, width: reach, height: r.height };
}

/** Adds the hover tooltip and outline to a freshly drawn settings menu. */
export function setupPickers(root: HTMLElement, modal: HTMLElement) {
  const pickers = modal.querySelectorAll<HTMLElement>(".pos-pick");
  if (!pickers.length) return;
  const ghost = document.createElement("div");
  ghost.className = "pos-ghost";
  const tip = document.createElement("div");
  tip.className = "pos-tip";
  tip.setAttribute("aria-hidden", "true");
  modal.prepend(ghost);
  modal.append(tip);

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
    tip.style.translate = `${x - half}px ${mouse.y - TIP_GAP - tip.offsetHeight}px`;
    tip.style.rotate = `${angle}deg`;
  };
  // a damped spring, so the tip trails the mouse's sideways speed and settles with a little swing
  const tick = (now: number) => {
    const dt = Math.min(0.033, (now - last) / 1000 || 0.016);
    last = now;
    speed += ((mouse.x - lastX) / dt - speed) * Math.min(1, dt * 14);
    lastX = mouse.x;
    const goal = reducedMotion() ? 0 : Math.max(-MAX_TILT, Math.min(MAX_TILT, speed * 0.035));
    spin += ((goal - angle) * 220 - spin * 16) * dt;
    angle += spin * dt;
    draw();
    raf = tip.isConnected && tip.classList.contains("show") ? requestAnimationFrame(tick) : 0;
  };

  const show = (button: HTMLElement, x: number, y: number, follow: boolean) => {
    tip.textContent = button.dataset.label!;
    mouse.x = x;
    mouse.y = y;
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
    const { mapPos, depthPos } = button.dataset;
    const box =
      button.getAttribute("aria-pressed") === "true" ? null : mapPos ? mapBox(root, mapPos as MapPos) : depthPos ? depthBox(root, depthPos as DepthPos) : null;
    if (box) for (const [k, v] of Object.entries(box)) ghost.style.setProperty(k, `${v}px`);
    ghost.classList.toggle("show", !!box);
  };
  const hide = () => {
    tip.classList.remove("show");
    ghost.classList.remove("show");
    cancelAnimationFrame(raf);
    raf = 0;
  };

  let over: HTMLElement | null = null;
  pickers.forEach((picker) => {
    picker.addEventListener("pointermove", (e) => {
      if (e.pointerType === "touch") return;
      const button = (e.target as Element).closest<HTMLElement>("button");
      if (!button) return;
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      if (button !== over) show((over = button), e.clientX, e.clientY, true);
    });
    picker.addEventListener("pointerleave", () => {
      over = null;
      hide();
    });
    picker.addEventListener("click", () => ghost.classList.remove("show"));
    picker.addEventListener("focusin", (e) => {
      const button = e.target as HTMLElement;
      if (!button.matches(":focus-visible")) return;
      const r = button.getBoundingClientRect();
      show(button, r.left + r.width / 2, r.top + TIP_GAP - 8, false);
    });
    picker.addEventListener("focusout", hide);
  });
}
