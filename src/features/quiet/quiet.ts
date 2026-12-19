import type {
  PlayerProfile,
  CardDefinition,
  CardStatusReader,
} from "../../game/types";
import {
  levelCards,
  momentImage,
  momentMax,
  momentCost,
  momentLevel,
  momentCopies,
} from "../moments/moments";

const rarities = ["Обычная", "Редкая", "Эпическая", "Легендарная"];
export const clockText = (seconds: number) =>
  Math.floor(seconds / 60) +
  ":" +
  String(Math.floor(seconds % 60)).padStart(2, "0");
export const episodeKey = (card: CardDefinition, index: number) =>
  card.id + "-" + index;
export const episodeAt = (card: CardDefinition, index: number) =>
  card.chapters![Math.floor(index / 7)].items[index % 7];

export function copiesLeft(level: number, pieces: number) {
  return Math.max(0, (momentMax - level) * momentCost - pieces);
}

export function quietGrid(
  profile: PlayerProfile,
  selected: CardDefinition[],
  status: CardStatusReader,
) {
  return [false, true]
    .map(
      (
        stories,
      ) => `<div class="quiet-heading"><h2>${stories ? "Сказки на ночь" : "Звуки и покой"}</h2><span>${stories ? "5–30 мин" : "1:30–20 мин"}</span></div>
    <div class="moment-grid quiet-grid">${selected
      .filter((card) => card.stories === stories)
      .map((card) => {
        const { level, need, ready, pieces } = status(profile, card);
        return `<button class="moment-card ${ready ? "is-ready" : ""}" type="button" data-card="${card.id}"
        data-rarity="${card.theme}" aria-label="${card.title}, ${rarities[card.rank]}, уровень ${level}, ${need ? pieces + " из " + need + " копий" : "максимум"}">
        <span class="moment-art">${momentImage(card, level)}</span>
        <span class="moment-level">Ур. ${level}</span>
        <span class="moment-copies">${need ? pieces + " / " + need : "Макс."}</span>
        <strong>${card.title}</strong></button>`;
      })
      .join("")}</div>`,
    )
    .join("");
}

export function quietDetails(
  profile: PlayerProfile,
  card: CardDefinition,
  { level }: { level: number },
) {
  const chapters = card.chapters!;
  const heard = chapters.reduce(
    (total, chapter, block) =>
      total +
      chapter.items.filter(
        (_, i) =>
          profile.quietProgress?.[episodeKey(card, block * momentMax + i)]
            ?.done,
      ).length,
    0,
  );
  return `<h2>${card.stories ? "Сказки" : "Медитации"} · ${heard} из ${chapters.length * momentMax}</h2>
    <p class="level-note">На каждом уровне открываются две записи, по одной из каждой главы.</p>
    ${levelCards(card, level, (n, locked) =>
      chapters
        .map(({ title, items }, block) => {
          const index = block * momentMax + n - 1;
          const [name, duration] = items[n - 1];
          const progress = profile.quietProgress?.[episodeKey(card, index)];
          const label = progress?.position
            ? "Продолжить с " + clockText(progress.position)
            : clockText(duration);
          return locked
            ? `<p class="quiet-later">${name} <small>· ${clockText(duration)}</small></p>`
            : `<button class="quiet-item" data-episode="${index}">
          <small>${title}</small>${name}
          <b>${progress?.done ? "✓ " : ""}${label} ▸</b>
        </button>`;
        })
        .join(""),
    )}`;
}

export function saveQuietPosition(
  profile: PlayerProfile,
  card: CardDefinition,
  index: number,
  position: number,
  day: number,
  done: boolean,
  elapsed: number,
) {
  const progress = (profile.quietProgress ??= {});
  const key = episodeKey(card, index);
  progress[key] = {
    elapsed,
    position: done ? 0 : Math.floor(position),
    done: done || !!progress[key]?.done,
  };
  if (
    !done ||
    !copiesLeft(momentLevel(profile, card), momentCopies(profile, card))
  )
    return false;
  const activity = (profile.activityDays[day] ??= {});
  const claimed = (activity.quietCopies ??= []);
  if (claimed.includes(card.id)) return false;
  claimed.push(card.id);
  profile.cardPieces[card.id] = momentCopies(profile, card) + 1;
  return true;
}
