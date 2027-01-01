import type { GearId, UpgradeId } from "../data/upgrades";

export type ShopIconId = UpgradeId | GearId | "weights" | "radio";

const svg = (body: string) => `<svg viewBox="0 0 24 24" aria-hidden="true">${body}</svg>`;
const line = (d: string, width = 2.4) =>
  `<path d="${d}" fill="none" stroke="currentColor" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;

/** The air, battery and bumper shapes are shared with the HUD gauges. */
export const AIR_ICON = svg('<circle cx="9" cy="14" r="6"/><circle cx="17.5" cy="6.5" r="3.5"/>');
export const BOLT_ICON = svg('<path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z"/>');
export const SHIELD_ICON = svg('<path d="M12 2 4 5v6c0 5 3.4 9.4 8 11 4.6-1.6 8-6 8-11V5l-8-3Z"/>');

export const SHOP_ICONS: Record<ShopIconId, string> = {
  oxygen: AIR_ICON,
  battery: BOLT_ICON,
  hull: SHIELD_ICON,
  // a riveted steel plate with a glint
  plating: svg(
    '<path fill-rule="evenodd" d="M5 2.5h14A2.5 2.5 0 0 1 21.5 5v14a2.5 2.5 0 0 1-2.5 2.5H5A2.5 2.5 0 0 1 2.5 19V5A2.5 2.5 0 0 1 5 2.5ZM4.9 6.2a1.3 1.3 0 1 0 2.6 0 1.3 1.3 0 1 0-2.6 0ZM16.5 6.2a1.3 1.3 0 1 0 2.6 0 1.3 1.3 0 1 0-2.6 0ZM4.9 17.8a1.3 1.3 0 1 0 2.6 0 1.3 1.3 0 1 0-2.6 0ZM16.5 17.8a1.3 1.3 0 1 0 2.6 0 1.3 1.3 0 1 0-2.6 0ZM8.5 14 14 8.5l1.8 1.8-5.5 5.5Z"/>',
  ),
  propeller: svg(
    [0, 120, 240]
      .map((turn) => `<path transform="rotate(${turn} 12 12)" d="M12 11C7.5 9 7.5 1.5 12 1.5S16.5 9 12 11Z"/>`)
      .join("") + '<circle cx="12" cy="12" r="2.6"/>',
  ),
  cargo: svg(
    '<path d="M12 2 21 6.5 12 11 3 6.5ZM2.5 8.5 11 12.8V22l-8.5-4.3ZM21.5 8.5 13 12.8V22l8.5-4.3Z"/>',
  ),
  light: svg('<path d="M3 8h5l4-3v14l-4-3H3Z"/>' + line("M15.5 12H21M15 7.5 19.5 5M15 16.5l4.5 2.5")),
  sonar: svg('<circle cx="5" cy="5" r="2.6"/>' + line("M13 5a8 8 0 0 1-8 8M20 5A15 15 0 0 1 5 20", 2.8)),
  candles: svg(
    '<path d="M12 1.5c3 3 4 4.7 4 6.4a4 4 0 0 1-8 0c0-1.7 1-3.4 4-6.4Z"/><rect x="8" y="13.5" width="8" height="9" rx="1.5"/>',
  ),
  scrubbers: svg(line("M19.5 10a8 8 0 0 0-14.5-2M5 3v5h5M4.5 14a8 8 0 0 0 14.5 2M19 21v-5h-5")),
  electrolysis: svg(
    '<path d="M9.5 5c4 4.8 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6.2 6-11Z"/><circle cx="18" cy="9" r="2.8"/><circle cx="16.5" cy="3" r="1.8"/>',
  ),
  weights: svg(
    '<path d="M7.5 10h9L20 21H4Z"/>' + line("M9.5 10V7a2.5 2.5 0 0 1 5 0v3"),
  ),
  radio: svg(
    '<path fill-rule="evenodd" d="M7 8h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V10a2 2 0 0 1 2-2ZM8 11v3h8v-3ZM9.5 18a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0Z"/>' +
      line("M8.5 8V2.5", 2.6),
  ),
};

export const shopIcon = (id: ShopIconId) =>
  `<span class="upg-icon ${id}">${SHOP_ICONS[id]}</span>`;
