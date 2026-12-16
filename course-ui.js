import { courses, courseAvailable, coursePrice, fragmentsNeeded, passedLesson } from "./game.js?v=23";
import { momentImage, momentLevel, momentCopies, momentMax, momentCost } from "./moments.js?v=4";
import { copiesLeft } from "./quiet.js?v=1";
import { exercises } from "./course-practices.js?v=1";
import { celebrateCourse } from "./course-art.js?v=1";

const groups = ["Базовые", "Редкие", "Эпические", "Легендарные", "Классика"];
const count = (profile,course) => course.lessons.filter(item=>passedLesson(profile,item)).length;
const byId = id => courses.find(c=>c.id===id);

function give(profile,course,n) {
  const pieces=momentCopies(profile,course);
  const added=Math.min(n,copiesLeft(momentLevel(profile,course),pieces));
  profile.cardPieces[course.id]=pieces+added;
  return added;
}

export function lessonCopies(profile,course,day,repeat) {
  if(!repeat) return give(profile,course,2);
  const activity=profile.activityDays[day] ??= {};
  const claimed=activity.courseReview ??= [];
  if(claimed.includes(course.id)) return 0;
  claimed.push(course.id);
  return give(profile,course,1);
}

export function completeExercise(profile,card,level) {
  if(!card.course || !courseAvailable(profile,card.course) || level<1 || level>momentLevel(profile,card)) return 0;
  const completed=profile.courseExercises ??= {};
  const levels=completed[card.id] ??= [];
  if(levels.includes(level)) return 0;
  levels.push(level);
  return give(profile,card,1);
}

export function coursePortrait(profile,course) {
  return `<div class="moment-hero mentor-hero" data-rarity="${["common","rare","epic","legendary"][course.rank]}">
    ${momentImage({id:course.id,group:"courses"},momentLevel(profile,course))}</div>`;
}

export function courseGrid(profile,cards,status) {
  return groups.map((title,index)=>{
    const row=cards.filter(card=>card.course.classic ? index===4 : card.rank===index);
    const length=row[0].course.lessons.length;
    return `<section class="mentor-row" data-rarity="${row[0].theme}">
      <div class="mentor-head"><h2>${title}</h2><span>${index===4?"3–5 уроков":length+" дней"}</span></div>
      <div class="moment-grid">${row.map(card=>{
        const {course}=card;
        const {level,locked,need,pieces,ready}=status(profile,card);
        const done=count(profile,course);
        const total=course.lessons.length;
        return `<button data-card="${card.id}" data-rarity="${card.theme}" class="moment-card mentor-tile ${ready?"is-ready":""}">
          <span class="moment-art">${momentImage(card,level)}
            <span class="moment-level">${locked?"Закрыто":"Ур. "+level}</span>
            <span class="moment-copies">${locked ? pieces+" / "+need : !need?"Макс.":ready?"↑ "+pieces:pieces+" / "+need}</span>
          </span>
          <strong>${course.mentor}</strong><span class="mentor-topic">${course.topic}</span>
          <small>${locked ? "Как открыть ›" : done===total?"✓ Курс пройден":done?"Пройдено "+done+" из "+total:total+" уроков"}</small>
          <progress aria-label="Пройдено уроков" value="${done}" max="${total}"></progress>
        </button>`;
      }).join("")}</div></section>`;
  }).join("");
}

function lockedInfo(course,pieces) {
  const paths=course.requires?.map(id=>byId(id)) || [];
  return `<p>${course.intro}</p>
    ${paths.length?`<h2>Бесплатное открытие</h2><p>Заверши ${paths.length>1?"любой из этих курсов":"этот курс"}, и карта откроется автоматически.</p>
    ${paths.map(c=>`<button class="secondary wide" data-card="${c.id}">${c.mentor} · ${c.topic} ›</button>`).join("")}`:""}
    <h2>Обрывки · ${pieces} / ${fragmentsNeeded}</h2>
    <progress value="${pieces}" max="${fragmentsNeeded}" aria-label="Обрывки карты"></progress>
    ${pieces===fragmentsNeeded ? `<button class="primary wide" data-purchase="course" data-purchase-id="${course.id}">Открыть за ${coursePrice} ★</button>`
      : `<p>Собери ${fragmentsNeeded} обрывков в сундуках или на раскопках. Тогда курс можно открыть за ${coursePrice} звёзд.</p>
      <button class="secondary wide" data-go="missions">К сундукам</button>`}`;
}

