import type { PlayerProfile } from "../../game/types";
import { renderMarkup } from "../../shared/ui/markup";
import type { GameSession } from "./GameSession";
import { mountPostcards } from "../../features/postcards/postcard-studio";
import { mountGuideContent } from "../../features/moments/new-card-content";
import { mountFrames } from "../../features/collection/card-frames";
import {
  markArrivals,
  watchArrivals,
} from "../../features/collection/card-arrivals";
import { mountDaily, mountDiary } from "../../features/moments/moment-diary";
import { mountGuideFavorites } from "../../features/moments/moment-favorites";
import { paintTraining } from "../../rendering/cards/training-art";
import { paintCourse } from "../../rendering/cards/course-art";
import { cardGuide } from "../../features/collection/cards";
import { animateCardArt } from "../../rendering/cards/moment-growth";
import { paintQuiet } from "../../rendering/cards/quiet-art";
import {
  currencies,
  marketWindow,
  planDailyLesson,
  localDay,
  saveProfile as persistProfile,
  syncProfile,
  restoreLastSavedProfile,
  visitDay,
  wishes,
  wishesOn,
} from "../../game/player";
import {
  levelRewards,
  levelRewardState,
} from "../../features/adventure/adventure";
import {
  uiIcon,
  prettyCount,
  updateMissionTimers,
} from "../../features/adventure/adventure_ui";
import { runExclusiveProfileAction } from "../../game/profile-store";

