import type {
  CardDefinition,
  LessonDefinition,
  LessonProgress,
  LessonResult,
  CourseDefinition,
} from "../../game/types";
import { renderMarkup } from "../../shared/ui/markup";
import type { GameSession } from "../../app/session/GameSession";
import { unlockPracticeTrophy } from "../album/practice-trophy";
import {
  awardPracticeMedal,
  earnedPracticeMedals,
} from "../album/practice-medals";
import { playPracticeLevel } from "./practice-level-play";
import {
  recordPractice,
  nextPractice,
  mountPracticeReward,
} from "./practice-completion";
import { welcomeToPractice } from "./new-card-content";
import {
  exercises as courseExercises,
  exerciseTitles,
} from "../../content/courses/course-practices";
import { animateOasis } from "../../rendering/cards/oasis-land";
import { mountPhraseFavorite } from "./moment-favorites";
import { grantTraining, oasisCount } from "./training";
import { dayStage } from "./day-stage";
import {
  coursePortrait,
  completeExercise,
  lessonCopies,
  revealCourse,
} from "../courses/course-ui";
import { cards, status } from "../collection/cards";
import { practice } from "./practice";
import { quietPlayer } from "../quiet/quiet-player";
import { saveQuietPosition } from "../quiet/quiet";
import {
  momentImage,
  momentProgram,
  dailyMoment,
  momentLevel,
  momentPhrase,
  momentMax,
  grantMomentCopy,
} from "./moments";
import { sparkle } from "../../rendering/shared/effects";
import {
  allWishes,
  courses as courseCatalog,
  finishWish,
  gradeLesson,
  passedLesson,
  hasDoubleStars,
  lessonOn,
  lessonState,
  lessons,
  courseAvailable,
  lessonAvailable,
  localDay,
  maskOn,
  memories,
  sprite,
  syncProfile,
  toAsset,
  wishCount,
  wishesOn,
} from "../../game/player";
import { mountBurrow } from "../../rendering/cave/scene";
import { meerkatArt } from "../../rendering/character/meerkat";
import {
  dailyCrownGoal,
  earnedCrowns,
  stepsOn,
  wishCrowns,
} from "../adventure/adventure";
import {
  uiIcon,
  crownArt,
  crownBadge,
  missionActivities,
  missionsView,
  updateMissionSteps,
  updateMissionTimers,
} from "../adventure/adventure_ui";
export const practicesActions = {
  missionPage(this: GameSession) {
    const session = this;
    const mask = maskOn(session.profile, session.day);
    const count = wishCount(mask);
    const allDone = mask === allWishes;
    const daily = wishesOn(session.profile, session.day);
    const words = allDone
      ? "Ура, всё выполнено!"
      : count
        ? (session.wishReplies[session.lastWish] ??
          "Ура, ещё одна хотелка выполнена!")
        : "Выбирай, с какой хотелки начнём.";
    const dailyWishes = `<section class="mission-wishes ${allDone ? "wishes-complete" : ""}"><h2>Хотелки дня</h2>
    ${hasDoubleStars(session.profile, session.day) ? '<p class="note">✦ Сегодня звёзды ×2</p>' : ""}
    <div class="mission-tasks">${daily
      .map((wish) => {
        const done = (mask & wish.bit) !== 0;
        const water = wish.bit === 2;
        const hint = water
          ? done
            ? "Позитивная психология"
            : "Выполни упражнение из «Позитивной психологии»"
          : wish.id === "lesson"
            ? lessonOn(session.profile, session.day).title
            : wish.hint;
        return `<article class="mission-task mission-wish ${done ? "is-done" : ""}" data-wish="${wish.id}" data-crown-task="wish-${wish.bit}">
        <span class="mission-wish-art task-icon-art">${water ? '<img src="./assets/cave_oasis.svg" alt="">' : uiIcon({ affirmation: "faith", gratitude: "happiness", lesson: "courses" }[wish.id] ?? wish.id)}</span>
        <div><h3>${wish.title}</h3><small>${hint}</small> ${crownBadge(wishCrowns[wish.bit as keyof typeof wishCrowns])}</div>
        ${done ? '<span class="mission-claimed" aria-label="Выполнено">✓</span>' : water ? '<button data-group="positive">К упражнениям</button>' : `<button type="button" data-go="${wish.id}" aria-label="Выполнить · ${wish.title}">Выполнить</button>`}
      </article>`;
      })
      .join("")}${missionActivities(session.profile, session.day)}</div>
    <div class="wish-mascot" aria-live="polite">
      ${session.speech(words, "list-speech")}
      <img src="${sprite(session.profile.outfit, count ? "happy" : "calm")}" alt="Сурикат">
    </div>
    ${allDone ? '<div class="wish-farewell"><button class="primary wide return-home" type="button" data-go="home" data-celebrate>Назад в пещеру</button><p class="bonus-caption">Завтра награды в звёздах ×2</p><button class="secondary wide" type="button" data-go="dig">На раскопки</button></div>' : ""}
  </section>`;
    renderMarkup(
      session.screen,
      missionsView(session.profile, session.day, dailyWishes),
    );
    updateMissionTimers(session.screen);
    updateMissionSteps(session.screen, stepsOn(session.profile, session.day));
  },
  animateTaskCrowns(this: GameSession) {
    const session = this;
    if (session.crownAnimationDay !== session.day) {
      session.crownAnimationDay = session.day;
      session.seenCrowns.clear();
    }
    const earned = earnedCrowns(session.profile, session.day);
    const fresh = earned.filter(({ id }) => !session.seenCrowns.has(id));
    for (const { id } of fresh) session.seenCrowns.add(id);
    if (!fresh.length || matchMedia("(prefers-reduced-motion: reduce)").matches)
      return;
    const gained = fresh.reduce((sum, task) => sum + task.crowns, 0);
    const today = earned.reduce((sum, task) => sum + task.crowns, 0);
    const delta =
      Math.min(dailyCrownGoal, today) -
      Math.min(dailyCrownGoal, today - gained);
    const frame = session.screen.getBoundingClientRect();
    const targets = [
      ...session.screen.querySelectorAll<HTMLElement>("[data-crown-target]"),
    ];
    for (const target of targets) {
      const meter =
        target.parentElement!.querySelector<HTMLElement>("[role=progressbar]")!;
      const value = Number(meter.getAttribute("aria-valuenow"));
      const max = Number(meter.getAttribute("aria-valuemax"));
      const number = target.querySelector<HTMLElement>(
        ":scope > span:last-child",
      )!;
      (meter.firstElementChild as HTMLElement).style.width =
        `${((value - delta) / max) * 100}%`;
      number.textContent = `${value - delta}/${max}`;
      const bounds = target.firstElementChild!.getBoundingClientRect();
      const destX = bounds.x + bounds.width / 2;
      const destY = Math.max(frame.top + 26, bounds.y + bounds.height / 2);
      fresh.forEach((task, index) => {
        const badge = session.screen
          .querySelector<HTMLElement>(
            `[data-crown-task="${task.id}"] .task-crowns`,
          )!
          .getBoundingClientRect();
        const fromX = badge.x + badge.width / 2;
        const fromY = Math.min(
          frame.bottom - 24,
          Math.max(frame.top + 38, badge.y + badge.height / 2),
        );
        const flight = document.createElement("span");
        flight.className = "flying-crown";
        flight.setAttribute("aria-hidden", "true");
        renderMarkup(flight, crownArt);
        flight.style.left = `${fromX}px`;
        flight.style.top = `${fromY}px`;
        document.querySelector<HTMLElement>("#app")!.append(flight);
        const motion = flight.animate(
          [
            { transform: "translate(-50%, -50%) scale(.6)", opacity: 0 },
            {
              transform: "translate(-50%, -80%) scale(1.25)",
              opacity: 1,
              offset: 0.19,
            },
            {
              transform: `translate(calc(-50% + ${destX - fromX}px), calc(-50% + ${destY - fromY}px)) scale(.45)`,
              opacity: 0.2,
            },
          ],
          {
            duration: 640,
            delay: index * 85,
            easing: "cubic-bezier(.22,.58,.3,1)",
            fill: "both",
          },
        );
        motion.finished.then(
          () => flight.remove(),
          () => flight.remove(),
        );
      });
      session.delay(
        () => {
          if (!target.isConnected) return;
          (meter.firstElementChild as HTMLElement).style.width =
            `${(value / max) * 100}%`;
          number.textContent = `${value}/${max}`;
          target.classList.add("crown-arrival");
          sparkle(target.firstElementChild, "#ffae25", 46);
        },
        600 + (fresh.length - 1) * 85,
      );
    }
  },
  currentDailyMoment(this: GameSession) {
    const session = this;
    const preferred = dailyMoment(session.day);
    return momentLevel(session.profile, preferred) < momentMax
      ? preferred
      : (cards.find(
          (card) =>
            card.group === "moments" &&
            momentLevel(session.profile, card) < momentMax,
        )! ?? preferred);
  },
  affirmation(this: GameSession) {
    const session = this;
    const card = session.currentDailyMoment();
    const done = Boolean(maskOn(session.profile, session.day) & 1);
    renderMarkup(
      session.screen,
      `<section class="page task-page">${done ? "" : session.back("missions", "К хотелкам")}<h1>Аффирмация дня</h1>
    <div class="room stage ${done ? "stage-finished" : ""}">${session.roomMarkup(
      done ? "happy" : "calm",
      done
        ? session.speech(session.wishReplies.affirmation, "stage-reply")
        : `<div class="speech stage-reply"><strong>${session.escapeHtml(session.profile.petName)}</strong>
      <p>«${session.escapeHtml(momentPhrase(card, momentLevel(session.profile, card), session.day))}»</p><small>Повтори за мной вслух или про себя.</small></div>`,
    )}</div>
    ${done ? session.finishFooter() : '<button class="primary wide" type="button" data-finish="affirmation">Я повторил(а)</button>'}
  </section>`,
    );
    if (!done)
      session.readNewPractice(
        card,
        Math.abs(session.day) % (momentLevel(session.profile, card) * 6),
      );
    if (!done)
      mountPhraseFavorite(
        session.screen.querySelector<HTMLElement>(".stage-reply p")!,
        card,
        session.profile,
        session.saveProfile,
      );
    session.clean = mountBurrow(
      session.screen.querySelector<HTMLElement>(".room")!,
      session.profile,
      done ? "happy" : "calm",
      { greet: true, celebrate: done },
    );
  },
  gratitudePage(this: GameSession) {
    const session = this;
    const done = Boolean(maskOn(session.profile, session.day) & 4);
    renderMarkup(
      session.screen,
      `<section class="page task-page">${done ? "" : session.back("missions", "К хотелкам")}<h1>Момент дня</h1>
    <div class="room stage ${done ? "stage-finished" : ""}">${session.roomMarkup(done ? "happy" : "calm", session.speech(done ? session.wishReplies.gratitude : "Вспомни одну приятную мелочь за сегодня. Может, вкусный завтрак или тёплый свет в окне?", "stage-reply"))}</div>
    ${done ? session.finishFooter() : '<button class="primary wide" type="button" data-finish="gratitude">Я вспомнил(а)</button>'}</section>`,
    );
    session.clean = mountBurrow(
      session.screen.querySelector<HTMLElement>(".room")!,
      session.profile,
      done ? "happy" : "calm",
      { greet: true, celebrate: done },
    );
  },
  musicWish(this: GameSession) {
    const session = this;
    const done = Boolean(maskOn(session.profile, session.day) & 2);
    renderMarkup(
      session.screen,
      `<section class="page task-page">${done ? "" : session.back("missions", "К хотелкам")}<h1>Музыка с сурикатом</h1>
    <div class="music-wish stage ${done ? "stage-finished" : ""}">
      <span class="music-notes" aria-hidden="true">♪ <i>♫</i> ♪</span>
      <div class="stage-pet ${done ? "happy" : ""}">${meerkatArt(session.profile.outfit, done ? "happy" : "sitting")}</div>
      <img class="music-box" src="${toAsset("den_musicbox.png")}" alt="">
      ${done ? session.speech(session.wishReplies.music, "stage-reply") : ""}
    </div>
    ${
      done
        ? session.finishFooter()
        : `<p class="muted music-caption">Послушай короткую мелодию вместе с сурикатом.</p>
      <audio preload="metadata" src="${toAsset("wish_music.wav")}"></audio>
      <div class="stage-progress" role="progressbar" aria-label="Мелодия" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><span style="width:0%"></span></div>
      <button class="primary wide" type="button" data-listen>▶ Включить мелодию</button>
      <p class="music-note" role="status"></p>`
    }</section>`,
    );
    const stage = session.screen.querySelector<HTMLElement>(".music-wish")!;
    const pet = session.taskMeerkat({
      action: done ? "hop" : "",
      mood: done ? "happy" : "calm",
      sit: done ? 0 : 0.8,
      direction: () => -1,
      rest: () => (stage.classList.contains("is-playing") ? "listen" : ""),
    });
    if (done) return;
    const audio = session.screen.querySelector<HTMLMediaElement>("audio")!;
    const play = session.screen.querySelector<HTMLElement>("[data-listen]")!;
    const progress =
      session.screen.querySelector<HTMLElement>(".stage-progress")!;
    const note = session.screen.querySelector<HTMLElement>(".music-note")!;
    play.addEventListener("click", async () => {
      if (!audio.paused) {
        audio.pause();
        return;
      }
      note.textContent = "";
      try {
        await audio.play();
      } catch {
        if (audio.isConnected)
          note.textContent =
            "Мелодия пока недоступна. Попробуй включить её ещё раз.";
      }
    });
    audio.addEventListener("play", () => {
      stage.classList.add("is-playing");
      play.textContent = "Пауза";
    });
    audio.addEventListener("pause", () => {
      stage.classList.remove("is-playing");
      play.textContent = "▶ Продолжить мелодию";
    });
    audio.addEventListener("timeupdate", () => {
      if (!audio.duration) return;
      const value = Math.round((audio.currentTime / audio.duration) * 100);
      progress.setAttribute("aria-valuenow", String(value));
      (progress.firstElementChild as HTMLElement).style.width = `${value}%`;
    });
    audio.addEventListener("ended", () => session.mark("music"), {
      once: true,
    });
    session.clean = () => {
      audio.pause();
      pet.stop();
    };
  },
  momentPractice(this: GameSession) {
    const session = this;
    const card = session.activeCard;
    const level = momentLevel(session.profile, card);
    const selected =
      Number.isInteger(session.episode) &&
      session.episode >= 1 &&
      session.episode <= level
        ? session.episode
        : 0;
    const phrases = momentProgram(card, level);
    const start = selected ? (selected - 1) * 6 : 0;
    const count = selected ? 6 : phrases.length;
    let index =
      Number.isInteger(session.phraseIndex) &&
      session.phraseIndex >= start &&
      session.phraseIndex < start + count
        ? session.phraseIndex
        : start + (Math.abs(session.day) % count);
    const phrase = () => phrases[index];
    if (session.readNewPractice(card, index)) session.practiceEntry = true;
    renderMarkup(
      session.screen,
      `<section class="page courses deck moment-detail moment-practice" data-rarity="${card.theme}">
    <button class="deck-back" type="button" data-go="card">‹ К карте</button>
    <div class="moment-hero">${momentImage(card, selected || level)}</div>
    <div class="moment-heading"><h1>${card.title}</h1>${selected ? `<small>Уровень ${selected}</small>` : ""}</div>
    <div class="moment-panel">
      <blockquote aria-live="polite">«${session.escapeHtml(phrase())}»</blockquote>
      <p>Повтори фразу вслух или про себя.</p>
      <button class="primary wide moment-action" type="button" data-begin>Я повторил(а)</button>
      <button class="secondary wide" type="button" data-next-moment>Другая фраза</button>
    </div>
  </section>`,
    );
    const quote = session.screen.querySelector<HTMLElement>("blockquote")!;
    mountPhraseFavorite(quote, card, session.profile, session.saveProfile);
    session.screen.querySelector<HTMLElement>("[data-next-moment]")!.onclick =
      () => {
        index = start + ((index - start + 1) % count);
        session.phraseIndex = index;
        history.replaceState(session.routeState(), "");
        session.readNewPractice(card, index);
        quote.textContent = `«${phrase()}»`;
        mountPhraseFavorite(quote, card, session.profile, session.saveProfile);
      };
    session.screen.querySelector<HTMLElement>("[data-begin]")!.onclick = () => {
      if (localDay() !== session.day) session.updateDay();
      syncProfile(session.profile);
      recordPractice(session.profile, card, index);
      const granted = grantMomentCopy(session.profile, card, session.day);
      session.saveProfile(session.profile);
      session.showPracticeResult(card, index, Number(granted));
    };
  },
  finishPositive(this: GameSession, card: CardDefinition, index: number) {
    const session = this;
    session.updateDay();
    syncProfile(session.profile);
    const before = oasisCount(session.profile);
    const bonus = grantTraining(session.profile, card, session.day, index);
    const count = oasisCount(session.profile);
    const reward = finishWish(session.profile, session.day, "positive");
    if (reward) session.lastWish = reward.id;
    const previous = session.profile.memoryKeys;
    session.saveProfile(session.profile);
    const memory = memories.find(
      (item) =>
        session.profile.memoryKeys.includes(item.id) &&
        !previous.includes(item.id),
    );
    const title =
      count === before
        ? "Упражнение повторено"
        : count === 168
          ? "Оазис расцвёл!"
          : count === 1
            ? "Первая капля!"
            : "Ещё одна капля!";
    if (reward?.miracle) session.miraclePending = true;
    session.showPracticeResult(
      card,
      index,
      bonus,
      title,
      `<canvas class="oasis-result" width="840" height="224" aria-hidden="true"></canvas>
    <p>Пустынный оазис · ${count} из 168</p>${reward ? session.rewardMarkup(reward, memory) : ""}`,
    );
    const stop = animateOasis(
      session.dialog.querySelector<HTMLCanvasElement>(".oasis-result")!,
      count,
      count > before,
    );
    session.dialog.addEventListener("close", stop, { once: true });
  },
  openNextPractice(
    this: GameSession,
    { card, index }: { card: CardDefinition; index: number },
  ) {
    const session = this;
    session.activeCard = card;
    session.setCardGroup(card);
    session.momentTab = "info";
    session.practiceEntry = true;
    if (card.group === "moments") {
      session.phraseIndex = index;
      session.episode = Math.floor(index / 6) + 1;
    } else if (card.tasks || card.course || card.chapters)
      session.episode = index;
    else session.episode = index - 1;
    if (session.route === "practice") {
      history.replaceState(session.routeState(), "");
      session.render();
    } else session.navigate("practice");
  },
  practiceCompletion(
    this: GameSession,
    host: HTMLElement,
    card: CardDefinition,
    index: number,
    bonus: number,
    selectNext: (next: { card: CardDefinition; index: number }) => void,
    mastered = false,
  ) {
    const session = this;
    const others = cards.filter(
      (other) =>
        other !== card &&
        other.group === card.group &&
        Boolean(other.tasks) === Boolean(card.tasks) &&
        !status(session.profile, other).locked,
    );
    const next = nextPractice(session.profile, card, others);
    const stop = mountPracticeReward(
      host,
      session.profile,
      card,
      index,
      status(session.profile, card),
      bonus,
      mastered,
    );
    if (next) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "secondary wide practice-completion-next";
      button.textContent =
        card.group === "moments"
          ? "Следующая новая фраза ›"
          : "Следующее новое задание ›";
      button.onclick = () => selectNext(next);
      host.append(button);
    }
    return stop;
  },
  showPracticeResult(
    this: GameSession,
    card: CardDefinition,
    index: number,
    bonus: number,
    title = "Практика завершена!",
    extra = "",
    mastered = false,
    trophy = false,
  ) {
    const session = this;
    let continued = false;
    session.showDialog(
      title,
      `<div class="practice-completion"></div>${extra}`,
      "К карте",
      () => {
        if (
          !continued &&
          session.activeCard === card &&
          ["practice", "wash", "treat"].includes(session.route)
        ) {
          session.navigate("card");
          if (trophy && !session.dialog.hasAttribute("data-open-trophy"))
            session.showPracticeTrophy();
        }
      },
    );
    const stop = session.practiceCompletion(
      session.dialog.querySelector<HTMLElement>(".practice-completion")!,
      card,
      index,
      bonus,
      (next) => {
        continued = true;
        session.dialog.close();
        session.openNextPractice(next);
      },
      mastered,
    );
    if (mastered) {
      const heading = session.dialog.querySelector<HTMLElement>("h2")!;
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
      session.dialog.scrollTop = 0;
      session.deliverPracticeMedal(session.activeCard, () => {
        continued = true;
      });
      if (trophy)
        session.dialog
          .querySelector<HTMLElement>("[data-medal-destination]")!
          .insertAdjacentHTML(
            "afterend",
            '<button class="primary wide" type="button" data-practice-trophy>Вручается кубок ›</button>',
          );
    }
    session.dialog.addEventListener("close", stop, { once: true });
  },
  mountPracticeEntry(this: GameSession) {
    const session = this;
    const stop = welcomeToPractice(
      session.screen,
      session.profile,
      session.activeCard,
    );
    const stopPage = session.clean;
    session.clean = () => {
      stop();
      stopPage();
    };
  },
  courseExercisePage(this: GameSession, card: CardDefinition, level: number) {
    const session = this;
    const task = courseExercises[card.id][level - 1];
    renderMarkup(
      session.screen,
      `<section class="page courses deck moment-detail" data-rarity="${card.theme}">
    <button class="deck-back" data-go="card">‹ К карте</button>
    <div class="moment-heading"><h1>${session.escapeHtml(exerciseTitles[card.id][level - 1])}</h1></div>
    <div class="moment-panel"><p>${session.escapeHtml(task)}</p>
      <button class="primary wide" data-finish-course-practice>Выполнено</button></div></section>`,
    );
    session.screen.querySelector<HTMLElement>(
      "[data-finish-course-practice]",
    )!.onclick = () => {
      syncProfile(session.profile);
      const bonus = completeExercise(session.profile, card, level);
      session.saveProfile(session.profile);
      session.showPracticeResult(card, level, bonus);
    };
  },
  practicePage(this: GameSession) {
    const session = this;
    if (session.activeCard.course) {
      const { level, locked } = status(session.profile, session.activeCard);
      if (locked) return session.navigate("card");
      const selected = Math.max(
        1,
        Math.min(level, Number(session.episode) || 1),
      );
      if (session.readNewPractice(session.activeCard, selected))
        session.practiceEntry = true;
      return session.courseExercisePage(session.activeCard, selected);
    }
    if (session.activeCard.tasks) {
      const card = session.activeCard;
      const index =
        Number.isInteger(session.episode) &&
        session.episode >= 0 &&
        session.episode < momentLevel(session.profile, card) * 6
          ? session.episode
          : 0;
      if (session.readNewPractice(card, index)) session.practiceEntry = true;
      if (card.group === "positive") {
        session.clean = dayStage(
          session.screen,
          session.profile,
          card,
          index,
          () => session.finishPositive(card, index),
        );
        return;
      }
      session.clean = dayStage(
        session.screen,
        session.profile,
        card,
        index,
        (_note, key) => {
          syncProfile(session.profile);
          const bonus = grantTraining(session.profile, card, localDay(), index);
          const reward = finishWish(session.profile, localDay(), "gratitude");
          if (reward?.miracle) session.miraclePending = true;
          session.saveProfile(session.profile);
          const count = session.profile.sunlight![card.id].length;
          session.diaryArrival = {
            key: key!,
            receipt: `<p>В дневнике · ${card.title} · ${count} из 42</p><div class="practice-completion"></div>${reward ? session.rewardMarkup(reward) : ""}`,
            mount: (host: HTMLElement) =>
              session.practiceCompletion(
                host.querySelector<HTMLElement>(".practice-completion")!,
                card,
                index,
                bonus,
                session.openNextPractice,
              ),
          };
          session.navigate("moment-diary");
        },
      );
      return;
    }
    if (session.activeCard.group === "quiet") {
      const card = session.activeCard;
      const index =
        Number.isInteger(session.episode) &&
        session.episode >= 0 &&
        session.episode < 14 &&
        session.episode % 7 < momentLevel(session.profile, card)
          ? session.episode
          : 0;
      if (session.readNewPractice(card, index)) session.practiceEntry = true;
      session.clean = quietPlayer(
        session.screen,
        session.profile,
        card as CardDefinition & { index: number },
        index,
        (position, done, elapsed) => {
          syncProfile(session.profile);
          const granted = saveQuietPosition(
            session.profile,
            card,
            index,
            position,
            localDay(),
            done,
            elapsed,
          );
          session.saveProfile(session.profile);
          if (done) session.showPracticeResult(card, index, Number(granted));
          return granted;
        },
      );
      return;
    }
    if (session.activeCard.group === "moments") return session.momentPractice();
    const level = status(session.profile, session.activeCard).level;
    const selected =
      Number.isInteger(session.episode) &&
      session.episode >= 0 &&
      session.episode < level
        ? session.episode + 1
        : level;
    if (session.readNewPractice(session.activeCard, selected))
      session.practiceEntry = true;
    session.clean = playPracticeLevel(
      session.screen,
      session.profile,
      session.activeCard,
      selected,
      () => session.finishPractice(selected),
      () => {
        session.clean();
        session.clean = practice(
          session.screen,
          session.activeCard,
          selected,
          session.day,
          () => session.finishPractice(selected),
        );
      },
    );
  },
  coursePage(this: GameSession) {
    const session = this;
    const course =
      courseCatalog.find((entry) => entry.id === session.courseId) ??
      courseCatalog[0];
    session.activeCard = cards.find((card) => card.id === course.id)!;
    if (!courseAvailable(session.profile, course)) {
      session.setCardGroup(session.activeCard);
      session.momentTab = "info";
      session.route = "card";
      history.replaceState(session.routeState(), "");
      return session.render();
    }
    const completed = course.lessons.filter((item) =>
      passedLesson(session.profile, item),
    ).length;
    const current = lessonOn(session.profile, session.day).id;
    renderMarkup(
      session.screen,
      `<section class="page courses mentor-list">${session.back("courses", "К курсам")}
    ${coursePortrait(session.profile, course)}
    <h1>${course.title}</h1><p class="muted">${course.intro}</p>
    <button class="secondary wide" data-card="${course.id}">К карте · Ур. ${momentLevel(session.profile, course)}</button>
    <div class="course-meter"><p>Пройдено ${completed} из ${course.lessons.length}</p>${session.progressBar(completed, course.lessons.length)}</div>
    <h2 class="course-lessons-title">Уроки</h2>
    <div class="course-list">${course.lessons
      .map((item, index) => {
        const { stage, result } = lessonState(session.profile, item);
        const step = session.lessonSteps.find(([id]) => id === stage)?.[1];
        const available = lessonAvailable(session.profile, item);
        const status = result?.passed
          ? "Пройден"
          : result
            ? "Повторить"
            : !available
              ? "После предыдущего урока"
              : stage === "video"
                ? "Начать"
                : `Продолжить · ${step}`;
        return `<button class="course-card ${result?.passed ? "lesson-completed" : ""} ${available ? "" : "lesson-locked"}" type="button" data-read="${item.id}" ${available ? "" : "disabled"}>
        <span class="course-index" aria-hidden="true">${result?.passed ? "✓" : available ? index + 1 : uiIcon("lock")}</span>
        <span class="course-card-copy"><strong>${item.title}</strong>
          <small>${status}${result ? ` · ${result.score} из ${item.questions.length}` : ""}</small>
          ${item.id === current ? '<small class="course-today">Сегодня в хотелках</small>' : ""}</span>
        <span aria-hidden="true">›</span>
      </button>`;
      })
      .join("")}</div>
  </section>`,
    );
  },
  lessonQuiz(
    this: GameSession,
    item: LessonDefinition,
    progress: LessonProgress,
  ) {
    const session = this;
    const answered = progress.draft.filter((answer) => answer != null).length;
    return `<form id="lesson-quiz" autocomplete="off"><div class="lesson-section-header"><h2>Проверь себя</h2>
      <p id="quiz-count" aria-live="polite">${answered} из ${item.questions.length}</p></div>
    <p class="muted">${item.questions.length === 1 ? "Выбери один ответ. Если ошибёшься, попробуй ещё раз." : "У каждого вопроса один правильный ответ."}</p>
    ${item.questions
      .map(
        (question, index) => `<fieldset class="quiz-question">
      <legend>${index + 1}. ${question.prompt}</legend>
      ${question.choices
        .map(
          (choice, option) => `<label class="quiz-choice">
        <input type="radio" name="question-${index}" data-question="${index}" value="${option}" ${progress.draft[index] === option ? "checked" : ""}>
        <span>${choice}</span></label>`,
        )
        .join("")}
    </fieldset>`,
      )
      .join("")}
    <button class="primary wide" type="submit" ${answered < item.questions.length ? "disabled" : ""}>Проверить ответы</button>
    ${progress.result ? session.lessonAction("result", "Последний результат", true) : ""}
  </form>`;
  },
  lessonResults(
    this: GameSession,
    item: LessonDefinition,
    result: LessonResult,
    daily: boolean,
    course: CourseDefinition,
  ) {
    const session = this;
    const next = course.lessons[course.lessons.indexOf(item) + 1];
    const unlocked = courseCatalog.filter((c) =>
      c.requires?.includes(course.id),
    );
    const done = Boolean(maskOn(session.profile, session.day) & 8);
    return `<section class="lesson-score"><div><h2>Результат теста</h2><p>${!result.passed ? "Попробуй ещё раз, чтобы открыть следующий шаг." : daily && !done ? "Ответь на вопросы ещё раз, чтобы засчитать сегодняшнюю хотелку." : "Результат сохранён"}</p></div>
    <strong>${result.score}<small> / ${item.questions.length}</small></strong></section>
    ${daily && done ? `<div class="wish-mascot lesson-result-mascot">${session.speech(session.wishReplies.lesson, "list-speech")}<img src="${sprite(session.profile.outfit, "happy")}" alt="Сурикат"></div>` : ""}
    <ol class="quiz-review">${item.questions
      .map(({ prompt, choices, correct, explanation }, index) => {
        const answer = result.answers[index];
        const right = answer === correct;
        return `<li><h3>${prompt}</h3>
        <p class="answer-status ${right ? "answer-right" : "answer-wrong"}">${right ? "Верно" : "Твой ответ"} · ${choices[answer]}</p>
        ${right ? "" : `<p class="answer-status answer-right">Правильный ответ · ${choices[correct]}</p>`}
        <p class="muted">${explanation}</p></li>`;
      })
      .join("")}</ol>
    ${result.copies ? `<p class="course-won">За тест +${result.copies} ${result.copies === 1 ? "копия" : "копии"} · ${course.topic}</p>` : ""}
    ${
      result.passed && (!daily || !next)
        ? next
          ? `<button class="primary wide" data-read="${next.id}">Дальше · ${next.title}</button>`
          : `<h2>Курс пройден!</h2>${unlocked.map((c) => `<button class="primary wide" data-card="${c.id}">Доступен курс «${c.topic}»</button>`).join("")}`
        : ""
    }
    ${!daily || result.copies ? `<button class="secondary wide" data-card="${course.id}" data-improve>К улучшению карты</button>` : ""}
    ${session.lessonAction("test", "Повторить тест", result.passed)}
    ${daily ? session.finishFooter() : ""}`;
  },
  lessonPage(this: GameSession, daily = true) {
    const session = this;
    const item = daily
      ? lessonOn(session.profile, session.day)
      : (lessons.find((entry) => entry.id === session.readingId) ?? lessons[0]);
    const course = courseCatalog.find((entry) => entry.lessons.includes(item))!;
    if (!lessonAvailable(session.profile, item)) {
      renderMarkup(
        session.screen,
        `<section class="page courses"><h1>${item.title}</h1><p>Сначала открой курс и пройди предыдущий урок.</p>
      <button class="primary wide" type="button" data-course="${course.id}">К урокам</button></section>`,
      );
      return;
    }
    const progress = lessonState(session.profile, item);
    const activeStep = progress.stage === "result" ? "test" : progress.stage;
    const currentIndex = session.lessonSteps.findIndex(
      ([step]) => step === activeStep,
    );
    let content;
    switch (progress.stage) {
      case "video":
        content = `${coursePortrait(session.profile, course)}
        <p class="lesson-intro muted">${item.intro}</p>${session.lessonAction("text", "К практике")}`;
        break;
      case "text":
        content = `<article class="lesson-body" aria-label="Текст урока">
        <p class="lesson-intro muted">${item.intro}</p>
        ${item.sections.map(([heading, body]) => `<section><h2>${heading}</h2><p>${body}</p></section>`).join("")}
        </article>${progress.result ? "" : session.lessonAction("test", "Перейти к тесту")}`;
        break;
      case "test":
        content = session.lessonQuiz(item, progress);
        break;
      case "result":
        content = session.lessonResults(item, progress.result!, daily, course);
        break;
    }
    const dailyResult = daily && progress.stage === "result";
    renderMarkup(
      session.screen,
      `<section class="page lesson-screen ${dailyResult ? "task-page" : ""}">
    ${dailyResult ? "" : daily ? session.back("missions", "К хотелкам") : `<button class="back" type="button" data-course="${course.id}"><span aria-hidden="true">‹</span> К урокам</button>`}
    <p class="lesson-course-name">${course.title}</p><h1 tabindex="-1">${item.title}</h1>
    <ol class="lesson-steps" aria-label="Этапы урока">${session.lessonSteps
      .map(
        ([id, label], index) =>
          `<li ${id === activeStep ? 'aria-current="step"' : ""}>${
            progress.result || index < currentIndex
              ? `<button type="button" data-lesson-stage="${id === "test" && progress.result ? "result" : id}"><span>${index + 1}</span>${label}</button>`
              : `<span>${index + 1}</span>${label}`
          }</li>`,
      )
      .join("")}</ol>
    ${content}
  </section>`,
    );
    for (const button of session.screen.querySelectorAll<HTMLElement>(
      "[data-lesson-stage]",
    ))
      button.addEventListener("click", () => {
        progress.stage = button.dataset.lessonStage!;
        session.profile.lessonProgress[item.id] = progress;
        session.saveProfile(session.profile);
        session.render();
        session.screen
          .querySelector<HTMLElement>(".lesson-screen h1")!
          .focus({ preventScroll: true });
      });
    const form = session.screen.querySelector<HTMLElement>("#lesson-quiz")!;
    if (!form) return;
    form.addEventListener("change", (event) => {
      const target = event.target as HTMLInputElement;
      progress.draft[Number(target.dataset.question)] = Number(target.value);
      session.profile.lessonProgress[item.id] = progress;
      session.saveProfile(session.profile);
      const answered = progress.draft.filter((answer) => answer != null).length;
      form.querySelector<HTMLElement>("#quiz-count")!.textContent =
        `${answered} из ${item.questions.length}`;
      form.querySelector<HTMLButtonElement>("[type=submit]")!.disabled =
        answered < item.questions.length;
    });
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      if (localDay() !== session.day) {
        session.updateDay();
        if (daily) return;
      }
      const wasPassed = passedLesson(session.profile, item);
      const firstFinish = !wasPassed && item === course.lessons.at(-1);
      if (!gradeLesson(session.profile, item, session.day)) return;
      const result = lessonState(session.profile, item).result!;
      if (result.score === item.questions.length)
        result.copies = lessonCopies(
          session.profile,
          course,
          session.day,
          wasPassed,
        );
      if (
        result.passed &&
        item.id === lessonOn(session.profile, session.day).id &&
        !(maskOn(session.profile, session.day) & 8)
      ) {
        session.mark("lesson");
      } else {
        session.saveProfile(session.profile);
        session.render();
      }
      if (firstFinish && result.passed && !session.dialog.open) {
        const card = cards.find((c) => c.id === course.id)!;
        revealCourse(
          session.showDialog,
          session.dialog,
          card,
          momentLevel(session.profile, card),
          true,
        );
      }
      if (!session.dialog.open)
        session.screen
          .querySelector<HTMLElement>(".lesson-screen h1")!
          .focus({ preventScroll: true });
    });
  },
  finishPractice(
    this: GameSession,
    level = momentLevel(this.profile, this.activeCard),
  ) {
    const session = this;
    syncProfile(session.profile);
    recordPractice(session.profile, session.activeCard, level);
    const mastered = awardPracticeMedal(session.profile, session.activeCard);
    const trophy =
      mastered &&
      unlockPracticeTrophy(
        session.profile,
        earnedPracticeMedals(session.profile, cards).length,
      );
    const bonus =
      session.activeCard.id === "hike"
        ? 0
        : grantTraining(session.profile, session.activeCard, localDay());
    session.saveProfile(session.profile);
    session.showPracticeResult(
      session.activeCard,
      level,
      bonus,
      mastered ? "Все семь уровней пройдены!" : undefined,
      "",
      mastered,
      trophy,
    );
  },
};
export type PracticesActions = typeof practicesActions;
