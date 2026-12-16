import { quietCards } from "./quiet-catalog.js?v=1";
import { quietDetails, quietGrid, copiesLeft } from "./quiet.js?v=1";
import { courses, courseAvailable, fragmentsNeeded, fragmentsOf, lessonState, toAsset } from "./game.js?v=21";
import { momentArt, momentCards, momentLevel, momentCopies, momentMax, momentCost, momentGrid, momentDetails } from "./moments.js?v=4";

export const categories = [
  ["courses", "Курсы", "courses"], ["training", "Тренажёры", "timer"],
  ["moments", "Моменты", "wishes"], ["quiet", "Тишина", "quiet"], ["joker", "Джокеры", "joker"]
];
const stages = ["Семечка", "Росточек", "Саженец", "Взрослое дерево"];
const rarity = ["Обычная", "Редкая", "Эпическая", "Легендарная"];
const costs = [[8, 16, 24], [6, 10, 16], [4, 7, 10], [2, 4, 6]];
const names = [
  ...courses.map((course, index) => [course.id, course.title, index, "courses", course.intro]),
  ["erase", "Сотри обиду", 2, "training", "Вспомни небольшую размолвку с близким. Сотри штрихи пальцем и выбери, что хочешь сказать."],
  ["eyes", "За светлячком", 1, "training", "Следи глазами за огоньком слева направо в удобном темпе. Сделай паузу, если захочется."],
  ["pause", "Побудь в тишине", 0, "training", "Отложи дела на минутку. Заметь, как тело опирается на стул."],
  ["breath", "Подыши", 0, "training", "Дыши спокойно. Круг растёт на вдохе и уменьшается на выдохе. Выбирай комфортный ритм."],
  ["hike", "Прогулка", 0, "training", "Открой карту и включи подсчёт шагов. За 5 000 шагов за день тебя ждёт сундук."],
  ["pulse", "Пульс", 3, "training", "Прикрой заднюю камеру подушечкой пальца при хорошем освещении. Держи руку неподвижно. Видео остаётся на устройстве. Это экспериментальная оценка, для диагностики она не подходит."],
  ["treat", "Угощение", 0, "training", "Нажми на миску трижды, чтобы накормить суриката."],
  ["wash", "Ванная", 1, "training", "Убери пену с суриката движением пальца."],
  ["kind", "Для себя", 2, "training", "Выбери маленькую радость и удели ей пару минут."],
  ["wild", "Джокер", 3, "joker", "Джокер повышает открытую карту курса, тренажёра или тишины на один уровень. Моменты растут за копии."]
];
export const cards = [...names.map(([id, title, rank, group, description]) => ({
  id, title, rank, group, description, art: toAsset("card_" + id.replaceAll("-", "_") + ".webp"),
  course: courses.find(course => course.id === id)
})), ...quietCards, ...momentCards];
const messages = {
  "small-pauses": ["Сделай паузу перед ответом.", "Найди три предмета одного цвета.", "Пожелай себе доброго вечера.", "Запланируй минуту отдыха на завтра."],
  "kind-habits": ["Выбери маленькое дело.", "Подготовь место для него.", "Привяжи его к завтраку.", "Придумай запасной вариант на занятый день."],
  "spot-the-good": ["Найди приятную деталь.", "Опиши её одним словом.", "Расскажи о ней близкому.", "Сделай из этого вечерний ритуал."],
  treat: ["Порадуй себя чем-нибудь вкусным.", "Устрой перерыв на чай.", "Заметь любимый аромат.", "Раздели угощение с другом."],
  wash: ["Пора позаботиться и о себе.", "Освежи лицо водой.", "Укутайся в мягкое полотенце.", "Подари себе неспешный вечер."],
  kind: ["Включи любимую песню.", "Приготовь любимый напиток.", "Отправь другу добрую весточку.", "Выдели десять минут на любимое занятие."],
  erase: ["Что для тебя важно?", "Назови своё чувство.", "Начни с фразы «Мне хотелось бы…».", "Сформулируй одну спокойную просьбу."],
  hike: ["Заметь цвет неба.", "Найди необычное дерево.", "Прислушайся к звукам улицы.", "Пройди по новой тропинке."],
  pulse: ["Сядь удобно.", "Расслабь плечи.", "Дай руке опору.", "Заметь, как ты себя чувствуешь."]
};
export function status(profile, card) {
  if (card.group === "moments" || card.group === "quiet") {
    const level = momentLevel(profile, card);
    const pieces = momentCopies(profile, card);
    const need = level < momentMax ? momentCost : 0;
    return { level, pieces, need, ready: need > 0 && pieces >= need };
  }
  const level = Math.min(4, Math.max(1, Math.floor(Number(profile.cardLevels[card.id]) || 1)));
  const locked = card.course && !courseAvailable(profile, card.course);
  const pieces = locked ? fragmentsOf(profile, card.course) : Math.max(0, Math.floor(Number(profile.cardPieces[card.id]) || 0));
  const need = locked ? fragmentsNeeded : card.id === "wild" ? 2 : costs[card.rank][level - 1];
  return { level, locked, pieces, need, ready: need && pieces >= need };
}

