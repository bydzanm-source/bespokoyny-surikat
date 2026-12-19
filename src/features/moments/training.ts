import type {
  PlayerProfile,
  CardDefinition,
  CardStatusReader,
} from "../../game/types";
import { practiceRibbon, practiceMedalAction } from "../album/practice-medals";
import { practiceLevel } from "../../content/moments/practice-levels";
import { exercises } from "../../content/moments/oasis-data";
import { activities } from "../../content/moments/training-data";
import { levelCards, momentImage, momentLevel, momentCopies } from "./moments";
import { copiesLeft } from "../quiet/quiet";

const titles = ["Блик", "Тепло", "Сияние", "Зенит"];
const hints = [
  "Маленькая деталь дня. Хватит пары слов.",
  "Тёплый эпизод, встреча или разговор.",
  "Чувство или открытие, которое стоит запомнить.",
  "Важный итог и то, что придаёт жизни смысл.",
];
export const sunlight = Object.entries(activities).map(([id, tasks], rank) => ({
  id,
  tasks,
  rank,
  title: titles[rank],
  description: hints[rank],
  group: "training",
}));
const waterTitles = ["Капля", "Ручей", "Родник", "Оазис"];
const waterHints = [
  "Начни с маленькой заботы о себе.",
  "Замечай хорошее в привычных делах.",
  "Поддержи себя в трудный момент.",
  "Поделись теплом с теми, кто рядом.",
];
export const waterCards = Object.entries(exercises).map(
  ([id, tasks], rank) => ({
    id,
    tasks,
    rank,
    title: waterTitles[rank],
    description: waterHints[rank],
    group: "positive",
  }),
);
function landscapeTitle(count: number) {
  if (!count) return "Выполни задание, чтобы появилась вода";
  if (count === 168) return "Оазис расцвёл";
  if (count >= 120) return "Цветущие берега";
  if (count >= 60) return "Пальмовая роща";
  if (count >= 20) return "Прохладная заводь";
  return count >= 6 ? "Первые ростки" : "Вода у норки";
}

const journal = (card: CardDefinition) =>
  card.group === "positive" ? "oasisProgress" : "sunlight";
const doneFor = (profile: PlayerProfile, card: CardDefinition) =>
  profile[journal(card)]?.[card.id] || [];
export const oasisCount = (profile: PlayerProfile) =>
  waterCards.reduce((sum, card) => sum + doneFor(profile, card).length, 0);

export function grantTraining(
  profile: PlayerProfile,
  card: CardDefinition,
  day: number,
  index = -1,
) {
  if (card.tasks) {
    if (
      !Number.isInteger(index) ||
      index < 0 ||
      index >= momentLevel(profile, card) * 6
    )
      return 0;
    const records = (profile[journal(card)] ??= {});
    const done = (records[card.id] ??= []);
    if (done.includes(index)) return 0;
    done.push(index);
  } else {
    const activity = (profile.activityDays[day] ??= {});
    const completed = (activity.training ??= []);
    if (completed.includes(card.id)) return 0;
    completed.push(card.id);
  }
  const pieces = momentCopies(profile, card);
  if (!copiesLeft(momentLevel(profile, card), pieces)) return 0;
  profile.cardPieces[card.id] = pieces + 1;
  return 1;
}

export function trainingGrid(
  profile: PlayerProfile,
  selected: CardDefinition[],
  status: CardStatusReader,
  classic: boolean,
) {
  const water = selected[0]?.group === "positive";
  const count = water
    ? oasisCount(profile)
    : sunlight.reduce((n, card) => n + doneFor(profile, card).length, 0);
  const heading = water
    ? `<div class="training-heading oasis-title"><h2>Позитивная психология</h2><span>${count} / 168</span></div>
    <div class="oasis-view"><canvas data-landscape width="840" height="224" role="img" aria-label="Оазис у норки"></canvas>
      <span>${landscapeTitle(count)}</span></div>`
    : `<div class="training-heading"><h2>${classic ? "Тренажёры" : "Момент дня"}</h2><span>${classic ? "9 тренажёров" : count + " / 168"}</span></div>`;
  const grid = (entries: CardDefinition[]) =>
    `<div class="moment-grid training-grid${water ? " oasis-grid" : ""}">${entries
      .map((card) => {
        const { level, need, ready, pieces } = status(profile, card);
        return `<button class="moment-card training-tile ${ready ? "is-ready" : ""}" data-card="${card.id}" data-rarity="${card.theme}">
        <span class="moment-art">${momentImage(card, level)}
          <span class="moment-level">Ур. ${level}</span>
          <span class="moment-copies">${need ? (ready ? "↑ " : "") + pieces + " / " + need : "Макс."}</span>
        </span>
        <strong>${card.title}</strong>
        ${classic || water ? `<small>${classic ? practiceLevel(card, level).title : "Пройдено " + doneFor(profile, card).length + " из 42"}</small>` : ""}
        ${classic ? practiceRibbon(profile, card, level) : ""}
      </button>`;
      })
      .join("")}</div>`;
  if (!classic)
    return (
      heading +
      (water
        ? ""
        : '<button type="button" class="secondary wide daily-journal" data-go="moment-diary">Мои моменты ›</button>') +
      grid(selected.filter((card) => card.tasks))
    );
  const groups: [string, string[]][] = [
    ["Хочу сделать паузу", ["pause", "breath", "erase", "kind"]],
    ["Хочу подвигаться", ["hike", "eyes", "pulse"]],
    ["Хочу поиграть с сурикатом", ["treat", "wash"]],
  ];
  return (
    heading +
    groups
      .map(
        ([title, ids]) =>
          `<h3 class="practice-intent">${title}</h3>${grid(ids.map((id) => selected.find((card) => card.id === id)!))}`,
      )
      .join("")
  );
}

