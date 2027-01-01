/** Shows the part of the interface a setting is about and rocks it side to side. */

export type Part = "map" | "depth" | "music" | "skins" | "hud" | "touch" | "all";

const SWING_DEG = 3;
const SWING_MS = 600;
const FRAMES = 24;
const ID = "hud-wiggle";

const MAP = ":scope > .minimap, :scope > .minimap-tab";
const DEPTH = ":scope > .depth-meter";

const all = (root: HTMLElement, selector: string) => [...root.querySelectorAll<HTMLElement>(selector)];
const each = (root: HTMLElement, selector: string) => all(root, selector).map((el) => [el]);

/** The elements to rock, grouped by what turns as one piece. */
function groups(root: HTMLElement, part: Part): HTMLElement[][] {
  if (part === "map") return [all(root, MAP)];
  if (part === "depth") return [all(root, DEPTH)];
  if (part === "music") return [all(root, "#zen-player")];
  if (part === "skins") return [all(root, "#btn-skins")];
  if (part === "hud") return each(root, ".hud > *");
  if (part === "touch") return each(root, ".touch-buttons > *");
  return (["hud", "depth", "map", "touch"] as const).flatMap((p) => groups(root, p));
}

let running: Animation[] = [];
let restore: (() => void) | null = null;

/** Brings a switched-off part into view, returning how to put it back. */
function reveal(root: HTMLElement, modal: HTMLElement, part: Part) {
  if (part === "map" || part === "all") {
    root.classList.add("map-peek");
    return () => root.classList.remove("map-peek");
  }
  if (part === "music") {
    const never = modal.querySelector('[data-music-pos="never"]');
    root.classList.remove("no-music-player");
    return () => root.classList.toggle("no-music-player", never?.getAttribute("aria-pressed") === "true");
  }
  if (part === "skins") {
    const toggle = modal.querySelector("#skins-shortcut");
    const button = root.querySelector<HTMLElement>("#btn-skins")!;
    button.hidden = false;
    return () => (button.hidden = toggle?.getAttribute("aria-checked") !== "true");
  }
  return null;
}

/** Rotates the elements together about the middle of what they draw. */
function swing(els: HTMLElement[]) {
  // the depth meter's own box is much bigger than what it draws
  const drawn = els.flatMap((el) => (el.matches(".depth-meter") ? [...el.querySelectorAll(".dm-frame, .dm-tag, .dm-depth")] : [el]));
  const boxes = drawn.map((el) => el.getBoundingClientRect()).filter((r) => r.width);
  if (!boxes.length) return [];
  const cx = (Math.min(...boxes.map((r) => r.left)) + Math.max(...boxes.map((r) => r.right))) / 2;
  const cy = (Math.min(...boxes.map((r) => r.top)) + Math.max(...boxes.map((r) => r.bottom))) / 2;
  return els.flatMap((el) => {
    const r = el.getBoundingClientRect();
    if (!r.width) return [];
    const style = getComputedStyle(el);
    const m = new DOMMatrix(style.transform === "none" ? undefined : style.transform);
    const [ox, oy] = style.transformOrigin.split(" ").map(parseFloat);
    const zoom = r.width / (el.offsetWidth * m.a);
    // `rotate` turns about the transform origin, so a translate moves the pivot to the shared middle
    const dx = m.e + m.a * (el.offsetWidth / 2 - ox) + (cx - (r.left + r.width / 2)) / zoom;
    const dy = m.f + m.d * (el.offsetHeight / 2 - oy) + (cy - (r.top + r.height / 2)) / zoom;
    const frames = Array.from({ length: FRAMES + 1 }, (_, i) => {
      const deg = SWING_DEG * Math.sin((i / FRAMES) * Math.PI * 2);
      const cos = Math.cos((deg * Math.PI) / 180);
      const sin = Math.sin((deg * Math.PI) / 180);
      return { rotate: `${deg}deg`, translate: `${dx - dx * cos + dy * sin}px ${dy - dx * sin - dy * cos}px` };
    });
    return [el.animate(frames, { id: ID, duration: SWING_MS, iterations: Infinity, composite: "add" })];
  });
}

export function previewPart(root: HTMLElement, modal: HTMLElement, part: Part) {
  endPreview(true);
  restore = reveal(root, modal, part);
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  running = groups(root, part).flatMap(swing);
}

/** Lets the current swing come back to level, or drops it at once. */
export function endPreview(now = false) {
  running.forEach((a) => {
    if (now) return a.cancel();
    // every half swing ends level
    a.effect?.updateTiming({ iterations: Math.ceil((Number(a.currentTime) / SWING_MS) * 2) / 2 });
  });
  // a settling swing stays listed, so the next preview can drop it before measuring
  if (now) running = [];
  restore?.();
  restore = null;
}
