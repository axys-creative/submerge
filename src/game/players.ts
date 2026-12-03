import { SAVE_KEY } from '../config';

export const AVATAR_IDS = ['sub', 'fish', 'shark', 'ship', 'turtle', 'whale'] as const;
export type AvatarId = (typeof AVATAR_IDS)[number];
export interface Player {
  name: string;
  avatar: AvatarId;
}
/** Where to land after the reload that switches players. */
export type Landing = 'title' | 'picker';

export const MAX_PLAYERS = 3;
export const NAME_MAX = 12;
const PLAYERS_KEY = 'submerge.players.v1';
const LANDING_KEY = 'submerge.landing';

// The first slot keeps the original key, so a game saved before profiles existed carries over.
export const slotKey = (i: number) => (i ? `${SAVE_KEY}.${i + 1}` : SAVE_KEY);

function read() {
  let raw: any = null;
  try {
    raw = JSON.parse(localStorage.getItem(PLAYERS_KEY) ?? 'null');
  } catch {}
  const players = Array.from({ length: MAX_PLAYERS }, (_, i): Player | null => {
    const p = raw?.players?.[i];
    if (typeof p?.name === 'string' && AVATAR_IDS.includes(p.avatar)) return { name: p.name.slice(0, NAME_MAX), avatar: p.avatar };
    try {
      if (localStorage.getItem(slotKey(i))) return { name: `Player ${i + 1}`, avatar: 'sub' };
    } catch {}
    return null;
  });
  let active = Number.isInteger(raw?.active) && raw.active >= 0 && raw.active < MAX_PLAYERS ? (raw.active as number) : 0;
  if (!players[active]) active = Math.max(0, players.findIndex(Boolean));
  return { players, active };
}

const state = read();

export const players: readonly (Player | null)[] = state.players;
/** The save slot this page plays; it only changes by reloading. */
export const slot = state.active;
let slotRemoved = false;

export const playerCount = () => state.players.filter(Boolean).length;
export const canWriteSlot = () => !slotRemoved;

function write() {
  try {
    localStorage.setItem(PLAYERS_KEY, JSON.stringify(state));
  } catch {}
}

export function setPlayer(i: number, player: Player) {
  state.players[i] = player;
  write();
}

export function removePlayer(i: number) {
  state.players[i] = null;
  if (i === slot) slotRemoved = true;
  try {
    localStorage.removeItem(slotKey(i));
  } catch {}
  write();
}

export function switchPlayer(i: number, landing: Landing) {
  state.active = i;
  write();
  try {
    sessionStorage.setItem(LANDING_KEY, landing);
  } catch {}
  location.reload();
}

export function takeLanding(): Landing | null {
  try {
    const v = sessionStorage.getItem(LANDING_KEY);
    sessionStorage.removeItem(LANDING_KEY);
    return v === 'title' || v === 'picker' ? v : null;
  } catch {
    return null;
  }
}
