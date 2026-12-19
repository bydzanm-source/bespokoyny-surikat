import type {
  CardStatus,
  MaskDefinition,
  PlayerProfile,
  CardDefinition,
} from "../../game/types";
import { practiceLevel } from "../../content/moments/practice-levels";
import {
  jokerGrid,
  maskDetails,
  masks,
  mastery,
  addFragment,
  acceptsJoker,
} from "../jokers/jokers";
import {
  duration,
  waterCards,
  sunlight,
  trainingDetails,
  trainingGrid,
} from "../moments/training";
import { courseGrid, courseDetails } from "../courses/course-ui";
import { quietCards } from "../../content/quiet/quiet-catalog";
import { quietDetails, quietGrid, copiesLeft } from "../quiet/quiet";
import {
  courses,
  courseAvailable,
  fragmentsNeeded,
  fragmentsOf,
  toAsset,
} from "../../game/player";
import {
  momentArt,
  momentImage,
  rarity,
  momentCards,
  momentLevel,
  momentCopies,
  momentMax,
  momentCost,
  momentGrid,
  momentDetails,
} from "../moments/moments";

export const categories = [
  ["courses", "Курсы", "courses"],
  ["moments", "Моменты", "wishes"],
  ["quiet", "Тишина", "quiet"],
  ["joker", "Джокеры", "joker"],
];
export const collectionGroup = (group: string) =>
  group === "training" || group === "positive" ? "moments" : group;
const names: [string, string, number, string, string][] = [
  ...courses.map<[string, string, number, string, string]>((course) => [
    course.id,
    course.title,
    course.rank,
    "courses",
    course.intro ?? "",
  ]),
  [
    "erase",
    "Сотри обиду",
    2,
    "training",
    "Вспомни небольшую размолвку с близким. Сотри штрихи пальцем и выбери, что хочешь сказать.",
  ],
  [
    "eyes",
    "За светлячком",
    1,
    "training",
    "Следи глазами за огоньком слева направо в удобном темпе. Сделай паузу, если захочется.",
  ],
  [
    "pause",
    "Побудь в тишине",
    0,
    "training",
    "Отложи дела на минутку. Заметь, как тело опирается на стул.",
  ],
  [
    "breath",
    "Подыши",
    0,
    "training",
    "Дыши спокойно. Круг растёт на вдохе и уменьшается на выдохе. Выбирай комфортный ритм.",
  ],
  [
    "hike",
    "Прогулка",
    0,
    "training",
    "Открой карту и включи подсчёт шагов. За 5 000 шагов за день тебя ждёт сундук.",
  ],
  [
    "pulse",
    "Пульс",
    3,
    "training",
    "Прикрой заднюю камеру подушечкой пальца при хорошем освещении. Держи руку неподвижно. Видео остаётся на устройстве. Это экспериментальная оценка, для диагностики она не подходит.",
  ],
  [
    "treat",
    "Угощение",
    0,
    "training",
    "Нажми на миску трижды, чтобы накормить суриката.",
  ],
  ["wash", "Ванная", 1, "training", "Убери пену с суриката движением пальца."],
  [
    "kind",
    "Для себя",
    2,
    "training",
    "Выбери маленькую радость и удели ей пару минут.",
  ],
  [
    "wild",
    "Джокер",
    3,
    "joker",
    "Джокер повышает открытую карту на один уровень. Для аффирмаций нужны копии.",
  ],
];
export const cards: CardDefinition[] = [
  ...names.map(([id, title, rank, group, description]) => ({
    id,
    title,
    rank,
    group,
    description,
    art: toAsset("card_" + id.replaceAll("-", "_") + ".webp"),
    course: courses.find((course) => course.id === id),
  })),
  ...sunlight,
  ...waterCards,
  ...quietCards,
  ...momentCards,
];
for (const card of cards.filter(
  (card) =>
    card.course || card.group === "training" || card.group === "positive",
)) {
  card.theme = ["common", "rare", "epic", "legendary"][card.rank];
  card.art = momentArt(card, 1);
}
const upgradePrices = [100, 200, 350, 500, 750, 1000];
const formatStars = (stars: number) => stars.toLocaleString("ru-RU");

