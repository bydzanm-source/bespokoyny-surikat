import { renderMarkup } from "../../shared/ui/markup";
import type { PlayerProfile, CardDefinition } from "../../game/types";
import { sprite, syncProfile } from "../../game/player";
import { momentCards } from "./moments";
import { momentPhrases } from "../../content/moments/moment-phrases";
const saved = (profile: PlayerProfile) =>
  Array.isArray(profile.favoritePhrases) ? profile.favoritePhrases : [];
function toggle(
  button: HTMLButtonElement,
  phrase: string,
  profile: PlayerProfile,
  persist: (profile: PlayerProfile) => void,
  refresh?: () => void,
) {
  const update = () => {
    const active = saved(profile).includes(phrase);
    button.textContent = active ? "★ В избранном" : "☆ В избранное";
    button.setAttribute("aria-pressed", String(active));
    button.setAttribute(
      "aria-label",
      (active ? "Убрать из избранного" : "Сохранить в избранное") +
        " — " +
        phrase,
    );
  };
  update();
  button.onclick = () => {
    syncProfile(profile);
    const list = saved(profile);
    profile.favoritePhrases = list.includes(phrase)
      ? list.filter((value) => value !== phrase)
      : [...list, phrase];
    persist(profile);
    update();
    refresh?.();
  };
}
function star() {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "moment-bookmark";
  return button;
}
export function mountPhraseFavorite(
  quote: HTMLElement | null,
  card: CardDefinition,
  profile: PlayerProfile,
  persist: (profile: PlayerProfile) => void,
) {
  if (!quote) return;
  const phrase = (quote.textContent ?? "").trim().replace(/^«|»$/g, "");
  if (!momentPhrases[card.id]?.includes(phrase)) return;
  const room = quote.closest(".room");
  const anchor =
    quote
      .closest(".task-page,.moment-panel")
      ?.querySelector("[data-next-moment],[data-finish=affirmation]") ?? quote;
  let strip = anchor.nextElementSibling;
  if (!strip?.classList.contains("moment-reading-strip")) {
    strip = document.createElement("div");
    strip.className = "moment-reading-strip";
    anchor.after(strip);
    if (!room) {
      const pet = new Image();
      pet.alt = "";
      strip.append(pet);
    }
    strip.append(star());
  }
  const pet = strip.querySelector("img");
  if (pet) {
    const index = momentPhrases[card.id].indexOf(phrase);
    pet.src = sprite(profile.outfit, ["sitting", "calm", "happy"][index % 3]);
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      pet.getAnimations().forEach((animation) => animation.cancel());
      pet.animate(
        [
          { transform: "rotate(-5deg) translateY(3px)" },
          { transform: "rotate(3deg) translateY(-2px)", offset: 0.55 },
          { transform: "none" },
        ],
        { duration: 520, easing: "ease-out" },
      );
    }
  }
  toggle(strip.querySelector("button")!, phrase, profile, persist);
}
export function mountGuideFavorites(
  screen: HTMLElement,
  card: CardDefinition,
  profile: PlayerProfile,
  persist: (profile: PlayerProfile) => void,
) {
  if (card?.group !== "moments") return;
  for (const row of screen.querySelectorAll(".phrase-level:not(.locked) li")) {
    if (row.querySelector("button")) continue;
    const phrase = (row.textContent ?? "").trim();
    if (!momentPhrases[card.id].includes(phrase)) continue;
    const button = star();
    row.append(button);
    toggle(button, phrase, profile, persist);
  }
}
export function mountFavorites(
  host: HTMLElement,
  profile: PlayerProfile,
  persist: (profile: PlayerProfile) => void,
) {
  if (!host) return;
  const details = document.createElement("details");
  details.className = "moment-favorites";
  const title = document.createElement("summary");
  const entries = document.createElement("div");
  details.append(title, entries);
  host.replaceChildren(details);
  const speech = window.SpeechSynthesisUtterance && window.speechSynthesis;
  let active: {
    button: HTMLButtonElement;
    utterance: SpeechSynthesisUtterance;
  } | null = null;
  function stopReading() {
    if (!active) return;
    const { button, utterance } = active;
    active = null;
    utterance.onend = utterance.onerror = null;
    button.textContent = "Слушать";
    button.setAttribute("aria-pressed", "false");
    button.setAttribute("aria-label", "Прослушать фразу — " + utterance.text);
    speech.cancel();
  }
  function listenButton(phrase: string, voice: SpeechSynthesisVoice) {
    const button = star();
    button.textContent = "Слушать";
    button.setAttribute("aria-label", "Прослушать фразу — " + phrase);
    button.setAttribute("aria-pressed", "false");
    button.onclick = () => {
      const wasPlaying = active?.button === button;
      stopReading();
      if (wasPlaying) return;
      const utterance = new SpeechSynthesisUtterance(phrase);
      utterance.voice = voice;
      utterance.lang = voice.lang;
      button.textContent = "Остановить";
      button.setAttribute("aria-pressed", "true");
      button.setAttribute("aria-label", "Остановить чтение — " + phrase);
      active = { button, utterance };
      utterance.onend = utterance.onerror = () => {
        if (active?.utterance === utterance) stopReading();
      };
      speech.speak(utterance);
    };
    return button;
  }
  function render() {
    stopReading();
    const voice = speech
      ?.getVoices()
      .find((voice) => /^ru(?:-|_|$)/i.test(voice.lang));
    renderMarkup(entries, "");
    const phrases = saved(profile).slice().reverse();
    title.textContent = "Избранные фразы · " + phrases.length;
    if (!phrases.length)
      entries.textContent =
        "Сохрани фразу звёздочкой, чтобы вернуться к ней здесь.";
    for (const phrase of phrases) {
      const card = momentCards.find((card) =>
        momentPhrases[card.id].includes(phrase),
      );
      if (!card) continue;
      const row = document.createElement("article");
      const source = document.createElement("small");
      source.textContent =
        card.title +
        " · Ур. " +
        (1 + Math.floor(momentPhrases[card.id].indexOf(phrase) / 6));
      const quote = document.createElement("p");
      quote.textContent = phrase;
      const button = star();
      row.append(source, quote, button);
      if (voice) row.append(listenButton(phrase, voice));
      entries.append(row);
      toggle(button, phrase, profile, persist, () => {
        render();
        (entries.querySelector("button") || title).focus();
      });
    }
  }
  details.ontoggle = () => {
    if (details.open) render();
    else stopReading();
  };
  speech?.addEventListener("voiceschanged", render);
  render();
  return () => {
    speech?.removeEventListener("voiceschanged", render);
    stopReading();
  };
}
