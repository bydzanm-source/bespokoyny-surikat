import { momentPhrases } from "./moment-phrases.js?v=1";

export const momentMax = 7;
export const momentCost = 4;
export const momentCards = [
  { id: "seed", title: "Семя", rank: 0, theme: "common", description: "Короткие фразы, чтобы замедлиться и собраться с мыслями." },
  { id: "affirmation", title: "Росток", rank: 1, theme: "rare", description: "Фразы о поддержке себя, отношениях и переменах." },
  { id: "trunk", title: "Ствол", rank: 2, theme: "epic", description: "Фразы о самоценности, личных границах и внутренней опоре." },
  { id: "flower", title: "Цветок", rank: 3, theme: "legendary", description: "Фразы о благодарности, творчестве и смысле." }
].map(card => ({ ...card, group: "moments" }));
const rarity = ["Обычная", "Редкая", "Эпическая", "Легендарная"];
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

export function momentDetails(profile, card, day, tab, state) {
  const { level, pieces, need, ready } = state;
  const upgrade = tab === "upgrade";
  const phrases = momentProgram(card, level);
  const copy = profile.activityDays[day]?.momentCopy;
  return `<section class="page courses deck moment-detail" data-rarity="${card.theme}">
    <button class="deck-back" data-go="courses">‹ К картам</button>
    <div class="moment-hero">${momentImage(card, level)}</div>
    <div class="moment-heading"><span class="moment-rarity">${rarity[card.rank]}</span><h1>${card.title}</h1></div>
    <div class="moment-tabs" role="group" aria-label="Раздел карты">
      <button type="button" data-moment-tab="info" aria-pressed="${!upgrade}">Инфо</button>
      <button type="button" data-moment-tab="upgrade" aria-pressed="${upgrade}">Улучшение</button>
    </div>
    <div class="moment-panel">
      ${upgrade ? `
        <h2>Уровень ${level} из ${momentMax}</h2>
        <ol class="moment-track" aria-label="Уровни карты">${Array.from({ length: momentMax }, (_, i) =>
          `<li${i + 1 === level ? ' aria-current="step"' : ""}${i + 1 < level ? ' class="is-complete"' : ""}>${i + 1}</li>`).join("")}</ol>
        ${need ? `<div class="moment-progress"><strong>Копии карты · ${pieces} / ${need}</strong>
          <progress aria-label="Копии карты" max="${need}" value="${Math.min(pieces, need)}"></progress></div>
          <p>Следующий уровень откроет три новые фразы и три варианта.</p>
          <button type="button" class="primary wide moment-action" data-upgrade ${ready ? "" : "disabled"}>Улучшить за ${need} копии</button>` :
          "<p>Карта выросла до максимального уровня. Открыты все 42 фразы.</p>"}
        <p class="moment-note">Копии выпадают в сундуках. Одну копию в день можно получить за повторение фразы здесь или в «Хотелках».</p>
      ` : `
        <p>${card.description}</p>
        <blockquote>«${momentPhrase(card, level, day)}»</blockquote>
        <button type="button" class="primary wide moment-action" data-start-card>Повторить фразу</button>
        ${need ? `<p class="moment-note">${copy ? "Дневная копия уже получена." : "За первое повторение сегодня получишь копию карты."}</p>` : ""}
        <details><summary>Открытые фразы · ${phrases.length} из ${momentPhrases[card.id].length}</summary>
          ${Array.from({ length: level }, (_, index) => {
            const start = index * 6;
            return `<h3>Уровень ${index + 1}</h3><ul>${phrases.slice(start, start + 3).map(text => `<li>${text}</li>`).join("")}</ul>
              <details><summary>Ещё три фразы</summary><ul>${phrases.slice(start + 3, start + 6).map(text => `<li>${text}</li>`).join("")}</ul></details>`;
          }).join("")}
        </details>`}
    </div>
  </section>`;
}
