import { COLOSSAL_SCALE, GIANT_SCALE } from '../data/creatures';
import { clamp, damp, lerp, rand } from '../util';
import type { Host } from './clingers';
import type { Creature } from './world';

/** Share of the sub's speed each squid takes while wrapped around it. */
const DRAG = { giant: 0.35, colossal: 0.45 };
/** Seconds a squid holds on: a range in Classic, a flat time in Casual and Kid. */
const HOLD_TIME: [number, number] = [5, 10];
const GENTLE_HOLD_TIME = 3;
const SETTLE_TIME = 0.35;
export const WRAP_TIME = 0.8;
export const UNWRAP_TIME = 0.6;
/** Seconds a squid that has let go waits before lunging again. */
const SPENT_TIME = 8;
const JET_SPEED = 230;
/** Depth and floor clearance in px under which the squid moves to the sub's other side. */
const ROOM = 170;

/** A squid wrapped around the sub. `u` and `v` are its head's place, forward and down, and `du` and `dv` the way its mantle points. */
export interface Grip {
  c: Creature & { kind: 'giant' | 'colossal' };
  t: number;
  left: number;
  end: 1 | -1;
  side: 1 | -1;
  /** -1 with the head over the sub, 1 with it under. */
  lie: number;
  fromU: number;
  fromV: number;
  u: number;
  v: number;
  du: number;
  dv: number;
}

export const gripScale = (c: Creature) => (c.kind === 'colossal' ? COLOSSAL_SCALE : GIANT_SCALE);

export const canGrip = (c: Creature): c is Grip['c'] => (c.kind === 'giant' || c.kind === 'colossal') && !c.prey;

export class SquidGrip {
  held: Grip | null = null;

  clear() {
    this.held = null;
  }

  /** The share of its speed the sub keeps. */
  get pace() {
    return this.held ? 1 - DRAG[this.held.c.kind] : 1;
  }

  grab(c: Grip['c'], host: Host, gentle: boolean) {
    const dx = (c.x - host.x) * host.facing;
    const dy = c.y - host.y;
    const cos = Math.cos(host.tilt);
    const sin = Math.sin(host.tilt);
    const u = dx * cos + dy * sin;
    const v = -dx * sin + dy * cos;
    const side = v > 0 ? 1 : -1;
    this.held = {
      c,
      t: 0,
      left: gentle ? GENTLE_HOLD_TIME : rand(Math.random, ...HOLD_TIME),
      end: u > 0 ? 1 : -1,
      side,
      lie: side,
      fromU: u,
      fromV: v,
      u,
      v,
      du: 0,
      dv: side,
    };
    c.state = 'rest';
    c.vx = c.vy = 0;
  }

  /** Keeps the squid on the sub, returning true once its grip has run out. */
  hold(dt: number, host: Host, floorGap: number) {
    const g = this.held;
    if (!g) return false;
    g.t += dt;
    g.left -= dt;
    const side = host.y < ROOM ? 1 : floorGap < ROOM ? -1 : g.side;
    g.lie += (side - g.lie) * damp(3, dt);
    const scale = gripScale(g.c);
    const reach = g.lie < 0 ? host.above : host.below;
    const settle = clamp(g.t / SETTLE_TIME, 0, 1);
    g.u = lerp(g.fromU, g.end * host.half * 0.2, settle);
    g.v = lerp(g.fromV, g.lie * (reach + 17 * scale), settle);
    const len = Math.hypot(g.end * 0.55, g.lie);
    g.du = (g.end * 0.55) / len;
    g.dv = g.lie / len;

    const cos = Math.cos(host.tilt);
    const sin = Math.sin(host.tilt);
    const dx = host.facing * (g.du * cos - g.dv * sin);
    const dy = g.du * sin + g.dv * cos;
    const c = g.c;
    c.x = host.x + host.facing * (g.u * cos - g.v * sin) + dx * 5 * scale;
    c.y = host.y + g.u * sin + g.v * cos + dy * 5 * scale;
    c.angle = Math.atan2(dy, dx);
    c.facing = dx > 0 ? 1 : -1;
    c.phase += dt;
    return g.left <= 0;
  }

  /** Lets go, returning the squid jetting away for the world to take back. */
  release(): Creature | null {
    const c = this.held?.c;
    if (!c) return null;
    this.held = null;
    c.vx = Math.cos(c.angle) * JET_SPEED;
    c.vy = Math.sin(c.angle) * JET_SPEED;
    c.state = 'rest';
    c.timer = SPENT_TIME;
    return c;
  }
}
