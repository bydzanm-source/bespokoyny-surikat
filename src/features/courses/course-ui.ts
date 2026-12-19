import type {
  CardStatus,
  PlayerProfile,
  CardDefinition,
  CourseDefinition,
  CardStatusReader,
} from "../../game/types";
import {
  courses,
  courseAvailable,
  coursePrice,
  fragmentsNeeded,
  passedLesson,
} from "../../game/player";
import {
  levelCards,
  momentImage,
  momentLevel,
  momentCopies,
  momentMax,
} from "../moments/moments";
import { copiesLeft } from "../quiet/quiet";
import {
  exercises,
  exerciseTitles,
} from "../../content/courses/course-practices";
import { celebrateCourse } from "../../rendering/cards/course-art";

const exercisesByCard: Record<string, string[]> = exercises;
const titlesByCard: Record<string, string[]> = exerciseTitles;

const groups = ["Базовые", "Редкие", "Эпические", "Легендарные", "Классика"];
const count = (profile: PlayerProfile, course: CourseDefinition) =>
  course.lessons.filter((item) => passedLesson(profile, item)).length;
const byId = (id: string) => courses.find((c) => c.id === id)!;

function give(
  profile: PlayerProfile,
  course: Pick<CourseDefinition, "id">,
  n: number,
) {
  const pieces = momentCopies(profile, course);
  const added = Math.min(n, copiesLeft(momentLevel(profile, course), pieces));
  profile.cardPieces[course.id] = pieces + added;
  return added;
}

export function lessonCopies(
  profile: PlayerProfile,
  course: CourseDefinition,
  day: number,
  repeat: boolean,
) {
  if (!repeat) return give(profile, course, 2);
  const activity = (profile.activityDays[day] ??= {});
  const claimed = (activity.courseReview ??= []);
  if (claimed.includes(course.id)) return 0;
  claimed.push(course.id);
  return give(profile, course, 1);
}

export function completeExercise(
  profile: PlayerProfile,
  card: CardDefinition,
  level: number,
) {
  if (
    !card.course ||
    !courseAvailable(profile, card.course) ||
    level < 1 ||
    level > momentLevel(profile, card)
  )
    return 0;
  const completed = (profile.courseExercises ??= {});
  const levels = (completed[card.id] ??= []);
  if (levels.includes(level)) return 0;
  levels.push(level);
  return give(profile, card, 1);
}

export function coursePortrait(
  profile: PlayerProfile,
  course: CourseDefinition,
) {
  return `<div class="moment-hero mentor-hero" data-rarity="${["common", "rare", "epic", "legendary"][course.rank]}">
    ${momentImage({ id: course.id, group: "courses" }, momentLevel(profile, course))}</div>`;
}

export function courseGrid(
  profile: PlayerProfile,
  cards: CardDefinition[],
  status: CardStatusReader,
) {
  return groups
    .map((title, index) => {
      const row = cards.filter((card) =>
        card.course!.classic ? index === 4 : card.rank === index,
      );
      if (!row.length) return "";
      const length = row[0].course!.lessons.length;
      return `<section class="mentor-row" data-rarity="${row[0].theme}">
      <div class="mentor-head"><h2>${title}</h2><span>${index === 4 ? "3–5 уроков" : length + " дней"}</span></div>
      <div class="moment-grid">${row
        .map((card) => {
          const course = card.course!;
          const { level, locked, need, pieces, ready } = status(profile, card);
          const done = count(profile, course);
          const total = course.lessons.length;
          return `<button data-card="${card.id}" data-rarity="${card.theme}" class="moment-card mentor-tile ${ready && !locked ? "is-ready" : ""}">
          <span class="moment-art">${momentImage(card, level)}
            <span class="moment-level">${locked ? "Закрыто" : "Ур. " + level}</span>
            <span class="moment-copies">${locked ? pieces + " / " + need : !need ? "Макс." : ready ? "↑ " + pieces : pieces + " / " + need}</span>
          </span>
          <strong>${course.topic}</strong>
          <small>${locked ? "Как открыть ›" : done === total ? "✓ Курс пройден" : done ? "Пройдено " + done + " из " + total : total + " уроков"}</small>
          <progress aria-label="Пройдено уроков" value="${done}" max="${total}"></progress>
        </button>`;
        })
        .join("")}</div></section>`;
    })
    .join("");
}

