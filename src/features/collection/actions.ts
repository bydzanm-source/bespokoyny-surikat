import type { CardDefinition, CardStatus } from "../../game/types";
import { renderMarkup } from "../../shared/ui/markup";
import type { GameSession } from "../../app/session/GameSession";
import {
  rememberCardContent,
  readCardContent,
} from "../moments/new-card-content";
import { stageLevelUnlock } from "../../rendering/rewards/level-unlock";
import {
  gatherUpgrade,
  burstUpgrade,
} from "../../rendering/rewards/upgrade-effects";
import { mountFrames, extendFrame } from "./card-frames";
import {
  masks,
  mastery,
  maskLevel,
  upgradeMask,
  acceptsJoker,
  jokerPrompt,
} from "../jokers/jokers";
import {
  revealMask,
  castJoker,
  shardArt,
} from "../../rendering/rewards/joker-fx";
import { animateOasis } from "../../rendering/cards/oasis-land";
import { mountFavorites } from "../moments/moment-favorites";
import { oasisCount } from "../moments/training";
import {
  paintTraining,
  celebrateTraining,
} from "../../rendering/cards/training-art";
import { paintCourse, celebrateCourse } from "../../rendering/cards/course-art";
import {
  cards,
  cardGrid,
  cardDetails,
  status,
  upgradeCard,
  collectionGroup,
} from "./cards";
import { animateGrowth, previewArt } from "../../rendering/cards/moment-growth";
import {
  animateQuietUpgrade,
  paintQuiet,
} from "../../rendering/cards/quiet-art";
import { momentArt } from "../moments/moments";
import { syncProfile } from "../../game/player";
export const collectionActions = {
  courses(this: GameSession) {
    const session = this;
    renderMarkup(
      session.screen,
      cardGrid(
        session.profile,
        session.group,
        !session.profile.giftDays[session.day],
      ),
    );
    mountFrames(session.screen);
    const oasis =
      session.screen.querySelector<HTMLCanvasElement>("[data-landscape]")!;
    if (!oasis) return;
    const stopLandscape = animateOasis(oasis, oasisCount(session.profile));
    const stopFavorites = mountFavorites(
      session.screen.querySelector<HTMLElement>("[data-favorites-host]")!,
      session.profile,
      session.saveProfile,
    );
    session.clean = () => {
      stopFavorites?.();
      stopLandscape();
    };
  },
  openDayQuestion(this: GameSession, id: string, index: number) {
    const session = this;
    session.activeCard = cards.find((card) => card.id === id)!;
    session.episode = index;
    session.group = "moments";
    session.momentTab = "info";
    session.navigate("practice");
  },
  startCard(this: GameSession, level: number) {
    const session = this;
    if (session.activeCard.course) {
      session.courseId = session.activeCard.id;
      session.navigate("course");
    } else if (session.activeCard.group === "moments") {
      session.episode = level || 0;
      session.phraseIndex = undefined;
      session.navigate("practice");
    } else {
      session.episode = level - 1;
      session.navigate("practice");
    }
  },
  showTools(this: GameSession) {
    const session = this;
    const wild = session.activeCard.id === "wild";
    const tile = session.screen.querySelector<HTMLElement>(
      wild
        ? `[data-mask="${session.activeMask.id}"]`
        : `.moment-card[data-card="${session.activeCard.id}"]`,
    )!;
    if (!tile) return;
    const previous = session.screen.querySelector<HTMLElement>(".card-tools")!;
    const same = tile.hasAttribute("aria-expanded");
    const top = tile.getBoundingClientRect().top;
    session.screen
      .querySelector<HTMLElement>(".moment-card[aria-expanded]")
      ?.removeAttribute("aria-expanded");
    previous?.remove();
    tile.setAttribute("aria-expanded", "true");
    const index = [...tile.parentElement!.children].indexOf(tile);
    tile.insertAdjacentHTML(
      "afterend",
      cardDetails(
        session.profile,
        session.activeCard,
        session.momentTab,
        session.activeMask,
      ),
    );
    const tools = tile.nextElementSibling as HTMLElement;
    // Anchor the floating controls to the same grid cell without moving other cards.
    tools.style.gridRow = `${Math.floor(index / 2) + 1} / span 1`;
    extendFrame(
      tools.querySelector<HTMLElement>(".card-actions")!,
      tile.dataset.rarity!,
    );
    tools.classList.toggle("right", index % 2 === 1);
    tools.classList.toggle("entering", !same);
    if (previous)
      session.screen.scrollTop += tile.getBoundingClientRect().top - top;
  },
  fitTools(this: GameSession) {
    const session = this;
    const tools = session.screen.querySelector<HTMLElement>(".card-tools")!;
    if (!tools) return;
    const box = session.screen.getBoundingClientRect();
    const tile = session.screen
      .querySelector<HTMLElement>(".moment-card[aria-expanded]")!
      .getBoundingClientRect();
    const panel = tools.getBoundingClientRect();
    const bottom =
      Math.min(box.bottom, session.tabs.getBoundingClientRect().top) - 12;
    if (tools.querySelector<HTMLCanvasElement>(".card-reveal")!) {
      session.screen.scrollTop += Math.max(
        0,
        panel.top + tools.offsetHeight - bottom,
      );
      return;
    }
    const actions = tools.querySelector<HTMLElement>(".card-actions")!;
    const visible = Math.min(tools.offsetHeight, actions.offsetHeight + 145);
    const overflow = panel.top + visible - bottom;
    const limit =
      (tools.querySelector<HTMLElement>(".moment-panel:empty")!
        ? tile.top
        : panel.top) -
      box.top -
      8;
    session.screen.scrollTop += Math.min(limit, Math.max(0, overflow));
  },
  openMask(this: GameSession, id: string) {
    const session = this;
    session.activeMask = masks.find((mask) => mask.id === id)!;
    session.selectCard("wild", "");
  },
  setCardGroup(this: GameSession, card: CardDefinition) {
    const session = this;
    session.group = collectionGroup(card.group!);
  },
  openArrivals(this: GameSession, card: CardDefinition) {
    const session = this;
    session.setCardGroup(card);
    session.momentTab = "";
    if (session.route !== "courses" && session.route !== "card")
      return session.navigate("courses");
    session.route = "courses";
    history.replaceState(session.routeState(), "");
    session.render();
  },
  selectCard(this: GameSession, id: string, tab: string) {
    const session = this;
    const previousGroup = session.group;
    session.activeCard = cards.find((card) => card.id === id)!;
    session.setCardGroup(session.activeCard);
    session.momentTab =
      tab === "upgrade" && status(session.profile, session.activeCard).locked
        ? "info"
        : tab;
    if (session.route !== "courses" && session.route !== "card")
      return session.navigate("card");
    history.replaceState(session.routeState("card"), "");
    session.route = "card";
    const newGrid =
      previousGroup !== session.group ||
      (id !== "wild" &&
        !session.screen.querySelector<HTMLElement>(
          `.moment-card[data-card="${id}"]`,
        )!);
    if (
      newGrid ||
      session.momentTab === "info" ||
      session.momentTab === "upgrade" ||
      session.screen.querySelector<HTMLElement>(".card-guide")! ||
      (tab && session.profile.chestArrivals?.[id])
    )
      return session.render();
    session.showTools();
    session.fitTools();
  },
  showResult(
    this: GameSession,
    message: string,
    shape = 9 / 7,
    transfer = false,
    unlock = true,
  ) {
    const session = this;
    const panel = session.screen.querySelector<HTMLElement>(
      ".card-tools .moment-panel,.guide-content",
    )!;
    if (session.momentTab !== "info") renderMarkup(panel, "");
    panel.insertAdjacentHTML(
      "afterbegin",
      `<div class="upgrade-result"><canvas class="card-reveal" width="640" height="${Math.round(640 / shape)}" aria-hidden="true"></canvas>${message}</div>`,
    );
    const canvas = panel.querySelector<HTMLCanvasElement>(".card-reveal")!;
    if (session.momentTab === "info" && !transfer) {
      session.screen.scrollTop = 0;
      session.screen
        .querySelector<HTMLElement>(".guide-portrait")!
        .append(canvas);
      // Hand the portrait back to its idle animation after the longest reveal.
      const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (still) canvas.remove();
      else {
        const timing: KeyframeAnimationOptions = {
          delay: 2450,
          duration: 180,
          fill: "backwards",
        };
        session.screen
          .querySelector<HTMLElement>(".guide-portrait .live-plant")!
          .animate([{ opacity: 0 }, { opacity: 1 }], timing);
        canvas.animate([{ opacity: 1 }, { opacity: 0 }], timing).onfinish =
          () => canvas.remove();
      }
    } else if (session.momentTab === "info")
      panel.firstElementChild!.scrollIntoView({ block: "nearest" });
    else session.fitTools();
    if (session.momentTab === "info" && unlock)
      session.scheduleLevelReveal(panel);
    return canvas;
  },
  scheduleLevelReveal(this: GameSession, panel: HTMLElement) {
    const session = this;
    const row = panel.querySelector<HTMLElement>(
      ".phrase-level[aria-current]",
    )!;
    const guide = panel.closest<HTMLElement>(".card-guide")!;
    const tile = guide.querySelector<HTMLElement>("[data-earned]")!;
    if (!row || !tile) return;
    panel.firstElementChild!.insertAdjacentHTML(
      "beforeend",
      '<button class="jump-level" data-unlocked>К новому уровню ↓</button>',
    );
    const button = panel.querySelector<HTMLElement>("[data-unlocked]")!;
    const trigger = stageLevelUnlock(guide, row, tile);
    const stopPage = session.clean;
    let stopReveal: (() => void) | void;
    const timer = session.delay(() => {
      if (
        session.screen.scrollTop <= 80 &&
        !guide.hasAttribute("data-previewing")
      )
        session.openLevelReveal?.();
      else delete row.dataset.unlockAwait;
    }, 2600);
    session.openLevelReveal = (focus = false) => {
      clearTimeout(timer);
      session.openLevelReveal = undefined;
      session.previewCardLevel(tile);
      button.remove();
      tile
        .closest<HTMLElement>(".guide-toolbar")!
        .scrollIntoView({ block: "start" });
      if (focus) tile.focus({ preventScroll: true });
      stopReveal = trigger(true);
    };
    session.clean = () => {
      clearTimeout(timer);
      session.openLevelReveal = undefined;
      if (stopReveal) stopReveal();
      else trigger();
      stopPage();
    };
  },
  improveMask(this: GameSession, expected: number) {
    const session = this;
    syncProfile(session.profile);
    const result = upgradeMask(
      session.profile,
      session.activeMask,
      cards,
      expected,
    );
    if (!result) return session.render(true);
    session.saveProfile(session.profile);
    session.momentTab = "info";
    history.replaceState(session.routeState(), "");
    session.render(true);
    const canvas =
      session.showResult(`<div class="joker-bonus">${shardArt(result.assembled)}
    <b>Ур. ${result.level} · ${result.assembled ? "Джокер +1" : "Обрывок 1 / 2"}</b></div>`);
    revealMask(canvas, session.activeMask, result.level, session.chestChime);
  },
  askJoker(this: GameSession, card: CardDefinition) {
    const session = this;
    syncProfile(session.profile);
    const state = status(session.profile, card);
    if (!session.profile.jokers || !acceptsJoker(card, state))
      return session.render(true);
    const panel = session.screen.querySelector<HTMLElement>(
      ".card-tools .moment-panel,.guide-content",
    )!;
    renderMarkup(panel, jokerPrompt(session.profile, card, state));
    if (session.screen.querySelector<HTMLElement>(".card-guide")!)
      panel.scrollIntoView({ block: "nearest" });
    session.fitTools();
    panel
      .querySelector<HTMLElement>("[data-cancel-wild]")!
      .focus({ preventScroll: true });
  },
  growCard(
    this: GameSession,
    confirmation: DOMStringMap | false | undefined,
    expectedLevel?: number,
  ) {
    const session = this;
    syncProfile(session.profile);
    const card = confirmation
      ? cards.find((c) => c.id === confirmation.confirmWild)!
      : session.activeCard;
    const state = status(session.profile, card);
    if (
      confirmation &&
      (state.level !== Number(confirmation.from) ||
        state.pieces !== Number(confirmation.copies) ||
        session.profile.jokers !== Number(confirmation.balance) ||
        !acceptsJoker(card, state))
    ) {
      session.render(true);
      session.screen.querySelector<HTMLElement>(
        ".card-tools .moment-panel,.guide-content",
      )!.textContent = "Запас изменился. Ничего не списано.";
      return session.fitTools();
    }
    const guide = session.screen.querySelector<HTMLElement>(".upgrade-guide")!;
    if (guide?.hasAttribute("data-upgrade-flight")) return;
    const motion =
      !confirmation &&
      guide &&
      !matchMedia("(prefers-reduced-motion: reduce)").matches;
    const copies =
      motion &&
      guide
        .querySelector<HTMLElement>(".upgrade-resources > div")!
        .getBoundingClientRect();
    const stars =
      motion &&
      document
        .querySelector<HTMLElement>('#player-bar [data-balance="stars"]')!
        .parentElement!.getBoundingClientRect();
    if (
      !upgradeCard(
        session.profile,
        card,
        !!confirmation,
        expectedLevel ?? state.level,
      )
    )
      return session.render(true);
    rememberCardContent(session.profile, card, state.level + 1);
    const lastUpgrade = session.upgradedCards.get(card.id);
    session.upgradedCards.delete(card.id);
    session.upgradedCards.set(
      card.id,
      lastUpgrade || {
        level: state.level,
        pieces: state.pieces,
        need: state.need,
      },
    );
    delete session.profile.chestArrivals?.[card.id];
    session.saveProfile(session.profile);
    if (!motion) return session.finishCardUpgrade(card, state, confirmation);
    guide.dataset.upgradeFlight = "";
    guide.querySelector<HTMLButtonElement>(".upgrade-pay")!.disabled = true;
    const stopPage = session.clean;
    const stopFlight = gatherUpgrade(
      guide,
      card,
      momentArt(card, state.level),
      copies as DOMRect,
      stars as DOMRect,
      () => {
        if (!guide.isConnected) return;
        session.finishCardUpgrade(card, state, false, true);
      },
    );
    session.clean = () => {
      stopFlight();
      stopPage();
    };
  },
  finishCardUpgrade(
    this: GameSession,
    card: CardDefinition,
    state: CardStatus,
    confirmation: DOMStringMap | false | undefined,
    burst = false,
  ) {
    const session = this;
    if (!confirmation) session.momentTab = "info";
    if (session.momentTab !== "info") session.momentTab = "";
    history.replaceState(session.routeState(), "");
    session.render(true);
    const mask = masks.find((m) => m.id === card.group)!;
    const level = state.level + 1;
    const title = `${card.course?.topic || card.title} · Ур. ${level}`;
    const message =
      session.activeCard.id === "wild"
        ? `<button class="joker-link" data-card="${card.id}">${title} ›</button>`
        : `<strong>${title}</strong>`;
    const aspect = card.chapters
      ? 1.5
      : card.group === "moments"
        ? 8 / 7
        : 9 / 7;
    const canvas = session.showResult(
      message,
      confirmation ? 9 / 7 : aspect,
      !!confirmation,
      !confirmation || session.activeCard === card,
    );
    if (confirmation) {
      const paint = card.course
        ? paintCourse
        : card.group === "quiet"
          ? paintQuiet
          : paintTraining;
      castJoker(
        canvas,
        mask,
        maskLevel(session.profile, mask),
        card,
        level,
        paint,
        session.chestChime,
      );
    } else if (card.course) celebrateCourse(canvas, card.id, level);
    else if (card.chapters) animateQuietUpgrade(canvas, card, level);
    else if (card.group === "moments") animateGrowth(canvas, card, level);
    else celebrateTraining(canvas, card.id, level);
    if (burst) {
      const stopBurst = burstUpgrade(
        session.screen.querySelector<HTMLElement>(".guide-portrait")!,
        card.rank,
      );
      const stopPage = session.clean;
      session.clean = () => {
        stopBurst();
        stopPage();
      };
      session.chestChime([494, 587, 659, 784][card.rank]);
      if (card.rank === 3) {
        session.chestChime(988, 0.11);
        session.chestChime(1318, 0.24);
      }
    }
    if (mask && mastery(session.profile, mask, cards).ready) {
      session.screen
        .querySelector<HTMLElement>(".upgrade-result")!
        .insertAdjacentHTML(
          "beforeend",
          `<button class="joker-link" data-mask="${mask.id}">↑ ${mask.title} ›</button>`,
        );
    }
  },
  readNewPractice(this: GameSession, card: CardDefinition, index: number) {
    const session = this;
    if (!session.profile.newCardContent?.[card.id]?.includes(index))
      return false;
    syncProfile(session.profile);
    if (!readCardContent(session.profile, card, index)) return false;
    session.saveProfile(session.profile);
    return true;
  },
  mountGuideLevels(this: GameSession) {
    const session = this;
    const toolbar = session.screen.querySelector<HTMLElement>(".guide-levels")!;
    if (!toolbar) return;
    for (const tile of session.screen.querySelectorAll<HTMLElement>(
      ".phrase-preview",
    )) {
      const row = tile.closest<HTMLElement>(".phrase-level")!;
      row.dataset.levelDetail = tile.dataset.previewLevel!;
      row.hidden = !row.hasAttribute("aria-current");
      tile.dataset.locked = String(row.classList.contains("locked"));
      if (tile.dataset.locked === "true") {
        row
          .querySelector<HTMLElement>("h3")!
          .insertAdjacentHTML(
            "beforeend",
            '<small class="guide-lock-label">Закрыто</small>',
          );
      }
      tile.setAttribute("aria-pressed", "false");
      if (row.hasAttribute("aria-current")) tile.dataset.earned = "";
      tile.querySelector<HTMLElement>("b")!.textContent =
        tile.dataset.previewLevel!;
      toolbar.append(tile);
    }
    const portrait = session.screen.querySelector<HTMLImageElement>(
      ".guide-portrait img",
    )!;
    portrait.dataset.originalArt = portrait.getAttribute("src")!;
    portrait.dataset.originalLevel = portrait.dataset.level!;
  },
  previewCardLevel(this: GameSession, button: HTMLElement) {
    const session = this;
    const guide = session.screen.querySelector<HTMLElement>(".card-guide")!;
    const portrait = guide.querySelector<HTMLElement>(".guide-portrait")!;
    const image = portrait.querySelector<HTMLImageElement>("img")!;
    const next = button.dataset.previewLevel;
    for (const control of guide.querySelectorAll<HTMLButtonElement>(
      ".guide-levels button",
    )) {
      control.setAttribute("aria-pressed", String(control === button));
    }
    for (const row of guide.querySelectorAll<HTMLElement>(
      "[data-level-detail]",
    )) {
      row.hidden = next
        ? row.dataset.levelDetail !== next
        : !row.hasAttribute("aria-current");
      if (!row.hidden && next) {
        const tasks = row.querySelector<HTMLDetailsElement>("details")!;
        if (tasks) tasks.open = true;
      }
    }
    guide.toggleAttribute("data-previewing", Boolean(next));
    // A tap can come before the upgrade animation hands the portrait back.
    if (portrait.querySelector<HTMLCanvasElement>(".card-reveal")!) {
      portrait.querySelector<HTMLCanvasElement>(".card-reveal")!.remove();
      portrait
        .querySelector<HTMLElement>(".live-plant")!
        .getAnimations()
        .forEach((animation) => animation.cancel());
    }
    const level = Number(next || image.dataset.originalLevel);
    if (Number(image.dataset.level) !== level) {
      previewArt(
        image,
        level,
        next
          ? button.querySelector<HTMLImageElement>("img")!.src
          : image.dataset.originalArt!,
      );
    }
    const top =
      button.getBoundingClientRect().top -
      session.screen.getBoundingClientRect().top;
    if (top < 10) button.scrollIntoView({ block: "nearest" });
  },
  leaveGuide(this: GameSession) {
    const session = this;
    if (session.momentTab === "upgrade" && history.state?.openedUpgrade)
      return history.back();
    const scroll = history.state?.guideScroll;
    session.momentTab = "";
    history.replaceState(session.routeState(), "");
    session.render();
    if (session.group === "moments" && scroll != null)
      session.screen.scrollTop = scroll;
    session.screen
      .querySelector<HTMLElement>(".moment-card[aria-expanded]")
      ?.focus({ preventScroll: true });
  },
  foldCard(this: GameSession) {
    const session = this;
    if (session.screen.querySelector<HTMLElement>(".card-guide")!)
      return session.leaveGuide();
    const tile = session.screen.querySelector<HTMLElement>(
      ".moment-card[aria-expanded]",
    )!;
    session.route = "courses";
    session.momentTab = "";
    history.replaceState(session.routeState(), "");
    tile.removeAttribute("aria-expanded");
    session.screen.querySelector<HTMLElement>(".card-tools")!.remove();
    tile.focus({ preventScroll: true });
  },
};
export type CollectionActions = typeof collectionActions;
