import type {
  MaskDefinition,
  CardStatus,
  PlayerProfile,
  CardDefinition,
  CardStatusReader,
} from "../../game/types";
import {
  levelCards,
  momentArt,
  momentImage,
  momentLevel,
  momentMax,
} from "../moments/moments";
import { copiesLeft } from "../quiet/quiet";

export const masks = [
  ["courses", "Солнечный лев", "Курсы", "legendary"],
  ["training", "Огненный лис", "Момент дня и тренажёры", "flame"],
  ["positive", "Изумрудный павлин", "Позитивная психология", "jade"],
  ["quiet", "Лунная сова", "Тишина", "epic"],
].map(([id, title, section, theme]) => ({
  id,
  title,
  section,
  theme,
  group: "joker",
}));

const threshold = 4;
const key = (mask: MaskDefinition) => "mask-" + mask.id;
export const maskLevel = (profile: PlayerProfile, mask: MaskDefinition) =>
  momentLevel(profile, { id: key(mask) });

// Count existing card levels too, including progress made before the masks appeared.
export function mastery(
  profile: PlayerProfile,
  mask: MaskDefinition,
  cards: CardDefinition[],
) {
  const level = maskLevel(profile, mask);
  const earned = cards.reduce(
    (sum, c) => sum + (c.group === mask.id ? momentLevel(profile, c) - 1 : 0),
    0,
  );
  const points = Math.max(
    0,
    Math.min(threshold, earned - (level - 1) * threshold),
  );
  return {
    level,
    earned,
    points,
    pieces: 0,
    need: 0,
    locked: false,
    ready: level < momentMax && points === threshold,
  };
}

export function addFragment(profile: PlayerProfile) {
  if (fragmentCount(profile) === 1) {
    profile.cardPieces.wild = 0;
    profile.jokers++;
    return true;
  }
  profile.cardPieces.wild = 1;
  return false;
}

export function upgradeMask(
  profile: PlayerProfile,
  mask: MaskDefinition,
  cards: CardDefinition[],
  expected: number,
) {
  const { level, ready } = mastery(profile, mask, cards);
  if (!ready || level !== expected) return null;
  profile.cardLevels[key(mask)] = level + 1;
  return { level: level + 1, assembled: addFragment(profile) };
}

export function acceptsJoker(card: CardDefinition, state: CardStatus) {
  return (
    masks.some((m) => m.id === card.group) &&
    !state.locked &&
    copiesLeft(state.level, state.pieces) > 0
  );
}

const label = (card: CardDefinition) => card.course?.topic || card.title;
const fragmentCount = (profile: PlayerProfile) =>
  Number(profile.cardPieces.wild) === 1 ? 1 : 0;
const meter = ({ level, ready, points }: CardStatus) =>
  level === momentMax
    ? "Макс."
    : ready
      ? "↑ Улучшить"
      : points + " / " + threshold;
const wallet = (profile: PlayerProfile) => `<div class="joker-wallet">
  <img src="./assets/card_wild.webp" alt="">
  <div><small>Джокеры</small><b>×${profile.jokers}</b></div>
  <div><small>Обрывки</small><b>${fragmentCount(profile)} / 2</b></div>
</div>`;

export function jokerGrid(profile: PlayerProfile, cards: CardDefinition[]) {
  return `${wallet(profile)}
    <div class="moment-grid training-grid joker-grid" aria-label="Маски джокера">${masks
      .map((mask: MaskDefinition) => {
        const state = mastery(profile, mask, cards);
        return `<button class="moment-card training-tile ${state.ready ? "is-ready" : ""}" data-mask="${mask.id}" data-rarity="${mask.theme}">
        <span class="moment-art">${momentImage(mask, state.level)}
          <span class="moment-level">Ур. ${state.level}</span>
          <span class="moment-copies">${meter(state)}</span>
        </span>
        <strong>${mask.section}</strong><small>${mask.title}</small>
      </button>`;
      })
      .join("")}</div>`;
}

const ornaments: Record<string, string[]> = {
  courses: [
    "Солнечная грива",
    "Второй ряд лучей",
    "Камни на скулах",
    "Корона со звездой",
    "Золотые бубенцы",
    "Самоцветы в гриве",
    "Крылья солнца",
  ],
  training: [
    "Искры у щёк",
    "Кристаллы на ушах",
    "Двойной огненный след",
    "Золотой гребень",
    "Три языка пламени",
    "Звонкие подвески",
    "Огненные завитки",
  ],
  positive: [
    "Бирюзовый веер",
    "Камни у висков",
    "Капля над клювом",
    "Золотые подвески",
    "Новый ряд перьев",
    "Раскрытый хвост",
    "Изумрудный хохолок",
  ],
  quiet: [
    "Лунный серп",
    "Первая пара перьев",
    "Лунные бубенцы",
    "Двойные крылья",
    "Камни под глазами",
    "Три яруса перьев",
    "Золотые полумесяцы",
  ],
};

export function maskDetails(
  profile: PlayerProfile,
  mask: MaskDefinition,
  cards: CardDefinition[],
  status: CardStatusReader,
  tab: string,
) {
  if (tab === "info") {
    const { level, earned } = mastery(profile, mask, cards);
    return `<p>Улучшай карты раздела «${mask.section}». После ${threshold} улучшений повысь уровень маски и получи обрывок. Два обрывка собираются в джокер.</p>
      <h2>Облик маски · ${level} из ${momentMax}</h2>
      <p class="level-note">Нажми на миниатюру, чтобы рассмотреть любой облик.</p>
      ${levelCards(mask, level, (n, closed) => {
        const goal = (n - 1) * threshold;
        const progress =
          earned < goal
            ? `Улучшения · ${earned} из ${goal}`
            : n === level + 1
              ? "Можно улучшить маску"
              : `Сначала открой уровень ${n - 1}`;
        return `<h4>${ornaments[mask.id][n - 1]}</h4><p>${
          closed ? progress : n === 1 ? "Начальная маска" : "✓ Обрывок получен"
        }</p>`;
      })}`;
  }
  if (!profile.jokers)
    return `Обрывки · ${fragmentCount(profile)} / 2 · Ищи в сундуках`;
  const options = cards
    .filter((c) => c.group === mask.id)
    .map((card) => ({ card, s: status(profile, card) }))
    .filter(({ card, s }) => acceptsJoker(card, s))
    .sort((a, b) => a.s.pieces - b.s.pieces);
  if (!options.length) return "Нет карт для улучшения";
  return `<div class="joker-targets">${options
    .map(
      ({ card, s }) => `
        <button data-cast-id="${card.id}">
          <img src="${momentArt(card, s.level)}" alt="">
          <span><b>${label(card)}</b><small>${s.ready ? "Хватает копий" : "Копии · " + s.pieces + " / " + s.need}</small></span>
          <strong>Ур. ${s.level} → ${s.level + 1}</strong>
        </button>`,
    )
    .join("")}</div>`;
}

export function jokerPrompt(
  profile: PlayerProfile,
  card: CardDefinition,
  { level, ready, pieces }: CardStatus,
) {
  return `<div class="joker-prompt">
    <strong>${label(card)} · Ур. ${level} → ${level + 1}</strong>
    ${ready ? "<small>Уже хватает копий</small>" : ""}
    <div class="card-actions">
      <button data-cancel-wild>Отмена</button>
      <button data-confirm-wild="${card.id}" data-from="${level}" data-balance="${profile.jokers}" data-copies="${pieces}">За 1 джокер</button>
    </div>
  </div>`;
}
