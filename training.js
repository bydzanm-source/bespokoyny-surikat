import { exercises } from "./oasis-data.js?v=1";
import { activities } from "./training-data.js?v=1";
import { momentImage, momentLevel, momentCopies, momentMax, momentCost } from "./moments.js?v=4";
import { copiesLeft } from "./quiet.js?v=1";

const titles=["Блик","Тепло","Сияние","Зенит"];
const hints=["Маленькая деталь дня. Хватит пары слов.","Тёплый эпизод, встреча или разговор.","Чувство или открытие, которое стоит запомнить.","Важный итог и то, что придаёт жизни смысл."];
export const sunlight = Object.entries(activities).map(([id,tasks],rank)=>({
  id, tasks, rank, title:titles[rank], description:hints[rank], group:"training"
}));
const waterTitles=["Капля","Ручей","Родник","Оазис"];
const waterHints=["Начни с маленькой заботы о себе.","Замечай хорошее в привычных делах.","Поддержи себя в трудный момент.","Поделись теплом с теми, кто рядом."];
export const waterCards=Object.entries(exercises).map(([id,tasks],rank)=>({
  id, tasks, rank, title:waterTitles[rank], description:waterHints[rank], group:"positive"
}));
function landscapeTitle(count) {
  if(!count)return "Выполни задание, чтобы появилась вода";
  if(count===168)return "Оазис расцвёл";
  if(count>=120)return "Цветущие берега";
  if(count>=60)return "Пальмовая роща";
  if(count>=20)return "Прохладная заводь";
  return count>=6?"Первые ростки":"Вода у норки";
}

const pages=["Момент дня","Практики"];
const grade=["Обычная","Редкая","Эпическая","Легендарная"];
const journal=card=>card.group==="positive" ? "oasisProgress" : "sunlight";
const doneFor=(profile,card)=>profile[journal(card)]?.[card.id] || [];
export const oasisCount=profile=>waterCards.reduce((sum,card)=>sum+doneFor(profile,card).length,0);

export function grantTraining(profile,card,day,index) {
  if(card.tasks) {
    if(!Number.isInteger(index) || index<0 || index>=momentLevel(profile,card)*6) return 0;
    const records=profile[journal(card)] ??= {};
    const done=records[card.id] ??= [];
    if(done.includes(index)) return 0;
    done.push(index);
  } else {
    const activity=profile.activityDays[day] ??= {};
    const completed=activity.training ??= [];
    if(completed.includes(card.id)) return 0;
    completed.push(card.id);
  }
  const pieces=momentCopies(profile,card);
  if(!copiesLeft(momentLevel(profile,card),pieces)) return 0;
  profile.cardPieces[card.id]=pieces+1;
  return 1;
}

export function trainingGrid(profile,selected,status,classic) {
  const water=selected[0]?.group==="positive";
  const count=water ? oasisCount(profile) : sunlight.reduce((n,card)=>n+doneFor(profile,card).length,0);
  const heading=water ? `<div class="training-heading oasis-title"><h2>Позитивная психология</h2><span>${count} / 168</span></div>
    <div class="oasis-view"><canvas data-landscape width="840" height="224" role="img" aria-label="Оазис у норки"></canvas>
      <span>${landscapeTitle(count)}</span></div>` : `<div class="quiet-switch" role="group" aria-label="Тренажёры">${pages.map((title,i)=>
    `<button data-training-page="${i}" aria-pressed="${classic===!!i}">${title}</button>`).join("")}</div>
    <div class="training-heading"><h2>${classic?"Практики":"Момент дня"}</h2><span>${classic?"9 тренажёров":count+" / 168"}</span></div>`;
  return `${heading}<div class="moment-grid training-grid${water ? " oasis-grid":""}">${selected.filter(card=>!!card.tasks!==classic).map(card=>{
      const {level,need,ready,pieces}=status(profile,card);
      return `<button class="moment-card training-tile ${ready?"is-ready":""}" data-card="${card.id}" data-rarity="${card.theme}">
        <span class="moment-art">${momentImage(card,level)}
          <span class="moment-level">Ур. ${level}</span>
          <span class="moment-copies">${need ? (ready?"↑ ":"")+pieces+" / "+need:"Макс."}</span>
        </span>
        <strong>${card.title}</strong>
        <small>${classic ? grade[card.rank] : "Пройдено "+doneFor(profile,card).length+" из 42"}</small>
      </button>`;
    }).join("")}</div>`;
}

