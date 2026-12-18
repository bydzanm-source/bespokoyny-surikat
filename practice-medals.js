import { momentArt, momentMax } from "./moments.js?v=9";
import { sparkle } from "./effects.js?v=3";

const names = {
  eyes:"Ловец огней", breath:"Хранитель дыхания", pause:"Хранитель паузы",
  hike:"Следопыт", kind:"Мастер маленьких радостей", treat:"Хозяин пикника",
  wash:"Мастер пузырьков", erase:"Рассеиватель тумана", pulse:"Хранитель ритма"
};
const levels = Array.from({length:momentMax},(_,i)=>i+1);
const practice = card => card && Object.hasOwn(names,card.id);
const medal = (profile,card) => profile.practiceMedals?.[card.id] === true;
const passes = (profile,card) => levels.map(n=>profile.practiceChecks?.[card.id]?.includes(n)===true);

export function practiceRibbon(profile,card,level) {
  const values=passes(profile,card);
  const count=values.filter(Boolean).length;
  return `<span class="practice-ribbon" aria-label="Пройдено ${count} из 7 уровней">
    <span class="practice-ribbon-title"><span>Пройдено ${count} / 7</span>${medal(profile,card)?'<b aria-label="Медаль получена">✦</b>':""}</span>
    <span class="practice-ribbon-steps" aria-hidden="true">${levels.map((n,i)=>
      `<i class="${values[i]?"is-done":n>level?"is-locked":""}">${values[i]?"✓":n}</i>`).join("")}</span></span>`;
}

export function awardPracticeMedal(profile,card) {
  if(!practice(card) || medal(profile,card) || !passes(profile,card).every(Boolean))return false;
  (profile.practiceMedals ??= {})[card.id]=true;
  return true;
}

export function practiceMedalAction(profile,card) {
  if(medal(profile,card))return `<button class="secondary wide" type="button" data-practice-medal="${card.id}">✦ ${names[card.id]} · открыть медаль</button>`;
  if(!passes(profile,card).every(Boolean))return "";
  return `<button class="primary wide" type="button" data-claim-practice-medal="${card.id}">Получить медаль ›</button>`;
}

function emblem(card) {
  return `<span class="practice-medal-emblem" aria-hidden="true"><img src="${momentArt(card,7)}" alt=""></span>`;
}

export function medalMarkup(card,celebrate=false) {
  return `<div class="practice-medal-stage${celebrate?" medal-awarded":""}" data-rarity="${card.theme}">
    <span class="practice-medal-corona" aria-hidden="true"></span>${emblem(card)}
    <strong>${names[card.id]}</strong><small>7 из 7 уровней · медаль в альбоме</small></div>`;
}

export function medalAlbum(profile,cards) {
  const entries=cards.filter(practice);
  const count=entries.filter(card=>medal(profile,card)).length;
  return `<details class="practice-medal-album"><summary>Медали практик <span>${count} / ${entries.length}</span></summary>
    <div class="practice-medal-cabinet">${entries.map(card=>`<button type="button" data-rarity="${card.theme}"
      ${medal(profile,card) ? `data-practice-medal="${card.id}"` : passes(profile,card).every(Boolean) ?
       `data-claim-practice-medal="${card.id}"` : "disabled"}>
      ${emblem(card)}<strong>${names[card.id]}</strong>
      <small>${medal(profile,card)?"В альбоме":passes(profile,card).every(Boolean)?"Получить":passes(profile,card).filter(Boolean).length+" / 7"}</small></button>`).join("")}</div></details>`;
}

export function lightPracticeMedal(host) {
  if(matchMedia("(prefers-reduced-motion: reduce)").matches)return ()=>{};
  const badge=host.querySelector(".medal-awarded .practice-medal-emblem");
  const timer=setTimeout(()=>{if(badge?.isConnected)sparkle(badge,"#ffdf89",81);},730);
  return ()=>clearTimeout(timer);
}
