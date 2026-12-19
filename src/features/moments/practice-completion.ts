import { renderMarkup } from "../../shared/ui/markup";
import type {
  PlayerProfile,
  CardDefinition,
  CardStatus,
} from "../../game/types";
import {
  medalMarkup,
  lightPracticeMedal,
  medalPose,
} from "../album/practice-medals";
import { practiceLevel } from "../../content/moments/practice-levels";
import { momentArt, momentLevel } from "./moments";
import { meerkatArt, mountMeerkat } from "../../rendering/character/meerkat";
import { sparkle } from "../../rendering/shared/effects";
export function practiceDone(
  profile: PlayerProfile,
  card: CardDefinition,
  index: number,
) {
  if (card.tasks)
    return (
      card.group === "positive" ? profile.oasisProgress : profile.sunlight
    )?.[card.id]?.includes(index);
  if (card.course) return profile.courseExercises?.[card.id]?.includes(index);
  if (card.chapters)
    return profile.quietProgress?.[card.id + "-" + index]?.done;
  return profile.practiceChecks?.[card.id]?.includes(index);
}
export function recordPractice(
  profile: PlayerProfile,
  card: CardDefinition,
  index: number,
) {
  const checks = (profile.practiceChecks ??= {});
  const completed = (checks[card.id] ??= []);
  if (!completed.includes(index)) completed.push(index);
}
function entries(profile: PlayerProfile, card: CardDefinition) {
  const level = momentLevel(profile, card);
  return card.chapters
    ? Array.from({ length: 14 }, (_, i) => i).filter((i) => i % 7 < level)
    : Array.from(
        { length: card.tasks || card.group === "moments" ? level * 6 : level },
        (_, i) => (card.tasks || card.group === "moments" ? i : i + 1),
      );
}
export function nextPractice(
  profile: PlayerProfile,
  card: CardDefinition,
  alternatives: CardDefinition[],
) {
  for (const entry of [card, ...alternatives]) {
    const available = entries(profile, entry).filter(
      (i) => !practiceDone(profile, entry, i),
    );
    const index =
      available.find((i) => profile.newCardContent?.[entry.id]?.includes(i)) ??
      available[0];
    if (index != null) return { card: entry, index };
  }
}
export function mountPracticeReward(
  host: HTMLElement,
  profile: PlayerProfile,
  card: CardDefinition,
  index: number,
  state: CardStatus,
  bonus: number,
  mastered = false,
) {
  const practiced =
    card.group === "training" && !card.tasks
      ? practiceLevel(card, index)
      : null;
  const art = momentArt(card, state.level);
  const old = state.pieces - bonus;
  const percent = (n: number) =>
    Math.min(100, (n / Math.max(1, state.need)) * 100);
  renderMarkup(
    host,
    `<section class="practice-reward" data-rarity="${card.theme}">
    <div class="practice-reward-pet" aria-hidden="true">${meerkatArt(profile.outfit, "happy", "")}</div>
    ${mastered ? medalMarkup(card, true) : ""}
    <div class="practice-reward-check" role="status">✓ Практика пройдена</div>
    ${practiced ? `<p class="practice-reward-reply">${practiced.reaction[1]}</p>` : ""}
    <div class="practice-reward-card"><img src="${art}" alt="">
      <div><strong>${card.title}</strong><small class="practice-reward-count"></small>
        <span class="practice-reward-meter" aria-hidden="true"><i></i></span></div>
    </div>
    ${bonus ? '<span class="practice-bonus-text">+1 копия карты</span>' : ""}
  </section>`,
  );
  const find = (selector: string) => host.querySelector<HTMLElement>(selector)!;
  const count = find(".practice-reward-count");
  const bar = find(".practice-reward-meter i");
  const source = find(".practice-reward-pet");
  const meter = find(".practice-reward-card");
  const noMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function paint(value: number) {
    count.textContent = state.need
      ? value + " / " + state.need + " копий"
      : "Максимальный уровень";
    bar.style.width = (state.need ? percent(value) : 100) + "%";
  }
  paint(noMotion ? state.pieces : old);
  if (noMotion) return () => {};
  const variants = ["perk", "hop", "warm", "dance", "release"];
  const stopMedal = mastered ? lightPracticeMedal(host) : () => {};
  const action = mastered
    ? medalPose(card)
    : (practiced?.reaction[0] ??
      variants[
        (Math.abs(index) + card.rank + (card.group === "positive" ? 2 : 0)) %
          variants.length
      ]);
  const pet = mountMeerkat(
    source.querySelector<HTMLElement>(".meerkat-rig")!,
    "happy",
  );
  let frame = 0;
  let flight: Animation | undefined;
  let token: HTMLImageElement | undefined;
  const begin = performance.now();
  function draw(now: number) {
    const t = (now - begin) / 1000;
    pet.draw(
      {
        time: now / 1000,
        elapsed: t,
        action: t < 2.8 ? action : null,
        observing: t < 2.8,
        look: 0.25,
      },
      1,
    );
    if (t < 3.2) frame = requestAnimationFrame(draw);
  }
  frame = requestAnimationFrame(draw);
  if (bonus) {
    token = new Image();
    token.className = "practice-copy-flight";
    token.src = art;
    token.alt = "";
    host.querySelector(".practice-reward")!.append(token);
    const start = source.getBoundingClientRect(),
      end = meter.getBoundingClientRect(),
      bounds = token.parentElement!.getBoundingClientRect();
    const x = start.left + start.width * 0.5 - bounds.left,
      y = start.top + start.height * 0.35 - bounds.top;
    const dx = end.left + end.width * 0.2 - start.left - start.width * 0.5;
    const dy = end.top + end.height * 0.5 - start.top - start.height * 0.35;
    Object.assign(token.style, { left: x + "px", top: y + "px" });
    flight = token.animate(
      [
        { opacity: 0, translate: "0 0", rotate: "-10deg", scale: 0.5 },
        {
          opacity: 1,
          translate: `${dx * 0.45 + 24}px ${dy * 0.39 - 32}px`,
          rotate: "12deg",
          scale: 1.1,
          offset: 0.46,
        },
        {
          opacity: 0.85,
          translate: `${dx}px ${dy}px`,
          rotate: "0deg",
          scale: 0.38,
        },
      ],
      {
        delay: 270,
        duration: 770,
        fill: "both",
        easing: "cubic-bezier(.36,.1,.26,1)",
      },
    );
    flight.onfinish = () => {
      token?.remove();
      paint(state.pieces);
      meter.animate(
        [
          { filter: "brightness(1.7)", scale: "1.035" },
          { filter: "none", scale: "1" },
        ],
        { duration: 420 },
      );
      sparkle(
        meter,
        card.rank === 3 ? "#ffd05b" : "#ffe6a1",
        card.rank === 3 ? 72 : 39,
      );
    };
  }
  return () => {
    stopMedal();
    cancelAnimationFrame(frame);
    flight?.cancel();
    token?.remove();
    pet.destroy();
  };
}
