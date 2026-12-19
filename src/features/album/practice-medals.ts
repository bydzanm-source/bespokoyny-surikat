import { renderMarkup } from "../../shared/ui/markup";
import type { PlayerProfile, CardDefinition } from "../../game/types";
import { meerkatArt, mountMeerkat } from "../../rendering/character/meerkat";
import { momentArt, momentMax } from "../moments/moments";
import { sparkle } from "../../rendering/shared/effects";
const names: Record<string, string> = {
  eyes: "Ловец огней",
  breath: "Хранитель дыхания",
  pause: "Хранитель паузы",
  hike: "Следопыт",
  kind: "Мастер маленьких радостей",
  treat: "Хозяин пикника",
  wash: "Мастер пузырьков",
  erase: "Рассеиватель тумана",
  pulse: "Хранитель ритма",
};
const styles: Record<string, [string, string, string, string, string]> = {
  eyes: ["follow", "#9aefff", "✦", "orbit", "Огоньки кружатся за мной!"],
  breath: ["warm", "#86f4ce", "◌", "wave", "Вот и ещё один спокойный вдох."],
  pause: ["nest", "#b8b2ff", "☾", "drift", "Сделаем здесь маленькую паузу."],
  hike: [
    "perk",
    "#ffc276",
    "◆",
    "trail",
    "По этим следам сразу видно, кто здесь прошёл!",
  ],
  kind: [
    "release",
    "#ffc1df",
    "✿",
    "bloom",
    "Пусть эти цветы останутся для тебя.",
  ],
  treat: [
    "nibble",
    "#ffa368",
    "✧",
    "fan",
    "Закуски готовы, можно звать гостей!",
  ],
  wash: ["pop", "#a0e9ff", "○", "float", "Последний пузырёк пойман!"],
  erase: [
    "inspect",
    "#d5a5ff",
    "◇",
    "scatter",
    "Туман рассеялся. Теперь всё видно.",
  ],
  pulse: ["dance", "#ff9abc", "✦", "beat", "Слышишь? Это наш ритм!"],
};
export const medalPose = (card: CardDefinition) => styles[card.id][0];
const pending = (profile: PlayerProfile, card: CardDefinition) =>
  medal(profile, card) && profile.practiceMedalMail?.[card.id] === true;
const levels = Array.from({ length: momentMax }, (_, i) => i + 1);
const practice = (card: CardDefinition) =>
  card && Object.hasOwn(names, card.id);
const medal = (profile: PlayerProfile, card: CardDefinition) =>
  profile.practiceMedals?.[card.id] === true;
const passes = (profile: PlayerProfile, card: CardDefinition) =>
  levels.map((n) => profile.practiceChecks?.[card.id]?.includes(n) === true);
