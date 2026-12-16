import { momentPhrases } from "./moment-phrases.js?v=1";

export const momentMax = 7;
export const momentCost = 4;
export const momentCards = [
  { id: "seed", title: "Семя", rank: 0, theme: "common", description: "Короткие фразы, чтобы замедлиться и собраться с мыслями." },
  { id: "affirmation", title: "Росток", rank: 1, theme: "rare", description: "Фразы о поддержке себя, отношениях и переменах." },
  { id: "trunk", title: "Ствол", rank: 2, theme: "epic", description: "Фразы о самоценности, личных границах и внутренней опоре." },
  { id: "flower", title: "Цветок", rank: 3, theme: "legendary", description: "Фразы о благодарности, творчестве и смысле." }
].map(card => ({ ...card, group: "moments" }));
export const rarity = ["Обычная", "Редкая", "Эпическая", "Легендарная"];
export function momentArt(card, level) {
  return `./assets/${card.group}/${card.id}-${level}.webp`;
}

export function momentImage(card, level) {
  return `<img src="${momentArt(card, level)}" data-illustration="${card.group}" data-art-id="${card.id}" data-level="${level}" alt="" draggable="false">`;
}

export function momentLevel(profile, card) {
  return Math.min(momentMax, Math.max(1, Math.floor(Number(profile.cardLevels[card.id]) || 1)));
}

export function momentCopies(profile, card) {
  return Math.max(0, Math.floor(Number(profile.cardPieces[card.id]) || 0));
}

export function momentProgram(card, level) {
  return momentPhrases[card.id].slice(0, level * 6);
}

export function momentPhrase(card, level, day, offset = 0) {
  const phrases = momentProgram(card, level);
  return phrases[(Math.abs(day) + offset) % phrases.length];
}

export function dailyMoment(day) {
  return momentCards[Math.abs(day) % momentCards.length];
}

export function grantMomentCopy(profile, card, day) {
  if (momentLevel(profile, card) === momentMax || profile.activityDays[day]?.momentCopy) return false;
  const activity = profile.activityDays[day] ??= {};
  activity.momentCopy = card.id;
  profile.cardPieces[card.id] = momentCopies(profile, card) + 1;
  return true;
}

export function momentGrid(profile, cards, status) {
  return `<div class="moment-grid">${cards.map(card => {
    const { level, need, pieces, ready } = status(profile, card);
    return `<button class="moment-card ${ready ? "is-ready" : ""}" type="button" data-card="${card.id}"
      data-rarity="${card.theme}" aria-label="${card.title}, ${rarity[card.rank]}, уровень ${level}${need ? `, копии ${pieces} из ${need}` : ""}">
      <span class="moment-art">${momentImage(card, level)}</span>
      <span class="moment-level">Ур. ${level}</span>
      <span class="moment-copies">${need ? `${pieces} / ${need}` : "Макс."}</span>
    </button>`;
  }).join("")}</div>`;
}

export function momentDetails(profile, card, day, {level,need}) {
  const phrases = momentProgram(card, level);
  const copy = profile.activityDays[day]?.momentCopy;
  return `<blockquote>«${momentPhrase(card, level, day)}»</blockquote>
        <button type="button" class="primary wide moment-action" data-start-card>Повторить фразу</button>
        ${need ? `<p class="moment-note">${copy ? "Дневная копия уже получена." : "За первое повторение сегодня получишь копию карты."}</p>` : ""}
        <h2>Аффирмации · ${phrases.length} из ${momentPhrases[card.id].length}</h2>
        ${Array.from({length:momentMax},(_,index)=>{
          const n=index+1;
          const locked=n>level;
          return `<section class="phrase-level ${locked?"locked":""}">
            <div><h3>Уровень ${n}</h3>
            ${locked ? `<p>Ещё 6 фраз на уровне ${n}</p>` :
              `<ul>${phrases.slice(index*6,n*6).map(text=>`<li>${text}</li>`).join("")}</ul>`}</div>
            <div class="phrase-preview"><img src="${momentArt(card,n)}" alt="">
              ${locked ? '<img class="phrase-lock" src="./assets/icons/lock.svg" alt="Закрыто">' : ""}
              <b>Ур. ${n}</b></div>
          </section>`;
        }).join("")}`;
}
