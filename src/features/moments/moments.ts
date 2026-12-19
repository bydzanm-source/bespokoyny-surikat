import type {
  PlayerProfile,
  CardDefinition,
  CardStatusReader,
} from "../../game/types";
import { momentPhrases } from "../../content/moments/moment-phrases";

const phrasesByCard: Record<string, string[]> = momentPhrases;

export const momentMax = 7;
export const momentCost = 4;
export const momentCards = [
  {
    id: "seed",
    title: "Семя",
    rank: 0,
    theme: "common",
    description: "Короткие фразы, чтобы замедлиться и собраться с мыслями.",
  },
  {
    id: "affirmation",
    title: "Росток",
    rank: 1,
    theme: "rare",
    description: "Фразы о поддержке себя, отношениях и переменах.",
  },
  {
    id: "trunk",
    title: "Ствол",
    rank: 2,
    theme: "epic",
    description: "Фразы о самоценности, личных границах и внутренней опоре.",
  },
  {
    id: "flower",
    title: "Цветок",
    rank: 3,
    theme: "legendary",
    description: "Фразы о благодарности, творчестве и смысле.",
  },
].map((card) => ({ ...card, group: "moments" }));
export const rarity = ["Обычная", "Редкая", "Эпическая", "Легендарная"];
export function momentArt(
  card: Pick<CardDefinition, "id" | "group">,
  level: number,
) {
  return `./assets/${card.group}/${card.id}-${level}.webp`;
}

export function momentImage(
  card: Pick<CardDefinition, "id" | "group">,
  level: number,
) {
  return `<img src="${momentArt(card, level)}" data-illustration="${card.group}" data-art-id="${card.id}" data-level="${level}" alt="" draggable="false">`;
}

export function momentLevel(
  profile: PlayerProfile,
  card: Pick<CardDefinition, "id">,
) {
  return Math.min(
    momentMax,
    Math.max(1, Math.floor(Number(profile.cardLevels[card.id]) || 1)),
  );
}

export function momentCopies(
  profile: PlayerProfile,
  card: Pick<CardDefinition, "id">,
) {
  return Math.max(0, Math.floor(Number(profile.cardPieces[card.id]) || 0));
}

export function momentProgram(card: CardDefinition, level: number) {
  return phrasesByCard[card.id].slice(0, level * 6);
}

export function momentPhrase(
  card: CardDefinition,
  level: number,
  day: number,
  offset = 0,
) {
  const phrases = momentProgram(card, level);
  return phrases[(Math.abs(day) + offset) % phrases.length];
}

export function dailyMoment(day: number) {
  return momentCards[Math.abs(day) % momentCards.length];
}

export function grantMomentCopy(
  profile: PlayerProfile,
  card: CardDefinition,
  day: number,
) {
  if (
    momentLevel(profile, card) === momentMax ||
    profile.activityDays[day]?.momentCopy
  )
    return false;
  const activity = (profile.activityDays[day] ??= {});
  activity.momentCopy = card.id;
  profile.cardPieces[card.id] = momentCopies(profile, card) + 1;
  return true;
}

export function momentGrid(
  profile: PlayerProfile,
  cards: CardDefinition[],
  status: CardStatusReader,
) {
  return `<div class="moment-grid training-grid">${cards
    .map((card) => {
      const { level, need, pieces, ready } = status(profile, card);
      return `<button class="moment-card training-tile ${ready ? "is-ready" : ""}" type="button" data-card="${card.id}"
      data-rarity="${card.theme}" aria-label="${card.title}, ${rarity[card.rank]}, уровень ${level}${need ? `, копии ${pieces} из ${need}` : ""}">
      <span class="moment-art">${momentImage(card, level)}
        <span class="moment-level">Ур. ${level}</span>
        <span class="moment-copies">${need ? `${pieces} / ${need}` : "Макс."}</span>
      </span>
      <strong>${card.title}</strong>
    </button>`;
    })
    .join("")}</div>`;
}

// A closed course has no playable levels yet. A preview never changes the earned level.
export function levelCards(
  card: Pick<CardDefinition, "id" | "group">,
  level: number,
  content: (level: number, locked: boolean) => string,
) {
  return `<div class="level-list" data-kind="${card.group}">${Array.from(
    { length: momentMax },
    (_, index) => {
      const n = index + 1;
      const locked = n > level;
      const current = n === level;
      const image = current
        ? momentImage(card, n)
        : `<img src="${momentArt(card, n)}" alt="">`;
      return `<section class="phrase-level${locked ? " locked" : ""}" ${current ? 'aria-current="step" tabindex="-1"' : ""}>
      <div><h3>Уровень ${n}</h3>${content(n, locked)}</div>
      <button type="button" class="phrase-preview" data-preview-level="${n}" aria-pressed="${current}"
        aria-label="Посмотреть уровень ${n}${locked ? ", пока закрыто" : current ? ", текущий" : ""}">
        ${image}${locked ? '<img class="phrase-lock" src="./assets/icons/lock.svg" alt="Закрыто">' : ""}
        <b>Ур. ${n}</b>
      </button>
    </section>`;
    },
  ).join("")}</div>`;
}

const phraseThemes: Record<string, string[]> = {
  seed: [
    "Одно дело за раз",
    "Когда накрывает волна чувств",
    "Моё право сказать «нет»",
    "Доброе слово своему телу",
    "Маленькая победа",
    "Что порадовало сегодня",
    "Отпустить день",
  ],
  affirmation: [
    "Опора среди перемен",
    "Вернуться к главному",
    "Мой голос имеет вес",
    "Близость и границы",
    "Разрешение на отдых",
    "Когда меняются планы",
    "Ценность моего труда",
  ],
  trunk: [
    "Принять разные стороны себя",
    "На что я опираюсь",
    "Отпустить старый сценарий",
    "Близость без потери себя",
    "Дать место своим талантам",
    "Прислушаться к себе",
    "Собрать себя воедино",
  ],
  flower: [
    "Что во мне расцвело",
    "Один ритм с природой",
    "Тишина посреди бури",
    "Тепло, которым я делюсь",
    "Дать жизнь замыслу",
    "Свобода быть собой",
    "Благодарность на исходе дня",
  ],
};

export function momentDetails(
  profile: PlayerProfile,
  card: CardDefinition,
  day: number,
  { level, need }: { level: number; need: number },
) {
  const phrases = momentProgram(card, level);
  const copy = profile.activityDays[day]?.momentCopy;
  return `<blockquote>«${momentPhrase(card, level, day)}»</blockquote>
        <button type="button" class="primary wide moment-action" data-start-card>Повторить фразу</button>
        ${need ? `<p class="moment-note">${copy ? "Дневная копия уже получена." : "За первое повторение сегодня получишь копию карты."}</p>` : ""}
        <h2>Аффирмации · ${phrases.length} из ${phrasesByCard[card.id].length}</h2>
        ${levelCards(card, level, (n, locked) => {
          const start = (n - 1) * 6;
          const theme = `<h4>${phraseThemes[card.id][n - 1]}</h4>`;
          if (locked)
            return (
              theme +
              `<p>«${phrasesByCard[card.id][start]}»</p><small>На этом уровне откроются шесть фраз.</small>`
            );
          return (
            theme +
            `<ul>${phrases
              .slice(start, start + 6)
              .map((text) => `<li>${text}</li>`)
              .join("")}</ul>
            <button type="button" class="level-play" data-start-card="${n}">Повторить фразы уровня</button>`
          );
        })}`;
}