export function practiceRibbon(
  profile: PlayerProfile,
  card: CardDefinition,
  level: number,
) {
  const values = passes(profile, card);
  const count = values.filter(Boolean).length;
  return `<span class="practice-ribbon" aria-label="Пройдено ${count} из 7 уровней">
    <span class="practice-ribbon-title"><span>Пройдено ${count} / 7</span>${medal(profile, card) ? '<b aria-label="Медаль получена">✦</b>' : ""}</span>
    <span class="practice-ribbon-steps" aria-hidden="true">${levels.map((n, i) => `<i class="${values[i] ? "is-done" : n > level ? "is-locked" : ""}">${values[i] ? "✓" : n}</i>`).join("")}</span></span>`;
}
export function awardPracticeMedal(
  profile: PlayerProfile,
  card: CardDefinition,
) {
  if (
    !practice(card) ||
    medal(profile, card) ||
    !passes(profile, card).every(Boolean)
  )
    return false;
  (profile.practiceMedals ??= {})[card.id] = true;
  (profile.practiceMedalMail ??= {})[card.id] = true;
  return true;
}
export function practiceMedalAction(
  profile: PlayerProfile,
  card: CardDefinition,
) {
  if (medal(profile, card))
    return `<button class="secondary wide" type="button" data-practice-medal="${card.id}">✦ ${names[card.id]} · открыть медаль</button>`;
  if (!passes(profile, card).every(Boolean)) return "";
  return `<button class="primary wide" type="button" data-claim-practice-medal="${card.id}">Получить медаль ›</button>`;
}
function emblem(card: CardDefinition) {
  return `<span class="practice-medal-emblem" aria-hidden="true"><img src="${momentArt(card, 7)}" alt=""></span>`;
}
export function medalMarkup(card: CardDefinition, celebrate = false) {
  return `<div class="practice-medal-stage${celebrate ? " medal-awarded" : ""}" data-rarity="${card.theme}">
    <span class="practice-medal-corona" aria-hidden="true"></span>${emblem(card)}
    <strong>${names[card.id]}</strong><small>7 из 7 уровней · медаль в альбоме</small></div>`;
}
export const earnedPracticeMedals = (
  profile: PlayerProfile,
  cards: CardDefinition[],
) => cards.filter((card) => practice(card) && medal(profile, card));
export function medalAlbum(profile: PlayerProfile, cards: CardDefinition[]) {
  const entries = cards.filter(practice);
  const count = entries.filter((card) => medal(profile, card)).length;
  const unread = entries.filter((card) => pending(profile, card)).length;
  return `<details class="practice-medal-album" ${unread ? "open" : ""}><summary>Медали практик <span>${count} / ${entries.length}</span>
    <small data-medal-mail-count>${unread ? "Новые · " + unread : ""}</small></summary><div data-medal-mail></div>
    <div class="practice-medal-cabinet">${entries
      .map(
        (card) => `<button type="button" data-rarity="${card.theme}"
      ${
        medal(profile, card)
          ? `data-practice-medal="${card.id}"${pending(profile, card) ? " data-medal-new" : ""}`
          : passes(profile, card).every(Boolean)
            ? `data-claim-practice-medal="${card.id}"`
            : "disabled"
      }>
      ${emblem(card)}<strong>${names[card.id]}</strong>
      <small>${medal(profile, card) ? (pending(profile, card) ? "Новое" : "В альбоме") : passes(profile, card).every(Boolean) ? "Получить" : passes(profile, card).filter(Boolean).length + " / 7"}</small></button>`,
      )
      .join("")}</div></details>`;
}
export function lightPracticeMedal(host: HTMLElement) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return () => {};
  const badge = host.querySelector<HTMLElement>(
    ".medal-awarded .practice-medal-emblem",
  );
  const timer = setTimeout(() => {
    if (badge?.isConnected) sparkle(badge, "#ffdf89", 81);
  }, 730);
  return () => clearTimeout(timer);
}
export function flyPracticeMedal(
  host: HTMLDialogElement,
  card: CardDefinition,
) {
  const target = host.querySelector<HTMLElement>("[data-medal-destination]");
  const badge = host.querySelector<HTMLElement>(
    ".medal-awarded .practice-medal-emblem",
  );
  if (
    !target ||
    !badge ||
    matchMedia("(prefers-reduced-motion: reduce)").matches
  )
    return () => {};
  const [, color] = styles[card.id];
  let flight: Animation | undefined;
  let token: HTMLElement | undefined;
  const timer = setTimeout(() => {
    if (!badge.isConnected || !host.open) return;
    const start = badge.getBoundingClientRect(),
      end = target.getBoundingClientRect(),
      bounds = host.getBoundingClientRect();
    const x = end.left + end.width / 2 - start.left - start.width / 2;
    const y =
      Math.min(bounds.bottom - 28, end.top + end.height / 2) -
      start.top -
      start.height / 2;
    token = badge.cloneNode(true) as HTMLElement;
    token.classList.add("practice-medal-flight");
    token.style.cssText = `--flight-color:${color};left:${start.left}px;top:${start.top}px;width:${start.width}px;height:${start.height}px`;
    host.append(token);
    badge.style.visibility = "hidden";
    flight = token.animate(
      [
        { translate: "0 0", rotate: "0deg", scale: 1, opacity: 1 },
        {
          translate: `${x * 0.45 + 60}px ${y * 0.36 - 38}px`,
          rotate: "-22deg",
          scale: 0.76,
          opacity: 1,
          offset: 0.46,
        },
        {
          translate: `${x}px ${y}px`,
          rotate: "18deg",
          scale: 0.18,
          opacity: 0.8,
        },
      ],
      { duration: 760, easing: "cubic-bezier(.27,.44,.28,1)", fill: "both" },
    );
    flight.onfinish = () => {
      token?.remove();
      target.classList.add("practice-medal-delivered");
      target.textContent = "Медаль в альбоме ›";
      if (end.top < bounds.bottom) sparkle(target, color, 43);
    };
  }, 1200);
  return () => {
    clearTimeout(timer);
    flight?.cancel();
    token?.remove();
    badge.style.visibility = "";
  };
}
function particleOffset(pattern: string, i: number) {
  const a = (i / 12) * Math.PI * 2;
  const ring = [Math.cos(a) * 62, Math.sin(a) * 44];
  const offsets: Record<string, number[]> = {
    orbit: ring,
    wave: [(i - 5.5) * 12, Math.sin(i * 0.65) * 23],
    drift: [(i - 5.5) * 11, -15 - (i % 3) * 18],
    trail: [(i - 5.5) * 12, 39 - i * 7],
    bloom: ring.map((n) => n * (i % 2 ? 0.54 : 1.15)),
    fan: [Math.sin(a * 0.5 - 1.6) * 73, -Math.sin(a * 0.5) * 53],
    float: [((i % 4) - 1.5) * 28, -22 - (i % 5) * 11],
    scatter: ring.map((n) => n * (0.5 + (i % 3) * 0.42)),
    beat: [(i - 5.5) * 11, i % 2 ? -32 : 27],
  };
  return offsets[pattern];
}
export function mountMedalInbox(
  album: HTMLDetailsElement,
  profile: PlayerProfile,
  cards: CardDefinition[],
  update: (write: (profile: PlayerProfile) => void) => void,
) {
  const host = album.querySelector<HTMLElement>("[data-medal-mail]")!;
  const modal = document.querySelector<HTMLDialogElement>("#dialog")!;
  let observer: IntersectionObserver;
  let frame = 0;
  let timeout: ReturnType<typeof setTimeout> | undefined;
  function show() {
    const available = cards.filter(
      (card) => practice(card) && pending(profile, card),
    );
    album.querySelector<HTMLElement>("[data-medal-mail-count]")!.textContent =
      available.length ? "Новые · " + available.length : "";
    const card = available[0];
    if (!card) return;
    const [pose, color, glyph, pattern, line] = styles[card.id];
    renderMarkup(
      host,
      `<section class="practice-medal-incoming" style="--arrival-color:${color}" data-medal-pattern="${pattern}">
      <div class="practice-medal-pet">${meerkatArt(profile.outfit, "happy", "")}</div>
      ${medalMarkup(card, true)}
      <p>${line}</p>
      ${available.length > 1 ? '<button class="secondary wide" type="button" data-next-medal hidden>Следующая медаль ›</button>' : ""}</section>`,
    );
    const view = host.firstElementChild as HTMLElement;
    const next = view.querySelector<HTMLElement>("[data-next-medal]");
    const tile = album.querySelector<HTMLElement>(
      `[data-practice-medal="${card.id}"]`,
    )!;
    let actor: ReturnType<typeof mountMeerkat> | null = null;
    const stopActor = () => {
      cancelAnimationFrame(frame);
      actor?.destroy();
      actor = null;
    };
    function seen() {
      update((latest) => {
        if (latest.practiceMedalMail) delete latest.practiceMedalMail[card.id];
      });
      delete tile.dataset.medalNew;
      tile.querySelector<HTMLElement>("small")!.textContent = "В альбоме";
      const count = available.length - 1;
      album.querySelector<HTMLElement>("[data-medal-mail-count]")!.textContent =
        count ? "Новые · " + count : "";
      if (next) next.hidden = false;
    }
    function reveal() {
      observer.disconnect();
      const quiet = matchMedia("(prefers-reduced-motion: reduce)").matches;
      view.classList.add("medal-inbox-open");
      tile.classList.add("medal-inbox-highlight");
      if (quiet) return seen();
      actor = mountMeerkat(
        view.querySelector<HTMLElement>(".meerkat-rig")!,
        "happy",
      );
      const start = performance.now();
      function tick(now: number) {
        const t = (now - start) / 1000;
        actor!.draw(
          { time: now / 1000, elapsed: t, action: pose, observing: t < 2.6 },
          1,
        );
        if (t < 2.6) frame = requestAnimationFrame(tick);
      }
      frame = requestAnimationFrame(tick);
      const stage = view.querySelector<HTMLElement>(".practice-medal-stage")!;
      for (let i = 0; i < 12; i++) {
        const [x, y] = particleOffset(pattern, i);
        const spark = document.createElement("i");
        spark.className = "medal-inbox-spark";
        spark.textContent = glyph;
        spark.setAttribute("aria-hidden", "true");
        stage.append(spark);
        spark.animate(
          [
            { opacity: 0, translate: "0 0", scale: 0.42 },
            {
              opacity: 0.95,
              translate: `${x * 0.64}px ${y * 0.64}px`,
              offset: 0.52,
            },
            { opacity: 0, translate: `${x}px ${y}px`, scale: 0.8 },
          ],
          {
            duration: 980 + (i % 3) * 130,
            delay: 260 + i * (pattern === "beat" ? 76 : 28),
            fill: "both",
          },
        ).onfinish = () => spark.remove();
      }
      timeout = setTimeout(seen, 1270);
    }
    observer = new IntersectionObserver(
      (entries) => {
        if (
          !modal.open &&
          !document.hidden &&
          entries.some((entry) => entry.intersectionRatio >= 0.45)
        )
          reveal();
      },
      { root: album.closest("#screen"), threshold: 0.45 },
    );
    observer.observe(view);
    if (next)
      next.onclick = () => {
        stopActor();
        tile.classList.remove("medal-inbox-highlight");
        show();
      };
    dispose = stopActor;
  }
  function resume() {
    const view = host.querySelector<HTMLElement>(
      ".practice-medal-incoming:not(.medal-inbox-open)",
    );
    if (view) {
      observer.unobserve(view);
      observer.observe(view);
    }
  }
  let dispose = () => {};
  show();
  modal.addEventListener("close", resume);
  document.addEventListener("visibilitychange", resume);
  return () => {
    modal.removeEventListener("close", resume);
    document.removeEventListener("visibilitychange", resume);
    observer?.disconnect();
    clearTimeout(timeout);
    dispose();
  };
}
