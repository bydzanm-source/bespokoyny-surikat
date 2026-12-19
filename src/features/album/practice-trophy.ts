import type { PlayerProfile, CardDefinition } from "../../game/types";
import { meerkatArt, mountMeerkat } from "../../rendering/character/meerkat";
import { momentArt } from "../moments/moments";
import { sparkle } from "../../rendering/shared/effects";

export const trophyId = "practice-trophy";
const art = "./assets/practice_trophy.png";

export function unlockPracticeTrophy(profile: PlayerProfile, count: number) {
  if (count !== 9 || profile.inventory[trophyId]) return false;
  profile.inventory[trophyId] = 1;
  return true;
}

export function trophyProgress(profile: PlayerProfile, count: number) {
  const owned = Boolean(profile.inventory[trophyId]);
  const label =
    profile.shelf === trophyId
      ? "В пещере · посмотреть"
      : profile.practiceTrophyPresented
        ? "Открыть кубок"
        : "Открыть вручение";
  return `<section class="practice-trophy-progress">
    <img src="${art}" alt="" ${owned ? "" : 'class="trophy-locked"'}>
    <div><h2>Кубок мастера практик</h2><strong>${count} / 9 медалей</strong>
      <span class="practice-trophy-meter" role="progressbar" aria-label="Общий прогресс медалей" aria-valuenow="${count}" aria-valuemax="9">
        ${Array.from({ length: 9 }, (_, i) => `<i class="${i < count ? "lit" : ""}"></i>`).join("")}</span>
      ${owned ? `<button type="button" class="secondary wide" data-practice-trophy>${label} ›</button>` : `<small>Откроется, когда соберёшь все девять.</small>`}
    </div>
  </section>`;
}

export function trophyCeremony(
  profile: PlayerProfile,
  medals: CardDefinition[],
  celebrate: boolean,
) {
  return `<div class="practice-trophy-scene${celebrate ? " celebrating" : ""}">
    ${celebrate ? `<div class="practice-trophy-pet">${meerkatArt(profile.outfit, "happy", "")}</div>` : ""}
    <div class="practice-trophy-beam" aria-hidden="true"></div>
    ${
      celebrate
        ? medals
            .map((card, i) => {
              const angle = (Math.PI * 2 * i) / 9;
              return `<span class="trophy-orb" style="--dx:${Math.cos(angle) * 104}px;--dy:${Math.sin(angle) * 63}px;--late:${i * 38}ms">
        <img src="${momentArt(card, 7)}" alt=""></span>`;
            })
            .join("")
        : ""
    }
    <img class="practice-trophy-art" src="${art}" alt="Золотой кубок с бирюзовым камнем">
  </div>
  <p class="practice-trophy-message">${celebrate ? "«Все девять медалей! Этот кубок будет напоминать нам о твоих победах»." : "Легендарный трофей за все девять медалей практик."}</p>
  <button type="button" class="primary wide" data-place-practice-trophy>${profile.shelf === trophyId ? "Посмотреть в пещере" : "Поставить на полку в пещере"}</button>`;
}

export function animateTrophyCeremony(
  host: HTMLElement,
  chime: (frequency: number, delay?: number) => void,
) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return () => {};
  const root = host.querySelector<HTMLElement>(".practice-trophy-scene")!;
  const actor = mountMeerkat(
    root.querySelector<HTMLElement>(".meerkat-rig")!,
    "happy",
  );
  let frame = 0;
  const start = performance.now();
  function draw(now: number) {
    const t = (now - start) / 1000;
    actor.draw(
      {
        time: now / 1000,
        elapsed: t < 1.6 ? t : t - 1.6,
        action: t < 1.6 ? "release" : t < 2.8 ? "hop" : null,
        observing: t < 1.6,
      },
      1,
    );
    if (t < 3.6) frame = requestAnimationFrame(draw);
  }
  frame = requestAnimationFrame(draw);
  const flash = setTimeout(() => {
    sparkle(root.querySelector(".practice-trophy-art"), "#ffcd65", 108);
    chime(784);
    chime(988, 0.11);
    chime(1318, 0.23);
  }, 1400);
  return () => {
    clearTimeout(flash);
    cancelAnimationFrame(frame);
    actor.destroy();
  };
}
