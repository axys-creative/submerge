import { AVATAR_IDS, MAX_PLAYERS, NAME_MAX, players, type AvatarId, type Player } from "../game/players";
import { esc } from "../util";

const outline = (body: string) =>
  `<svg class="avatar" viewBox="0 0 48 32" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;

const AVATARS: Record<AvatarId, { label: string; svg: string }> = {
  sub: {
    label: "Submarine",
    svg: outline('<rect x="8" y="13" width="34" height="15" rx="7.5"/><path d="M19 13V8h10v5M25 8V4h5M8 20.500H3M3 15v11"/><circle cx="32" cy="20.500" r="3"/>'),
  },
  fish: {
    label: "Fish",
    svg: outline('<path d="M13 16c5-9 22-12 32 0-10 12-27 9-32 0L3 7v18Z"/><circle cx="35" cy="13" r="1.2"/>'),
  },
  shark: {
    label: "Shark",
    svg: outline('<path d="M3 6l9 11c3-2 6-3.500 10-4.300L21 6c5 1 8 3.500 10 6.300 7 .200 12 2.700 15 6.700-8 6-24 8-36 2L4 27l3-9Z"/><path d="M27 17v5M31 17v5"/><circle cx="38" cy="17" r="1.2"/>'),
  },
  ship: {
    label: "Ship",
    svg: outline('<path d="M3 19h42l-6 10H10Z"/><path d="M11 19v-8h17v8M18 11V4h6v7"/><circle cx="17" cy="15" r="1.2"/><circle cx="23" cy="15" r="1.2"/>'),
  },
  turtle: {
    label: "Turtle",
    svg: outline('<path d="M9 21c0-21 26-21 26 0Z"/><path d="M35 19c0-7 11-8 11-2 0 4-6 4-11 4M13 21l-3 8h6l3-8M26 21l3 8h6l-4-8M9 20l-6 3"/><path d="M17 21l2-9h6l2 9"/><circle cx="41.500" cy="16.500" r="1"/>'),
  },
  whale: {
    label: "Whale",
    svg: outline('<path d="M13 22c-4-1-6-5-6-9L2 8c3-1 6 0 7 3 1-3 4-4 7-3l-5 5c0 3 1 5 4 5 2-5 8-7 14-7 9 0 15 4 15 10s-7 9-15 9c-7 0-13-3-16-8Z"/><path d="M31 11V6M31 6c-1-3-5-3-6 0M31 6c1-3 5-3 6 0M45 23c-4 2-8 2-12 1"/><circle cx="38" cy="18" r="1.2"/>'),
  },
};

const SHOWN = 3;
const firstShown = (chosen: AvatarId) => Math.min(AVATAR_IDS.indexOf(chosen), AVATAR_IDS.length - SHOWN);
const arrow = (step: number, label: string, path: string) =>
  `<button class="avatar-arrow" type="button" data-step="${step}" aria-label="${label}"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg></button>`;

export const avatarSvg = (id: AvatarId) => AVATARS[id].svg;

export function pickerHtml(summaries: string[], canGoBack: boolean) {
  const cards = Array.from({ length: MAX_PLAYERS }, (_, i) => {
    const p = players[i];
    if (!p)
      return `<div class="player-slot"><button class="player-card empty" data-pick="${i}"><span class="player-plus">+</span><b>New player</b></button><span class="title-link" aria-hidden="true">&nbsp;</span></div>`;
    return `<div class="player-slot">
      <button class="player-card" data-pick="${i}">${avatarSvg(p.avatar)}<b>${esc(p.name)}</b><small>${summaries[i]}</small></button>
      <button class="title-link" data-edit="${i}" aria-label="Edit ${esc(p.name)}">Edit</button>
    </div>`;
  });
  return `<div class="title-screen players-screen">
    <h2 class="players-title">Who's playing?</h2>
    <div class="player-cards">${cards.join("")}</div>
    ${canGoBack ? '<button class="title-link" data-back>Back</button>' : ""}
  </div>`;
}

export function formHtml(player: Player | null, index: number) {
  const taken = players.map((p) => p?.avatar);
  const chosen = player?.avatar ?? AVATAR_IDS.find((a) => !taken.includes(a)) ?? "sub";
  return `<form class="card player-form" autocomplete="off">
    <h2>${player ? "Edit player" : "New player"}</h2>
    <label for="player-name">Your name</label>
    <input id="player-name" type="text" maxlength="${NAME_MAX}" placeholder="Player ${index + 1}" value="${esc(player?.name ?? "")}" autocomplete="off" spellcheck="false" />
    <fieldset class="avatar-pick">
      <legend>Pick your avatar</legend>
      <div class="avatar-row">
        ${arrow(-1, "Earlier avatars", "M15 5l-7 7 7 7")}
        ${AVATAR_IDS.map((a) => `<label><input type="radio" name="avatar" value="${a}"${a === chosen ? " checked" : ""} />${avatarSvg(a)}<span>${AVATARS[a].label}</span></label>`).join("")}
        ${arrow(1, "More avatars", "M9 5l7 7-7 7")}
      </div>
    </fieldset>
    <div class="row">
      <button class="btn" type="submit">${player ? "Save" : "Let's go"}</button>
      <button class="btn ghost" type="button" data-back>Back</button>
    </div>
    ${
      player
        ? `<button class="hold-delete" type="button">Hold to delete player</button>
           <div class="confirm" hidden>
             <p>Delete ${esc(player.name)}? Their sub, money and upgrades will be gone for good.</p>
             <div class="row"><button class="btn small danger" type="button" data-delete>Delete</button><button class="btn small ghost" type="button" data-keep>Keep</button></div>
           </div>`
        : ""
    }
  </form>`;
}

const HOLD_MS = 1500;

function onHold(button: HTMLElement, done: () => void) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const stop = () => {
    clearTimeout(timer);
    timer = undefined;
    button.classList.remove("holding");
  };
  const start = () => {
    if (timer !== undefined) return;
    button.classList.add("holding");
    timer = setTimeout(() => {
      stop();
      done();
    }, HOLD_MS);
  };
  const isPressKey = (e: KeyboardEvent) => e.code === "Space" || e.code === "Enter";
  button.style.setProperty("--hold", `${HOLD_MS}ms`);
  button.addEventListener("pointerdown", start);
  for (const type of ["pointerup", "pointerleave", "pointercancel", "blur", "keyup"]) button.addEventListener(type, stop);
  button.addEventListener("keydown", (e) => {
    if (!isPressKey(e)) return;
    e.preventDefault();
    if (!e.repeat) start();
  });
  button.addEventListener("contextmenu", (e) => e.preventDefault());
}

export function bindForm(
  host: HTMLElement,
  index: number,
  actions: { save: (player: Player) => void; back: () => void; remove: () => void },
) {
  const form = host.querySelector<HTMLFormElement>(".player-form")!;
  const name = form.querySelector<HTMLInputElement>("#player-name")!;
  form.onsubmit = (e) => {
    e.preventDefault();
    const avatar = new FormData(form).get("avatar") as AvatarId;
    actions.save({ name: name.value.trim() || `Player ${index + 1}`, avatar });
  };
  const choices = [...form.querySelectorAll<HTMLElement>(".avatar-row label")];
  const arrows = [...form.querySelectorAll<HTMLButtonElement>(".avatar-arrow")];
  let first = firstShown(new FormData(form).get("avatar") as AvatarId);
  const scrollTo = (n: number) => {
    first = Math.max(0, Math.min(choices.length - SHOWN, n));
    choices.forEach((c, i) => (c.hidden = i < first || i >= first + SHOWN));
    arrows[0].disabled = first === 0;
    arrows[1].disabled = first === choices.length - SHOWN;
  };
  scrollTo(first);
  form.onclick = (e) => {
    const t = e.target as HTMLElement;
    const step = t.closest<HTMLElement>("[data-step]")?.dataset.step;
    if (step) scrollTo(first + Number(step));
    if (t.closest("[data-back]")) actions.back();
    if (t.closest("[data-delete]")) actions.remove();
    if (t.closest("[data-keep]")) form.querySelector<HTMLElement>(".confirm")!.hidden = true;
  };
  const hold = form.querySelector<HTMLElement>(".hold-delete");
  if (hold)
    onHold(hold, () => {
      const confirm = form.querySelector<HTMLElement>(".confirm")!;
      confirm.hidden = false;
      confirm.scrollIntoView({ block: "nearest" });
    });
}