export function courseDetails(profile,card,tab,state) {
  const {course}=card;
  const {level,locked,need,pieces,ready}=state;
  const upgrade=tab==="upgrade" && !locked;
  const done=count(profile,course);
  const tasks=exercises[card.id];
  const remaining=copiesLeft(level,pieces);
  const next=course.lessons.find(item=>!passedLesson(profile,item));
  return `<section class="page courses deck moment-detail mentor-detail" data-rarity="${card.theme}">
    <button class="deck-back" data-go="courses">‹ К курсам</button>
    ${coursePortrait(profile,course)}
    <div class="moment-heading"><span class="moment-rarity">${course.mentor} · ${locked?"Закрыто":"Ур. "+level} · ${course.lessons.length} уроков</span>
      <h1>${course.title}</h1></div>
    ${locked?"":`<div class="moment-tabs" role="group" aria-label="Раздел карты">
      <button data-moment-tab="info" aria-pressed="${!upgrade}">Инфо</button>
      <button data-moment-tab="upgrade" aria-pressed="${upgrade}">Улучшение${ready?" ↑":""}</button></div>`}
    <div class="moment-panel">
      ${locked ? lockedInfo(course,pieces) : upgrade ? `
        <h2>Уровень ${level} из ${momentMax}</h2>
        <ol class="moment-track">${tasks.map((_,i)=>`<li${i===level-1?' aria-current="step"':i<level?' class="is-complete"':""}>${i+1}</li>`).join("")}</ol>
        ${need ? `<div class="moment-progress"><strong>Копии карты · ${pieces>=need ? pieces+" в запасе" : pieces+" / "+need}</strong>
          <progress max="${need}" value="${Math.min(need,pieces)}" aria-label="Копии"></progress></div>
          <button data-upgrade class="primary wide" ${ready?"":"disabled"}>Улучшить за ${momentCost} копии</button>
          ${profile.jokers && remaining ? '<button data-wild class="secondary wide">Улучшить за 1 джокер</button>' : ""}
          <h2>На следующем уровне</h2><p>${tasks[level]}</p>
          <p class="moment-note">Две копии за первый безошибочный тест каждого урока. Ещё одна за повторный безошибочный тест раз в день на курс. Копии также выпадают в сундуках.</p>`
          : "<p>Карта на максимальном уровне. Все задания наставника доступны во вкладке «Инфо».</p>"}
      ` : `
        <p>${course.intro}</p>
        ${next?`<button class="primary wide" data-read="${next.id}">${done || profile.lessonProgress[next.id]?"Продолжить":"Начать"} · Урок ${done+1}</button>`:""}
        <button class="secondary wide" data-start-card>${next?"Все уроки":"✓ Курс пройден · Повторить"} · ${done} / ${course.lessons.length}</button>
        <div class="course-extra"><h2>Задания наставника</h2>
        ${tasks.slice(0,level).map((text,i)=>{
          const finished=profile.courseExercises?.[card.id]?.includes(i+1);
          return `<div><p><b>Ур. ${i+1}</b> · ${text}</p>
            ${finished ? "<strong>✓ Выполнено</strong>" : `<button class="secondary wide" data-exercise="${i+1}">Выполнено${remaining?" · +1 копия":""}</button>`}</div>`;
        }).reverse().join("")}</div>`}
    </div></section>`;
}

export function revealCourse(showDialog,dialog,card,level,finished=false) {
  const next=courses.filter(c=>c.requires?.includes(card.id)).map(c=>c.mentor);
  const summary=next.length ? "Теперь доступен курс «"+next.join("», «")+"»." : "Все уроки пройдены. К ним можно вернуться в любое время.";
  showDialog(finished?"Курс пройден!":level===1?"Курс открыт!":level===momentMax?"Мастер курса!":"Новый уровень!",`
    <div class="moment-growth mentor-reveal" data-rarity="${card.theme}">
      <canvas width="720" height="560" role="img" aria-label="${card.course.mentor}, уровень ${level}"></canvas>
      <strong>${card.course.mentor} · Ур. ${level}</strong>
    </div><p>${finished?summary:exercises[card.id][level-1]}</p>`, "Отлично");
  celebrateCourse(dialog.querySelector("canvas"),card.id,level,finished);
}
