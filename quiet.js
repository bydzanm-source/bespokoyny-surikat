import { momentImage, momentMax, momentCost, momentLevel, momentCopies } from "./moments.js?v=4";

const rarities = ["Обычная", "Редкая", "Эпическая", "Легендарная"];
const category = stories => stories ? "Сказки на ночь" : "Медитации";
export const clockText = seconds => Math.floor(seconds/60) + ":" + String(Math.floor(seconds%60)).padStart(2,"0");
export const episodeKey = (card, index) => card.id + "-" + index;
export const episodeAt = (card, index) => card.chapters[Math.floor(index / 7)].items[index % 7];

export function copiesLeft(level,pieces) {
  return Math.max(0,(momentMax-level)*momentCost-pieces);
}

export function quietGrid(profile, selected, status, stories) {
  return `<div class="quiet-switch" role="group" aria-label="Тишина">
    ${[false,true].map(mode=>`<button data-quiet-mode="${mode ? "stories" : "meditation"}" aria-pressed="${stories===mode}">${category(mode)}</button>`).join("")}
    </div>
    <div class="quiet-heading"><h2>${stories ? "Ночь и Сны" : "Звуки и Покой"}</h2><span>${stories ? "5–30 мин" : "1:30–20 мин"}</span></div>
    <div class="moment-grid quiet-grid">${selected.filter(card=>card.stories===stories).map(card=>{
      const {level,need,ready,pieces} = status(profile,card);
      return `<button class="moment-card ${ready ? "is-ready" : ""}" type="button" data-card="${card.id}"
        data-rarity="${card.theme}" aria-label="${card.title}, ${rarities[card.rank]}, уровень ${level}, ${need ? pieces+" из "+need+" копий" : "максимум"}">
        <span class="moment-art">${momentImage(card,level)}</span>
        <span class="moment-level">Ур. ${level}</span>
        <span class="moment-copies">${need ? pieces+" / "+need : "Макс."}</span>
        <strong>${card.title}</strong></button>`;
    }).join("")}</div>`;
}

function chapterList(profile,card,level) {
  return card.chapters.map(({title,items},block)=>{
    const rows = items.map(([name,duration],i)=>{
      const index = block*7+i;
      const progress = profile.quietProgress?.[episodeKey(card,index)];
      const badge = progress?.done ? "✓ " : "";
      return i<level ? `<button class="quiet-item" data-episode="${index}">
        <span>${name}</span><small>${badge}${progress?.position ? "Продолжить с "+clockText(progress.position) : clockText(duration)} ▸</small></button>`
        : `<p class="quiet-item"><span>${name}</span><small>Ур. ${i+1}</small></p>`;
    });
    return `<section class="quiet-chapter"><h2>${title}</h2>${rows.slice(0,level).join("")}
      ${level<7 ? `<details><summary>Откроются позже · ${7-level}</summary>${rows.slice(level).join("")}</details>` : ""}</section>`;
  }).join("");
}

export function quietDetails(profile,card,day,tab,state) {
  const {level,need,pieces,ready} = state;
  const remaining = copiesLeft(level,pieces);
  const upgrade = tab==="upgrade";
  const claimed = profile.activityDays[day]?.quietCopies?.includes(card.id);
  return `<section class="page courses deck moment-detail quiet-detail" data-rarity="${card.theme}">
    <button class="deck-back" data-go="courses">‹ К картам</button>
    <div class="moment-hero">${momentImage(card,level)}</div>
    <div class="moment-heading"><span class="moment-rarity">${rarities[card.rank]} · Ур. ${level} · ${level*2} из 14</span><h1>${card.title}</h1></div>
    <div class="moment-tabs" role="group" aria-label="Раздел карты">
      <button data-moment-tab="info" aria-pressed="${!upgrade}">Инфо</button>
      <button data-moment-tab="upgrade" aria-pressed="${upgrade}">Улучшение${ready?" ↑":""}</button>
    </div>
    <div class="moment-panel">
      ${upgrade ? `
        <h2>Уровень ${level} из ${momentMax}</h2>
        <ol class="moment-track" aria-label="Уровни">${Array.from({length:7},(_,i)=>
          `<li${i===level-1?' aria-current="step"':i<level?' class="is-complete"':""}>${i+1}</li>`).join("")}</ol>
        ${need ? `<div class="moment-progress"><strong>Копии карты · ${pieces} / ${need}</strong>
          <progress aria-label="Копии" max="${need}" value="${Math.min(pieces,need)}"></progress></div>
          <p>Следующий уровень откроет «${card.chapters[0].items[level][0]}» и «${card.chapters[1].items[level][0]}».</p>
          <button class="primary wide moment-action" data-upgrade ${ready?"":"disabled"}>Улучшить за ${need} копии</button>
          ${profile.jokers && remaining ? '<button class="secondary wide" data-wild>Улучшить за 1 джокер</button>' : ""}
          <p class="moment-note">${remaining ? "Копии также выпадают в сундуках." : "У тебя уже хватает копий до седьмого уровня."}</p>`
          : `<p>${card.stories?"Открыты все 14 сказок.":"Открыты все 14 медитаций."}</p>`}`
        : chapterList(profile,card,level)}
      ${remaining?`<p class="moment-note">${claimed ? "Сегодня ты уже получил копию этой карты." : "Дойди до конца и проведи в сеансе хотя бы 80% его времени. За это ты получишь копию карты один раз в день."}</p>`:""}
    </div>
  </section>`;
}

export function saveQuietPosition(profile,card,index,position,day,done,elapsed) {
  const progress = profile.quietProgress ??= {};
  const key = episodeKey(card,index);
  progress[key] = { elapsed, position: done ? 0 : Math.floor(position), done: done || !!progress[key]?.done };
  if (!done || !copiesLeft(momentLevel(profile,card),momentCopies(profile,card))) return false;
  const activity = profile.activityDays[day] ??= {};
  const claimed = activity.quietCopies ??= [];
  if (claimed.includes(card.id)) return false;
  claimed.push(card.id);
  profile.cardPieces[card.id] = momentCopies(profile,card)+1;
  return true;
}