export function status(
  profile: PlayerProfile,
  card: CardDefinition,
): CardStatus {
  if (card.course && !courseAvailable(profile, card.course)) {
    const pieces = fragmentsOf(profile, card.course);
    return {
      level: 1,
      locked: true,
      pieces,
      need: fragmentsNeeded,
      ready: pieces === fragmentsNeeded,
    };
  }
  const level = momentLevel(profile, card);
  const pieces = momentCopies(profile, card);
  const need = card.id === "wild" ? 2 : level < momentMax ? momentCost : 0;
  const stars = card.id !== "wild" ? (upgradePrices[level - 1] ?? 0) : 0;
  const ready = need > 0 && pieces >= need;
  return {
    level,
    pieces,
    need,
    ready,
    stars,
    affordable: ready && profile.stars >= stars,
  };
}

export function drawPieces(profile: PlayerProfile, chest: string) {
  const pool = cards.filter((card) => {
    const state = status(profile, card);
    if (
      !state.locked &&
      (card.course ||
        card.group === "quiet" ||
        card.group === "training" ||
        card.group === "positive")
    )
      return copiesLeft(state.level, state.pieces) > 0;
    return card.id === "wild" || (state.need && !(state.locked && state.ready));
  });
  const weights = [12, 6, 3, 1];
  let roll =
    Math.random() * pool.reduce((total, card) => total + weights[card.rank], 0);
  const card =
    pool.find((item) => (roll -= weights[item.rank]) < 0) ??
    pool[pool.length - 1]!;
  const state = status(profile, card);
  const bonus = ({ common: 0, rare: 1, epic: 2 } as Record<string, number>)[
    chest
  ];
  let amount = [5 + bonus * 2, 3 + bonus, 2 + Math.floor(bonus / 2), 1][
    card.rank
  ];
  if (
    !state.locked &&
    (card.course ||
      card.group === "quiet" ||
      card.group === "training" ||
      card.group === "positive")
  )
    amount = Math.min(amount, copiesLeft(state.level, state.pieces));
  if (state.locked) {
    amount = Math.min(amount, fragmentsNeeded - state.pieces);
    profile.courseFragments[card.id] = state.pieces + amount;
  } else if (card.id === "wild") {
    return { card, amount, joker: addFragment(profile) };
  } else {
    profile.cardPieces[card.id] = state.pieces + amount;
  }
  return {
    copies: !state.locked,
    card: { ...card, art: momentArt(card, state.level) },
    amount,
  };
}

export function upgradeCard(
  profile: PlayerProfile,
  card: CardDefinition,
  wild: boolean,
  expectedLevel: number,
) {
  const state = status(profile, card);
  if (
    state.locked ||
    !state.need ||
    card.id === "wild" ||
    (expectedLevel != null && state.level !== expectedLevel)
  )
    return false;
  if (wild) {
    if (!profile.jokers || !acceptsJoker(card, state)) return false;
    profile.jokers--;
  } else {
    if (!state.affordable) return false;
    profile.cardPieces[card.id] = state.pieces - state.need;
    profile.stars -= state.stars ?? 0;
  }
  profile.cardLevels[card.id] = state.level + 1;
  return true;
}

export function practiceText(card: CardDefinition, level: number) {
  return practiceLevel(card, level).title;
}
export { duration };

export function collectionHeader(group: string, gift: boolean) {
  return `<header class="deck-head"><h1>Коллекция</h1>
    <button data-go="dailyshop">${gift ? "Подарок в лавке" : "В лавку"} ›</button></header>
    <div class="deck-switch"><button data-go="courses" aria-pressed="${group !== "items"}">Карты</button>
    <button data-go="wardrobe" aria-pressed="${group === "items"}">Вещи</button></div>`;
}
export function cardGrid(profile: PlayerProfile, group: string, gift: boolean) {
  const parent = collectionGroup(group);
  const maskReady = masks.some(
    (mask: MaskDefinition) => mastery(profile, mask, cards).ready,
  );
  const inGroup = (id: string) =>
    cards.filter((card) => card.group === id).sort((a, b) => a.rank - b.rank);
  const selected = inGroup(parent);
  const tileStatus = (player: PlayerProfile, card: CardDefinition) => {
    const state = status(player, card);
    return state.locked ? state : { ...state, ready: !!state.affordable };
  };
  const moments = parent === "moments" && [
    ["training", trainingGrid(profile, inGroup("training"), tileStatus, false)],
    [
      "moments",
      `<div class="deck-heading"><h2>Аффирмации</h2></div><div data-favorites-host></div>${momentGrid(profile, selected, tileStatus)}`,
    ],
    ["positive", trainingGrid(profile, inGroup("positive"), tileStatus, false)],
    ["classic", trainingGrid(profile, inGroup("training"), tileStatus, true)],
  ];
  return `<section class="page courses deck">${collectionHeader(group, gift)}
    <nav class="deck-groups" aria-label="Категории карт">${categories
      .map(
        ([id, label, icon]) =>
          `<button data-group="${id}" aria-pressed="${parent === id}"><img src="${toAsset("cave_" + icon + ".webp")}" alt="">${label}${id === "joker" && maskReady ? '<span class="mask-ready" aria-label="Доступно улучшение маски">↑</span>' : ""}</button>`,
      )
      .join("")}</nav>
    ${
      moments
        ? moments
            .map(
              ([id, body]) =>
                `<section class="moment-section" data-moment-section="${id}">${body}</section>`,
            )
            .join("")
        : parent === "courses"
          ? courseGrid(profile, selected, tileStatus)
          : parent === "quiet"
            ? quietGrid(profile, selected, tileStatus)
            : jokerGrid(profile, cards)
    }
    </section>`;
}
function cardInfo(
  profile: PlayerProfile,
  card: CardDefinition,
  day: number,
  state: CardStatus,
) {
  if (card.course) return courseDetails(profile, card, state);
  if (card.group === "quiet") return quietDetails(profile, card, state);
  if (card.group === "moments") return momentDetails(profile, card, day, state);
  return trainingDetails(profile, card, day, state);
}

