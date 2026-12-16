import { jokerGrid, maskDetails, masks, mastery, addFragment, acceptsJoker } from "./jokers.js?v=2";
import { waterCards, sunlight, trainingDetails, trainingGrid } from "./training.js?v=3";
import { courseGrid, courseDetails } from "./course-ui.js?v=3";
import { quietCards } from "./quiet-catalog.js?v=1";
import { quietDetails, quietGrid, copiesLeft } from "./quiet.js?v=2";
import { courses, courseAvailable, fragmentsNeeded, fragmentsOf, toAsset } from "./game.js?v=23";
import { momentArt, momentCards, momentLevel, momentCopies, momentMax, momentCost, momentGrid, momentDetails } from "./moments.js?v=5";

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
  } else if (card.id === "wild") {
    return { card, amount, joker:addFragment(profile) };
  } else {
    profile.cardPieces[card.id] = state.pieces + amount;
  }
  return { copies: !state.locked, card: { ...card, art: momentArt(card, state.level) }, amount };
}

export function upgradeCard(profile, card, wild) {
  const state = status(profile, card);
  if (state.locked || !state.need || card.id === "wild") return false;
  if (wild) {
    if (!profile.jokers || !acceptsJoker(card,state)) return false;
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
export function cardGrid(profile, group, gift, stories = false, classic = false) {
  const maskReady = masks.some(mask => mastery(profile,mask,cards).ready);
  const selected = cards.filter(card => card.group === group).sort((a,b) => a.rank - b.rank);
  return `<section class="page courses deck">${collectionHeader(group, gift)}
    <nav class="deck-groups" aria-label="Категории карт">${categories.map(([id, label, icon]) =>
      `<button data-group="${id}" ${id==="positive"?'aria-label="Позитивная психология · Оазис"':""} aria-pressed="${group === id}"><img src="${toAsset("cave_" + icon + (id==="positive" ? ".svg" : ".webp"))}" alt="">${label}${id==="joker" && maskReady ? '<span class="mask-ready" aria-label="Доступно улучшение маски">↑</span>' : ""}</button>`).join("")}</nav>
    ${group === "training" || group === "positive" ? trainingGrid(profile,selected,status,group === "training" && classic) : group === "courses" ? courseGrid(profile, selected, status) : group === "quiet" ? quietGrid(profile, selected, status, stories) : group === "moments" ? `<div class="deck-heading"><h2>Моменты</h2></div>
      ${momentGrid(profile, selected, status)}` : jokerGrid(profile,cards)}
    </section>`;
}
function cardInfo(profile,card,day,state) {
  if (card.course) return courseDetails(profile,card,state);
  if (card.group==="quiet") return quietDetails(profile,card,state);
  if (card.group==="moments") return momentDetails(profile,card,day,state);
  return trainingDetails(profile,card,day,state,practiceText(card,state.level));
}

export function cardDetails(profile,card,day,tab,mask,preview) {
  const wild=card.id==="wild";
  const state=wild ? mastery(profile,mask,cards) : status(profile,card);
  const {level,locked,ready}=state;
  const max=level===momentMax;
  const count=wild ? state.points : state.pieces;
  const type=wild ? "joker" : card.course ? "mentor" : card.chapters ? "quiet" : "training";
  const canCast=!wild && profile.jokers && acceptsJoker(card,state);
  const action=(id,label)=>`<button data-moment-tab="${id}" aria-expanded="${tab===id}">${label}</button>`;
  let content="";
  if(tab==="upgrade" && !locked) {
    content=max ? "Максимальный уровень" : `<div class="card-cost">
      <strong>Ур. ${level} → ${level+1}</strong>
      ${wild ? `<button class="primary" data-upgrade-mask="${level}" ${ready?"":"disabled"}>${ready?"Улучшить · +1 обрывок":"Улучшения · "+count+" / 4"}</button>`
        : `<button class="primary" data-upgrade ${ready?"":"disabled"}>${ready?"За 4 копии":"Копии · "+count+" / 4"}</button>`}
    </div>
    ${canCast?'<button class="joker-link" data-wild>За 1 джокер</button>':""}`;
  } else if(tab) {
    content=wild ? maskDetails(profile,mask,cards,status,tab,preview) : cardInfo(profile,card,day,state);
  }
  return `<section class="card-tools moment-detail ${type}-detail" data-rarity="${wild?mask.theme:card.theme}">
    <div class="card-actions">
      ${action("info",locked?"Как открыть":"Инфо")}
      ${locked?"":action("upgrade",max?"Макс.":ready?"↑ Улучшить":"Улучшение")}
      ${wild?action("use","Применить"):""}
    </div>
    <div class="moment-panel" aria-live="polite">${content}</div>
  </section>`;
}
