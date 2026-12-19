import type { WishReward } from "../../game/types";
import { renderMarkup } from "../../shared/ui/markup";
import type { GameSession } from "../../app/session/GameSession";
import { grantTraining } from "../moments/training";
import { cards } from "../collection/cards";
import { grantMomentCopy } from "../moments/moments";
import { sparkle } from "../../rendering/shared/effects";
import {
  allWishes,
  equipItem,
  finishWish,
  planDailyLesson,
  localDay,
  maskOn,
  memories,
  syncProfile,
  toAsset,
  visitDay,
} from "../../game/player";
import { uiIcon } from "../adventure/adventure_ui";
export const dialogsActions = {
  showDialog(
    this: GameSession,
    title: string,
    content: string,
    confirmation = "Понятно",
    afterward?: () => void,
  ) {
    const session = this;
    session.stopPreview();
    renderMarkup(
      session.dialog,
      `<h2 id="dialog-title">${session.escapeHtml(title)}</h2>${content}
    <form class="dialog-actions" method="dialog"><button class="primary">${confirmation}</button></form>`,
    );
    if (afterward)
      session.dialog.addEventListener("close", afterward, { once: true });
    if (!session.dialog.open) session.dialog.showModal();
    sparkle(
      session.dialog.querySelector<HTMLElement>(
        ".reward-total, .reward-burst, .purchase-status, .chest-preview-art",
      )!,
      "#ffbc3d",
      94,
      135,
    );
  },
  showStat(this: GameSession, id: string) {
    const session = this;
    const [icon, title, tint, value, description] = session.details[id];
    session.showDialog(
      title,
      `<p style="color:${tint};font-size:27px;font-weight:700">${icon} ${value()}</p><p>${description()}</p>`,
    );
  },
  rewardMarkup(
    this: GameSession,
    reward: WishReward,
    memory?: (typeof memories)[number],
  ) {
    return `
    <strong class="reward-total">${uiIcon("stars")} +${reward.stars}<small>${reward.doubled ? "Звёзды с бонусом ×2" : "Звёзды"}</small></strong>
    <p>${reward.level ? "+1 уровень" : "На новый уровень сегодня не хватило сил."}</p>
    ${reward.happiness ? `<p>+${reward.happiness} к счастью</p>` : ""}
    ${reward.vitality ? `<p>−${reward.vitality} к жизненным силам</p>` : ""}
    ${reward.vitalityBonus ? `<p class="note">+${reward.vitalityBonus} сил за все хотелки</p>` : ""}
    ${reward.unlock ? `<p class="note">В магазине доступен ${reward.unlock.label.toLowerCase()}!</p>` : ""}
    ${reward.momentCopy ? `<p class="note">+1 копия карты «${reward.momentCopy.title}»</p>` : ""}
    ${memory ? `<p class="reward-memory">${uiIcon("album")} В альбоме появилась карточка «${memory.title}».</p>` : ""}
  `;
  },
  showReward(
    this: GameSession,
    reward: WishReward,
    memory?: (typeof memories)[number],
  ) {
    const session = this;
    session.showDialog(
      "Хотелка выполнена!",
      session.rewardMarkup(reward, memory),
      "Отлично",
      () => {
        if (session.route === reward.id) {
          const actor = session.screen.querySelector<HTMLElement>(
            ".stage-finished .stage-pet.happy",
          )!;
          if (actor) {
            actor.classList.remove("happy");
            void actor.offsetWidth;
            actor.classList.add("happy");
          }
          session.screen
            .querySelector<HTMLElement>(
              ".stage-finished .room-pet, .stage-finished .stage-pet .meerkat-rig",
            )
            ?.dispatchEvent(new Event("celebrate"));
        }
        if (
          !reward.miracle ||
          maskOn(session.profile, session.day) !== allWishes
        )
          return;
        session.miraclePending = true;
        if (session.route === "missions") session.showMiracle();
      },
    );
  },
  showMiracle(this: GameSession) {
    const session = this;
    session.miraclePending = false;
    session.showDialog(
      "Сработала вера в чудо",
      '<strong class="reward-total">✦ ×2 ✦</strong><p>Завтра ты получишь бонус ×2 ко всем звёздочкам.</p>',
      "Ура!",
    );
  },
  resetWishes(this: GameSession) {
    const session = this;
    const selectedDay = session.day;
    renderMarkup(
      session.dialog,
      '<h2 id="dialog-title">Сбросить прогресс?</h2>' +
        "<p>Сегодняшние хотелки можно будет пройти заново. Прогресс сундуков, звёзды и уровень сохранятся.</p>" +
        '<form class="dialog-actions" method="dialog"><button class="secondary" value="cancel">Отмена</button>' +
        '<button class="primary" value="reset">Сбросить</button></form>',
    );
    session.dialog.returnValue = "";
    session.dialog.addEventListener(
      "close",
      () => {
        if (session.dialog.returnValue !== "reset") return;
        const activity = (session.profile.activityDays[selectedDay] ??= {});
        activity.wishMask =
          (activity.wishMask ?? 0) | maskOn(session.profile, selectedDay);
        delete session.profile.days[selectedDay];
        delete session.profile.exerciseDays[selectedDay];
        session.saveProfile(session.profile);
        session.miraclePending = false;
        session.celebrateAtHome = false;
        session.render();
      },
      { once: true },
    );
    session.dialog.showModal();
  },
  mark(this: GameSession, id: string, hang = false) {
    const session = this;
    if (localDay() !== session.day) {
      session.updateDay();
      return;
    }
    if (id === "affirmation") syncProfile(session.profile);
    const reward = finishWish(session.profile, session.day, id);
    if (!reward) return;
    if (id === "affirmation") {
      const card = session.currentDailyMoment();
      if (grantMomentCopy(session.profile, card, session.day))
        reward.momentCopy = card;
    }
    if (id === "treat" || id === "wash") {
      const card = cards.find((c) => c.id === id)!;
      if (grantTraining(session.profile, card, session.day))
        reward.momentCopy = card;
    }
    if (hang && equipItem(session.profile, "picture", "postcard")) {
      session.roomComment = { line: session.furnishingReactions.picture };
      session.focusRoomSlot = "picture";
    }
    session.lastWish = id;
    const previous = session.profile.memoryKeys;
    session.saveProfile(session.profile);
    const memory = memories.find(
      (item) =>
        session.profile.memoryKeys.includes(item.id) &&
        !previous.includes(item.id),
    );
    session.render();
    session.showReward(reward, memory);
  },
  enterCave(this: GameSession) {
    const session = this;
    session.entered = true;
    try {
      sessionStorage.setItem("meerkat-entered", "yes");
    } catch {
      /* The current session can still play. */
    }
    visitDay(session.profile, session.day);
    planDailyLesson(session.profile, session.day);
    session.saveProfile(session.profile);
    session.navigate("home");
  },
  intro(this: GameSession, replay = false) {
    const session = this;
    if (!session.introSlides[session.introStep]) session.introStep = 0;
    renderMarkup(
      session.screen,
      `<section class="intro" aria-label="Знакомство с игрой">
    <div class="intro-hero" aria-hidden="true">
      ${session.introSlides.map(({ art }, index) => `<img src="${toAsset(art)}" ${index === session.introStep ? 'fetchpriority="high"' : 'fetchpriority="low" hidden'} alt="" decoding="async">`).join("")}
    </div>
    <header class="intro-header">
      <nav class="intro-progress" aria-label="Слайды обучения">
        ${session.introSlides.map(({ title }, index) => `<button type="button" data-intro-step="${index}" aria-label="Слайд ${index + 1} «${title}»"><span></span></button>`).join("")}
      </nav>
      <button class="intro-skip" type="button" data-intro-finish>${replay ? "Закрыть" : "Пропустить"}</button>
    </header>
    <div class="intro-copy" aria-live="polite" aria-atomic="true">
      <p class="intro-count"></p>
      <h1></h1>
      <p class="intro-description"></p>
    </div>
    <footer class="intro-footer">
      <button type="button" class="intro-back" data-intro-prev><span aria-hidden="true">‹</span> Назад</button>
      <button type="button" class="welcome-button intro-next" data-intro-next><b></b><span aria-hidden="true">›</span></button>
    </footer>
  </section>`,
    );
    const view = session.screen.querySelector<HTMLElement>(".intro")!;
    const pictures = [
      ...view.querySelectorAll<HTMLImageElement>(".intro-hero img"),
    ];
    const steps = [...view.querySelectorAll<HTMLElement>("[data-intro-step]")];
    const backButton = view.querySelector<HTMLElement>("[data-intro-prev]")!;
    const nextButton = view.querySelector<HTMLElement>("[data-intro-next]")!;
    const count = view.querySelector<HTMLElement>(".intro-count")!;
    const title = view.querySelector<HTMLElement>("h1")!;
    const description = view.querySelector<HTMLElement>(".intro-description")!;
    const nextLabel = nextButton.querySelector<HTMLElement>("b")!;
    function show(index: number) {
      const slide = session.introSlides[index];
      if (!slide) return;
      const backward = index < session.introStep;
      session.introStep = index;
      history.replaceState(session.routeState(), "");
      pictures.forEach((picture, i) => {
        picture.hidden = i !== index;
      });
      steps.forEach((step, i) => {
        step.classList.toggle("is-seen", i <= index);
        if (i === index) step.setAttribute("aria-current", "step");
        else step.removeAttribute("aria-current");
      });
      view.dataset.slide = String(index);
      count.textContent = `${index + 1} из ${session.introSlides.length}`;
      title.textContent = slide.title;
      description.textContent = slide.copy;
      if (!index && document.activeElement === backButton)
        nextButton.focus({ preventScroll: true });
      backButton.hidden = index === 0;
      nextLabel.textContent =
        index === session.introSlides.length - 1
          ? replay
            ? "Готово"
            : "В пещеру"
          : "Дальше";
      if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
        pictures[index].animate([{ opacity: 0.55 }, { opacity: 1 }], {
          duration: 300,
          easing: "ease-out",
        });
        title.animate(
          [
            { transform: `translateX(${backward ? -8 : 8}px)`, opacity: 0.7 },
            { transform: "none", opacity: 1 },
          ],
          { duration: 220, easing: "ease-out" },
        );
      }
    }
    function finish() {
      if (replay) history.back();
      else session.enterCave();
    }
    view.addEventListener("click", ({ target }) => {
      const button = (target as Element | null)?.closest<HTMLButtonElement>(
        "button",
      );
      if (!button) return;
      if (
        button.hasAttribute("data-intro-finish") ||
        (button === nextButton &&
          session.introStep === session.introSlides.length - 1)
      )
        finish();
      else if (button === nextButton) show(session.introStep + 1);
      else if (button === backButton) show(session.introStep - 1);
      else if (button.hasAttribute("data-intro-step"))
        show(Number(button.dataset.introStep));
    });
    function arrowKeys(event: KeyboardEvent) {
      if (
        event.altKey ||
        event.ctrlKey ||
        event.metaKey ||
        !["ArrowLeft", "ArrowRight"].includes(event.key)
      )
        return;
      event.preventDefault();
      show(session.introStep + (event.key === "ArrowRight" ? 1 : -1));
      if (steps.includes(document.activeElement as HTMLElement))
        steps[session.introStep].focus({ preventScroll: true });
    }
    let start: { id: number; x: number; y: number } | undefined;
    view.addEventListener("pointerdown", (event) => {
      if (
        event.pointerType !== "touch" ||
        !event.isPrimary ||
        (event.target as Element | null)?.closest<HTMLButtonElement>("button")
      )
        return;
      start = { id: event.pointerId, x: event.clientX, y: event.clientY };
    });
    view.addEventListener("pointercancel", () => {
      start = undefined;
    });
    view.addEventListener("pointerup", (event) => {
      if (!start || start.id !== event.pointerId) return;
      const dx = event.clientX - start.x;
      const dy = event.clientY - start.y;
      start = undefined;
      if (Math.abs(dx) >= 44 && Math.abs(dx) > Math.abs(dy) * 1.4)
        show(session.introStep + (dx < 0 ? 1 : -1));
    });
    window.addEventListener("keydown", arrowKeys);
    session.clean = () => window.removeEventListener("keydown", arrowKeys);
    show(session.introStep);
  },
  welcome(this: GameSession) {
    const session = this;
    if (session.profile.lastVisitDay == null) {
      session.intro();
      return;
    }
    renderMarkup(
      session.screen,
      `<section class="welcome" aria-labelledby="welcome-title">
    <div class="welcome-title"><h1 id="welcome-title">Беспокойный<br>Сурикат</h1></div>
    <div class="welcome-entry"><p>${session.escapeHtml(session.profile.petName)} ждёт в пещере.</p>
      <button class="welcome-button" type="button" data-enter>Зайти в пещеру <span aria-hidden="true">›</span></button></div>
  </section>`,
    );
  },
  renamePet(this: GameSession) {
    const session = this;
    renderMarkup(
      session.dialog,
      `<h2 id="dialog-title">Имя суриката</h2>
    <form id="rename-form"><input aria-label="Имя" maxlength="64" required value="${session.escapeHtml(session.profile.petName)}">
      <div class="dialog-actions"><button class="secondary" type="button">Отмена</button>
      <button class="primary" type="submit">Сохранить</button></div></form>`,
    );
    const form = session.dialog.querySelector<HTMLElement>("form")!;
    form
      .querySelector<HTMLElement>(".secondary")!
      .addEventListener("click", () => session.dialog.close());
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const name = form.querySelector<HTMLInputElement>("input")!.value.trim();
      if (!name) return;
      session.profile.petName = name;
      if (session.route === "home")
        session.roomComment = session.companionLine(
          maskOn(session.profile, session.day),
        );
      session.saveProfile(session.profile);
      session.dialog.close();
      session.render();
    });
    session.dialog.showModal();
  },
};
export type DialogsActions = typeof dialogsActions;