function cardActions(
  state: CardStatus,
  wild: boolean,
  tab: string,
  includeInfo = true,
) {
  const { level, locked } = state;
  const ready = wild ? state.ready : state.affordable;
  const max = level === momentMax;
  const action = (
    id: string,
    label: string,
  ) => `<button data-moment-tab="${id}" aria-pressed="${tab === id}"
    ${id === "upgrade" ? (max ? "disabled" : ready ? 'class="upgrade-ready"' : "") : ""}>${label}</button>`;
  return `${includeInfo ? action("info", "Инфо") : ""}
    ${locked ? "" : action("upgrade", max ? "Макс." : ready ? "↑ Улучшить" : "Улучшение")}
    ${wild ? action("use", "Применить") : ""}`;
}

export function cardGuide(
  profile: PlayerProfile,
  card: CardDefinition,
  day: number,
  mask: MaskDefinition,
  tab = "info",
) {
  const wild = card.id === "wild";
  const art = wild ? mask : card;
  const state = wild ? mastery(profile, mask, cards) : status(profile, card);
  const { level, locked } = state;
  const title = card.course?.topic || art.title;
  const count = wild ? (state.points ?? 0) : state.pieces;
  let info;
  if (tab === "info") {
    info = wild
      ? `<h2>Как улучшить маску</h2>${maskDetails(profile, mask, cards, status, "info")}`
      : (card.description ? `<p>${card.description}</p>` : "") +
        cardInfo(profile, card, day, state);
  } else {
    info = cardOptions(profile, card, tab, mask, state);
    if (tab === "upgrade" && level < momentMax && !locked) {
      const gain = wild
        ? "Обрывок джокера"
        : card.course
          ? "Новое задание курса"
          : card.chapters
            ? card.stories
              ? "Две новые сказки"
              : "Две новые медитации"
            : card.tasks
              ? "6 новых заданий"
              : card.group === "moments"
                ? "6 новых аффирмаций"
                : practiceText(card, level + 1);
      info =
        `<div class="upgrade-preview"><img src="${momentArt(art, level + 1)}" alt="">
        <div><h2>Уровень ${level} → ${level + 1}</h2>${gain}</div></div>` +
        info;
    }
  }
  const overview = tab === "info";
  const preview =
    !overview && tab === "upgrade" && !locked && level < momentMax;
  const actions = cardActions(state, wild, tab, !overview);
  return `<section class="page card-guide${preview ? " upgrade-guide" : ""}" data-rarity="${art.theme}"${overview ? " data-guide-overview" : ""}>
    <header class="guide-scene">
      <button data-guide-back aria-label="${preview ? "Назад" : "К картам"}">‹</button>
      <h1>${title}</h1><strong>${wild ? mask.section : rarity[card.rank]}</strong>
      ${
        art.theme === "legendary"
          ? `<svg class="guide-corona" viewBox="0 0 360 260" aria-hidden="true">
        <path d="M22 164 5 124 27 131 15 84 54 94 44 43 90 66 116 22 143 43 173 8 217 49 259 25 257 51 324 30 302 68 346 71 330 118 355 106 329 164 342 161 296 226 313 190 265 221 261 207 215 240 136 226 72 236 77 218 13 202 39 186Z"/>
      </svg>`
          : ""
      }
      <div class="guide-portrait" data-kind="${art.group}">${momentImage(art, preview ? level + 1 : level)}</div>
      <div class="guide-stars" aria-hidden="true">${Array.from(
        { length: 8 },
        (_, i) =>
          `<i style="left:${[10, 84, 21, 76, 15, 88, 30, 69][i]}%;top:${34 + ((i * 17) % 52)}%;animation-delay:-${i * 0.69}s"></i>`,
      ).join("")}</div>
    </header>
    <div class="guide-panel">
      <div class="guide-toolbar">
        <div class="moment-grid guide-mini"><div class="moment-card" data-rarity="${art.theme}">
          <span class="moment-art"><img src="${momentArt(art, level)}" alt=""></span>
          <span class="moment-level">${locked ? "Закрыто" : "Ур. " + level}</span>
          <span class="moment-copies">${level === momentMax ? "Макс." : count + " / " + (wild ? 4 : state.need)}</span>
        </div></div>
        ${
          overview
            ? `<div class="guide-levels" role="group" aria-label="Инфо и уровни">
          <button type="button" class="guide-overview" data-moment-tab="info" aria-pressed="true" aria-label="Инфо"><b aria-hidden="true">i</b><span>Инфо</span></button>
        </div>`
            : preview
              ? `<div class="guide-next-label">Следующий облик <strong>Ур. ${level + 1}</strong></div>`
              : `<div class="guide-actions">${actions}</div>`
        }
      </div>
      ${overview && actions.trim() ? `<div class="guide-actions guide-utilities">${actions}</div>` : ""}
      <div class="guide-content">${info}</div>
    </div>
  </section>`;
}