function taskList(profile,card,level,day) {
  const done=doneFor(profile,card);
  const open=card.tasks.slice(0,level*6);
  const available=open.map((_,i)=>i).filter(i=>!done.includes(i));
  const water=card.group==="positive";
  const next=available.length ? available[water ? 0 : Math.abs(day)%available.length] : Math.abs(day)%open.length;
  return `<p>${card.description}</p>
    ${!done.length && level===1 && momentCopies(profile,card)<momentCost ? `<p class="moment-note">${water?"За новое задание получишь каплю для оазиса и копию карты.":"Сохрани ответы на 4 разных задания, чтобы улучшить карту."}</p>` : ""}
    <button class="primary wide" data-sun-task="${next}">${available.length?(water?"Начать":"Сегодня"):"Повторить"} · ${open[next][0]}</button>
    <div class="sun-tasks">${Array.from({length:momentMax},(_,i)=>{
      const rows=card.tasks.slice(i*6,i*6+6);
      if(i>=level)return `<p class="sun-locked">Уровень ${i+1} · Ещё 6 заданий</p>`;
      const count=rows.filter((_,k)=>done.includes(i*6+k)).length;
      return `<details ${Math.floor(next/6)===i ? "open":""}>
        <summary>Уровень ${i+1} · ${count} / 6</summary>
        ${rows.map(([title],k)=>`<button data-sun-task="${i*6+k}">${title}<b>${done.includes(i*6+k)?"✓":"›"}</b></button>`).join("")}
      </details>`;
    }).join("")}</div>`;
}

export function trainingDetails(profile,card,day,tab,state,task,nextTask) {
  const {level,need,pieces,ready}=state;
  const upgrade=tab==="upgrade";
  const claimed=profile.activityDays[day]?.training?.includes(card.id);
  const left=copiesLeft(level,pieces);
  return `<section class="page courses deck moment-detail training-detail" data-rarity="${card.theme}">
    <button class="deck-back" data-go="courses">‹ ${card.group==="positive"?"В оазис":"К тренажёрам"}</button>
    <div class="moment-hero training-hero">${momentImage(card,level)}</div>
    <div class="moment-heading"><span class="moment-rarity">${grade[card.rank]} · Ур. ${level}${card.tasks?" · Открыто "+level*6+" из 42":""}</span><h1>${card.title}</h1></div>
    <div class="moment-tabs" role="group" aria-label="Раздел карты">
      <button data-moment-tab="info" aria-pressed="${!upgrade}">Инфо</button>
      <button data-moment-tab="upgrade" aria-pressed="${upgrade}">Улучшение${ready?" ↑":""}</button>
    </div>
    <div class="moment-panel">
      ${upgrade ? `
        <h2>Уровень ${level} из ${momentMax}</h2>
        <ol class="moment-track">${Array.from({length:momentMax},(_,i)=>`<li${i===level-1?' aria-current="step"':i<level?' class="is-complete"':""}>${i+1}</li>`).join("")}</ol>
        ${need ? `<div class="moment-progress"><strong>Копии карты · ${pieces>=need ? pieces+" в запасе" : pieces+" / "+need}</strong>
          <progress aria-label="Копии" max="${need}" value="${Math.min(need,pieces)}"></progress></div>
          <button class="primary wide" data-upgrade ${ready?"":"disabled"}>Улучшить за ${momentCost} копии</button>
          ${profile.jokers && left?'<button class="secondary wide" data-wild>Улучшить за 1 джокер</button>':""}
          <h2>На следующем уровне</h2>
          <p>${card.tasks ? "Шесть новых заданий, включая «"+card.tasks[level*6][0]+"»." : nextTask}</p>
          <p class="moment-note">${card.group==="positive"?"Каждое новое упражнение приносит копию карты, пока она нужна для улучшения.":card.tasks?"Первый ответ на каждое задание приносит копию карты.":"Заверши практику и получи одну копию карты в день."} Копии также выпадают в сундуках.</p>`
          : `<p>${card.tasks?"Все 42 задания открыты.":"Карта достигла максимального уровня."}</p>`}`
        : card.tasks ? taskList(profile,card,level,day) : `
          <p>${card.description}</p>
          <strong class="training-cue">${task}</strong>
          <button class="primary wide" data-start-card>${card.id==="hike"?"На прогулку":"Начать"}</button>
          ${left ? `<p class="moment-note">${claimed?"Сегодня копия уже получена.":"Первое завершение за день приносит копию карты."}</p>`:""}`}
    </div></section>`;
}
