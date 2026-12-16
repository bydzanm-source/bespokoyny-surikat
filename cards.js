import { waterCards, sunlight, trainingDetails, trainingGrid } from "./training.js?v=2";
import { courseGrid, courseDetails } from "./course-ui.js?v=2";
import { quietCards } from "./quiet-catalog.js?v=1";
import { quietDetails, quietGrid, copiesLeft } from "./quiet.js?v=1";
import { courses, courseAvailable, fragmentsNeeded, fragmentsOf, toAsset } from "./game.js?v=23";
import { momentArt, momentCards, momentLevel, momentCopies, momentMax, momentCost, momentGrid, momentDetails } from "./moments.js?v=4";

export const categories = [
  ["courses", "Курсы", "courses"], ["training", "Тренажёры", "timer"],
  ["positive", "Оазис", "oasis"], ["moments", "Моменты", "wishes"], ["quiet", "Тишина", "quiet"], ["joker", "Джокеры", "joker"]
];
const names = [
  ...courses.map(course => [course.id, course.title, course.rank, "courses", course.intro]),
  ["erase", "Сотри обиду", 2, "training", "Вспомни небольшую размолвку с близким. Сотри штрихи пальцем и выбери, что хочешь сказать."],
  ["eyes", "За светлячком", 1, "training", "Следи глазами за огоньком слева направо в удобном темпе. Сделай паузу, если захочется."],
  ["pause", "Побудь в тишине", 0, "training", "Отложи дела на минутку. Заметь, как тело опирается на стул."],
  ["breath", "Подыши", 0, "training", "Дыши спокойно. Круг растёт на вдохе и уменьшается на выдохе. Выбирай комфортный ритм."],
  ["hike", "Прогулка", 0, "training", "Открой карту и включи подсчёт шагов. За 5 000 шагов за день тебя ждёт сундук."],
  ["pulse", "Пульс", 3, "training", "Прикрой заднюю камеру подушечкой пальца при хорошем освещении. Держи руку неподвижно. Видео остаётся на устройстве. Это экспериментальная оценка, для диагностики она не подходит."],
  ["treat", "Угощение", 0, "training", "Нажми на миску трижды, чтобы накормить суриката."],
  ["wash", "Ванная", 1, "training", "Убери пену с суриката движением пальца."],
  ["kind", "Для себя", 2, "training", "Выбери маленькую радость и удели ей пару минут."],
  ["wild", "Джокер", 3, "joker", "Джокер повышает открытую карту курса, тренажёра, оазиса или тишины на один уровень. Моменты растут за копии."]
];
export const cards = [...names.map(([id, title, rank, group, description]) => ({
  id, title, rank, group, description, art: toAsset("card_" + id.replaceAll("-", "_") + ".webp"),
  course: courses.find(course => course.id === id)
})), ...sunlight, ...waterCards, ...quietCards, ...momentCards];
for (const card of cards.filter(card => card.course || card.group === "training" || card.group === "positive")) {
  card.theme = ["common", "rare", "epic", "legendary"][card.rank];
  card.art = momentArt(card, 1);
}
const messages = {
  treat: ["Порадуй себя чем-нибудь вкусным.", "Устрой перерыв на чай.", "Заметь любимый аромат.", "Раздели угощение с другом.", "Устрой маленький пикник у окна.", "Приготовь что-то вместе с близким.", "Собери любимые вкусы недели."],
  wash: ["Пора позаботиться и о себе.", "Освежи лицо водой.", "Укутайся в мягкое полотенце.", "Подари себе неспешный вечер.", "Выбери приятный аромат для ванной.", "Послушай тихую музыку после душа.", "Заверши день любимым ритуалом ухода."],
  kind: ["Включи любимую песню.", "Приготовь любимый напиток.", "Отправь другу добрую весточку.", "Выдели десять минут на любимое занятие.", "Запиши три вещи, за которые хочешь себя поблагодарить.", "Придумай маленькую прогулку без спешки.", "Освободи полчаса для любимого увлечения."],
  erase: ["Что для тебя важно?", "Назови своё чувство.", "Начни с фразы «Мне хотелось бы…».", "Сформулируй одну спокойную просьбу.", "Что можно уточнить, прежде чем делать вывод?", "Как бы ты поддержал друга на своём месте?", "Что ты готов оставить в прошлом?"],
  hike: ["Заметь цвет неба.", "Найди необычное дерево.", "Прислушайся к звукам улицы.", "Пройди по новой тропинке.", "Найди три оттенка зелёного.", "Заметь отражение в стекле или воде.", "Запомни самый красивый вид по дороге."],
  pulse: ["Сядь удобно.", "Расслабь плечи.", "Дай руке опору.", "Заметь, как ты себя чувствуешь.", "Поймай свой ритм.", "Расслабь кисть.", "Побудь в тишине перед началом."]
};
export function status(profile, card) {
  if (card.course && !courseAvailable(profile, card.course)) {
    const pieces = fragmentsOf(profile, card.course);
    return { level: 1, locked: true, pieces, need: fragmentsNeeded, ready: pieces === fragmentsNeeded };
  }
  const level = momentLevel(profile, card);
  const pieces = momentCopies(profile, card);
  const need = card.id === "wild" ? 2 : level < momentMax ? momentCost : 0;
  return { level, pieces, need, ready: need > 0 && pieces >= need };
}