export function drawPieces(profile, chest) {
  const pool = cards.filter(card => {
    const state = status(profile, card);
    if (card.group === "quiet") return copiesLeft(state.level, state.pieces) > 0;
    return card.id === "wild" || (state.need && !(state.locked && state.ready));
  });
  const weights = [12, 6, 3, 1];
  let roll = Math.random() * pool.reduce((total, card) => total + weights[card.rank], 0);
  const card = pool.find(item => (roll -= weights[item.rank]) < 0) ?? pool.at(-1);
  const state = status(profile, card);
  const bonus = { common: 0, rare: 1, epic: 2 }[chest];
  let amount = [5 + bonus * 2, 3 + bonus, 2 + Math.floor(bonus / 2), 1][card.rank];
  if (card.group === "quiet") amount = Math.min(amount, copiesLeft(state.level, state.pieces));
  if (state.locked) {
    amount = Math.min(amount, fragmentsNeeded - state.pieces);
    profile.courseFragments[card.id] = state.pieces + amount;
  } else {
    profile.cardPieces[card.id] = state.pieces + amount;
    if (card.id === "wild" && profile.cardPieces.wild >= 2) {
      profile.cardPieces.wild -= 2;
      profile.jokers++;
      return { card, amount, joker: true };
    }
  }
  if (card.group === "moments" || card.group === "quiet") {
    return { card: { ...card, art: momentArt(card, state.level) }, amount };
  }
  return { card, amount };
}

export function upgradeCard(profile, card, wild) {
  const state = status(profile, card);
  if (state.locked || !state.need || card.id === "wild") return false;
  if (wild) {
    if (!profile.jokers || card.group === "moments") return false;
    profile.jokers--;
  } else {
    if (!state.ready) return false;
    profile.cardPieces[card.id] = state.pieces - state.need;
  }
  profile.cardLevels[card.id] = state.level + 1;
  return true;
}

export function program(card, level) {
  return messages[card.id]?.slice(0, level) ?? [];
}

export function practiceText(card, level, day) {
  if (messages[card.id]) return messages[card.id][Math.abs(day) % level];
  return duration(card, level) + " с";
}
export function duration(card, level) {
  return (["eyes", "breath"].includes(card.id) ? [12, 18, 24, 30] : [30, 60, 90, 120])[level - 1];
}

export function collectionHeader(group, gift) {
  return `<header class="deck-head"><h1>Коллекция</h1>
    <button data-go="dailyshop">${gift ? "Подарок в лавке" : "В лавку"} ›</button></header>
    <div class="deck-switch"><button data-go="courses" aria-pressed="${group !== "items"}">Карты</button>
    <button data-go="wardrobe" aria-pressed="${group === "items"}">Вещи</button></div>`;
}
const meter = state => `<span class="piece-bar ${state.ready ? "ready" : ""}"><i style="width:${state.need ? Math.min(100, 100 * state.pieces / state.need) : 100}%"></i>
  <b>${state.need ? state.pieces + " / " + state.need : "Макс."}</b></span>`;
