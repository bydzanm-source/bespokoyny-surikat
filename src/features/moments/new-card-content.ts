import { renderMarkup } from "../../shared/ui/markup";
import type { PlayerProfile, CardDefinition } from "../../game/types";
import { practiceDone } from "./practice-completion";
import { animateMeerkat, meerkatArt } from "../../rendering/character/meerkat";
export function rememberCardContent(
  profile: PlayerProfile,
  card: CardDefinition,
  level: number,
) {
  const keys =
    card.tasks || card.group === "moments"
      ? Array.from({ length: 6 }, (_, i) => (level - 1) * 6 + i)
      : card.chapters
        ? [level - 1, level + 6]
        : [level];
  const pending = (profile.newCardContent ??= {});
  pending[card.id] = [...new Set([...(pending[card.id] || []), ...keys])];
}
export function readCardContent(
  profile: PlayerProfile,
  card: CardDefinition,
  index: number,
) {
  const pending = profile.newCardContent?.[card.id];
  if (!pending?.includes(index)) return false;
  const rest = pending.filter((key) => key !== index);
  if (rest.length) profile.newCardContent![card.id] = rest;
  else delete profile.newCardContent![card.id];
  return true;
}
export function mountGuideContent(
  guide: HTMLElement,
  card: CardDefinition,
  profile: PlayerProfile,
) {
  if (card.id === "wild") return;
  const pending = profile.newCardContent?.[card.id] || [];
  const controls: [HTMLElement, number][] = [];
  const attach = (control: HTMLElement, index: number) =>
    controls.push([control, index]);
  for (const row of guide.querySelectorAll<HTMLElement>(
    ".phrase-level:not(.locked)",
  )) {
    const level = Number(row.dataset.levelDetail);
    if (card.group === "moments") {
      row.querySelectorAll<HTMLElement>("li").forEach((li, i) => {
        const link = document.createElement("button");
        link.type = "button";
        link.className = "guide-phrase-link";
        const text = li.firstChild;
        if (text) link.append(text);
        li.prepend(link);
        const index = (level - 1) * 6 + i;
        link.dataset.openPhrase = String(index);
        attach(link, index);
      });
    } else if (card.tasks || card.chapters) {
      row
        .querySelectorAll<HTMLElement>("[data-sun-task],[data-episode]")
        .forEach((button) =>
          attach(
            button,
            Number(button.dataset.sunTask ?? button.dataset.episode),
          ),
        );
    } else if (card.course) {
      const button = row.querySelector<HTMLElement>("[data-exercise]");
      if (button) {
        delete button.dataset.exercise;
        button.removeAttribute("aria-label");
        button.dataset.openExercise = String(level);
        button.textContent = "Открыть задание";
        attach(button, level);
      }
    } else {
      let button = row.querySelector<HTMLButtonElement>("[data-start-card]");
      if (
        !button &&
        (pending.includes(level) || practiceDone(profile, card, level))
      ) {
        button = document.createElement("button");
        button.type = "button";
        button.className = "level-play";
        button.dataset.startCard = String(level);
        button.textContent = "Начать";
        row.firstElementChild!.append(button);
      }
      if (button) attach(button, level);
    }
  }
  guide
    .querySelectorAll<HTMLElement>(
      ".guide-content > [data-sun-task],.guide-content > [data-start-card]",
    )
    .forEach((button) => {
      const index = Number(button.dataset.sunTask ?? button.dataset.startCard);
      if (index || button.hasAttribute("data-sun-task")) attach(button, index);
    });
  for (const [button, index] of controls) {
    if (
      !card.tasks &&
      !card.chapters &&
      !card.course &&
      practiceDone(profile, card, index)
    ) {
      const mark = document.createElement("span");
      mark.className = "practice-done-check";
      mark.setAttribute("aria-label", "Пройдено");
      mark.textContent = "✓";
      button.append(mark);
    }
    if (!pending.includes(index)) continue;
    const label = document.createElement("small");
    label.className = "content-new";
    label.textContent = "Новое";
    const indicator = button.querySelector<HTMLElement>("b");
    button.insertBefore(label, indicator);
  }
  for (const row of guide.querySelectorAll<HTMLElement>(
    ".phrase-level:not(.locked):has(.content-new)",
  )) {
    const tile = guide.querySelector<HTMLElement>(
      `[data-preview-level="${row.dataset.levelDetail}"]`,
    );
    if (!tile) continue;
    tile.dataset.newContent = "";
    tile.setAttribute(
      "aria-label",
      tile.getAttribute("aria-label") + ", есть новое",
    );
  }
}
export function welcomeToPractice(
  screen: HTMLElement,
  profile: PlayerProfile,
  card: CardDefinition,
) {
  const page = screen.firstElementChild;
  if (!page || matchMedia("(prefers-reduced-motion: reduce)").matches)
    return () => {};
  const transition = page.animate(
    [
      { opacity: 0.55, translate: "0 9px" },
      { opacity: 1, translate: "0 0" },
    ],
    { duration: 430, easing: "cubic-bezier(.15,.7,.25,1)" },
  );
  const gleam = document.createElement("i");
  gleam.className = "practice-entry-glint";
  gleam.setAttribute("aria-hidden", "true");
  gleam.style.setProperty(
    "--entry-color",
    ["#91ddff", "#a9efa6", "#d9a2ff", "#ffe098"][card.rank],
  );
  screen.append(gleam);
  const flash = gleam.animate(
    [
      { opacity: 0, translate: "-68% 0" },
      { opacity: 0.78, offset: 0.35 },
      { opacity: 0, translate: "60% 0" },
    ],
    { duration: 750, easing: "ease-out" },
  );
  flash.onfinish = () => gleam.remove();
  // Daily and oasis scenes already stage a different action for each prompt.
  if (page.querySelector<HTMLElement>(".meerkat-rig"))
    return () => {
      transition.cancel();
      flash.cancel();
      gleam.remove();
    };
  const box = document.createElement("span");
  box.className = "practice-entry-pet";
  box.setAttribute("aria-hidden", "true");
  renderMarkup(box, meerkatArt(profile.outfit, "happy", ""));
  const panel =
    page.querySelector<HTMLElement>(".moment-panel") ||
    page.querySelector<HTMLElement>("h1");
  if (!panel) {
    transition.cancel();
    flash.cancel();
    gleam.remove();
    return () => {};
  }
  panel.insertAdjacentElement(
    panel.matches("h1") ? "afterend" : "afterbegin",
    box,
  );
  const pet = animateMeerkat(box.querySelector<HTMLElement>(".meerkat-rig")!, {
    mood: "happy",
    action: card.chapters ? "listen" : "perk",
  });
  pet.play(card.chapters ? "listen" : "perk", card.chapters ? 1800 : 800);
  let running = true;
  const stop = () => {
    if (!running) return;
    running = false;
    pet.stop();
  };
  const hold = setTimeout(stop, 3600);
  return () => {
    transition.cancel();
    flash.cancel();
    gleam.remove();
    clearTimeout(hold);
    stop();
  };
}