export function drawPieces(profile, chest) {
  const pool = cards.filter(card => {
    const state = status(profile, card);
    if (!state.locked && (card.course || card.group === "quiet" || card.group === "training" || card.group === "positive")) return copiesLeft(state.level, state.pieces) > 0;
    return card.id === "wild" || (state.need && !(state.locked && state.ready));
  });
  const weights = [12, 6, 3, 1];
  let roll = Math.random() * pool.reduce((total, card) => total + weights[card.rank], 0);
  const card = pool.find(item => (roll -= weights[item.rank]) < 0) ?? pool.at(-1);
  const state = status(profile, card);
  const bonus = { common: 0, rare: 1, epic: 2 }[chest];
  let amount = [5 + bonus * 2, 3 + bonus, 2 + Math.floor(bonus / 2), 1][card.rank];
  if (!state.locked && (card.course || card.group === "quiet" || card.group === "training" || card.group === "positive")) amount = Math.min(amount, copiesLeft(state.level, state.pieces));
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
  if (card.id !== "wild") {
    return { copies: !state.locked, card: { ...card, art: momentArt(card, state.level) }, amount };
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

export function practiceText(card, level) {
  if (messages[card.id]) return messages[card.id][level-1];
  return duration(card, level) + " с";
}
export function duration(card, level) {
  return (["eyes", "breath"].includes(card.id) ? [12, 18, 24, 30, 36, 42, 48] : [30, 60, 90, 120, 150, 180, 210])[level - 1];
}

export function collectionHeader(group, gift) {
  return `<header class="deck-head"><h1>Коллекция</h1>
    <button data-go="dailyshop">${gift ? "Подарок в лавке" : "В лавку"} ›</button></header>
    <div class="deck-switch"><button data-go="courses" aria-pressed="${group !== "items"}">Карты</button>
    <button data-go="wardrobe" aria-pressed="${group === "items"}">Вещи</button></div>`;
}
const meter = state => `<span class="piece-bar ${state.ready ? "ready" : ""}"><i style="width:${state.need ? Math.min(100, 100 * state.pieces / state.need) : 100}%"></i>
  <b>${state.need ? state.pieces + " / " + state.need : "Макс."}</b></span>`;
export function cardGrid(profile, group, gift, choosing, stories = false, classic = false) {
  const selected = cards.filter(card => card.group === group && (!choosing || (card.id !== "wild" && card.group !== "moments"))).sort((a,b) => a.rank - b.rank);
  return `<section class="page courses deck">${collectionHeader(group, gift)}
    <nav class="deck-groups" aria-label="Категории карт">${categories.map(([id, label, icon]) =>
      `<button data-group="${id}" ${id==="positive"?'aria-label="Позитивная психология · Оазис"':""} ${choosing && id === "moments" ? "disabled" : ""} aria-pressed="${group === id}"><img src="${toAsset("cave_" + icon + (id==="positive" ? ".svg" : ".webp"))}" alt="">${label}</button>`).join("")}</nav>
    ${choosing ? '<button class="deck-cancel" data-cancel-wild>Выбери карту для джокера · Отмена</button>' : ""}
    ${group === "training" || group === "positive" ? trainingGrid(profile,selected,status,group === "training" && classic) : group === "courses" ? courseGrid(profile, selected, status) : group === "quiet" ? quietGrid(profile, selected, status, stories) : group === "moments" ? `<div class="deck-heading"><h2>Моменты</h2></div>
      <p class="moment-intro">Выбери карту и повтори фразу. Собирай копии, чтобы открыть новые аффирмации.</p>
      ${momentGrid(profile, selected, status)}` : `<div class="deck-heading"><h2>${categories.find(([id]) => id === group)[1]}</h2>
    <button data-group="joker">Джокеры ×${profile.jokers}</button></div>
    <div class="card-grid">${selected.map((card, index) => {
      const s = status(profile, card);
      return `<button class="collectible rarity-${card.rank}" style="--index:${index}" data-card="${card.id}">
        <span class="card-frame"><img src="${card.art}" alt=""><b>${card.id === "wild" ? "×" + profile.jokers : s.locked ? "Закрыто" : "Ур. " + s.level}</b></span>
        ${meter(s)}<strong>${card.title}</strong><small>${rarity[card.rank]}</small></button>`;
    }).join("")}</div>
    <p class="deck-help">В сундуках можно найти обрывки и копии карт.</p>`}
    </section>`;
}
export function cardDetails(profile, card, day, choosing, momentTab) {
  const s = status(profile, card);
  if (card.course) return courseDetails(profile, card, momentTab, s);
  if (card.group === "quiet") return quietDetails(profile, card, day, momentTab, s);
  if (card.group === "moments") return momentDetails(profile, card, day, momentTab, s);
  if (card.group === "training" || card.group === "positive") return trainingDetails(profile,card,day,momentTab,s,
    practiceText(card,s.level),s.need ? practiceText(card,s.level+1) : "");
  return `<section class="page courses deck detail rarity-${card.rank}">
    <button class="deck-back" data-go="courses">‹ К картам</button>
    <div class="card-hero"><img src="${card.art}" alt=""></div>
    <small>Легендарная · В наличии ×${profile.jokers}</small>
    <h1>${card.title}</h1><p>${card.description}</p>
    ${meter(s)}
    <p>Два обрывка собираются в джокер автоматически.</p>
    <button class="primary wide" data-choose-wild ${profile.jokers ? "" : "disabled"}>Выбрать карту</button>
  </section>`;
}