export function duration(card: CardDefinition, level: number) {
  return (
    ["eyes", "breath"].includes(card.id)
      ? [12, 18, 24, 30, 36, 42, 48]
      : [30, 60, 90, 120, 150, 180, 210]
  )[level - 1];
}

// Each theme describes the next six prompts in the original order.
const themes: Record<string, string[]> = {
  glint: [
    "Пять чувств",
    "Улыбка и передышка",
    "Маленькие знаки заботы",
    "Красота в деталях",
    "Радость ожидания",
    "Взгляд в небо",
    "День в одном слове",
  ],
  warmth: [
    "Повод для гордости",
    "Выбор и близость",
    "Помощь и щедрость",
    "Пауза и право на отказ",
    "Тёплые воспоминания",
    "Сила привычки",
    "Сокровище дня",
  ],
  radiance: [
    "Смелость и победы",
    "Энергия и поддержка",
    "Сила уязвимости",
    "Смелость меняться",
    "Доверие к себе",
    "Сочувствие и выбор",
    "Мой яркий след",
  ],
  zenith: [
    "Главный смысл",
    "Внутренний свет",
    "Мудрость пути",
    "Возвращение к себе",
    "Вершина благодарности",
    "Корни и горизонты",
    "Ценность времени",
  ],
  drop: [
    "Бодрое утро",
    "Минута для себя",
    "Опора под ногами",
    "Тепло и свежесть",
    "Отдых для чувств",
    "Свобода движений",
    "Добрый настрой",
  ],
  stream: [
    "Сокровища дня",
    "Краски эмоций",
    "Пауза без экрана",
    "Ритуалы равновесия",
    "Свежий взгляд",
    "Время для себя",
    "Карта радости",
  ],
  spring: [
    "Границы и сильные стороны",
    "Покой в бурю",
    "От тревоги к фактам",
    "Право на усталость",
    "Мои настоящие желания",
    "Разгрузка недели",
    "Я сделал достаточно",
  ],
  oasis: [
    "Забота о близких",
    "Доброе соседство",
    "Письмо в будущее",
    "Прощание и новый старт",
    "Сила корней",
    "Тропа благодарности",
    "Праздник победы",
  ],
};

function taskList(
  profile: PlayerProfile,
  card: CardDefinition,
  level: number,
  day: number,
) {
  const done = doneFor(profile, card);
  const open = card.tasks!.slice(0, level * 6);
  const available = open.map((_, i) => i).filter((i) => !done.includes(i));
  const water = card.group === "positive";
  const next = available.length
    ? available[water ? 0 : Math.abs(day) % available.length]
    : Math.abs(day) % open.length;
  return `<button class="primary wide" data-sun-task="${next}">${available.length ? (water ? "Начать" : "Сегодня") : "Повторить"} · ${open[next][0]}</button>
    <h2>Задания · ${done.length} из ${card.tasks!.length}</h2>
    <div class="sun-tasks">${levelCards(card, level, (n, locked) => {
      const start = (n - 1) * 6;
      const rows = card.tasks!.slice(start, start + 6);
      const theme = themes[card.id][n - 1];
      if (locked)
        return `<h4>${theme}</h4><p><strong>${rows[0][0]}</strong></p><p>${rows[0][2]}</p><p>На этом уровне откроются шесть заданий.</p>`;
      const count = rows.filter((_, k) => done.includes(start + k)).length;
      return `<details ${Math.floor(next / 6) === n - 1 ? "open" : ""}>
        <summary><span>${theme}<small>Пройдено ${count} из 6</small></span></summary>
        ${rows.map(([title], k) => `<button data-sun-task="${start + k}">${title}<b>${done.includes(start + k) ? "✓" : "›"}</b></button>`).join("")}
      </details>`;
    })}</div>`;
}

export function trainingDetails(
  profile: PlayerProfile,
  card: CardDefinition,
  day: number,
  { level }: { level: number },
) {
  if (card.tasks) return taskList(profile, card, level, day);
  return `<button class="primary wide" data-start-card="${level}">Начать · Ур. ${level}</button>
    ${practiceMedalAction(profile, card)}
    <h2>Задания по уровням</h2>
    ${levelCards(card, level, (n, locked) => {
      const task = practiceLevel(card, n);
      return `<h4>${task.title}</h4><p>${task.intro}</p>
        ${locked ? "" : `<button class="level-play" data-start-card="${n}">Начать · Ур. ${n} ▸</button>`}`;
    })}`;
}
