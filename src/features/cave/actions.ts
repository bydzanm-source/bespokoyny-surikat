import type { CompanionMessage } from "../../app/session/contracts";
import type { Discovery } from "../../content/world/discoveries";
import type { SlotId } from "../../game/types";
import { renderMarkup } from "../../shared/ui/markup";
import type { GameSession } from "../../app/session/GameSession";
import { practiceLevel } from "../../content/moments/practice-levels";
import { cards, status } from "../collection/cards";
import { discoveries, inRoom } from "../../content/world/discoveries";
import { sparkle } from "../../rendering/shared/effects";
import {
  allWishes,
  chapterOn,
  itemById,
  maskOn,
  moodOf,
  toAsset,
  wardrobeSlots,
  wishesOn,
} from "../../game/player";
import { mountBurrow } from "../../rendering/cave/scene";
import { animateMeerkat, meerkatArt } from "../../rendering/character/meerkat";
import { levelRewards, stepsOn } from "../adventure/adventure";
import {
  uiIcon,
  hasMissionPrize,
  updateWalkRing,
  walkRing,
} from "../adventure/adventure_ui";
export const caveActions: CaveActions = {
  roomMarkup(
    this: GameSession,
    pose: string,
    contents = "",
    outfit: string = this.profile.outfit,
  ): string {
    return `<div class="room-world"><canvas width="1500" height="1000" aria-hidden="true"></canvas></div>
    <div class="pet-shadow" aria-hidden="true"></div>
    <button class="room-pet" aria-label="Подойти к сурикату" type="button">${meerkatArt(outfit, pose, "", true)}</button>
    ${contents}`;
  },
  speech(this: GameSession, words: string, kind = ""): string {
    const session = this;
    return `<div class="speech ${kind}"><strong>${session.escapeHtml(session.profile.petName)}</strong><p>${session.escapeHtml(words)}</p></div>`;
  },
  companionLine(this: GameSession, mask: number): CompanionMessage {
    const session = this;
    const stage = chapterOn(session.profile, session.day);
    if (mask === allWishes)
      return { line: "Сегодня мы всё сделали. Посидим немного?" };
    if (stage === 1 && !(mask & 2))
      return session.profile.petName === "Сурикат"
        ? {
            line: "Привет! Как меня назовём?",
            label: "Дать имя",
            action: "rename",
          }
        : {
            line: "Приятно познакомиться! Покормим меня?",
            label: "К миске",
            action: "treat",
          };
    if (stage === 2 && !(mask & 2))
      return {
        line: "Я набрал ванну. Поможешь разобраться с пеной?",
        label: "К ванне",
        action: "wash",
      };
    if (stage === 3 && !(mask & 4))
      return {
        line: "У меня для тебя письмо. Я оставил его у окна.",
        label: "Открыть письмо",
        action: "postcard",
      };
    return {
      line: "Я рад, что ты заглянул. Как у тебя день?",
      label: "Поговорить",
      action: "chat",
    };
  },
  sceneLabel(this: GameSession, scene: Discovery): string {
    const special: Record<string, string> = {
      window: "Зимний вечер",
      rug: "Звёздный коврик",
      "bed-classic": "Медовая кровать",
      "bed-mint": "Мятная кровать",
      "rug-moon": "Лунный коврик",
      "picture-tupac": "Портрет Tupac",
      "picture-girl": "Портрет Girl",
      books: "Книги на полке",
      telescope: "Телескоп на полке",
      "shelf-empty": "Бутылочка на полке",
      "lantern-left": "Левый фонарь",
      "lantern-middle": "Фонарь у окна",
      "lantern-right": "Правый фонарь",
      "picture-postcard": "Открытка от суриката",
      "picture-lantern": "Фонарь светлячков",
    };
    return (
      special[scene.key] ??
      itemById(scene.kind)?.label ??
      wardrobeSlots[scene.slot as SlotId]?.options[0]?.label ??
      scene.title
    );
  },
  sceneHint(this: GameSession, scene: Discovery): string {
    const session = this;
    const hints: Record<string, string> = {
      window: "Коснись окна",
      rug: "Коснись коврика",
      telescope: "Загляни в телескоп на полке",
      bed: "Коснись кровати",
      picture: "Коснись картины",
      equipment: "Коснись снаряжения",
      books: "Коснись книг",
    };
    return (
      hints[scene.slot] || "Найди в пещере «" + session.sceneLabel(scene) + "»"
    );
  },
  nextActivity(this: GameSession, mask: number): CompanionMessage {
    const session = this;
    const next = wishesOn(session.profile, session.day).find(
      (wish) => !(wish.bit & mask),
    );
    if (!next)
      return {
        line: "На сегодня всё! Посмотрим наши открытия?",
        label: "В альбом",
        action: "album",
      };
    const [line, label] = (
      {
        affirmation: ["Повторим вместе пару добрых слов?", "Начать"],
        treat: ["Слышишь, как у меня урчит живот?", "К миске"],
        wash: ["Ванна готова. Кто поймает больше пузырей?", "К ванне"],
        music: ["Я нашёл мелодию для тихой паузы.", "Послушать"],
        gratitude: ["Что хорошего случилось сегодня?", "Вспомнить"],
        postcard: ["У окна лежит моё письмо для тебя.", "Прочитать"],
        lesson: ["Узнаем сегодня что-нибудь новое?", "К уроку"],
      } as Record<string, [string, string]>
    )[next.id]!;
    return { line, label, action: next.id };
  },
  companionMarkup(
    this: GameSession,
    { line, label, action }: CompanionMessage,
  ): string {
    const session = this;
    return `<div class="speech companion-speech"><button class="companion-close" type="button" data-hide-speech aria-label="Скрыть реплику">×</button>
    <strong>${session.escapeHtml(session.profile.petName)}</strong><p>${session.escapeHtml(line)}</p>
    ${label ? `<button class="companion-action" type="button" data-companion="${action}">${label}</button>` : ""}</div>`;
  },
  statControl(this: GameSession, id: string, percent?: number): string {
    const session = this;
    const [, title, tint, value] = session.details[id];
    return `<button type="button" class="stat" data-stat="${id}" style="--tint:${tint};--track:${tint}30">
    <span class="stat-label">${uiIcon(id)}${title}<strong>${value()}</strong></span>
    ${percent == null ? "" : `<span class="meter" aria-hidden="true"><span style="width:${percent}%"></span></span>`}
  </button>`;
  },
  home(this: GameSession): void {
    const session = this;
    const mask = maskOn(session.profile, session.day);
    const mood = moodOf(session.profile.happiness);
    const celebrate = session.celebrateAtHome;
    const replay = session.replayScene;
    session.replayScene = "";
    const install = session.craftInstallation;
    session.craftInstallation = null;
    const focusSlot =
      discoveries[replay]?.slot || install?.slot || session.focusRoomSlot;
    const reaction = session.roomComment;
    session.celebrateAtHome = false;
    session.focusRoomSlot = "";
    session.roomComment = null;
    const firstVisit = session.profile.greetedDay !== session.day;
    const greeting = session.companionLine(mask);
    if (firstVisit && session.profile.craftedStars)
      greeting.line = `Я принёс ${session.profile.craftedStars} ★ за нашу пещеру. ${greeting.line}`;
    const comment = reaction ?? (firstVisit ? greeting : null);
    if (firstVisit) {
      session.profile.greetedDay = session.day;
      session.saveProfile(session.profile);
    }
    const levelPrize = session.nextLevelPrize();
    const milestoneProgress =
      Math.min(1, session.profile.level / levelRewards.length) * 100;
    const prize = hasMissionPrize(session.profile, session.day);
    const missionsLabel =
      mask !== allWishes
        ? "Хотелки, есть невыполненные"
        : prize
          ? "Хотелки, есть награды"
          : "Хотелки";
    renderMarkup(
      session.screen,
      `<div class="home">
    <div class="room">${session.roomMarkup(
      mood,
      `<div class="room-balances">
      <div class="level-stack">
      <button class="bubble level-meter ${levelPrize ? "level-prize-ready" : ""}" type="button" ${session.levelAction(levelPrize)}>
        <span class="level-line"><b>Ур. ${session.profile.level}</b><small>${levelPrize ? "Получить" : "Награды ›"}</small></span>
        <span class="level-track" aria-hidden="true"><span style="--level-fill:${milestoneProgress}%"></span></span>
      </button>
      ${walkRing()}</div>
      <div class="room-right-hud"><div class="room-wallet">
        <button class="bubble" type="button" data-go="shop" aria-label="Звёзды ${session.profile.stars}, открыть магазин">${uiIcon("stars")}<b data-balance="stars">${session.profile.stars}</b></button>
        <button class="bubble crystal-bubble" type="button" data-go="shop" data-filter="crystals" aria-label="Кристаллы ${session.profile.crystals}, открыть магазин">${uiIcon("crystals")}<b data-balance="crystals">${session.profile.crystals}</b></button>
      </div>
      <button class="postcard-home-entry" type="button" data-go="postcard-studio" aria-label="Почта пещеры">${uiIcon("postcard")}<span>Почта</span></button>
      </div>
    </div><div class="room-dialogue" aria-live="polite">${
      celebrate
        ? session.companionMarkup({
            line: "Как здорово, что мы всё выполнили! Ты большой молодец!",
          })
        : comment && !install
          ? session.companionMarkup(comment!)
          : ""
    }</div>
    <button class="dig-door" type="button" data-go="dig"><span class="dig-door-glyph" aria-hidden="true">${uiIcon("dig")}</span>
      ${session.profile.expedition ? "Продолжить" : "Раскопки"} <span aria-hidden="true">›</span></button>`,
      install?.slot === "outfit" ? install.previous : session.profile.outfit,
    )}</div>
    <div class="stats" aria-label="Характеристики суриката">
      <div class="stat-row">${session.statControl("vitality", session.profile.vitality)}${session.statControl("happiness", session.profile.happiness)}</div>
      <div class="stat-row">${session.statControl("craft")}${session.statControl("faith")}</div>
    </div>
    <button type="button" class="wishes-button" data-go="missions" aria-label="${missionsLabel}">ХОТЕЛКИ
      ${mask !== allWishes || prize ? '<span class="red-bell" aria-hidden="true"></span>' : ""}
    </button>
  </div>`,
    );
    const room = session.screen.querySelector<HTMLElement>(".room")!;
    updateWalkRing(
      room.querySelector<HTMLElement>(".walk-ring")!,
      stepsOn(session.profile, session.day),
    );
    const dialogue = room.querySelector<HTMLElement>(".room-dialogue")!;
    const missing = () =>
      session.sceneList.find(
        (scene) =>
          !session.profile.discoveries[scene.key] &&
          inRoom(scene, session.profile),
      );
    let newScene: string | null | undefined;
    dialogue.addEventListener("click", (event) => {
      if (
        event.target instanceof Element
          ? event.target.closest<HTMLElement>('[data-companion="discover"]')
          : null
      ) {
        renderMarkup(dialogue, "");
        const target = room.querySelector<HTMLElement>(
          `.room-world [data-opening="${missing()?.key}"]`,
        )!;
        target?.click();
      }
    });
    let notice: number | undefined;
    if (
      missing() &&
      missing() !== session.hintedScene &&
      !comment &&
      !celebrate &&
      !replay
    ) {
      notice = session.delay(() => {
        session.hintedScene = missing();
        renderMarkup(
          dialogue,
          session.companionMarkup({
            line: session.sceneHint(missing()!) + ". Покажу тебе секрет!",
            label: "Показать",
            action: "discover",
          }),
        );
      }, 4200);
    }
    const stop = mountBurrow(room, session.profile, mood, {
      celebrate,
      focusSlot,
      replay,
      settle: !install && !replay && focusSlot === "rug",
      greet: Boolean(comment),
      installation: install
        ? {
            ...install,
            land() {
              const quiet = matchMedia(
                "(prefers-reduced-motion: reduce)",
              ).matches;
              if (!quiet) {
                session.chestChime(784);
                session.chestChime(1175, 0.1);
              }
              notice = session.delay(
                () => {
                  renderMarkup(dialogue, session.companionMarkup(comment!));
                },
                quiet ? 0 : 680,
              );
            },
          }
        : undefined,
      onDiscover: (id, count, reduced) => {
        const known = session.profile.discoveries[id] || 0;
        if (count > known) {
          session.profile.discoveries[id] = count;
          session.saveProfile(session.profile);
        }
        if (reduced) {
          clearTimeout(notice);
          renderMarkup(dialogue, "");
          session.showDiscovery(id);
          return;
        }
        if (count > known) newScene = id;
        if (id !== newScene && replay !== id) return;
        clearTimeout(notice);
        notice = session.delay(() => {
          renderMarkup(
            dialogue,
            `<button class="scene-saved" type="button" data-go="album" data-focus-scene="${id}">${uiIcon("album")}
          <span>${discoveries[id].title}<small>${newScene !== id ? "Вернуться в альбом" : "В альбом"} ›</small></span></button>`,
          );
          newScene = null;
          sparkle(dialogue.firstElementChild, "#ffe492", 58);
          notice = session.delay(
            () =>
              dialogue
                .querySelector<HTMLElement>(".scene-saved:not(:focus)")
                ?.remove(),
            7600,
          );
        }, 3100);
      },
      onObserve: () => {
        clearTimeout(notice);
        renderMarkup(dialogue, "");
      },
      onInteract: (visit) => {
        clearTimeout(notice);
        const lines = [
          session.nextActivity(mask),
          {
            line: "Я здесь. Расскажешь, как у тебя дела?",
            label: "Поговорить",
            action: "chat",
          },
          missing()
            ? {
                line:
                  "Попробуй три быстрых касания. " +
                  session.sceneHint(missing()!) +
                  "!",
                label: "Показать",
                action: "discover",
              }
            : {
                line: "Помнишь наш первый звездопад?",
                label: "В альбом",
                action: "album",
              },
        ];
        renderMarkup(
          dialogue,
          session.companionMarkup(lines[visit % lines.length]),
        );
      },
    });
    const hideSpeech = celebrate
      ? session.delay(
          () =>
            dialogue.querySelector<HTMLElement>(".companion-speech")?.remove(),
          4400,
        )
      : undefined;
    session.clean = () => {
      clearTimeout(notice);
      clearTimeout(hideSpeech);
      stop();
    };
  },
  careReply(this: GameSession, id: string, fallback: string): string {
    const session = this;
    const card = cards.find((entry) => entry.id === id)!;
    const level = status(session.profile, card).level;
    return level > 1 ? practiceLevel(card, level).reaction[1] : fallback;
  },
  taskMeerkat(
    this: GameSession,
    options: Parameters<typeof animateMeerkat>[1],
  ): ReturnType<typeof animateMeerkat> {
    const session = this;
    const element = session.screen.querySelector<HTMLElement>(
      ".stage-pet .meerkat-rig",
    )!;
    const pet = animateMeerkat(element, options);
    element.addEventListener("celebrate", () => pet.play("hop"));
    session.clean = pet.stop;
    return pet;
  },
  care(this: GameSession, training = false): void {
    const session = this;
    const done = !training && Boolean(maskOn(session.profile, session.day) & 2);
    const hungryZombie = session.profile.outfit === "meerkat" && !done;
    renderMarkup(
      session.screen,
      `<section class="page task-page">${done ? "" : training ? session.back("card", "К карте") : session.back("missions", "К хотелкам")}<h1>Покормить</h1>
    <div class="stage treat ${done ? "stage-finished" : ""}" style="--speaker:36">
      <div class="stage-pet ${done ? "happy" : ""}" style="--direction:${hungryZombie ? 1 : -1}">${meerkatArt(hungryZombie ? "hungry" : session.profile.outfit, done ? "happy" : "tired")}</div>
      <button class="bowl" type="button" aria-label="Наполнить миску" ${done ? "disabled" : ""}>
        <img src="${toAsset("cave_bowl.webp")}" alt=""><span class="food-pile" aria-hidden="true"></span></button>
      ${done ? session.speech(session.wishReplies.treat, "stage-reply") : ""}
    </div>
    ${done ? session.finishFooter() : '<div class="measure"><span>Нажми на миску три раза</span><strong id="care-count">0/3</strong></div>' + session.progressBar(0, 3)}
  </section>`,
    );
    const character = session.taskMeerkat({
      mood: done ? "happy" : "tired",
      action: done ? "hop" : "",
      direction: () => (hungryZombie ? 1 : -1),
    });
    if (done) {
      session.fillBowl(3);
      return;
    }
    let count = 0;
    const pet = session.screen.querySelector<HTMLElement>(".stage-pet")!;
    session.screen
      .querySelector<HTMLElement>(".bowl")!
      .addEventListener("click", () => {
        if (count >= 3) return;
        pet.classList.remove("nibble");
        void pet.offsetWidth;
        pet.classList.add("nibble");
        character.play("nibble", 490);
        count++;
        session.screen.querySelector<HTMLElement>("#care-count")!.textContent =
          `${count}/3`;
        session.screen.querySelector<HTMLElement>(
          ".stage-progress > span",
        )!.style.width = `${(count / 3) * 100}%`;
        session.fillBowl(count);
        if (count === 3) {
          if (training) session.finishPractice(session.episode + 1);
          else session.mark("treat");
        }
      });
  },
  wash(this: GameSession, training = false): void {
    const session = this;
    const done = !training && Boolean(maskOn(session.profile, session.day) & 2);
    renderMarkup(
      session.screen,
      `<section class="page task-page">${done ? "" : training ? session.back("card", "К карте") : session.back("missions", "К хотелкам")}<h1>Время для ванны</h1>
    <div class="stage bath ${done ? "stage-finished" : ""}">
      <div class="bath-room" aria-hidden="true"></div>
      <div class="stage-pet ${done ? "happy" : ""}">${meerkatArt(session.profile.outfit, done ? "happy" : "sitting")}</div>
      <img class="bath-tub" src="${toAsset("cave_tub.webp")}" alt="">
      ${
        done
          ? session.speech(session.wishReplies.wash, "stage-reply")
          : `<div class="foam-field" aria-label="Пена">${session.foamPositions.map(([x, y], i) => `<button class="foam-bubble" type="button" style="--x:${x}%;--y:${y}%;--i:${i}" aria-label="Убрать пену ${i + 1}"></button>`).join("")}</div>`
      }
    </div>
    ${
      done
        ? session.finishFooter()
        : `<div class="measure"><span>Проведи пальцем по пене</span><strong id="foam-count">0/${session.foamPositions.length}</strong></div>
      ${session.progressBar(0, session.foamPositions.length)}<p class="walk-note">На пузырьки можно нажимать.</p>`
    }
  </section>`,
    );
    const pet = session.taskMeerkat({
      mood: done ? "happy" : "calm",
      action: done ? "hop" : "",
      sit: done ? 0 : 0.65,
      direction: () => -1,
    });
    if (done) return;
    const field = session.screen.querySelector<HTMLElement>(".foam-field")!;
    const counter = session.screen.querySelector<HTMLElement>("#foam-count")!;
    const indicator = session.screen.querySelector<HTMLElement>(
      ".stage-progress span",
    )!;
    let remaining = session.foamPositions.length;
    let pointer: number | undefined;
    function clearBubble(bubble: HTMLButtonElement | null) {
      if (!bubble || bubble.disabled) return;
      bubble.disabled = true;
      bubble.classList.add("foam-cleared");
      pet.play("perk");
      remaining--;
      counter.textContent = `${session.foamPositions.length - remaining}/${session.foamPositions.length}`;
      indicator.style.width = `${100 * (1 - remaining / session.foamPositions.length)}%`;
      if (remaining === 0) {
        if (training) session.finishPractice(session.episode + 1);
        else session.mark("wash");
      }
    }
    function wipe(event: PointerEvent) {
      if (event.pointerId !== pointer) return;
      const bubble =
        document
          .elementFromPoint(event.clientX, event.clientY)
          ?.closest<HTMLButtonElement>(".foam-bubble") ?? null;
      if (field.contains(bubble)) clearBubble(bubble);
    }
    field.addEventListener("pointerdown", (event) => {
      if (event.button !== 0 || pointer != null) return;
      pointer = event.pointerId;
      field.setPointerCapture(pointer);
      wipe(event);
    });
    field.addEventListener("pointermove", wipe);
    field.addEventListener("lostpointercapture", () => {
      pointer = undefined;
    });
    field.addEventListener("click", (event) =>
      clearBubble(
        event.target instanceof Element
          ? event.target.closest<HTMLButtonElement>(".foam-bubble")
          : null,
      ),
    );
  },
  fillBowl(this: GameSession, count: number): void {
    const session = this;
    const pile = session.screen.querySelector<HTMLElement>(".food-pile")!;
    renderMarkup(
      pile,
      Array.from({ length: count * 7 }, (_, index) => {
        const row = Math.floor(index / 7),
          col = index % 7;
        const x = 23 + col * 9 + (row % 2) * 2.5;
        const y = 31 - row * 7 - (col === 0 || col === 6 ? 3 : 0);
        return `<span class="pellet" style="left:${x}%;top:${y}%"></span>`;
      }).join(""),
    );
  },
};
export interface CaveActions {
  roomMarkup(
    this: GameSession,
    pose: string,
    contents?: string,
    outfit?: string,
  ): string;
  speech(this: GameSession, words: string, kind?: string): string;
  companionLine(this: GameSession, mask: number): CompanionMessage;
  sceneLabel(this: GameSession, scene: Discovery): string;
  sceneHint(this: GameSession, scene: Discovery): string;
  nextActivity(this: GameSession, mask: number): CompanionMessage;
  companionMarkup(
    this: GameSession,
    { line, label, action }: CompanionMessage,
  ): string;
  statControl(this: GameSession, id: string, percent?: number): string;
  home(this: GameSession): void;
  careReply(this: GameSession, id: string, fallback: string): string;
  taskMeerkat(
    this: GameSession,
    options: Parameters<typeof animateMeerkat>[1],
  ): ReturnType<typeof animateMeerkat>;
  care(this: GameSession, training?: boolean): void;
  wash(this: GameSession, training?: boolean): void;
  fillBowl(this: GameSession, count: number): void;
}