function lockedInfo(course: CourseDefinition, pieces: number) {
  const paths = course.requires?.map((id) => byId(id)) || [];
  return `
    ${
      paths.length
        ? `<h2>Бесплатное открытие</h2><p>Заверши ${paths.length > 1 ? "любой из этих курсов" : "этот курс"}, и карта откроется автоматически.</p>
    ${paths.map((c) => `<button class="secondary wide" data-card="${c.id}">${c.topic} ›</button>`).join("")}`
        : ""
    }
    <h2>Обрывки · ${pieces} / ${fragmentsNeeded}</h2>
    <progress value="${pieces}" max="${fragmentsNeeded}" aria-label="Обрывки карты"></progress>
    ${
      pieces === fragmentsNeeded
        ? `<button class="primary wide" data-purchase="course" data-purchase-id="${course.id}">Открыть за ${coursePrice} ★</button>`
        : `<p>Собери ${fragmentsNeeded} обрывков в сундуках или на раскопках. Тогда курс можно открыть за ${coursePrice} звёзд.</p>
      <button class="secondary wide" data-go="missions">К сундукам</button>`
    }`;
}

export function courseDetails(
  profile: PlayerProfile,
  card: CardDefinition,
  { level, locked, pieces }: CardStatus,
) {
  const course = card.course!;
  const done = count(profile, course);
  const tasks = exercisesByCard[card.id];
  const remaining = copiesLeft(level, pieces);
  const next = course.lessons.find((item) => !passedLesson(profile, item));
  const intro = locked
    ? lockedInfo(course, pieces)
    : `${next ? `<button class="primary wide" data-read="${next.id}">${done || profile.lessonProgress[next.id] ? "Продолжить" : "Начать"} · Урок ${done + 1}</button>` : ""}
    <button class="secondary wide" data-start-card>${next ? "Все уроки" : "✓ Курс пройден · Повторить"} · ${done} / ${course.lessons.length}</button>`;
  const completed = profile.courseExercises?.[card.id] || [];
  return `${intro}<div class="course-extra">
    <h2>Задания · ${completed.length} из ${tasks.length}</h2>
    <p class="level-note">Каждый уровень карты открывает задание к курсу. Уроки можно проходить без улучшений.</p>
    ${levelCards(card, locked ? 0 : level, (n, closed) => {
      const title = `<h4>${titlesByCard[card.id][n - 1]}</h4>`;
      if (closed) return title;
      return `${title}<p>${tasks[n - 1]}</p>
        ${
          completed.includes(n)
            ? `<strong data-finished="${n}">✓ Выполнено</strong>`
            : `<button class="level-play" data-exercise="${n}" aria-label="Выполнено · ${titlesByCard[card.id][n - 1]}">Выполнено${remaining ? " · +1 копия" : ""}</button>`
        }`;
    })}</div>`;
}

export function revealCourse(
  showDialog: (title: string, content: string, confirmation: string) => void,
  dialog: HTMLDialogElement,
  card: CardDefinition,
  level: number,
  finished = false,
) {
  const next = courses
    .filter((c) => c.requires?.includes(card.id))
    .map((c) => c.topic);
  const summary = next.length
    ? "Теперь доступен курс «" + next.join("», «") + "»."
    : "Все уроки пройдены. К ним можно вернуться в любое время.";
  showDialog(
    finished
      ? "Курс пройден!"
      : level === 1
        ? "Курс открыт!"
        : level === momentMax
          ? "Мастер курса!"
          : "Новый уровень!",
    `
    <div class="moment-growth mentor-reveal" data-rarity="${card.theme}">
      <canvas width="720" height="560" role="img" aria-label="${card.course!.topic}, уровень ${level}"></canvas>
      <strong>${card.course!.topic} · Ур. ${level}</strong>
    </div><p>${finished ? summary : exercisesByCard[card.id][level - 1]}</p>`,
    "Отлично",
  );
  celebrateCourse(
    dialog.querySelector<HTMLCanvasElement>("canvas")!,
    card.id,
    level,
    finished,
  );
}
