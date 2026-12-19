import { renderMarkup } from "../../shared/ui/markup";
import type { PlayerProfile } from "../../game/types";
import {
  chapters,
  storyChoices,
  storyEcho,
  storyNote,
} from "../../content/world/story-book";
import { storyLayers, animateStory } from "../../rendering/story/story-motion";
import { animateMeerkat, meerkatArt } from "../../rendering/character/meerkat";
import { sparkle } from "../../rendering/shared/effects";
export function storyAlbum(profile: PlayerProfile) {
  const choices = storyChoices(profile);
  if (!choices.length)
    return '<p class="story-album-link"><button type="button" class="secondary wide" data-go="story">Начать историю Долины огней ›</button></p>';
  return `<details class="story-album">
    <summary>Находки из Долины огней <span>${choices.length} / ${chapters.length}</span></summary>
    <div>${chapters
      .slice(0, choices.length)
      .map(
        (chapter, index) => `<button type="button" data-story-album="${index}">
      <img src="./assets/${chapter.art}" alt="" loading="lazy"><span>${chapter.keepsake}<small>${chapter.title}</small></span></button>`,
      )
      .join("")}</div>
  </details>`;
}
export function mountStory(
  screen: HTMLElement,
  profile: PlayerProfile,
  day: number,
  selected: number,
  unfold: boolean,
  {
    open,
    choose,
    follow,
  }: {
    open: (index: number) => void;
    choose: (index: number, choice: number) => void;
    follow: (route: string) => void;
  },
) {
  const seen = storyChoices(profile);
  const index = Math.max(
    0,
    Math.min(selected ?? seen.length, seen.length, chapters.length - 1),
  );
  const chapter = chapters[index];
  const answered = seen[index] != null;
  const last = index === chapters.length - 1;
  const original = chapter.art === "cave_entrance.webp";
  const [noteRoute, noteTitle, noteText, noteLabel] = storyNote(day);
  renderMarkup(
    screen,
    `<section class="page story-page story-book" style="--story-tint:${chapter.tint}">
    <header class="story-book-header"><h1>Долина огней</h1>
      <p>${seen.length === chapters.length ? "История завершена" : "Глава " + (index + 1) + " из " + chapters.length}</p>
      <div class="story-chapter-progress" role="progressbar" aria-label="Прочитано глав" aria-valuenow="${seen.length}" aria-valuemax="${chapters.length}">
        ${chapters.map((_, n) => `<i class="${n < seen.length ? "lit" : n === index ? "current" : ""}"></i>`).join("")}</div></header>
    <div class="story-reader">
      <div class="${original ? "story-scene" : "story-illustration"}">
        ${
          original
            ? storyLayers() +
              '<span class="story-art-layer story-lantern" aria-hidden="true"></span>'
            : `<img class="story-backdrop" src="./assets/${chapter.art}" alt=""><div class="story-actor">${meerkatArt(profile.outfit, "calm", "Сурикат")}</div>`
        }
        ${last && answered ? '<span class="story-beacon" aria-hidden="true"></span>' : ""}
        <span class="story-fireflies" aria-hidden="true">${Array.from({ length: 7 }, (_, i) => `<i style="--x:${15 + ((i * 19) % 77)}%;--y:${32 + ((i * 13) % 54)}%;--delay:-${i * 0.68}s"></i>`).join("")}</span>
      </div>
      <article class="story-paragraphs">
        <h2 tabindex="-1">${chapter.title}</h2><p>${chapter.opening}</p>
        <blockquote>${chapter.question}</blockquote>
        ${
          answered
            ? `<div class="story-outcome" aria-live="polite">
          <small>${chapter.choices[seen[index]]}</small><p>${chapter.outcomes[seen[index]]}</p>
          ${last ? `<p>${storyEcho(seen)}</p>` : ""}
          <span class="story-keepsake">✦ В альбоме · ${chapter.keepsake}</span></div>
          <div class="story-actions">
            ${
              last
                ? '<button type="button" class="primary wide" data-story-follow="album">Открыть альбом истории ›</button>'
                : `<button type="button" class="primary wide" data-story-chapter="${index + 1}">Следующая глава ›</button>
                <button type="button" class="secondary wide" data-story-follow="${chapter.follow[0]}">${chapter.follow[1]}</button>`
            }
          </div>`
            : `<div class="story-actions">${chapter.choices.map((choice, i) => `<button type="button" class="${i === 0 ? "primary" : "secondary"} wide" data-story-choice="${i}">${choice}</button>`).join("")}</div>`
        }
      </article>
    </div>
    <nav class="story-chapters" aria-label="Главы Долины огней">
      <h2>Главы</h2>
      ${chapters
        .map(
          (
            item,
            n,
          ) => `<button type="button" data-story-chapter="${n}" ${n > seen.length ? "disabled" : ""} ${n === index ? 'aria-current="step"' : ""}>
        <span>${n < seen.length ? "✓" : n + 1}</span> <b>${item.title}</b> ${n > seen.length ? '<img src="./assets/icons/lock.svg" alt="Закрыто">' : ""}</button>`,
        )
        .join("")}
    </nav>
    <aside class="story-note"><h2>Записка дня</h2><h3>${noteTitle}</h3><p>${noteText}</p>
      <button type="button" class="secondary wide" data-story-follow="${noteRoute}">${noteLabel} ›</button></aside>
  </section>`,
  );
  const page = screen.firstElementChild as HTMLElement;
  page.onclick = (event) => {
    const button = (event.target as Element).closest("button");
    if (!button || button.disabled) return;
    const { storyChapter, storyChoice, storyFollow } = button.dataset;
    if (storyChapter != null) open(Number(storyChapter));
    if (storyChoice != null) choose(index, Number(storyChoice));
    if (storyFollow) follow(storyFollow);
  };
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const stopScene =
    original &&
    animateStory(
      page.querySelector<HTMLCanvasElement>(".story-movement")!,
      "./assets/cave_entrance.webp",
    );
  const actor =
    !still &&
    !original &&
    animateMeerkat(
      page.querySelector<HTMLElement>(".story-actor .meerkat-rig")!,
      { mood: answered ? "happy" : "calm", action: chapter.mood },
    );
  if (actor) actor.play(unfold ? "hop" : chapter.mood, unfold ? 760 : 1500);
  if (unfold && !still) {
    const target = page.querySelector<HTMLElement>(".story-outcome")!;
    target.classList.add("story-outcome-arriving");
    requestAnimationFrame(() => {
      if (target.isConnected)
        sparkle(target.querySelector(".story-keepsake"), chapter.tint, 55);
    });
  }
  return () => {
    if (stopScene) stopScene();
    if (actor) actor.stop();
  };
}
