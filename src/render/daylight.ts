import { clamp } from '../util';

export const DAY_SECONDS = 240;
export const START_DAY = 0.35;
export const NOON = 0.5;

export interface Daylight {
  /** 0 in full daylight, 1 in full night. */
  night: number;
  /** Peaks at sunrise and sunset. */
  warm: number;
  sunAngle: number;
}

/** day runs 0..1: 0 midnight, 0.25 sunrise, 0.5 noon, 0.75 sunset. */
export function daylight(day: number): Daylight {
  const sunAngle = (day - 0.25) * Math.PI * 2;
  const h = Math.sin(sunAngle);
  const n = clamp((0.1 - h) / 0.45, 0, 1);
  return { night: n * n * (3 - 2 * n), warm: clamp(1 - Math.abs(h - 0.05) / 0.3, 0, 1), sunAngle };
}

export const MOON_PHASES = ['New moon', 'Waxing crescent', 'First quarter', 'Waxing gibbous', 'Full moon', 'Waning gibbous', 'Last quarter', 'Waning crescent'];

/** One phase per night, changing at noon so it holds all night; the first night is a waxing crescent. */
export function moonPhase(days: number, day: number) {
  const night = Math.round(days - day) + (day >= 0.5 ? 1 : 0);
  return (night % MOON_PHASES.length) / MOON_PHASES.length;
}