export function cardGrid(profile, group, gift, choosing, stories = false) {
  const selected = cards.filter(card => card.group === group && (!choosing || (card.id !== "wild" && card.group !== "moments"))).sort((a,b) => a.rank - b.rank);
  return `<section class="page courses deck">${collectionHeader(group, gift)}
    <nav class="deck-groups" aria-label="Категории карт">${categories.map(([id, label, icon]) =>
      `<button data-group="${id}" ${choosing && id === "moments" ? "disabled" : ""} aria-pressed="${group === id}"><img src="${toAsset("cave_" + icon + ".webp")}" alt="">${label}</button>`).join("")}</nav>
    ${choosing ? '<button class="deck-cancel" data-cancel-wild>Выбери карту для джокера · Отмена</button>' : ""}
    ${group === "quiet" ? quietGrid(profile, selected, status, stories) : group === "moments" ? `<div class="deck-heading"><h2>Моменты</h2></div>
      <p class="moment-intro">Выбери карту и повтори фразу. Собирай копии, чтобы открыть новые аффирмации.</p>
      ${momentGrid(profile, selected, status)}` : `<div class="deck-heading"><h2>${categories.find(([id]) => id === group)[1]}</h2>
    <button data-group="joker">Джокеры ×${profile.jokers}</button></div>
    <div class="card-grid">${selected.map((card, index) => {
      const s = status(profile, card);
      return `<button class="collectible rarity-${card.rank}" style="--index:${index}" data-card="${card.id}">
        <span class="card-frame"><img src="${card.art}" alt=""><b>${card.id === "wild" ? "×" + profile.jokers : s.locked ? "Закрыто" : "Ур. " + s.level}</b></span>
        ${meter(s)}<strong>${card.title}</strong><small>${rarity[card.rank]}</small></button>`;
    }).join("")}</div>
    <p class="deck-help">В сундуках выпадают обрывки карт и копии карт «Моментов» и «Тишины».</p>`}
    </section>`;
}
export function cardDetails(profile, card, day, choosing, momentTab) {
  const s = status(profile, card);
  if (card.group === "quiet") return quietDetails(profile, card, day, momentTab, s);
  if (card.group === "moments") return momentDetails(profile, card, day, momentTab, s);
  const wild = card.id === "wild";
  const done = card.course?.lessons.filter(item => lessonState(profile, item).result).length;
  const entries = s.locked ? [] : program(card, s.level);
  const action = card.course ? (s.locked ? "Условия открытия" : "К урокам") : card.id === "hike" ? "На прогулку" : "Начать";
  return `<section class="page courses deck detail rarity-${card.rank}">
    <button class="deck-back" data-go="courses">‹ К картам</button>
    <div class="card-hero"><img src="${card.art}" alt=""></div>
    <small>${rarity[card.rank]} · ${wild ? "В наличии ×" + profile.jokers : s.locked ? "Закрыто" : stages[s.level - 1]}</small>
    <h1>${card.title}</h1><p>${card.description}</p>
    ${wild ? "" : `<ol class="tree-track">${stages.map((label, i) =>
      `<li class="${!s.locked && i < s.level ? "grown" : ""}"><img src="./assets/cave_${["seed","sprout","sapling","tree"][i]}.webp" alt="">${label}</li>`).join("")}</ol>`}
    ${meter(s)}
    ${wild ? `<p>Два обрывка собираются в джокера автоматически.</p><button class="primary wide" data-choose-wild ${profile.jokers ? "" : "disabled"}>Выбрать карту</button>` :
    `<div class="practice-note">${s.locked ? "Собери обрывки, затем открой курс за звёзды." : card.course ? "Уроки " + done + " / " + card.course.lessons.length + " · " : "Сегодня · "}${s.locked ? "" : practiceText(card, s.level, day)}</div>
    ${entries.length > 1 ? `<details><summary>Моя программа · ${entries.length}</summary>${entries.slice().reverse().map(text => `<p>${text}</p>`).join("")}</details>` : ""}
    ${!s.locked && s.need ? `<p class="next-bonus">Следующий уровень · ${messages[card.id]?.[s.level] ?? duration(card, s.level + 1) + " с практики"}</p>
    ${s.ready ? '<button class="primary wide" data-upgrade>Повысить уровень</button>' : ""}
    ${profile.jokers ? '<button class="secondary wide" data-wild>Повысить за 1 джокер</button>' : ""}` : ""}
    ${choosing && (s.locked || !s.need) ? "<p>Для джокера нужна открытая карта ниже четвёртого уровня.</p>" : ""}
    <button class="primary wide" data-start-card>${action}</button>`}
    </section>`;
}
