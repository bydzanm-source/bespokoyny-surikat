import { momentArt, momentImage, momentLevel, momentMax } from "./moments.js?v=4";
import { copiesLeft } from "./quiet.js?v=1";
import { exercises } from "./course-practices.js?v=1";

export const masks = [
  ["courses","Солнечный лев","Курсы","legendary"],
  ["training","Огненный лис","Тренажёры","flame"],
  ["positive","Изумрудный павлин","Оазис","jade"],
  ["quiet","Лунная сова","Тишина","epic"]
].map(([id,title,section,theme])=>({id,title,section,theme,group:"joker"}));

const threshold = 4;
const key = mask => "mask-" + mask.id;
export const maskLevel = (profile,mask) => momentLevel(profile,{id:key(mask)});

// Count existing card levels too, including progress made before the masks appeared.
export function mastery(profile,mask,cards) {
  const level = maskLevel(profile,mask);
  const earned = cards.reduce((sum,c)=>sum+(c.group===mask.id ? momentLevel(profile,c)-1 : 0),0);
  const points = Math.max(0,Math.min(threshold,earned-(level-1)*threshold));
  return {level,points,ready:level<momentMax && points===threshold};
}

export function addFragment(profile) {
  if(fragmentCount(profile)===1){
    profile.cardPieces.wild=0;
    profile.jokers++;
    return true;
  }
  profile.cardPieces.wild=1;
  return false;
}

export function upgradeMask(profile,mask,cards,expected) {
  const {level,ready}=mastery(profile,mask,cards);
  if(!ready || level!==expected)return null;
  profile.cardLevels[key(mask)]=level+1;
  return {level:level+1,assembled:addFragment(profile)};
}

export function acceptsJoker(card,state) {
  return masks.some(m=>m.id===card.group) && !state.locked && copiesLeft(state.level,state.pieces)>0;
}

const label = card => card.course?.mentor || card.title;
const fragmentCount = profile => Number(profile.cardPieces.wild)===1 ? 1 : 0;
const meter = ({level,ready,points}) => level===momentMax ? "Макс." : ready ? "↑ Улучшить" : points+" / "+threshold;
const wallet = profile => `<div class="joker-wallet">
  <img src="./assets/card_wild.webp" alt="">
  <div><small>Джокеры</small><b>×${profile.jokers}</b></div>
  <div><small>Обрывки</small><b>${fragmentCount(profile)} / 2</b></div>
</div>`;

export function jokerGrid(profile,cards) {
  return `${wallet(profile)}
    <div class="moment-grid training-grid joker-grid" aria-label="Маски джокера">${masks.map(mask=>{
      const state=mastery(profile,mask,cards);
      return `<button class="moment-card training-tile ${state.ready?"is-ready":""}" data-mask="${mask.id}" data-rarity="${mask.theme}">
        <span class="moment-art">${momentImage(mask,state.level)}
          <span class="moment-level">Ур. ${state.level}</span>
          <span class="moment-copies">${meter(state)}</span>
        </span>
        <strong>${mask.section}</strong><small>${mask.title}</small>
      </button>`;
    }).join("")}</div>
    <div class="joker-rules">
      <h2>Как работают маски</h2>
      <p>Выбери маску нужного раздела. Один джокер поднимает уровень открытой карты на один и сохраняет её копии.</p>
      <p>Каждые четыре улучшения карт раздела позволяют повысить уровень маски и получить обрывок. Обрывки также выпадают в сундуках. Два обрывка автоматически складываются в джокера.</p>
      <p>Запас общий для четырёх масок. «Моменты» растут только за копии.</p>
    </div>`;
}