function cardOptions(
  profile: PlayerProfile,
  card: CardDefinition,
  tab: string,
  mask: MaskDefinition,
  state: CardStatus,
) {
  const wild = card.id === "wild";
  const { level, locked, ready } = state;
  const max = level === momentMax;
  const count = wild ? (state.points ?? 0) : state.pieces;
  const canCast = !wild && profile.jokers && acceptsJoker(card, state);
  if (tab === "upgrade" && !locked) {
    return max
      ? "Максимальный уровень"
      : `<div class="card-cost">
      <strong>Ур. ${level} → ${level + 1}</strong>
      ${
        wild
          ? `<button class="primary" data-upgrade-mask="${level}" ${ready ? "" : "disabled"}>${ready ? "Улучшить · +1 обрывок" : "Улучшения · " + count + " / 4"}</button>`
          : `<div class="upgrade-resources">
          <div class="${ready ? "has-resource" : "needs-resource"}"><span>Копии карты</span><strong>${count} / ${state.need}</strong></div>
          <div class="${profile.stars >= (state.stars ?? 0) ? "has-resource" : "needs-resource"}"><span>Твои звёзды</span><strong>★ ${formatStars(profile.stars)} / ${formatStars(state.stars ?? 0)}</strong></div>
        </div>
        ${state.affordable ? "" : `<p class="upgrade-missing">Не хватает ${[!ready && state.need - count + " коп.", profile.stars < (state.stars ?? 0) && formatStars((state.stars ?? 0) - profile.stars) + " ★"].filter(Boolean).join(" и ")}</p>`}
        <button class="primary upgrade-pay" data-upgrade="${level}" ${state.affordable ? "" : "disabled"}>Улучшить <span>★ ${formatStars(state.stars ?? 0)}</span></button>`
      }
    </div>
    ${canCast ? '<button class="joker-link" data-wild>За 1 джокер</button>' : ""}`;
  } else if (tab === "use" && wild) {
    return maskDetails(profile, mask, cards, status, tab);
  }
  return "";
}

export function cardDetails(
  profile: PlayerProfile,
  card: CardDefinition,
  tab: string,
  mask: MaskDefinition,
) {
  const wild = card.id === "wild";
  const state = wild ? mastery(profile, mask, cards) : status(profile, card);
  const type = wild
    ? "joker"
    : card.course
      ? "mentor"
      : card.chapters
        ? "quiet"
        : "training";
  return `<section class="card-tools moment-detail ${type}-detail" data-rarity="${wild ? mask.theme : card.theme}">
    <div class="card-actions">${cardActions(state, wild, tab)}</div>
    <div class="moment-panel" aria-live="polite">${cardOptions(profile, card, tab, mask, state)}</div>
  </section>`;
}
