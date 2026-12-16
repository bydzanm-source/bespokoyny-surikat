import { momentImage, momentMax, momentCost, momentLevel, momentCopies } from "./moments.js?v=5";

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

export function quietDetails(profile,card,{level}) {
  return chapterList(profile,card,level);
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