export function maskDetails(profile,mask,cards,status,preview) {
  const state=mastery(profile,mask,cards);
  const {level,ready,points}=state;
  const shown=preview || level;
  const options=cards.filter(c=>c.group===mask.id).map(card=>({card,s:status(profile,card)}))
    .filter(({card,s})=>acceptsJoker(card,s))
    .sort((a,b)=>a.s.pieces-b.s.pieces);
  return `<section class="page courses deck moment-detail joker-detail" data-rarity="${mask.theme}">
    <div class="joker-top"><button class="deck-back" data-go="courses">‹ Джокеры</button><span>В запасе ×${profile.jokers}</span></div>
    <div class="moment-hero joker-hero">${momentImage(mask,shown)}</div>
    <div class="moment-heading"><span class="moment-rarity">${mask.section} · ${shown===level?"Ур. "+level+" из 7":"Просмотр · Ур. "+shown}</span><h1>${mask.title}</h1></div>
    <div class="joker-levels" role="group" aria-label="Посмотреть уровни маски">${Array.from({length:momentMax},(_,i)=>
      `<button data-preview-mask="${i+1}" aria-pressed="${shown===i+1}" ${level===i+1?'aria-current="step"':""} class="${i<level?"earned":""}">${i+1}</button>`).join("")}</div>
    <div class="moment-panel joker-panel">
      ${shown!==level ? `<button class="secondary wide" data-preview-mask="${level}">Вернуться к уровню ${level}</button>`
        : level===momentMax ? "<p>Маска достигла высшего уровня. Джокеры по-прежнему улучшают карты.</p>"
        : ready ? `<button data-upgrade-mask="${level}" class="primary wide">Улучшить маску · Ур. ${level+1}</button>
          <p>Бесплатно · ${fragmentCount(profile)?"Второй обрывок соберёт джокера":"+1 обрывок джокера"}</p>`
        : `<div class="joker-progress"><b>Улучшения карт</b><span>${points} / ${threshold}</span></div>
          <progress aria-label="Улучшения карт раздела" value="${points}" max="${threshold}"></progress>
          <p>Каждые четыре улучшения в этом разделе дают уровень маски и обрывок джокера. Можно улучшать одну и ту же карту.</p>`}
    </div>
    ${shown!==level ? "" : !profile.jokers ? `<p class="joker-empty">Джокеров пока нет. Обрывки в запасе — ${fragmentCount(profile)} из 2. Ищи их в сундуках или улучшай маски.</p>`
      : !options.length ? '<p class="joker-empty">Все открытые карты уже на максимуме или у них достаточно копий до 7-го уровня.</p>'
      : `<h2 class="joker-target-title">Куда направить джокера?</h2>
      <div class="joker-targets">${options.map(({card,s})=>`
        <button data-cast-id="${card.id}">
          <img src="${momentArt(card,s.level)}" alt="">
          <span><b>${label(card)}</b><small>${s.ready?"Хватает копий":"Копии · "+s.pieces+" / "+s.need}</small></span>
          <strong>Ур. ${s.level} → ${s.level+1}</strong>
        </button>`).join("")}</div>`}
    <button class="secondary wide" data-group="${mask.id}">Все карты · ${mask.section}</button>
  </section>`;
}

export function jokerPrompt(profile,mask,card,state,practice) {
  const {level,ready,pieces}=state;
  const opens=card.course ? exercises[card.id][level]
    : card.chapters ? card.chapters.map(ch=>"«"+ch.items[level][0]+"»").join(" и ")
    : card.tasks ? "Шесть заданий, начиная с «"+card.tasks[level*6][0]+"»." : /^\d+ с$/.test(practice) ? "Длительность практики · "+practice : practice;
  return `<div class="joker-prompt" data-rarity="${mask.theme}">
    <div class="joker-pair"><img src="${momentArt(mask,maskLevel(profile,mask))}" alt="${mask.title}">
      <span>✦</span><img src="${momentArt(card,level+1)}" alt=""></div>
    <h3>${label(card)} · <span>Ур. ${level} → ${level+1}</span></h3>
    <p>${opens}</p>
    ${ready?'<p class="joker-warning">Уже хватает копий. Можно сохранить джокер и улучшить карту за 4 копии.</p>':""}
    <p>Джокеры · ${profile.jokers} → ${profile.jokers-1}${pieces?"<br>Копии сохранятся · "+pieces:""}</p>
    <button class="primary wide" data-confirm-wild="${card.id}" data-from="${level}" data-balance="${profile.jokers}" data-copies="${pieces}">Применить 1 джокер</button>
  </div>`;
}
