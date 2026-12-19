import type { PlayerProfile, CardDefinition, SlotId } from "../../game/types";
import type { Discovery } from "../../content/world/discoveries";
import { renderMarkup } from "../../shared/ui/markup";
import type { GameSession } from "../../app/session/GameSession";
import {
  trophyId,
  unlockPracticeTrophy,
  trophyProgress,
  trophyCeremony,
  animateTrophyCeremony,
} from "../album/practice-trophy";
import {
  earnedPracticeMedals,
  medalAlbum,
  medalMarkup,
  lightPracticeMedal,
  medalPose,
  flyPracticeMedal,
  mountMedalInbox,
} from "../album/practice-medals";
import {
  postcardShelf,
  mountPostcardArrival,
} from "../postcards/postcard-studio";
import { chapters, storyChoices } from "../../content/world/story-book";
import { mountStory, storyAlbum } from "./story-ui";
import { cards } from "../collection/cards";
import {
  discoveries,
  groups,
  inRoom,
  sceneRoom,
} from "../../content/world/discoveries";
import {
  availableOptions,
  maskOn,
  memories,
  moodOf,
  quantityOf,
  sprite,
  syncProfile,
  toAsset,
  wardrobeSlots,
} from "../../game/player";
import { mountBurrow, paintDiscoveries } from "../../rendering/cave/scene";
import { animateMeerkat, meerkatArt } from "../../rendering/character/meerkat";
import { uiIcon } from "../adventure/adventure_ui";
export const storyAlbumActions = {
  openStoryChapter(this: GameSession, index: number) {
    const session = this;
    session.storyIndex = index;
    if (session.route !== "story") return session.navigate("story");
    session.render();
    session.screen
      .querySelector<HTMLElement>(".story-paragraphs h2")
      ?.focus({ preventScroll: true });
  },
  followStory(this: GameSession, destination: string) {
    const session = this;
    if (destination === "diary") {
      session.group = "moments";
      return session.navigate("moment-diary");
    }
    if (["moments", "quiet", "positive"].includes(destination)) {
      session.group = destination === "quiet" ? "quiet" : "moments";
      session.navigate("courses");
      if (destination === "positive")
        session.screen
          .querySelector<HTMLElement>('[data-moment-section="positive"]')
          ?.scrollIntoView({ block: "start" });
      return;
    }
    session.navigate(destination);
  },
  storyPage(this: GameSession) {
    const session = this;
    session.clean = mountStory(
      session.screen,
      session.profile,
      session.day,
      session.storyIndex ?? storyChoices(session.profile).length,
      session.storyUnfold,
      {
        open: session.openStoryChapter,
        follow: session.followStory,
        choose(index: number, choice) {
          syncProfile(session.profile);
          const seen = storyChoices(session.profile);
          if (
            seen.length !== index ||
            index >= chapters.length ||
            ![0, 1].includes(choice)
          )
            return session.render(true);
          session.profile.storyChoices = [...seen, choice];
          session.saveProfile(session.profile);
          session.storyIndex = index;
          session.storyUnfold = true;
          session.render(true);
          session.screen
            .querySelector<HTMLElement>(".story-outcome")
            ?.scrollIntoView({ block: "nearest" });
          session.screen
            .querySelector<HTMLButtonElement>(".story-actions button")
            ?.focus({ preventScroll: true });
        },
      },
    );
    session.storyUnfold = false;
  },
  postcardPage(this: GameSession) {
    const session = this;
    const done = Boolean(maskOn(session.profile, session.day) & 4);
    renderMarkup(
      session.screen,
      `<section class="page task-page postcard-page">${done ? "" : session.back("missions", "К хотелкам")}<h1>Письмо из пещеры</h1>
    <figure class="postcard"><img src="${toAsset("story_postcard.jpg")}" alt="Следы на снегу у светящегося окна"></figure>
    <div class="wish-mascot postcard-mascot">${session.speech(
      done
        ? session.wishReplies.postcard
        : "Если однажды забудешь, как здорово гулять вместе, посмотри на эти следы. Я нарисовал их для нас.",
      "list-speech",
    )}
    <img src="${sprite(session.profile.outfit, done ? "happy" : "calm")}" alt="Сурикат"></div>
    ${done ? session.finishFooter() : '<footer class="postcard-actions"><button class="primary wide" type="button" data-hang-postcard>Повесить в пещере</button><button class="secondary wide" type="button" data-finish="postcard">Сохранить в гардеробе</button></footer>'}
  </section>`,
    );
  },
  postcardArt(this: GameSession, id: string, width = 600) {
    return `<canvas width="${width}" height="${width * 0.6}" data-postcard="${id}" aria-hidden="true"></canvas>`;
  },
  showDiscovery(this: GameSession, id: string) {
    const session = this;
    const scene = discoveries[id];
    session.showDialog(
      scene.title,
      `<div class="still-scene">${session.postcardArt(id)}</div><p>${scene.story}</p>
    ${session.route === "home" ? '<button class="primary wide" type="button" data-sheet-go="album">В альбом</button>' : ""}`,
      "Закрыть",
    );
    if (session.route === "home")
      session.dialog.querySelector<HTMLButtonElement>(
        ".dialog-actions button",
      )!.className = "secondary";
    paintDiscoveries(session.dialog, session.profile);
  },
  archivedScene(this: GameSession, scene: Discovery) {
    const session = this;
    // A replay of stored furniture uses a temporary room, never the saved inventory.
    const room = sceneRoom(scene, session.profile);
    const mood = moodOf(session.profile.happiness);
    session.showDialog(
      scene.title,
      `<div class="home replay-room" inert><div class="room">${session.roomMarkup(mood)}</div></div>
    <p>${scene.story}</p>`,
      "В альбом",
    );
    const stop = mountBurrow(
      session.dialog.querySelector<HTMLElement>(".room")!,
      room,
      mood,
      { replay: scene.key, onDiscover() {} },
    );
    session.dialog.addEventListener("close", stop, { once: true });
  },
  sceneRequirement(this: GameSession, scene: Discovery) {
    const session = this;
    const owned = availableOptions(session.profile, scene.slot as SlotId).some(
      (item) => item.id === scene.kind,
    );
    const instruction =
      scene.kind === "empty"
        ? "Сними украшение с нижней полки."
        : owned
          ? "Установи предмет в инвентаре, затем коснись его в пещере."
          : scene.kind === "postcard"
            ? "Открой письмо от суриката на третий день."
            : scene.kind === "lantern"
              ? "Заверши первые раскопки и повесь картину."
              : scene.kind === "excavationlamp"
                ? "Ищи этот светильник на третьей глубине раскопок."
                : "Получи этот предмет и установи его в пещере.";
    session.showDialog(
      session.sceneLabel(scene),
      `<div class="still-scene">${session.postcardArt(scene.key)}</div><p>${instruction}</p>
    ${owned ? '<button class="primary wide" data-sheet-go="wardrobe">В инвентарь</button>' : ""}`,
      "Закрыть",
    );
    paintDiscoveries(session.dialog, session.profile);
  },
  albumScenes(this: GameSession) {
    const session = this;
    const book = session.screen.querySelector<HTMLElement>(".scene-book")!;
    const filter = book.querySelector<HTMLInputElement>("select")!;
    const list = book.querySelector<HTMLElement>(".scene-pages")!;
    const current = session.sceneList.filter((scene) =>
      inRoom(scene, session.profile),
    );
    const collected = session.sceneList.filter(
      (scene) => session.profile.discoveries[scene.key],
    );
    const categories: Record<string, string> = {
      current: "В пещере",
      collected: "Собрано",
      lantern: "Фонари",
      books: "Книги",
      telescope: "Телескоп на полке",
    };
    const sets: Record<string, Discovery[]> = { current, collected, ...groups };
    renderMarkup(
      filter,
      Object.entries(sets)
        .map(([id, entries]) => {
          const title = categories[id] || wardrobeSlots[id as SlotId].title;
          const known = entries.filter(
            (scene) => session.profile.discoveries[scene.key],
          ).length;
          return `<option value="${id}">${title} · ${known}/${id === "collected" ? session.sceneList.length : entries.length}</option>`;
        })
        .join(""),
    );
    const focus = discoveries[session.albumFocus ?? ""];
    session.albumFocus = "";
    if (focus)
      current.sort((a, b) => Number(b === focus) - Number(a === focus));
    let page = 0;
    function show() {
      const entries = sets[filter.value];
      const pages = Math.ceil(entries.length / 5);
      renderMarkup(
        list,
        entries
          .slice(page * 5, page * 5 + 5)
          .map((scene) => {
            const known = session.profile.discoveries[scene.key];
            const available = inRoom(scene, session.profile);
            const caption = known
              ? "Посмотреть"
              : available
                ? "Открыть в пещере"
                : "Как открыть?";
            return `<button class="scene-card ${known ? "collected" : ""}" type="button" data-scene="${scene.key}">
        ${session.postcardArt(scene.key, 320)}
        <span><strong>${scene.title}</strong><em>${session.sceneLabel(scene)}</em><small>${caption}</small></span>
        <i aria-hidden="true">${known ? "▶" : available ? "›" : uiIcon("lock")}</i></button>`;
          })
          .join("") ||
          "<p>Коснись предмета в пещере, чтобы сохранить первую сцену.</p>",
      );
      book.querySelector<HTMLElement>(".scene-pager")!.hidden = pages <= 1;
      book.querySelector<HTMLElement>("output")!.textContent =
        page + 1 + " / " + pages;
      paintDiscoveries(list, session.profile);
    }
    filter.onchange = () => {
      page = 0;
      show();
    };
    for (const button of book.querySelectorAll<HTMLElement>(
      "[data-page-step]",
    )) {
      button.onclick = () => {
        const pages = Math.ceil(sets[filter.value].length / 5);
        page = (page + Number(button.dataset.pageStep) + pages) % pages;
        show();
        book.scrollIntoView({ block: "start" });
      };
    }
    show();
  },
  deliverPracticeMedal(
    this: GameSession,
    card: CardDefinition,
    beforeOpen?: () => void,
  ) {
    const session = this;
    session.dialog
      .querySelector<HTMLElement>(".practice-medal-stage")!
      .insertAdjacentHTML(
        "afterend",
        '<button type="button" class="secondary wide practice-medal-destination" data-medal-destination>В альбом медалей ›</button>',
      );
    session.dialog.querySelector<HTMLElement>(
      "[data-medal-destination]",
    )!.onclick = () => {
      beforeOpen?.();
      session.dialog.close();
      if (session.route !== "album") session.navigate("album");
      const book = session.screen.querySelector<HTMLDetailsElement>(
        ".practice-medal-album",
      )!;
      book.open = true;
      book.scrollIntoView({ block: "start" });
    };
    const cancel = flyPracticeMedal(session.dialog, card);
    session.dialog.addEventListener("close", cancel, { once: true });
  },
  showPracticeTrophy(this: GameSession) {
    const session = this;
    syncProfile(session.profile);
    const medals = earnedPracticeMedals(session.profile, cards);
    if (!quantityOf(session.profile, trophyId)) return;
    const celebrate = !session.profile.practiceTrophyPresented;
    if (celebrate) {
      session.profile.practiceTrophyPresented = true;
      session.saveProfile(session.profile);
      const entry = session.screen.querySelector<HTMLElement>(
        ".practice-trophy-progress [data-practice-trophy]",
      )!;
      if (entry) entry.textContent = "Открыть кубок ›";
    }
    session.showDialog(
      "Кубок мастера практик",
      trophyCeremony(session.profile, medals, celebrate),
      "Закрыть",
    );
    const heading = session.dialog.querySelector<HTMLElement>("h2")!;
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
    session.dialog.scrollTop = 0;
    if (celebrate)
      session.dialog.addEventListener(
        "close",
        animateTrophyCeremony(session.dialog, session.chestChime),
        { once: true },
      );
  },
  showPracticeMedal(
    this: GameSession,
    card: CardDefinition,
    earnedNow = false,
  ) {
    const session = this;
    session.showDialog(
      "Медаль практики",
      `${earnedNow ? `<div class="practice-medal-pet">${meerkatArt(session.profile.outfit, "happy", "")}</div>` : ""}${medalMarkup(card, earnedNow)}`,
      "Готово",
    );
    if (!earnedNow) return;
    session.deliverPracticeMedal(card);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    session.previewActor = animateMeerkat(
      session.dialog.querySelector<HTMLElement>(
        ".practice-medal-pet .meerkat-rig",
      )!,
      { mood: "happy", action: medalPose(card) },
    );
    session.previewActor.play(medalPose(card), 1900);
    const stop = lightPracticeMedal(session.dialog);
    session.dialog.addEventListener("close", stop, { once: true });
  },
  updateAlbumProfile(
    this: GameSession,
    write: (profile: PlayerProfile) => void,
  ) {
    const session = this;
    syncProfile(session.profile);
    write(session.profile);
    session.saveProfile(session.profile);
  },
  albumPage(this: GameSession) {
    const session = this;
    const count = session.profile.memoryKeys.length;
    const medals = earnedPracticeMedals(session.profile, cards).length;
    if (unlockPracticeTrophy(session.profile, medals))
      session.saveProfile(session.profile);
    renderMarkup(
      session.screen,
      `<section class="page album">
    ${session.back("profile", "В профиль")}
    <header class="album-head"><div><h1>Альбом пещеры</h1><p>${count} из ${memories.length} воспоминаний</p></div>${uiIcon("album")}</header>
    ${storyAlbum(session.profile)}
    ${postcardShelf(session.profile)}
    ${trophyProgress(session.profile, medals)}
    ${medalAlbum(session.profile, cards)}
    <section class="scene-book">
      <h2>Открытия пещеры <small>${Object.keys(session.profile.discoveries).length} / ${session.sceneList.length}</small></h2>
      <select aria-label="Предметы и открытия"></select>
      <div class="scene-pages"></div>
      <div class="scene-pager">
        <button type="button" class="secondary" data-page-step="-1" aria-label="Предыдущая страница">‹</button>
        <output></output>
        <button type="button" class="secondary" data-page-step="1" aria-label="Следующая страница">›</button>
      </div>
      <p>Коснись предмета три раза подряд, чтобы увидеть особую анимацию.</p>
    </section>
    <h2>Воспоминания</h2>
    ${session.progressBar(count, memories.length)}
    <div class="album-grid">${memories
      .map((memory) => {
        const earned = session.profile.memoryKeys.includes(memory.id);
        return `<button class="memory-card ${earned ? "" : "memory-locked"}" type="button" data-memory="${memory.id}">
        <img src="${toAsset(memory.image)}" alt="">
        <span><strong>${memory.title}</strong><small>${earned ? "Открыть карточку" : memory.hint}</small></span>
      </button>`;
      })
      .join("")}</div>
  </section>`,
    );
    session.albumScenes();
    const stopPostcards = mountPostcardArrival(
      session.screen.querySelector<HTMLElement>("[data-postcard-arrival]")!,
      session.profile,
      session.updateAlbumProfile,
      (_id, caption) => {
        session.screen.querySelector<HTMLElement>(
          ".postcard-album-entry small",
        )!.textContent = caption;
      },
    );
    const stopMedals = mountMedalInbox(
      session.screen.querySelector<HTMLDetailsElement>(
        ".practice-medal-album",
      )!,
      session.profile,
      cards,
      session.updateAlbumProfile,
    );
    session.clean = () => {
      stopMedals();
      stopPostcards();
    };
  },
  showMemory(this: GameSession, id: string) {
    const session = this;
    const item = memories.find((memory) => memory.id === id);
    if (!item) return;
    const earned = session.profile.memoryKeys.includes(id);
    const picture = (
      { lantern: "lantern", letter: "postcard" } as Record<string, string>
    )[id];
    session.showDialog(
      item.title,
      `<img class="memory-detail" src="${toAsset(item.image)}" alt="">
    <p>${earned ? item.story : item.hint}</p>
    ${
      earned && picture && session.profile.picture !== picture
        ? `<button class="primary wide" type="button" data-memory-picture="${picture}">Повесить в пещере</button>`
        : ""
    }
    ${earned && picture && session.profile.picture === picture ? '<p class="purchase-status">Уже висит в пещере</p>' : ""}`,
      "Закрыть",
    );
  },
};
export type StoryAlbumActions = typeof storyAlbumActions;