export const navigationActions = {
  stopPreview(this: GameSession) {
    const session = this;
    session.previewActor?.stop();
    session.previewActor = undefined;
  },
  navigate(this: GameSession, next: string, filter = "all") {
    const session = this;
    if (!session.routes.has(next) || next === session.route) return;
    const returnToCourse =
      next === "courses" &&
      (session.route === "course" ||
        session.route === "card" ||
        (session.route === "practice" && session.group === "moments"));
    if (next === "courses" && session.route === "course")
      session.group = "courses";
    if (next === "tutorial") session.introStep = 0;
    if (next === "shop") {
      session.shopFrom = session.shopOrigins.includes(session.route)
        ? session.route
        : "home";
      session.shopFilter = filter;
    }
    if (next === "postcard-studio")
      session.postcardFrom = session.route === "album" ? "album" : "home";
    if (next === "chat")
      session.chatFrom = session.route === "home" ? "home" : "profile";
    if (session.route === "welcome")
      history.replaceState(session.routeState(next), "");
    else history.pushState(session.routeState(next), "");
    session.route = next;
    session.render();
    if (returnToCourse)
      session.screen
        .querySelector<HTMLElement>(`[data-card="${session.activeCard.id}"]`)
        ?.scrollIntoView({ block: "nearest" });
    if (session.route === "missions" && session.miraclePending)
      session.showMiracle();
  },
  saveProfile(this: GameSession, player: PlayerProfile) {
    const session = this;
    persistProfile(player);
    session.updatePlayerBar();
  },
  nextLevelPrize(this: GameSession) {
    const session = this;
    return levelRewards.find(
      ({ level }) => levelRewardState(session.profile, level) === "ready",
    );
  },
  levelAction(
    this: GameSession,
    prize: (typeof levelRewards)[number] | undefined,
  ) {
    const session = this;
    const hint = prize ? ", есть награда за " + prize.level + "-й уровень" : "";
    return `data-go="levels" aria-label="Уровень ${session.profile.level}, открыть шкалу наград${hint}"`;
  },
  updatePlayerBar(this: GameSession) {
    const session = this;
    const bar = document.querySelector<HTMLElement>("#player-bar")!;
    bar.hidden = session.route === "home";
    if (bar.hidden) return;
    const interactive =
      session.route !== "welcome" && session.route !== "tutorial";
    const prize = session.nextLevelPrize();
    const level = !interactive
      ? `<span aria-label="Уровень ${session.profile.level}">Ур. ${session.profile.level}</span>`
      : session.route === "levels"
        ? `<button type="button" data-level-jump aria-label="К моему уровню ${session.profile.level}">Ур. ${session.profile.level}</button>`
        : `<button type="button" class="${prize ? "level-prize-ready" : ""}" ${session.levelAction(prize)}>Ур. ${session.profile.level}${prize ? "<small>Получить</small>" : ""}</button>`;
    const balances = Object.entries(currencies).map(([id, { label }]) => {
      const action =
        session.route === "shop"
          ? id === "stars"
            ? 'data-stat="stars"'
            : "data-crystal-info"
          : interactive
            ? `data-go="shop" data-filter="${id}"`
            : "";
      const tag = action ? "button" : "span";
      const mark =
        session.route === "shop" ? (id === "stars" ? "ⓘ" : "+") : "›";
      const value = prettyCount(session.profile[id as "stars" | "crystals"]);
      return `<${tag} ${action} aria-label="${label}: ${value}">${uiIcon(id)}<b data-balance="${id}">${value}</b>${action ? mark : ""}</${tag}>`;
    });
    const amount = (node: Element) =>
      node.querySelector<HTMLElement>("b")?.textContent ?? node.textContent;
    const previous = [...bar.children].map(amount);
    renderMarkup(bar, level + balances.join(""));
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      [...bar.children].forEach((node, i) => {
        if (previous[i] && previous[i] !== amount(node)) {
          node.animate(
            [{}, { scale: "1.1", filter: "brightness(1.7)", offset: 0.36 }, {}],
            { duration: 440 },
          );
        }
      });
    }
  },
  render(this: GameSession, preserveScroll = false) {
    const session = this;
    const scroll = preserveScroll ? session.screen.scrollTop : 0;
    session.clean();
    session.clean = () => {};
    if (
      wishes.some((wish) => wish.id === session.route) &&
      !wishesOn(session.profile, session.day).some(
        (wish) => wish.id === session.route,
      )
    ) {
      session.route = "missions";
      history.replaceState(session.routeState(), "");
    }
    document.querySelector<HTMLMetaElement>(
      'meta[name="theme-color"]',
    )!.content = ["welcome", "tutorial", "dig", "levels"].includes(
      session.route,
    )
      ? "#221830"
      : "#f7f0fb";
    session.updatePlayerBar();
    const previousTab =
      session.tabs.querySelector<HTMLElement>("[aria-current]")?.dataset.go;
    const selected =
      session.route === "wardrobe" || session.route === "card"
        ? "courses"
        : session.route;
    session.tabs.hidden = !session.areas.some(([id]) => id === selected);
    session.caveReturn.hidden =
      !session.tabs.hidden ||
      session.route === "welcome" ||
      session.route === "tutorial";
    renderMarkup(
      session.tabs,
      session.areas
        .map(([id, label]) => {
          const gift =
            id === "dailyshop" && !session.profile.giftDays[session.day];
          return `<button class="tab" type="button" aria-label="${label}" data-go="${id}" ${selected === id ? 'aria-current="page"' : ""}>
      <span class="tab-icon">${uiIcon("nav/" + id)}${gift ? '<i class="shop-dot" aria-hidden="true"></i>' : ""}</span>
      ${selected === id ? label : ""}</button>`;
        })
        .join(""),
    );
    if (
      !session.tabs.hidden &&
      previousTab &&
      previousTab !== selected &&
      !matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      const current =
        session.tabs.querySelector<HTMLElement>("[aria-current]")!;
      const from =
        session.tabs.querySelector<HTMLElement>(`[data-go="${previousTab}"]`)!
          .offsetLeft - current.offsetLeft;
      current.style.setProperty("--from-tab", `${from}px`);
      current.classList.add("arriving");
      session.screen.animate([{ opacity: 0.7 }, { opacity: 1 }], {
        duration: 210,
        easing: "ease-out",
      });
    }
    switch (session.route) {
      case "welcome":
        session.welcome();
        break;
      case "tutorial":
        session.intro(true);
        break;
      case "home":
        session.home();
        break;
      case "affirmation":
        session.affirmation();
        break;
      case "lesson":
        session.lessonPage();
        break;
      case "read":
        session.lessonPage(false);
        break;
      case "trail":
      case "dig":
      case "missions":
        session.refreshAdventure();
        break;
      case "treat":
        session.care();
        break;
      case "wash":
        session.wash();
        break;
      case "music":
        session.musicWish();
        break;
      case "gratitude":
        session.gratitudePage();
        break;
      case "postcard":
        session.postcardPage();
        break;
      case "wardrobe":
        session.wardrobe(!preserveScroll);
        break;
      case "story":
        session.storyPage();
        break;
      case "profile":
        session.profilePage();
        break;
      case "levels":
        session.renderLevels();
        break;
      case "shop":
        session.shop();
        break;
      case "dailyshop":
        session.dailyShop();
        break;
      case "chat":
        session.chatPage();
        break;
      case "courses":
        session.courses();
        break;
      case "card":
        if (session.momentTab === "info" || session.momentTab === "upgrade") {
          renderMarkup(
            session.screen,
            cardGuide(
              session.profile,
              session.activeCard,
              session.day,
              session.activeMask,
              session.momentTab === "upgrade"
                ? "upgrade"
                : history.state?.guideTab,
            ),
          );
          session.mountGuideLevels();
          if (session.activeCard.group === "moments")
            mountGuideFavorites(
              session.screen,
              session.activeCard,
              session.profile,
              session.saveProfile,
            );
          if (session.screen.querySelector<HTMLElement>(".guide-levels")!)
            mountGuideContent(
              session.screen.querySelector<HTMLElement>(".card-guide")!,
              session.activeCard,
              session.profile,
            );
          mountFrames(session.screen);
        } else {
          session.courses();
          session.showTools();
        }
        break;
      case "practice":
        session.practicePage();
        break;
      case "course":
        session.coursePage();
        break;
      case "moment-diary":
        session.clean = mountDiary(
          session.screen,
          () => session.navigate("courses"),
          session.profile,
          session.saveProfile,
          session.diaryArrival,
        );
        mountDaily(
          session.screen.querySelector<HTMLElement>("[data-daily-host]")!,
          session.profile,
          session.openDayQuestion,
        );
        session.diaryArrival = undefined;
        break;
      case "album":
        session.albumPage();
        break;
      case "postcard-studio":
        session.clean = mountPostcards(
          session.screen,
          session.profile,
          () => session.navigate(session.postcardFrom),
          () => session.navigate("album"),
          session.updateAlbumProfile,
          session.postcardFrom === "album",
        );
        break;
    }
    if (session.practiceEntry) {
      session.practiceEntry = false;
      session.mountPracticeEntry();
    }
    markArrivals(session.profile);
    if (session.screen.querySelector<HTMLElement>("[data-illustration]")!) {
      const stopPage = session.clean;
      const stopArt = animateCardArt(
        session.screen,
        session.dialog,
        paintQuiet,
        paintCourse,
        paintTraining,
      );
      const stopArrivals = watchArrivals(
        session.screen,
        session.dialog,
        session.profile,
        session.route === "courses" && !preserveScroll,
        session.chestChime,
        session.upgradedCards,
      );
      session.clean = () => {
        stopArrivals();
        stopArt();
        stopPage();
      };
    }
    session.screen.scrollTop = scroll;
    if (session.route === "levels" && !preserveScroll)
      session.jumpToLevel(false, true);
    if (
      session.route === "card" &&
      !preserveScroll &&
      !session.screen.querySelector<HTMLElement>(".card-guide")!
    ) {
      if (session.group === "moments")
        session.screen
          .querySelector<HTMLElement>(".moment-card[aria-expanded]")
          ?.scrollIntoView({ block: "nearest" });
      session.fitTools();
    }
    if (session.route === "courses" && session.group === "joker" && !scroll) {
      const grid = session.screen.querySelector<HTMLElement>(".joker-grid")!;
      const nav = session.screen.querySelector<HTMLElement>(".deck-groups")!;
      const overflow =
        grid.getBoundingClientRect().bottom -
        session.tabs.getBoundingClientRect().top +
        8;
      session.screen.scrollTop = Math.max(
        0,
        Math.min(
          overflow,
          nav.getBoundingClientRect().top -
            session.screen.getBoundingClientRect().top,
        ),
      );
    }
  },
  updateDay(this: GameSession) {
    const session = this;
    const newDay = localDay();
    if (newDay === session.day) return;
    session.day = newDay;
    session.lastWish = "";
    session.miraclePending = false;
    if (session.entered) {
      visitDay(session.profile, session.day);
      planDailyLesson(session.profile, session.day);
      session.saveProfile(session.profile);
    }
    if (wishes.some((wish) => wish.id === session.route))
      session.navigate("missions");
    else if (
      [
        "home",
        "profile",
        "courses",
        "course",
        "album",
        "story",
        "trail",
        "missions",
        "dig",
      ].includes(session.route)
    )
      session.render(true);
    else if (session.route === "shop" || session.route === "dailyshop") {
      if (session.route === "dailyshop" && session.dialog.open)
        session.dialog.close();
      session.refreshShop();
    }
  },
  updateDaySafely(this: GameSession) {
    const session = this;
    if (localDay() === session.day) return;
    const previousDay = session.day;
    void runExclusiveProfileAction(
      () => syncProfile(session.profile),
      () => {
        if (!session.stopped) session.updateDay();
      },
    ).catch(() => {
      if (session.stopped) return;
      session.day = previousDay;
      try {
        restoreLastSavedProfile(session.profile);
        session.render(true);
        session.showDialog(
          "Изменения не сохранены",
          "<p>Попробуйте ещё раз. Предыдущий прогресс сохранён.</p>",
        );
      } catch {
        session.showDialog(
          "Изменения не сохранены",
          "<p>Проверьте доступ браузера к хранилищу.</p>",
        );
      }
    });
  },
  updateMarket(this: GameSession) {
    const session = this;
    if (session.route === "missions") updateMissionTimers(session.screen);
    if (session.route !== "dailyshop") return;
    const now = Date.now();
    if (marketWindow(now) !== session.shownMarketWindow) {
      if (
        session.dialog.querySelector<HTMLElement>("[data-market-window]")! &&
        session.dialog.open
      )
        session.dialog.close();
      session.refreshShop();
    } else {
      const remaining = session.timerText(now);
      session.screen.querySelector<HTMLElement>(
        "[data-market-countdown]",
      )!.textContent = remaining;
      const quote = session.dialog.querySelector<HTMLElement>(
        "[data-market-quote-time]",
      )!;
      if (quote) quote.textContent = remaining;
    }
  },
};
export type NavigationActions = typeof navigationActions;
