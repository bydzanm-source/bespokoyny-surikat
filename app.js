import { mountDeal } from "./pushkarik-show.js?v=1";
import { mountMissionRewardFlight } from "./mission-reward-flight.js?v=1";
import { trophyId, unlockPracticeTrophy, trophyProgress, trophyCeremony, animateTrophyCeremony } from "./practice-trophy.js?v=101";
import { awardPracticeMedal, earnedPracticeMedals, medalAlbum, medalMarkup, lightPracticeMedal, medalPose, flyPracticeMedal, mountMedalInbox } from "./practice-medals.js?v=101";
import { practiceLevel } from "./practice-levels.js?v=1";
import { playPracticeLevel } from "./practice-level-play.js?v=101";
import { mountPostcards, postcardShelf, mountPostcardArrival } from "./postcard-studio.js?v=101";
import { recordPractice, nextPractice, mountPracticeReward } from "./practice-completion.js?v=101";
import { rememberCardContent, readCardContent, mountGuideContent, welcomeToPractice } from "./new-card-content.js?v=101";
import { exercises as courseExercises, exerciseTitles } from "./course-practices.js?v=2";
import { stageLevelUnlock } from "./level-unlock.js?v=1";
import { gatherUpgrade, burstUpgrade } from "./upgrade-effects.js?v=1";
import { chapters, storyChoices } from "./story-book.js?v=1";
import { mountStory, storyAlbum } from "./story-ui.js?v=101";
import { fuse, deliverCraft, installCraft } from "./craft.js?v=4";
import { mountFrames, extendFrame } from "./card-frames.js?v=2";
import { rememberArrival, latestArrival, markArrivals, watchArrivals, rememberItems, watchItems, focusItem } from "./card-arrivals.js?v=14";
import { collectLoot } from "./chest-collect.js?v=4";
import { openWave } from "./chest-wave.js?v=1";
import { launchDrop } from "./chest-drop.js?v=1";
import { masks, mastery, maskLevel, upgradeMask, acceptsJoker, jokerPrompt } from "./jokers.js?v=6";
import { revealMask, castJoker, shardArt } from "./joker-fx.js?v=2";
import { animateOasis } from "./oasis-land.js?v=1";
import { mountDaily, mountDiary } from "./moment-diary.js?v=101";
import { mountFavorites, mountPhraseFavorite, mountGuideFavorites } from "./moment-favorites.js?v=101";
import { grantTraining, oasisCount } from "./training.js?v=13";
import { dayStage } from "./day-stage.js?v=101";
import { paintTraining, celebrateTraining } from "./training-art.js?v=3";
import { paintCourse, celebrateCourse } from "./course-art.js?v=2";
import { coursePortrait, completeExercise, lessonCopies, revealCourse } from "./course-ui.js?v=6";
import { cards, cardGrid, cardGuide, cardDetails, status, upgradeCard, collectionHeader, collectionGroup } from "./cards.js?v=23";
import { practice } from "./practice.js?v=13";
import { animateGrowth, animateCardArt, previewArt } from "./moment-growth.js?v=10";
import { animateQuietUpgrade, paintQuiet } from "./quiet-art.js?v=2";
import { quietPlayer } from "./quiet-player.js?v=2";
import { saveQuietPosition } from "./quiet.js?v=5";
import { momentArt, momentImage, momentProgram, dailyMoment, momentLevel, momentPhrase, momentMax, grantMomentCopy } from "./moments.js?v=9";
import { discoveries, groups, inRoom, sceneRoom } from "./discoveries.js?v=101";
import { sparkle, revealCards } from "./effects.js?v=3";
import {
  allWishes, availableOptions, bundles, buyBundle, buyMarketItem, buyItem, catalog, chapterOn, chatMemory,
  canAddMaterial, claimDailyGift, collectibleItems, craftItem, craftOf, craftPreview, craftStars, currencies, courses as courseCatalog,
  dailyGift, dailyRecovery, equipBundle, equipItem, faithOf, finishWish,
  gradeLesson, passedLesson, happinessDecay, hasDoubleStars, itemBonus, itemById, lessonOn, lessonState, lessons,
  courseAvailable, coursePrice, fragmentsNeeded, fragmentsOf, lessonAvailable, marketItemBought, marketOffers, marketSeconds, marketWindow, nextEquipment, planDailyLesson,
  loadProfile, localDay, maskOn, memories, moodOf, profileStorageKey, quantityOf, regularOffer, saveProfile as persistProfile, sprite, syncProfile, toAsset,
  unlockCourse, upgradeEquipment, visitDay, walkGoal, wardrobeSlots, wishCount, wishHappiness, wishes, wishesOn
} from "./game.js?v=101";
import { mountBurrow, paintBurrow, paintDiscoveries, paintItemPreview } from "./scene.js?v=101";
import { animateMeerkat, meerkatArt } from "./meerkat.js?v=101";
import {
  buyChest, chestCount, chestLimit, chestTypes, claimLevelReward, claimMissionRewards, dailyCrownGoal, descendDig, digCell, earnedCrowns, finishDig,
  levelRewards, levelRewardState, openChest,
  recordCraft, recordSteps, repairDig, startDig, stepsOn, wishCrowns
} from "./adventure.js?v=101";
import {
  uiIcon, chestArt, crownArt, crownBadge, digView, hasMissionPrize, levelShopOffer, levelsView, lootSummary, missionActivities, missionsView, prettyCount, rewardSparks,
  trailView, updateMissionSteps, updateMissionTimers, updateTrailMap, updateWalkRing, walkRing
} from "./adventure_ui.js?v=101";

const screen = document.querySelector("#screen");
const tabs = document.querySelector("#tabs");
const caveReturn = document.querySelector("#cave-return");
const dialog = document.querySelector("#dialog");
const profile = loadProfile();
const areas = [
  ["dailyshop", "Лавка"], ["courses", "Коллекция"], ["home", "Пещерка"], ["story", "Сюжет"], ["profile", "Профиль"]
];
const routes = new Set([...areas.map(([id]) => id), "welcome", ...wishes.map(({ id }) => id), "course", "read", "chat", "shop", "wardrobe", "card", "practice", "album", "moment-diary", "postcard-studio",
  "dig", "trail", "missions", "levels", "tutorial"]);
const routeAliases = { wishes: "missions", glade: "dig", walk: "trail" };
const restoredRoute = (id) => Object.hasOwn(routeAliases, id) ? routeAliases[id] : routes.has(id) ? id : "home";
const shopOrigins = ["home", "profile", "wardrobe"];
const shopFilters = [["all", "Все"], ["stars", "За звёзды"], ["crystals", "За кристаллы"]];
let entered = false;
try { entered = sessionStorage.getItem("meerkat-entered") === "yes"; } catch { /* Use in-memory routing. */ }
let route = entered ? restoredRoute(history.state?.route) : "welcome";
let introStep = history.state?.introStep ?? 0;
let shopFrom = shopOrigins.includes(history.state?.shopFrom) ? history.state.shopFrom : "home";
let shopFilter = shopFilters.some(([id]) => id === history.state?.shopFilter) ? history.state.shopFilter : "all";
let chatFrom = history.state?.chatFrom === "home" ? "home" : "profile";
let readingId = history.state?.readingId;
let group = collectionGroup(history.state?.group ?? "courses");
let activeCard = cards.find(card => card.id === history.state?.cardId) ?? cards[0];
const currentMask = () => masks.find(mask=>mask.id===history.state?.maskId) ?? masks[0];
let activeMask = currentMask();
let momentTab = history.state?.momentTab ?? "";
let episode = history.state?.episode ?? 0;
let phraseIndex = history.state?.phraseIndex;
let practiceEntry = false;
let storyIndex;
let storyUnfold = false;
let diaryArrival;
let postcardFrom = history.state?.postcardFrom === "album" ? "album" : "home";
const upgradedCards = new Map();
let courseId = history.state?.courseId;
let contractSlots = [null, null, null];
let pickingSlot = 0;
let shownMarketWindow;
let pendingPurchase = null;
let clean = () => {};
let day = localDay();
let crownAnimationDay = day;
const seenCrowns = new Set(earnedCrowns(profile, day).map((entry) => entry.id));
let waiting = false;
let chatError = "";
let draft = "";
let celebrateAtHome = false;
let focusRoomSlot = "";
let craftInstallation;
let replayScene = "";
let hintedScene;
let roomComment = null;
let lastWish = "";
let miraclePending = false;
let motionTracking = false;
let motionStatus = "";
let motionBaseline;
let lastFootfall = -Infinity;
let motionPeak = false;
let motionWatch;
let invite = new URLSearchParams(location.hash.slice(1)).get("key");
try {
  if (invite) localStorage.setItem("meerkat-preview-pass", invite);
  else invite = localStorage.getItem("meerkat-preview-pass");
} catch { /* A private browsing session can still use the current invite. */ }
const routeState = (page = route) => ({
  route: page, group, momentTab, episode, phraseIndex, maskId: activeMask.id, cardId: activeCard.id, shopFrom, shopFilter, chatFrom, readingId, courseId, postcardFrom,
  introStep: ["welcome", "tutorial"].includes(page) ? introStep : undefined
});
history.replaceState(routeState(), "", location.pathname + location.search);

const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (character) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character]);
const back = (where, label, emphasized = false) => `<button class="back ${where === "missions" ? "back-wish" : ""} ${emphasized ? "back-finished" : ""}"
  data-go="${where}" type="button"><span aria-hidden="true">‹</span> ${label}</button>`;
const progressBar = (current, total) => `<div class="stage-progress" aria-hidden="true"><span style="width:${current / total * 100}%"></span></div>`;
let previewActor;
let openLevelReveal;
function stopPreview() {
  previewActor?.stop();
  previewActor = null;
}
dialog.addEventListener("close", () => { pendingPurchase = null; stopPreview(); });

function navigate(next, filter = "all") {
  if (!routes.has(next) || next === route) return;
  const returnToCourse = next === "courses" && (route === "course" || route === "card" ||
    route === "practice" && group === "moments");
  if (next === "courses" && route === "course") group = "courses";
  if (next === "tutorial") introStep = 0;
  if (next === "shop") {
    shopFrom = shopOrigins.includes(route) ? route : "home";
    shopFilter = filter;
  }
  if (next === "postcard-studio") postcardFrom = route === "album" ? "album" : "home";
  if (next === "chat") chatFrom = route === "home" ? "home" : "profile";
  if (route === "welcome") history.replaceState(routeState(next), "");
  else history.pushState(routeState(next), "");
  route = next;
  render();
  if (returnToCourse) screen.querySelector(`[data-card="${activeCard.id}"]`)?.scrollIntoView({block:"nearest"});
  if (route === "missions" && miraclePending) showMiracle();
}
window.addEventListener("popstate", () => {
  if (dialog.open) dialog.close();
  const wasTutorial = route === "tutorial";
  route = restoredRoute(history.state?.route);
  introStep = history.state?.introStep ?? 0;
  shopFrom = shopOrigins.includes(history.state?.shopFrom) ? history.state.shopFrom : "home";
  shopFilter = shopFilters.some(([id]) => id === history.state?.shopFilter) ? history.state.shopFilter : "all";
  chatFrom = history.state?.chatFrom === "home" ? "home" : "profile";
  readingId = history.state?.readingId;
  postcardFrom = history.state?.postcardFrom === "album" ? "album" : "home";
  group = collectionGroup(history.state?.group ?? "courses");
  momentTab = history.state?.momentTab ?? "";
  episode = history.state?.episode ?? 0;
  phraseIndex = history.state?.phraseIndex;
  activeCard = cards.find(card => card.id === history.state?.cardId) ?? cards[0];
  activeMask = currentMask();
  courseId = history.state?.courseId;
  render();
  if (route==="card" && history.state?.cardScroll != null) screen.scrollTop=history.state.cardScroll;
  if (wasTutorial && route === "profile") screen.querySelector('[data-go="tutorial"]')?.focus({ preventScroll: true });
  if (route === "missions" && miraclePending && !dialog.open) showMiracle();
});

const details = {
  stars: [uiIcon("stars"), "Звёзды", "#8e5d20", () => profile.stars,
    () => hasDoubleStars(profile, day) ? "Сегодня действует бонус ×2. Каждая выполненная хотелка приносит 200 звёзд."
      : "Каждая выполненная хотелка сегодня приносит 100 звёзд. За обустроенную пещеру сурикат приносит дополнительные звёзды при следующем визите в новый день."],
  vitality: [uiIcon("vitality"), "Жизненные силы", "#56629e", () => `${profile.vitality}%`,
    () => `Хотелка тратит до 10% сил. Если сил меньше 10%, звёзды начислятся, а уровень останется прежним. За ночь восстанавливается ${dailyRecovery(profile)}% сил.${dailyRecovery(profile) > 45 ? ` Уголок отдыха добавляет ${dailyRecovery(profile) - 45} п. п.` : ""}`],
  happiness: [uiIcon("happiness"), "Счастье", "#a04473", () => `${profile.happiness}%`,
    () => `Хотелка добавляет до ${wishHappiness(profile)}% счастья, максимум 100%.${wishHappiness(profile) > 20 ? ` Подвес добавляет ${wishHappiness(profile) - 20} п. п. за хотелку.` : ""} За ночь счастье уменьшается на ${happinessDecay(profile)} п. п., до 20%. ${happinessDecay(profile) < 12 ? "Растение замедляет потерю счастья. " : ""}Настроение влияет на звёзды за ремесло.`],
  craft: [uiIcon("craft"), "Ремесло", "#4c7565", () => `${craftOf(profile)}/10`,
    () => `Ремесло растёт от установленного декора и фигур на полке, максимум 10. Часы добавляют звёзды к ремеслу в пределах дневного лимита. С текущей обстановкой и настроением это ${craftStars(profile)} ★ до бонуса ×2.`],
  faith: [uiIcon("faith"), "Вера в чудо", "#7652a1", () => `${faithOf(profile, day)}/10`,
    () => "Вера растёт с каждой хотелкой дня. Когда она достигает 10/10, на следующий день все звёзды удваиваются."]
};

function showDialog(title, content, confirmation = "Понятно", afterward) {
  stopPreview();
  dialog.innerHTML = `<h2 id="dialog-title">${escapeHtml(title)}</h2>${content}
    <form class="dialog-actions" method="dialog"><button class="primary">${confirmation}</button></form>`;
  if (afterward) dialog.addEventListener("close", afterward, { once: true });
  if (!dialog.open) dialog.showModal();
  sparkle(dialog.querySelector(".reward-total, .reward-burst, .purchase-status, .chest-preview-art"), "#ffbc3d", 94, 135);
}

function showStat(id) {
  const [icon, title, tint, value, description] = details[id];
  showDialog(title, `<p style="color:${tint};font-size:27px;font-weight:700">${icon} ${value()}</p><p>${description()}</p>`);
}

function rewardMarkup(reward,memory) {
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
}

function showReward(reward, memory) {
  showDialog("Хотелка выполнена!", rewardMarkup(reward,memory), "Отлично", () => {
    if (route === reward.id) {
      const actor = screen.querySelector(".stage-finished .stage-pet.happy");
      if (actor) {
        actor.classList.remove("happy");
        void actor.offsetWidth;
        actor.classList.add("happy");
      }
      screen.querySelector(".stage-finished .room-pet, .stage-finished .stage-pet .meerkat-rig")?.dispatchEvent(new Event("celebrate"));
    }
    if (!reward.miracle || maskOn(profile, day) !== allWishes) return;
    miraclePending = true;
    if (route === "missions") showMiracle();
  });
}

function showMiracle() {
  miraclePending = false;
  showDialog("Сработала вера в чудо",
    '<strong class="reward-total">✦ ×2 ✦</strong><p>Завтра ты получишь бонус ×2 ко всем звёздочкам.</p>', "Ура!");
}

function resetWishes() {
  const selectedDay = day;
  dialog.innerHTML = '<h2 id="dialog-title">Сбросить прогресс?</h2>'
    + '<p>Сегодняшние хотелки можно будет пройти заново. Прогресс сундуков, звёзды и уровень сохранятся.</p>'
    + '<form class="dialog-actions" method="dialog"><button class="secondary" value="cancel">Отмена</button>'
    + '<button class="primary" value="reset">Сбросить</button></form>';
  dialog.returnValue = "";
  dialog.addEventListener("close", () => {
    if (dialog.returnValue !== "reset") return;
    const activity = profile.activityDays[selectedDay] ??= {};
    activity.wishMask = (activity.wishMask ?? 0) | maskOn(profile, selectedDay);
    delete profile.days[selectedDay];
    delete profile.exerciseDays[selectedDay];
    saveProfile(profile);
    miraclePending = false;
    celebrateAtHome = false;
    render();
  }, { once: true });
  dialog.showModal();
}

function mark(id, hang = false) {
  if (localDay() !== day) {
    updateDay();
    return;
  }
  if (id === "affirmation") syncProfile(profile);
  const reward = finishWish(profile, day, id);
  if (!reward) return;
  if (id === "affirmation") {
    const card = currentDailyMoment();
    if (grantMomentCopy(profile, card, day)) reward.momentCopy = card;
  }
  if (id === "treat" || id === "wash") {
    const card = cards.find(c=>c.id === id);
    if (grantTraining(profile,card,day)) reward.momentCopy = card;
  }
  if (hang && equipItem(profile, "picture", "postcard")) {
    roomComment = { line: furnishingReactions.picture };
    focusRoomSlot = "picture";
  }
  lastWish = id;
  const previous = profile.memoryKeys;
  saveProfile(profile);
  const memory = memories.find((item) => profile.memoryKeys.includes(item.id) && !previous.includes(item.id));
  render();
  showReward(reward, memory);
}

function enterCave() {
  entered = true;
  try { sessionStorage.setItem("meerkat-entered", "yes"); } catch { /* The current session can still play. */ }
  visitDay(profile, day);
  planDailyLesson(profile, day);
  saveProfile(profile);
  navigate("home");
}

const introSlides = [
  {
    art: "intro_meet.webp", title: "Беспокойный Сурикат",
    copy: "Это ваша пещера. Заглядывай к сурикату, заботься о нём и понемногу обустраивай ваш дом."
  },
  {
    art: "intro_tasks.webp", title: "Исполняй хотелки",
    copy: "Открой «Хотелки» в пещере. Там каждый день есть маленькие дела для тебя и суриката. За выполненные хотелки получишь звёзды."
  },
  {
    art: "intro_walk.webp", title: "Гуляйте вместе",
    copy: `Нажми на значок следов в пещере и включи подсчёт шагов. За ${prettyCount(walkGoal)} шагов за день сурикат найдёт сундук.`
  },
  {
    art: "card_wild.webp", title: "Расти вместе с картами",
    copy: "В сундуках лежат обрывки карт. Загляни в «Коллекцию» и повысь уровень любимой практики за обрывки или джокера."
  },
  {
    art: "intro_room.webp", title: "Обустраивай пещеру",
    copy: "Трать звёзды в лавке. Открой «Коллекция → Вещи», чтобы примерить новый облик или поставить мебель в пещере."
  }
];

function intro(replay = false) {
  if (!introSlides[introStep]) introStep = 0;
  screen.innerHTML = `<section class="intro" aria-label="Знакомство с игрой">
    <div class="intro-hero" aria-hidden="true">
      ${introSlides.map(({ art }, index) => `<img src="${toAsset(art)}" ${index === introStep ? 'fetchpriority="high"' : 'fetchpriority="low" hidden'} alt="" decoding="async">`).join("")}
    </div>
    <header class="intro-header">
      <nav class="intro-progress" aria-label="Слайды обучения">
        ${introSlides.map(({ title }, index) => `<button type="button" data-intro-step="${index}" aria-label="Слайд ${index + 1} «${title}»"><span></span></button>`).join("")}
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
  </section>`;
  const view = screen.querySelector(".intro");
  const pictures = [...view.querySelectorAll(".intro-hero img")];
  const steps = [...view.querySelectorAll("[data-intro-step]")];
  const backButton = view.querySelector("[data-intro-prev]");
  const nextButton = view.querySelector("[data-intro-next]");
  const count = view.querySelector(".intro-count");
  const title = view.querySelector("h1");
  const description = view.querySelector(".intro-description");
  const nextLabel = nextButton.querySelector("b");

  function show(index) {
    const slide = introSlides[index];
    if (!slide) return;
    const backward = index < introStep;
    introStep = index;
    history.replaceState(routeState(), "");
    pictures.forEach((picture, i) => { picture.hidden = i !== index; });
    steps.forEach((step, i) => {
      step.classList.toggle("is-seen", i <= index);
      if (i === index) step.setAttribute("aria-current", "step");
      else step.removeAttribute("aria-current");
    });
    view.dataset.slide = index;
    count.textContent = `${index + 1} из ${introSlides.length}`;
    title.textContent = slide.title;
    description.textContent = slide.copy;
    if (!index && document.activeElement === backButton) nextButton.focus({ preventScroll: true });
    backButton.hidden = index === 0;
    nextLabel.textContent = index === introSlides.length - 1 ? (replay ? "Готово" : "В пещеру") : "Дальше";
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      pictures[index].animate([{ opacity: .55 }, { opacity: 1 }], { duration: 300, easing: "ease-out" });
      title.animate([{ transform: `translateX(${backward ? -8 : 8}px)`, opacity: .7 }, { transform: "none", opacity: 1 }],
        { duration: 220, easing: "ease-out" });
    }
  }

  function finish() {
    if (replay) history.back();
    else enterCave();
  }

  view.addEventListener("click", ({ target }) => {
    const button = target.closest("button");
    if (!button) return;
    if (button.hasAttribute("data-intro-finish") ||
        (button === nextButton && introStep === introSlides.length - 1)) finish();
    else if (button === nextButton) show(introStep + 1);
    else if (button === backButton) show(introStep - 1);
    else if (button.hasAttribute("data-intro-step")) show(Number(button.dataset.introStep));
  });
  function arrowKeys(event) {
    if (event.altKey || event.ctrlKey || event.metaKey || !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
    event.preventDefault();
    show(introStep + (event.key === "ArrowRight" ? 1 : -1));
    if (steps.includes(document.activeElement)) steps[introStep].focus({ preventScroll: true });
  }
  let start;
  view.addEventListener("pointerdown", (event) => {
    if (event.pointerType !== "touch" || !event.isPrimary || event.target.closest("button")) return;
    start = { id: event.pointerId, x: event.clientX, y: event.clientY };
  });
  view.addEventListener("pointercancel", () => { start = undefined; });
  view.addEventListener("pointerup", (event) => {
    if (!start || start.id !== event.pointerId) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    start = undefined;
    if (Math.abs(dx) >= 44 && Math.abs(dx) > Math.abs(dy) * 1.4) show(introStep + (dx < 0 ? 1 : -1));
  });
  window.addEventListener("keydown", arrowKeys);
  clean = () => window.removeEventListener("keydown", arrowKeys);
  show(introStep);
}

function welcome() {
  if (profile.lastVisitDay == null) {
    intro();
    return;
  }
  screen.innerHTML = `<section class="welcome" aria-labelledby="welcome-title">
    <div class="welcome-title"><h1 id="welcome-title">Беспокойный<br>Сурикат</h1></div>
    <div class="welcome-entry"><p>${escapeHtml(profile.petName)} ждёт в пещере.</p>
      <button class="welcome-button" type="button" data-enter>Зайти в пещеру <span aria-hidden="true">›</span></button></div>
  </section>`;
}

function roomMarkup(pose, contents = "", outfit = profile.outfit) {
  return `<div class="room-world"><canvas width="1500" height="1000" aria-hidden="true"></canvas></div>
    <div class="pet-shadow" aria-hidden="true"></div>
    <button class="room-pet" aria-label="Подойти к сурикату" type="button">${meerkatArt(outfit, pose, "", true)}</button>
    ${contents}`;
}

function speech(words, kind = "") {
  return `<div class="speech ${kind}"><strong>${escapeHtml(profile.petName)}</strong><p>${escapeHtml(words)}</p></div>`;
}

function companionLine(mask) {
  const stage = chapterOn(profile, day);
  if (mask === allWishes) return { line: "Сегодня мы всё сделали. Посидим немного?" };
  if (stage === 1 && !(mask & 2)) return profile.petName === "Сурикат"
    ? { line: "Привет! Как меня назовём?", label: "Дать имя", action: "rename" }
    : { line: "Приятно познакомиться! Покормим меня?", label: "К миске", action: "treat" };
  if (stage === 2 && !(mask & 2)) return { line: "Я набрал ванну. Поможешь разобраться с пеной?", label: "К ванне", action: "wash" };
  if (stage === 3 && !(mask & 4)) return { line: "У меня для тебя письмо. Я оставил его у окна.", label: "Открыть письмо", action: "postcard" };
  return { line: "Я рад, что ты заглянул. Как у тебя день?", label: "Поговорить", action: "chat" };
}

const sceneList = Object.values(discoveries);
let albumFocus;

function sceneLabel(scene) {
  const special = {
    window: "Зимний вечер", rug: "Звёздный коврик", "bed-classic": "Медовая кровать", "bed-mint": "Мятная кровать",
    "rug-moon": "Лунный коврик", "picture-tupac": "Портрет Tupac", "picture-girl": "Портрет Girl",
    books: "Книги на полке", telescope: "Телескоп на полке", "shelf-empty": "Бутылочка на полке",
    "lantern-left": "Левый фонарь", "lantern-middle": "Фонарь у окна", "lantern-right": "Правый фонарь",
    "picture-postcard": "Открытка от суриката", "picture-lantern": "Фонарь светлячков"
  };
  return special[scene.key] ?? itemById(scene.kind)?.label ?? wardrobeSlots[scene.slot].options[0].label;
}

function sceneHint(scene) {
  const hints = {
    window: "Коснись окна", rug: "Коснись коврика", telescope: "Загляни в телескоп на полке",
    bed: "Коснись кровати", picture: "Коснись картины", equipment: "Коснись снаряжения", books: "Коснись книг"
  };
  return hints[scene.slot] || "Найди в пещере «" + sceneLabel(scene) + "»";
}

function nextActivity(mask) {
  const next = wishesOn(profile, day).find(wish => !(wish.bit & mask));
  if (!next) return { line: "На сегодня всё! Посмотрим наши открытия?", label: "В альбом", action: "album" };
  const [line, label] = {
    affirmation: ["Повторим вместе пару добрых слов?", "Начать"],
    treat: ["Слышишь, как у меня урчит живот?", "К миске"],
    wash: ["Ванна готова. Кто поймает больше пузырей?", "К ванне"],
    music: ["Я нашёл мелодию для тихой паузы.", "Послушать"],
    gratitude: ["Что хорошего случилось сегодня?", "Вспомнить"],
    postcard: ["У окна лежит моё письмо для тебя.", "Прочитать"],
    lesson: ["Узнаем сегодня что-нибудь новое?", "К уроку"]
  }[next.id];
  return { line, label, action: next.id };
}

function companionMarkup({ line, label, action }) {
  return `<div class="speech companion-speech"><button class="companion-close" type="button" data-hide-speech aria-label="Скрыть реплику">×</button>
    <strong>${escapeHtml(profile.petName)}</strong><p>${escapeHtml(line)}</p>
    ${label ? `<button class="companion-action" type="button" data-companion="${action}">${label}</button>` : ""}</div>`;
}

const furnishingReactions = {
  telescope: "Вижу звезду! Давай придумаем ей имя?",
  lantern: "Смотри, как светятся звёздочки на гирлянде!",
  outfit: "Вот это да! Посмотри, как мне идёт.",
  bed: "Я уже присмотрел себе место на новой кровати.",
  rug: "Какой мягкий коврик. Можно я тут посижу?",
  window: "Буду ждать тебя у окна. Тут теперь так красиво.",
  picture: "Повесим повыше? Так видно даже с коврика.",
  desk: "Теперь за столом самое уютное место в пещере.",
  shelf: "У меня появилось кое-что красивое на полке!",
  charm: "Буду смотреть, как он качается у окна.",
  cushion: "Пожалуй, я знаю, где сегодня отдохну.",
  plant: "У нас теперь своё маленькое деревце!",
  clock: "С этими часами я точно не пропущу обед.",
  equipment: "Лопата готова к новой вылазке!"
};

function statControl(id, percent) {
  const [, title, tint, value] = details[id];
  return `<button type="button" class="stat" data-stat="${id}" style="--tint:${tint};--track:${tint}30">
    <span class="stat-label">${uiIcon(id)}${title}<strong>${value()}</strong></span>
    ${percent == null ? "" : `<span class="meter" aria-hidden="true"><span style="width:${percent}%"></span></span>`}
  </button>`;
}

function home() {
  const mask = maskOn(profile, day);
  const mood = moodOf(profile.happiness);
  const celebrate = celebrateAtHome;
  const replay = replayScene;
  replayScene = "";
  const install = craftInstallation;
  craftInstallation = null;
  const focusSlot = discoveries[replay]?.slot || install?.slot || focusRoomSlot;
  const reaction = roomComment;
  celebrateAtHome = false;
  focusRoomSlot = "";
  roomComment = null;
  const firstVisit = profile.greetedDay !== day;
  const greeting = companionLine(mask);
  if (firstVisit && profile.craftedStars) greeting.line = `Я принёс ${profile.craftedStars} ★ за нашу пещеру. ${greeting.line}`;
  const comment = reaction ?? (firstVisit ? greeting : null);
  if (firstVisit) {
    profile.greetedDay = day;
    saveProfile(profile);
  }
  const levelPrize = nextLevelPrize();
  const milestoneProgress = Math.min(1, profile.level / levelRewards.length) * 100;
  const prize = hasMissionPrize(profile, day);
  const missionsLabel = mask !== allWishes ? "Хотелки, есть невыполненные" : prize ? "Хотелки, есть награды" : "Хотелки";
  screen.innerHTML = `<div class="home">
    <div class="room">${roomMarkup(mood, `<div class="room-balances">
      <div class="level-stack">
      <button class="bubble level-meter ${levelPrize ? "level-prize-ready" : ""}" type="button" ${levelAction(levelPrize)}>
        <span class="level-line"><b>Ур. ${profile.level}</b><small>${levelPrize ? "Получить" : "Награды ›"}</small></span>
        <span class="level-track" aria-hidden="true"><span style="--level-fill:${milestoneProgress}%"></span></span>
      </button>
      ${walkRing()}</div>
      <div class="room-right-hud"><div class="room-wallet">
        <button class="bubble" type="button" data-go="shop" aria-label="Звёзды ${profile.stars}, открыть магазин">${uiIcon("stars")}<b data-balance="stars">${profile.stars}</b></button>
        <button class="bubble crystal-bubble" type="button" data-go="shop" data-filter="crystals" aria-label="Кристаллы ${profile.crystals}, открыть магазин">${uiIcon("crystals")}<b data-balance="crystals">${profile.crystals}</b></button>
      </div>
      <button class="postcard-home-entry" type="button" data-go="postcard-studio" aria-label="Почта пещеры">${uiIcon("postcard")}<span>Почта</span></button>
      </div>
    </div><div class="room-dialogue" aria-live="polite">${celebrate
    ? companionMarkup({ line: "Как здорово, что мы всё выполнили! Ты большой молодец!" })
    : comment && !install ? companionMarkup(comment) : ""}</div>
    <button class="dig-door" type="button" data-go="dig"><span class="dig-door-glyph" aria-hidden="true">${uiIcon("dig")}</span>
      ${profile.expedition ? "Продолжить" : "Раскопки"} <span aria-hidden="true">›</span></button>`, install?.slot === "outfit" ? install.previous : profile.outfit)}</div>
    <div class="stats" aria-label="Характеристики суриката">
      <div class="stat-row">${statControl("vitality", profile.vitality)}${statControl("happiness", profile.happiness)}</div>
      <div class="stat-row">${statControl("craft")}${statControl("faith")}</div>
    </div>
    <button type="button" class="wishes-button" data-go="missions" aria-label="${missionsLabel}">ХОТЕЛКИ
      ${mask !== allWishes || prize ? '<span class="red-bell" aria-hidden="true"></span>' : ""}
    </button>
  </div>`;
  const room = screen.querySelector(".room");
  updateWalkRing(room.querySelector(".walk-ring"), stepsOn(profile, day));
  const dialogue = room.querySelector(".room-dialogue");
  const missing = () => sceneList.find(scene => !profile.discoveries[scene.key] && inRoom(scene, profile));
  let newScene;
  dialogue.addEventListener("click", event => {
    if (event.target.closest('[data-companion="discover"]')) {
      dialogue.replaceChildren();
      const target = room.querySelector(`.room-world [data-opening="${missing()?.key}"]`);
      target?.click();
    }
  });
  let notice;
  if (missing() && missing() !== hintedScene && !comment && !celebrate && !replay) {
    notice = setTimeout(() => {
      hintedScene = missing();
      dialogue.innerHTML = companionMarkup({ line: sceneHint(missing()) + ". Покажу тебе секрет!", label: "Показать", action: "discover" });
    }, 4200);
  }
  const stop = mountBurrow(room, profile, mood, {
    celebrate, focusSlot, replay, settle: !install && !replay && focusSlot === "rug", greet: Boolean(comment),
    installation: install && { ...install, land() {
      const quiet = matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (!quiet) {
        chestChime(784);
        chestChime(1175, .1);
      }
      notice = setTimeout(() => { dialogue.innerHTML = companionMarkup(comment); }, quiet ? 0 : 680);
    } },
    onDiscover: (id, count, reduced) => {
      const known = profile.discoveries[id] || 0;
      if (count > known) {
        profile.discoveries[id] = count;
        saveProfile(profile);
      }
      if (reduced) {
        clearTimeout(notice);
        dialogue.replaceChildren();
        showDiscovery(id);
        return;
      }
      if (count > known) newScene = id;
      if (id !== newScene && replay !== id) return;
      clearTimeout(notice);
      notice = setTimeout(() => {
        dialogue.innerHTML = `<button class="scene-saved" type="button" data-go="album" data-focus-scene="${id}">${uiIcon("album")}
          <span>${discoveries[id].title}<small>${newScene !== id ? "Вернуться в альбом" : "В альбом"} ›</small></span></button>`;
        newScene = null;
        sparkle(dialogue.firstElementChild, "#ffe492", 58);
        notice = setTimeout(() => dialogue.querySelector(".scene-saved:not(:focus)")?.remove(), 7600);
      }, 3100);
    },
    onObserve: () => {
      clearTimeout(notice);
      dialogue.replaceChildren();
    },
    onInteract: (visit) => {
      clearTimeout(notice);
      const lines = [
        nextActivity(mask),
        { line: "Я здесь. Расскажешь, как у тебя дела?", label: "Поговорить", action: "chat" },
        missing() ? { line: "Попробуй три быстрых касания. " + sceneHint(missing()) + "!", label: "Показать", action: "discover" }
          : { line: "Помнишь наш первый звездопад?", label: "В альбом", action: "album" }
      ];
      dialogue.innerHTML = companionMarkup(lines[visit % lines.length]);
    }
  });
  const hideSpeech = celebrate ? setTimeout(() => dialogue.querySelector(".companion-speech")?.remove(), 4400) : null;
  clean = () => { clearTimeout(notice); clearTimeout(hideSpeech); stop(); };
}

function careReply(id, fallback) {
  const card = cards.find(entry => entry.id === id);
  const level = status(profile, card).level;
  return level > 1 ? practiceLevel(card,level).reaction[1] : fallback;
}

const wishReplies = {
  affirmation: "Спасибо, что повторил за мной. Я тоже попробую вспомнить эти слова завтра.",
  get wash() { return careReply("wash", "Чистый и пушистый! Теперь сделай что-нибудь приятное для себя."); },
  get treat() { return careReply("treat", "Мне стало так хорошо. Теперь порадуй и себя чем-нибудь приятным!"); },
  positive: "Ещё одна капля для нашей норки. Спасибо, что заботишься и о себе!",
  music: "Мне было приятно слушать вместе. Теперь выбери что-нибудь приятное для себя.",
  gratitude: "Мне тоже хочется запомнить сегодняшний день. Спасибо, что поделился этим моментом.",
  postcard: "Теперь у нас есть картинка на память об этом дне.",
  lesson: "Давай завтра вспомним одну мысль из урока. Мне одной хватит."
};
const finishFooter = () => '<footer class="finish-footer"><button class="primary wide" type="button" data-go="missions">К хотелкам <span aria-hidden="true">›</span></button></footer>';

function missionPage() {
  const mask = maskOn(profile, day);
  const count = wishCount(mask);
  const allDone = mask === allWishes;
  const daily = wishesOn(profile, day);
  const words = allDone ? "Ура, всё выполнено!" : count ? (wishReplies[lastWish] ?? "Ура, ещё одна хотелка выполнена!") : "Выбирай, с какой хотелки начнём.";
  const dailyWishes = `<section class="mission-wishes ${allDone ? "wishes-complete" : ""}"><h2>Хотелки дня</h2>
    ${hasDoubleStars(profile, day) ? '<p class="note">✦ Сегодня звёзды ×2</p>' : ""}
    <div class="mission-tasks">${daily.map((wish) => {
      const done = (mask & wish.bit) !== 0;
      const water = wish.bit === 2;
      const hint = water ? (done ? "Позитивная психология" : "Выполни упражнение из «Позитивной психологии»") : wish.id === "lesson" ? lessonOn(profile, day).title : wish.hint;
      return `<article class="mission-task mission-wish ${done ? "is-done" : ""}" data-wish="${wish.id}" data-crown-task="wish-${wish.bit}">
        <span class="mission-wish-art task-icon-art">${water ? '<img src="./assets/cave_oasis.svg" alt="">' : uiIcon(({affirmation:"faith",gratitude:"happiness",lesson:"courses"})[wish.id] ?? wish.id)}</span>
        <div><h3>${wish.title}</h3><small>${hint}</small> ${crownBadge(wishCrowns[wish.bit])}</div>
        ${done ? '<span class="mission-claimed" aria-label="Выполнено">✓</span>' : water ? '<button data-group="positive">К упражнениям</button>' : `<button type="button" data-go="${wish.id}" aria-label="Выполнить · ${wish.title}">Выполнить</button>`}
      </article>`;
    }).join("")}${missionActivities(profile, day)}</div>
    <div class="wish-mascot" aria-live="polite">
      ${speech(words, "list-speech")}
      <img src="${sprite(profile.outfit, count ? "happy" : "calm")}" alt="Сурикат">
    </div>
    ${allDone ? '<div class="wish-farewell"><button class="primary wide return-home" type="button" data-go="home" data-celebrate>Назад в пещеру</button><p class="bonus-caption">Завтра награды в звёздах ×2</p><button class="secondary wide" type="button" data-go="dig">На раскопки</button></div>' : ""}
  </section>`;
  screen.innerHTML = missionsView(profile, day, dailyWishes);
  updateMissionTimers(screen);
  updateMissionSteps(screen, stepsOn(profile, day));
}

function animateTaskCrowns() {
  if (crownAnimationDay !== day) {
    crownAnimationDay = day;
    seenCrowns.clear();
  }
  const earned = earnedCrowns(profile, day);
  const fresh = earned.filter(({ id }) => !seenCrowns.has(id));
  for (const { id } of fresh) seenCrowns.add(id);
  if (!fresh.length || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const gained = fresh.reduce((sum, task) => sum + task.crowns, 0);
  const today = earned.reduce((sum, task) => sum + task.crowns, 0);
  const delta = Math.min(dailyCrownGoal, today) - Math.min(dailyCrownGoal, today - gained);
  const frame = screen.getBoundingClientRect();
  const targets = [...screen.querySelectorAll("[data-crown-target]")];
  for (const target of targets) {
    const meter = target.parentElement.querySelector("[role=progressbar]");
    const value = Number(meter.getAttribute("aria-valuenow"));
    const max = Number(meter.getAttribute("aria-valuemax"));
    const number = target.querySelector(":scope > span:last-child");
    meter.firstElementChild.style.width = `${(value - delta) / max * 100}%`;
    number.textContent = `${value - delta}/${max}`;
    const bounds = target.firstElementChild.getBoundingClientRect();
    const destX = bounds.x + bounds.width / 2;
    const destY = Math.max(frame.top + 26, bounds.y + bounds.height / 2);
    fresh.forEach((task, index) => {
      const badge = screen.querySelector(`[data-crown-task="${task.id}"] .task-crowns`).getBoundingClientRect();
      const fromX = badge.x + badge.width / 2;
      const fromY = Math.min(frame.bottom - 24, Math.max(frame.top + 38, badge.y + badge.height / 2));
      const flight = document.createElement("span");
      flight.className = "flying-crown";
      flight.setAttribute("aria-hidden", "true");
      flight.innerHTML = crownArt;
      flight.style.left = `${fromX}px`;
      flight.style.top = `${fromY}px`;
      document.querySelector("#app").append(flight);
      const motion = flight.animate([
        { transform: "translate(-50%, -50%) scale(.6)", opacity: 0 },
        { transform: "translate(-50%, -80%) scale(1.25)", opacity: 1, offset: .19 },
        { transform: `translate(calc(-50% + ${destX - fromX}px), calc(-50% + ${destY - fromY}px)) scale(.45)`, opacity: .2 }
      ], { duration: 640, delay: index * 85, easing: "cubic-bezier(.22,.58,.3,1)", fill: "both" });
      motion.finished.then(() => flight.remove(), () => flight.remove());
    });
    setTimeout(() => {
      if (!target.isConnected) return;
      meter.firstElementChild.style.width = `${value / max * 100}%`;
      number.textContent = `${value}/${max}`;
      target.classList.add("crown-arrival");
      sparkle(target.firstElementChild, "#ffae25", 46);
    }, 600 + (fresh.length - 1) * 85);
  }
}

function currentDailyMoment() {
  const preferred = dailyMoment(day);
  return momentLevel(profile, preferred) < momentMax ? preferred
    : cards.find(card => card.group === "moments" && momentLevel(profile, card) < momentMax) ?? preferred;
}

function affirmation() {
  const card = currentDailyMoment();
  const done = Boolean(maskOn(profile, day) & 1);
  screen.innerHTML = `<section class="page task-page">${done ? "" : back("missions", "К хотелкам")}<h1>Аффирмация дня</h1>
    <div class="room stage ${done ? "stage-finished" : ""}">${roomMarkup(done ? "happy" : "calm", done ? speech(wishReplies.affirmation, "stage-reply")
    : `<div class="speech stage-reply"><strong>${escapeHtml(profile.petName)}</strong>
      <p>«${escapeHtml(momentPhrase(card, momentLevel(profile, card), day))}»</p><small>Повтори за мной вслух или про себя.</small></div>`)}</div>
    ${done ? finishFooter() : '<button class="primary wide" type="button" data-finish="affirmation">Я повторил(а)</button>'}
  </section>`;
  if (!done) readNewPractice(card,Math.abs(day)%(momentLevel(profile,card)*6));
  if (!done) mountPhraseFavorite(screen.querySelector(".stage-reply p"),card,profile,saveProfile);
  clean = mountBurrow(screen.querySelector(".room"), profile, done ? "happy" : "calm", { greet: true, celebrate: done });
}

function gratitudePage() {
  const done = Boolean(maskOn(profile, day) & 4);
  screen.innerHTML = `<section class="page task-page">${done ? "" : back("missions", "К хотелкам")}<h1>Момент дня</h1>
    <div class="room stage ${done ? "stage-finished" : ""}">${roomMarkup(done ? "happy" : "calm",
      speech(done ? wishReplies.gratitude : "Вспомни одну приятную мелочь за сегодня. Может, вкусный завтрак или тёплый свет в окне?", "stage-reply"))}</div>
    ${done ? finishFooter() : '<button class="primary wide" type="button" data-finish="gratitude">Я вспомнил(а)</button>'}</section>`;
  clean = mountBurrow(screen.querySelector(".room"), profile, done ? "happy" : "calm", { greet: true, celebrate: done });
}

function taskMeerkat(options) {
  const element = screen.querySelector(".stage-pet .meerkat-rig");
  const pet = animateMeerkat(element, options);
  element.addEventListener("celebrate", () => pet.play("hop"));
  clean = pet.stop;
  return pet;
}

function musicWish() {
  const done = Boolean(maskOn(profile, day) & 2);
  screen.innerHTML = `<section class="page task-page">${done ? "" : back("missions", "К хотелкам")}<h1>Музыка с сурикатом</h1>
    <div class="music-wish stage ${done ? "stage-finished" : ""}">
      <span class="music-notes" aria-hidden="true">♪ <i>♫</i> ♪</span>
      <div class="stage-pet ${done ? "happy" : ""}">${meerkatArt(profile.outfit, done ? "happy" : "sitting")}</div>
      <img class="music-box" src="${toAsset("den_musicbox.png")}" alt="">
      ${done ? speech(wishReplies.music, "stage-reply") : ""}
    </div>
    ${done ? finishFooter() : `<p class="muted music-caption">Послушай короткую мелодию вместе с сурикатом.</p>
      <audio preload="metadata" src="${toAsset("wish_music.wav")}"></audio>
      <div class="stage-progress" role="progressbar" aria-label="Мелодия" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><span style="width:0%"></span></div>
      <button class="primary wide" type="button" data-listen>▶ Включить мелодию</button>
      <p class="music-note" role="status"></p>`}</section>`;
  const stage = screen.querySelector(".music-wish");
  const pet = taskMeerkat({ action: done ? "hop" : "", mood: done ? "happy" : "calm", sit: done ? 0 : .8,
    direction: () => -1, rest: () => stage.classList.contains("is-playing") ? "listen" : "" });
  if (done) return;
  const audio = screen.querySelector("audio");
  const play = screen.querySelector("[data-listen]");
  const progress = screen.querySelector(".stage-progress");
  const note = screen.querySelector(".music-note");
  play.addEventListener("click", async () => {
    if (!audio.paused) { audio.pause(); return; }
    note.textContent = "";
    try { await audio.play(); }
    catch { if (audio.isConnected) note.textContent = "Мелодия пока недоступна. Попробуй включить её ещё раз."; }
  });
  audio.addEventListener("play", () => { stage.classList.add("is-playing"); play.textContent = "Пауза"; });
  audio.addEventListener("pause", () => { stage.classList.remove("is-playing"); play.textContent = "▶ Продолжить мелодию"; });
  audio.addEventListener("timeupdate", () => {
    if (!audio.duration) return;
    const value = Math.round(audio.currentTime / audio.duration * 100);
    progress.setAttribute("aria-valuenow", value);
    progress.firstElementChild.style.width = `${value}%`;
  });
  audio.addEventListener("ended", () => mark("music"), { once: true });
  clean = () => { audio.pause(); pet.stop(); };
}

function openStoryChapter(index) {
  storyIndex = index;
  if (route!=="story") return navigate("story");
  render();
  screen.querySelector(".story-paragraphs h2")?.focus({preventScroll:true});
}

function followStory(destination) {
  if(destination==="diary"){
    group="moments";
    return navigate("moment-diary");
  }
  if(["moments","quiet","positive"].includes(destination)){
    group=destination==="quiet"?"quiet":"moments";
    navigate("courses");
    if(destination==="positive")screen.querySelector('[data-moment-section="positive"]')?.scrollIntoView({block:"start"});
    return;
  }
  navigate(destination);
}

function storyPage() {
  clean=mountStory(screen,profile,day,storyIndex,storyUnfold,{
    open:openStoryChapter,
    follow:followStory,
    choose(index,choice){
      syncProfile(profile);
      const seen=storyChoices(profile);
      if(seen.length!==index || index>=chapters.length || ![0,1].includes(choice))return render(true);
      profile.storyChoices=[...seen,choice];
      saveProfile(profile);
      storyIndex=index;
      storyUnfold=true;
      render(true);
      screen.querySelector(".story-outcome")?.scrollIntoView({block:"nearest"});
      screen.querySelector(".story-actions button")?.focus({preventScroll:true});
    }
  });
  storyUnfold=false;
}

function courses() {
  screen.innerHTML = cardGrid(profile, group, !profile.giftDays[day]);
  mountFrames(screen);
  const oasis = screen.querySelector("[data-landscape]");
  if (!oasis) return;
  const stopLandscape = animateOasis(oasis,oasisCount(profile));
  const stopFavorites = mountFavorites(screen.querySelector("[data-favorites-host]"),profile,saveProfile);
  clean = () => { stopFavorites?.(); stopLandscape(); };
}

function openDayQuestion(id,index) {
  activeCard = cards.find(card => card.id === id);
  episode = index;
  group = "moments";
  momentTab = "info";
  navigate("practice");
}

function startCard(level) {
  if (activeCard.course) {
    courseId = activeCard.id;
    navigate("course");
  } else if (activeCard.group === "moments") {
    episode = level || 0;
    phraseIndex = undefined;
    navigate("practice");
  } else {
    episode = level-1;
    navigate("practice");
  }
}

function showTools() {
  const wild = activeCard.id === "wild";
  const tile = screen.querySelector(wild ? `[data-mask="${activeMask.id}"]` : `.moment-card[data-card="${activeCard.id}"]`);
  if (!tile) return;
  const previous = screen.querySelector(".card-tools");
  const same = tile.hasAttribute("aria-expanded");
  const top = tile.getBoundingClientRect().top;
  screen.querySelector(".moment-card[aria-expanded]")?.removeAttribute("aria-expanded");
  previous?.remove();
  tile.setAttribute("aria-expanded","true");
  const index = [...tile.parentElement.children].indexOf(tile);
  tile.insertAdjacentHTML("afterend",cardDetails(profile,activeCard,momentTab,activeMask));
  const tools = tile.nextElementSibling;
  // Anchor the floating controls to the same grid cell without moving other cards.
  tools.style.gridRow = `${Math.floor(index/2)+1} / span 1`;
  extendFrame(tools.querySelector(".card-actions"),tile.dataset.rarity);
  tools.classList.toggle("right",index%2===1);
  tools.classList.toggle("entering",!same);
  if (previous) screen.scrollTop += tile.getBoundingClientRect().top-top;
}

function fitTools() {
  const tools = screen.querySelector(".card-tools");
  if (!tools) return;
  const box = screen.getBoundingClientRect();
  const tile = screen.querySelector(".moment-card[aria-expanded]").getBoundingClientRect();
  const panel = tools.getBoundingClientRect();
  const bottom = Math.min(box.bottom,tabs.getBoundingClientRect().top)-12;
  if (tools.querySelector(".card-reveal")) {
    screen.scrollTop += Math.max(0,panel.top+tools.offsetHeight-bottom);
    return;
  }
  const actions = tools.querySelector(".card-actions");
  const visible = Math.min(tools.offsetHeight,actions.offsetHeight+145);
  const overflow = panel.top+visible-bottom;
  const limit = (tools.querySelector(".moment-panel:empty") ? tile.top : panel.top)-box.top-8;
  screen.scrollTop += Math.min(limit,Math.max(0,overflow));
}

function openMask(id) {
  activeMask = masks.find(mask=>mask.id===id);
  selectCard("wild","");
}

function setCardGroup(card) {
  group = collectionGroup(card.group);
}

function openArrivals(card) {
  setCardGroup(card);
  momentTab = "";
  if (route!=="courses" && route!=="card") return navigate("courses");
  route = "courses";
  history.replaceState(routeState(),"");
  render();
}

function selectCard(id,tab) {
  const previousGroup = group;
  activeCard = cards.find(card=>card.id===id);
  setCardGroup(activeCard);
  momentTab = tab==="upgrade" && status(profile,activeCard).locked ? "info" : tab;
  if (route!=="courses" && route!=="card") return navigate("card");
  history.replaceState(routeState("card"),"");
  route = "card";
  const newGrid = previousGroup!==group || id!=="wild" && !screen.querySelector(`.moment-card[data-card="${id}"]`);
  if (newGrid || momentTab==="info" || momentTab==="upgrade" || screen.querySelector(".card-guide") || (tab && profile.chestArrivals?.[id])) return render();
  showTools();
  fitTools();
}

function showResult(message,shape=9/7,transfer=false,unlock=true) {
  const panel = screen.querySelector(".card-tools .moment-panel,.guide-content");
  if (momentTab!=="info") panel.replaceChildren();
  panel.insertAdjacentHTML("afterbegin",`<div class="upgrade-result"><canvas class="card-reveal" width="640" height="${Math.round(640/shape)}" aria-hidden="true"></canvas>${message}</div>`);
  const canvas = panel.querySelector(".card-reveal");
  if (momentTab==="info" && !transfer) {
    screen.scrollTop = 0;
    screen.querySelector(".guide-portrait").append(canvas);
    // Hand the portrait back to its idle animation after the longest reveal.
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (still) canvas.remove();
    else {
      const timing = {delay:2450,duration:180,fill:"backwards"};
      screen.querySelector(".guide-portrait .live-plant").animate([{opacity:0},{opacity:1}],timing);
      canvas.animate([{opacity:1},{opacity:0}],timing).onfinish = () => canvas.remove();
    }
  } else if (momentTab==="info") panel.firstElementChild.scrollIntoView({block:"nearest"});
  else fitTools();
  if (momentTab==="info" && unlock) scheduleLevelReveal(panel);
  return canvas;
}

function scheduleLevelReveal(panel) {
  const row=panel.querySelector(".phrase-level[aria-current]");
  const guide=panel.closest(".card-guide");
  const tile=guide.querySelector("[data-earned]");
  if (!row || !tile) return;
  panel.firstElementChild.insertAdjacentHTML("beforeend",'<button class="jump-level" data-unlocked>К новому уровню ↓</button>');
  const button=panel.querySelector("[data-unlocked]");
  const trigger=stageLevelUnlock(guide,row,tile);
  const stopPage=clean;
  let stopReveal;
  const timer=setTimeout(()=>{
    if (screen.scrollTop<=80 && !guide.hasAttribute("data-previewing")) openLevelReveal?.();
    else delete row.dataset.unlockAwait;
  },2600);
  openLevelReveal=(focus=false)=>{
    clearTimeout(timer);
    openLevelReveal=undefined;
    previewCardLevel(tile);
    button.remove();
    tile.closest(".guide-toolbar").scrollIntoView({block:"start"});
    if (focus) tile.focus({preventScroll:true});
    stopReveal=trigger(true);
  };
  clean=()=>{
    clearTimeout(timer);
    openLevelReveal=undefined;
    if (stopReveal) stopReveal(); else trigger();
    stopPage();
  };
}

function improveMask(expected) {
  syncProfile(profile);
  const result = upgradeMask(profile,activeMask,cards,expected);
  if (!result) return render(true);
  saveProfile(profile);
  momentTab = "info";
  history.replaceState(routeState(),"");
  render(true);
  const canvas = showResult(`<div class="joker-bonus">${shardArt(result.assembled)}
    <b>Ур. ${result.level} · ${result.assembled?"Джокер +1":"Обрывок 1 / 2"}</b></div>`);
  revealMask(canvas,activeMask,result.level,chestChime);
}

function askJoker(card) {
  syncProfile(profile);
  const state = status(profile,card);
  if (!profile.jokers || !acceptsJoker(card,state)) return render(true);
  const panel = screen.querySelector(".card-tools .moment-panel,.guide-content");
  panel.innerHTML = jokerPrompt(profile,card,state);
  if (screen.querySelector(".card-guide")) panel.scrollIntoView({block:"nearest"});
  fitTools();
  panel.querySelector("[data-cancel-wild]").focus({preventScroll:true});
}

function growCard(confirmation,expectedLevel) {
  syncProfile(profile);
  const card = confirmation ? cards.find(c=>c.id===confirmation.confirmWild) : activeCard;
  const state = status(profile,card);
  if (confirmation && (state.level!==Number(confirmation.from) || state.pieces!==Number(confirmation.copies) ||
      profile.jokers!==Number(confirmation.balance) || !acceptsJoker(card,state))) {
    render(true);
    screen.querySelector(".card-tools .moment-panel,.guide-content").textContent = "Запас изменился. Ничего не списано.";
    return fitTools();
  }
  const guide=screen.querySelector(".upgrade-guide");
  if (guide?.hasAttribute("data-upgrade-flight")) return;
  const motion=!confirmation && guide && !matchMedia("(prefers-reduced-motion: reduce)").matches;
  const copies=motion && guide.querySelector(".upgrade-resources > div").getBoundingClientRect();
  const stars=motion && document.querySelector('#player-bar [data-balance="stars"]').parentElement.getBoundingClientRect();
  if (!upgradeCard(profile,card,!!confirmation,expectedLevel)) return render(true);
  rememberCardContent(profile,card,state.level+1);
  const lastUpgrade=upgradedCards.get(card.id);
  upgradedCards.delete(card.id);
  upgradedCards.set(card.id,lastUpgrade || {level:state.level,pieces:state.pieces,need:state.need});
  delete profile.chestArrivals?.[card.id];
  saveProfile(profile);
  if (!motion) return finishCardUpgrade(card,state,confirmation);
  guide.dataset.upgradeFlight = "";
  guide.querySelector(".upgrade-pay").disabled = true;
  const stopPage=clean;
  const stopFlight=gatherUpgrade(guide,card,momentArt(card,state.level),copies,stars,()=>{
    if (!guide.isConnected) return;
    finishCardUpgrade(card,state,false,true);
  });
  clean=()=>{stopFlight();stopPage();};
}

function finishCardUpgrade(card,state,confirmation,burst=false) {
  if (!confirmation) momentTab = "info";
  if (momentTab!=="info") momentTab = "";
  history.replaceState(routeState(),"");
  render(true);
  const mask = masks.find(m=>m.id===card.group);
  const level = state.level+1;
  const title = `${card.course?.topic || card.title} · Ур. ${level}`;
  const message = activeCard.id==="wild" ? `<button class="joker-link" data-card="${card.id}">${title} ›</button>` : `<strong>${title}</strong>`;
  const aspect = card.chapters ? 1.5 : card.group==="moments" ? 8/7 : 9/7;
  const canvas = showResult(message,confirmation ? 9/7 : aspect,!!confirmation,!confirmation || activeCard===card);
  if (confirmation) {
    const paint = card.course ? paintCourse : card.group==="quiet" ? paintQuiet : paintTraining;
    castJoker(canvas,mask,maskLevel(profile,mask),card,level,paint,chestChime);
  } else if (card.course) celebrateCourse(canvas,card.id,level);
  else if (card.chapters) animateQuietUpgrade(canvas,card,level);
  else if (card.group==="moments") animateGrowth(canvas,card,level);
  else celebrateTraining(canvas,card.id,level);
  if (burst) {
    const stopBurst=burstUpgrade(screen.querySelector(".guide-portrait"),card.rank);
    const stopPage=clean;
    clean=()=>{stopBurst();stopPage();};
    chestChime([494,587,659,784][card.rank]);
    if(card.rank===3){chestChime(988,.11);chestChime(1318,.24);}
  }
  if (mask && mastery(profile,mask,cards).ready) {
    screen.querySelector(".upgrade-result").insertAdjacentHTML("beforeend",
      `<button class="joker-link" data-mask="${mask.id}">↑ ${mask.title} ›</button>`);
  }
}

function readNewPractice(card,index) {
  if (!profile.newCardContent?.[card.id]?.includes(index)) return false;
  syncProfile(profile);
  if (!readCardContent(profile,card,index)) return false;
  saveProfile(profile);
  return true;
}

function momentPractice() {
  const card = activeCard;
  const level = momentLevel(profile, card);
  const selected = Number.isInteger(episode) && episode >= 1 && episode <= level ? episode : 0;
  const phrases = momentProgram(card, level);
  const start = selected ? (selected-1)*6 : 0;
  const count = selected ? 6 : phrases.length;
  let index = Number.isInteger(phraseIndex) && phraseIndex>=start && phraseIndex<start+count ?
    phraseIndex : start + Math.abs(day)%count;
  const phrase = () => phrases[index];
  if (readNewPractice(card,index)) practiceEntry = true;
  screen.innerHTML = `<section class="page courses deck moment-detail moment-practice" data-rarity="${card.theme}">
    <button class="deck-back" type="button" data-go="card">‹ К карте</button>
    <div class="moment-hero">${momentImage(card, selected || level)}</div>
    <div class="moment-heading"><h1>${card.title}</h1>${selected ? `<small>Уровень ${selected}</small>` : ""}</div>
    <div class="moment-panel">
      <blockquote aria-live="polite">«${escapeHtml(phrase())}»</blockquote>
      <p>Повтори фразу вслух или про себя.</p>
      <button class="primary wide moment-action" type="button" data-begin>Я повторил(а)</button>
      <button class="secondary wide" type="button" data-next-moment>Другая фраза</button>
    </div>
  </section>`;
  const quote = screen.querySelector("blockquote");
  mountPhraseFavorite(quote,card,profile,saveProfile);
  screen.querySelector("[data-next-moment]").onclick = () => {
    index = start + (index-start+1)%count;
    phraseIndex = index;
    history.replaceState(routeState(),"");
    readNewPractice(card,index);
    quote.textContent = `«${phrase()}»`;
    mountPhraseFavorite(quote,card,profile,saveProfile);
  };
  screen.querySelector("[data-begin]").onclick = () => {
    if (localDay() !== day) updateDay();
    syncProfile(profile);
    recordPractice(profile,card,index);
    const granted = grantMomentCopy(profile, card, day);
    saveProfile(profile);
    showPracticeResult(card,index,Number(granted));
  };
}

function finishPositive(card,index) {
  updateDay();
  syncProfile(profile);
  const before = oasisCount(profile);
  const bonus = grantTraining(profile,card,day,index);
  const count = oasisCount(profile);
  const reward = finishWish(profile,day,"positive");
  if (reward) lastWish = reward.id;
  const previous = profile.memoryKeys;
  saveProfile(profile);
  const memory = memories.find(item => profile.memoryKeys.includes(item.id) && !previous.includes(item.id));
  const title = count === before ? "Упражнение повторено" : count === 168 ? "Оазис расцвёл!" : count === 1 ? "Первая капля!" : "Ещё одна капля!";
  if (reward?.miracle) miraclePending = true;
  showPracticeResult(card,index,bonus,title,`<canvas class="oasis-result" width="840" height="224" aria-hidden="true"></canvas>
    <p>Пустынный оазис · ${count} из 168</p>${reward ? rewardMarkup(reward,memory) : ""}`);
  const stop = animateOasis(dialog.querySelector(".oasis-result"),count,count>before);
  dialog.addEventListener("close",stop,{once:true});
}

function openNextPractice({card,index}) {
  activeCard=card;
  setCardGroup(card);
  momentTab="info";
  practiceEntry=true;
  if(card.group==="moments"){
    phraseIndex=index;
    episode=Math.floor(index/6)+1;
  }else if(card.tasks || card.course || card.chapters) episode=index;
  else episode=index-1;
  if(route==="practice"){
    history.replaceState(routeState(),"");
    render();
  }else navigate("practice");
}

function practiceCompletion(host,card,index,bonus,selectNext,mastered=false) {
  const others=cards.filter(other=>other!==card && other.group===card.group &&
    Boolean(other.tasks)===Boolean(card.tasks) && !status(profile,other).locked);
  const next=nextPractice(profile,card,others);
  const stop=mountPracticeReward(host,profile,card,index,status(profile,card),bonus,mastered);
  if(next){
    const button=document.createElement("button");
    button.type="button";
    button.className="secondary wide practice-completion-next";
    button.textContent=card.group==="moments" ? "Следующая новая фраза ›" : "Следующее новое задание ›";
    button.onclick=()=>selectNext(next);
    host.append(button);
  }
  return stop;
}

function showPracticeResult(card,index,bonus,title="Практика завершена!",extra="",mastered=false,trophy=false) {
  let continued=false;
  showDialog(title,`<div class="practice-completion"></div>${extra}`,"К карте",()=>{
    if(!continued && activeCard===card && ["practice","wash","treat"].includes(route)) {
      navigate("card");
      if(trophy && !dialog.hasAttribute("data-open-trophy"))showPracticeTrophy();
    }
  });
  const stop=practiceCompletion(dialog.querySelector(".practice-completion"),card,index,bonus,next=>{
    continued=true;
    dialog.close();
    openNextPractice(next);
  },mastered);
  if(mastered){
    const heading=dialog.querySelector("h2");
    heading.tabIndex=-1;
    heading.focus({preventScroll:true});
    dialog.scrollTop=0;
    deliverPracticeMedal(activeCard,()=>{continued=true;});
    if(trophy) dialog.querySelector("[data-medal-destination]").insertAdjacentHTML("afterend",
      '<button class="primary wide" type="button" data-practice-trophy>Вручается кубок ›</button>');
  }
  dialog.addEventListener("close",stop,{once:true});
}

function mountPracticeEntry() {
  const stop=welcomeToPractice(screen,profile,activeCard);
  const stopPage=clean;
  clean=()=>{stop();stopPage();};
}

function courseExercisePage(card,level) {
  const task=courseExercises[card.id][level-1];
  screen.innerHTML=`<section class="page courses deck moment-detail" data-rarity="${card.theme}">
    <button class="deck-back" data-go="card">‹ К карте</button>
    <div class="moment-heading"><h1>${escapeHtml(exerciseTitles[card.id][level-1])}</h1></div>
    <div class="moment-panel"><p>${escapeHtml(task)}</p>
      <button class="primary wide" data-finish-course-practice>Выполнено</button></div></section>`;
  screen.querySelector("[data-finish-course-practice]").onclick=()=>{
    syncProfile(profile);
    const bonus=completeExercise(profile,card,level);
    saveProfile(profile);
    showPracticeResult(card,level,bonus);
  };
}

function practicePage() {
  if (activeCard.course) {
    const {level,locked}=status(profile,activeCard);
    if (locked) return navigate("card");
    const selected=Math.max(1,Math.min(level,Number(episode)||1));
    if (readNewPractice(activeCard,selected)) practiceEntry=true;
    return courseExercisePage(activeCard,selected);
  }
  if (activeCard.tasks) {
    const card = activeCard;
    const index = Number.isInteger(episode) && episode >= 0 && episode < momentLevel(profile,card)*6 ? episode : 0;
    if (readNewPractice(card,index)) practiceEntry=true;
    if (card.group === "positive") {
      clean = dayStage(screen,profile,card,index,()=>finishPositive(card,index));
      return;
    }
    clean = dayStage(screen,profile,card,index,(_note,key)=>{
      syncProfile(profile);
      const bonus = grantTraining(profile,card,localDay(),index);
      const reward = finishWish(profile,localDay(),"gratitude");
      if (reward?.miracle) miraclePending = true;
      saveProfile(profile);
      const count = profile.sunlight[card.id].length;
      diaryArrival = {key, receipt:`<p>В дневнике · ${card.title} · ${count} из 42</p><div class="practice-completion"></div>${reward ? rewardMarkup(reward) : ""}`,
        mount:host=>practiceCompletion(host.querySelector(".practice-completion"),card,index,bonus,openNextPractice)};
      navigate("moment-diary");
    });
    return;
  }
  if (activeCard.group === "quiet") {
    const card = activeCard;
    const index = Number.isInteger(episode) && episode >= 0 && episode < 14 && episode % 7 < momentLevel(profile, card) ? episode : 0;
    if (readNewPractice(card,index)) practiceEntry=true;
    clean = quietPlayer(screen,profile,card,index,(position,done,elapsed)=>{
      syncProfile(profile);
      const granted = saveQuietPosition(profile,card,index,position,localDay(),done,elapsed);
      saveProfile(profile);
      if(done)showPracticeResult(card,index,granted);
      return granted;
    });
    return;
  }
  if (activeCard.group === "moments") return momentPractice();
  const level = status(profile,activeCard).level;
  const selected = Number.isInteger(episode) && episode>=0 && episode<level ? episode+1 : level;
  if (readNewPractice(activeCard,selected)) practiceEntry=true;
  clean = playPracticeLevel(screen,profile,activeCard,selected,()=>finishPractice(selected),()=>{
    clean();
    clean = practice(screen,activeCard,selected,day,()=>finishPractice(selected));
  });
}

const lessonSteps = [["video", "Сюжет"], ["text", "Практика"], ["test", "Тест"]];

function coursePage() {
  const course = courseCatalog.find((entry) => entry.id === courseId) ?? courseCatalog[0];
  activeCard = cards.find(card => card.id === course.id);
  if (!courseAvailable(profile, course)) {
    setCardGroup(activeCard);
    momentTab = "info";
    route = "card";
    history.replaceState(routeState(),"");
    return render();
  }
  const completed = course.lessons.filter(item => passedLesson(profile, item)).length;
  const current = lessonOn(profile, day).id;
  screen.innerHTML = `<section class="page courses mentor-list">${back("courses", "К курсам")}
    ${coursePortrait(profile,course)}
    <h1>${course.title}</h1><p class="muted">${course.intro}</p>
    <button class="secondary wide" data-card="${course.id}">К карте · Ур. ${momentLevel(profile,course)}</button>
    <div class="course-meter"><p>Пройдено ${completed} из ${course.lessons.length}</p>${progressBar(completed, course.lessons.length)}</div>
    <h2 class="course-lessons-title">Уроки</h2>
    <div class="course-list">${course.lessons.map((item, index) => {
      const { stage, result } = lessonState(profile, item);
      const step = lessonSteps.find(([id]) => id === stage)?.[1];
      const available = lessonAvailable(profile, item);
      const status = result?.passed ? "Пройден" : result ? "Повторить" : !available ? "После предыдущего урока" : stage === "video" ? "Начать" : `Продолжить · ${step}`;
      return `<button class="course-card ${result?.passed ? "lesson-completed" : ""} ${available ? "" : "lesson-locked"}" type="button" data-read="${item.id}" ${available ? "" : "disabled"}>
        <span class="course-index" aria-hidden="true">${result?.passed ? "✓" : available ? index + 1 : uiIcon("lock")}</span>
        <span class="course-card-copy"><strong>${item.title}</strong>
          <small>${status}${result ? ` · ${result.score} из ${item.questions.length}` : ""}</small>
          ${item.id === current ? '<small class="course-today">Сегодня в хотелках</small>' : ""}</span>
        <span aria-hidden="true">›</span>
      </button>`;
    }).join("")}</div>
  </section>`;
}

const lessonAction = (stage, label, secondary = false) =>
  `<button class="${secondary ? "secondary" : "primary"} wide" type="button" data-lesson-stage="${stage}">${label}</button>`;

function lessonQuiz(item, progress) {
  const answered = progress.draft.filter((answer) => answer != null).length;
  return `<form id="lesson-quiz" autocomplete="off"><div class="lesson-section-header"><h2>Проверь себя</h2>
      <p id="quiz-count" aria-live="polite">${answered} из ${item.questions.length}</p></div>
    <p class="muted">${item.questions.length===1 ? "Выбери один ответ. Если ошибёшься, попробуй ещё раз." : "У каждого вопроса один правильный ответ."}</p>
    ${item.questions.map((question, index) => `<fieldset class="quiz-question">
      <legend>${index + 1}. ${question.prompt}</legend>
      ${question.choices.map((choice, option) => `<label class="quiz-choice">
        <input type="radio" name="question-${index}" data-question="${index}" value="${option}" ${progress.draft[index] === option ? "checked" : ""}>
        <span>${choice}</span></label>`).join("")}
    </fieldset>`).join("")}
    <button class="primary wide" type="submit" ${answered < item.questions.length ? "disabled" : ""}>Проверить ответы</button>
    ${progress.result ? lessonAction("result", "Последний результат", true) : ""}
  </form>`;
}

function lessonResults(item, result, daily, course) {
  const next = course.lessons[course.lessons.indexOf(item)+1];
  const unlocked = courseCatalog.filter(c=>c.requires?.includes(course.id));
  const done = Boolean(maskOn(profile, day) & 8);
  return `<section class="lesson-score"><div><h2>Результат теста</h2><p>${!result.passed ? "Попробуй ещё раз, чтобы открыть следующий шаг." : daily && !done ? "Ответь на вопросы ещё раз, чтобы засчитать сегодняшнюю хотелку." : "Результат сохранён"}</p></div>
    <strong>${result.score}<small> / ${item.questions.length}</small></strong></section>
    ${daily && done ? `<div class="wish-mascot lesson-result-mascot">${speech(wishReplies.lesson, "list-speech")}<img src="${sprite(profile.outfit, "happy")}" alt="Сурикат"></div>` : ""}
    <ol class="quiz-review">${item.questions.map(({ prompt, choices, correct, explanation }, index) => {
      const answer = result.answers[index];
      const right = answer === correct;
      return `<li><h3>${prompt}</h3>
        <p class="answer-status ${right ? "answer-right" : "answer-wrong"}">${right ? "Верно" : "Твой ответ"} · ${choices[answer]}</p>
        ${right ? "" : `<p class="answer-status answer-right">Правильный ответ · ${choices[correct]}</p>`}
        <p class="muted">${explanation}</p></li>`;
    }).join("")}</ol>
    ${result.copies ? `<p class="course-won">За тест +${result.copies} ${result.copies === 1 ? "копия" : "копии"} · ${course.topic}</p>` : ""}
    ${result.passed && (!daily || !next) ? next ? `<button class="primary wide" data-read="${next.id}">Дальше · ${next.title}</button>`
      : `<h2>Курс пройден!</h2>${unlocked.map(c=>`<button class="primary wide" data-card="${c.id}">Доступен курс «${c.topic}»</button>`).join("")}` : ""}
    ${!daily || result.copies ? `<button class="secondary wide" data-card="${course.id}" data-improve>К улучшению карты</button>` : ""}
    ${lessonAction("test", "Повторить тест", result.passed)}
    ${daily ? finishFooter() : ""}`;
}

function lessonPage(daily = true) {
  const item = daily ? lessonOn(profile, day) : lessons.find((entry) => entry.id === readingId) ?? lessons[0];
  const course = courseCatalog.find((entry) => entry.lessons.includes(item));
  if (!lessonAvailable(profile, item)) {
    screen.innerHTML = `<section class="page courses"><h1>${item.title}</h1><p>Сначала открой курс и пройди предыдущий урок.</p>
      <button class="primary wide" type="button" data-course="${course.id}">К урокам</button></section>`;
    return;
  }
  const progress = lessonState(profile, item);
  const activeStep = progress.stage === "result" ? "test" : progress.stage;
  const currentIndex = lessonSteps.findIndex(([step]) => step === activeStep);
  let content;
  switch (progress.stage) {
    case "video":
      content = `${coursePortrait(profile,course)}
        <p class="lesson-intro muted">${item.intro}</p>${lessonAction("text", "К практике")}`;
      break;
    case "text":
      content = `<article class="lesson-body" aria-label="Текст урока">
        <p class="lesson-intro muted">${item.intro}</p>
        ${item.sections.map(([heading, body]) => `<section><h2>${heading}</h2><p>${body}</p></section>`).join("")}
        </article>${progress.result ? "" : lessonAction("test", "Перейти к тесту")}`;
      break;
    case "test": content = lessonQuiz(item, progress); break;
    case "result": content = lessonResults(item, progress.result, daily, course); break;
  }
  const dailyResult = daily && progress.stage === "result";
  screen.innerHTML = `<section class="page lesson-screen ${dailyResult ? "task-page" : ""}">
    ${dailyResult ? "" : daily ? back("missions", "К хотелкам") : `<button class="back" type="button" data-course="${course.id}"><span aria-hidden="true">‹</span> К урокам</button>`}
    <p class="lesson-course-name">${course.title}</p><h1 tabindex="-1">${item.title}</h1>
    <ol class="lesson-steps" aria-label="Этапы урока">${lessonSteps.map(([id, label], index) =>
      `<li ${id === activeStep ? 'aria-current="step"' : ""}>${progress.result || index < currentIndex
        ? `<button type="button" data-lesson-stage="${id === "test" && progress.result ? "result" : id}"><span>${index + 1}</span>${label}</button>`
        : `<span>${index + 1}</span>${label}`}</li>`).join("")}</ol>
    ${content}
  </section>`;
  for (const button of screen.querySelectorAll("[data-lesson-stage]")) button.addEventListener("click", () => {
    progress.stage = button.dataset.lessonStage;
    profile.lessonProgress[item.id] = progress;
    saveProfile(profile);
    render();
    screen.querySelector(".lesson-screen h1").focus({ preventScroll: true });
  });

  const form = screen.querySelector("#lesson-quiz");
  if (!form) return;
  form.addEventListener("change", ({ target }) => {
    progress.draft[Number(target.dataset.question)] = Number(target.value);
    profile.lessonProgress[item.id] = progress;
    saveProfile(profile);
    const answered = progress.draft.filter((answer) => answer != null).length;
    form.querySelector("#quiz-count").textContent = `${answered} из ${item.questions.length}`;
    form.querySelector("[type=submit]").disabled = answered < item.questions.length;
  });
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (localDay() !== day) {
      updateDay();
      if (daily) return;
    }
    const wasPassed = passedLesson(profile,item);
    const firstFinish = !wasPassed && item === course.lessons.at(-1);
    if (!gradeLesson(profile, item, day)) return;
    const result = lessonState(profile,item).result;
    if (result.score === item.questions.length) result.copies = lessonCopies(profile,course,day,wasPassed);
    if (result.passed && item.id === lessonOn(profile, day).id && !(maskOn(profile, day) & 8)) {
      mark("lesson");
    } else {
      saveProfile(profile);
      render();
    }
    if (firstFinish && result.passed && !dialog.open) {
      const card = cards.find(c=>c.id === course.id);
      revealCourse(showDialog,dialog,card,momentLevel(profile,card),true);
    }
    if (!dialog.open) screen.querySelector(".lesson-screen h1").focus({ preventScroll: true });
  });
}

function finishPractice(level=momentLevel(profile,activeCard)) {
  syncProfile(profile);
  recordPractice(profile,activeCard,level);
  const mastered=awardPracticeMedal(profile,activeCard);
  const trophy=mastered && unlockPracticeTrophy(profile,earnedPracticeMedals(profile,cards).length);
  const bonus = activeCard.id==="hike" ? 0 : grantTraining(profile,activeCard,localDay());
  saveProfile(profile);
  showPracticeResult(activeCard,level,bonus,mastered ? "Все семь уровней пройдены!" : undefined,"",mastered,trophy);
}

function care(training = false) {
  const done = !training && Boolean(maskOn(profile, day) & 2);
  const hungryZombie = profile.outfit === "meerkat" && !done;

  screen.innerHTML = `<section class="page task-page">${done ? "" : training ? back("card", "К карте") : back("missions", "К хотелкам")}<h1>Покормить</h1>
    <div class="stage treat ${done ? "stage-finished" : ""}" style="--speaker:36">
      <div class="stage-pet ${done ? "happy" : ""}" style="--direction:${hungryZombie ? 1 : -1}">${meerkatArt(hungryZombie ? "hungry" : profile.outfit, done ? "happy" : "tired")}</div>
      <button class="bowl" type="button" aria-label="Наполнить миску" ${done ? "disabled" : ""}>
        <img src="${toAsset("cave_bowl.webp")}" alt=""><span class="food-pile" aria-hidden="true"></span></button>
      ${done ? speech(wishReplies.treat, "stage-reply") : ""}
    </div>
    ${done ? finishFooter() : '<div class="measure"><span>Нажми на миску три раза</span><strong id="care-count">0/3</strong></div>' + progressBar(0, 3)}
  </section>`;
  const character = taskMeerkat({ mood: done ? "happy" : "tired", action: done ? "hop" : "", direction: () => hungryZombie ? 1 : -1 });
  if (done) { fillBowl(3); return; }
  let count = 0;
  const pet = screen.querySelector(".stage-pet");
  screen.querySelector(".bowl").addEventListener("click", () => {
    if (count >= 3) return;
    pet.classList.remove("nibble");
    void pet.offsetWidth;
    pet.classList.add("nibble");
    character.play("nibble", 490);
    count++;
    screen.querySelector("#care-count").textContent = `${count}/3`;
    screen.querySelector(".stage-progress > span").style.width = `${count / 3 * 100}%`;
    fillBowl(count);
    if (count === 3) training ? finishPractice(episode+1) : mark("treat");
  });
}

const foamPositions = [[15, 42], [33, 24], [52, 29], [74, 34], [86, 59], [58, 67], [29, 65]];

function wash(training = false) {
  const done = !training && Boolean(maskOn(profile, day) & 2);
  screen.innerHTML = `<section class="page task-page">${done ? "" : training ? back("card", "К карте") : back("missions", "К хотелкам")}<h1>Время для ванны</h1>
    <div class="stage bath ${done ? "stage-finished" : ""}">
      <div class="bath-room" aria-hidden="true"></div>
      <div class="stage-pet ${done ? "happy" : ""}">${meerkatArt(profile.outfit, done ? "happy" : "sitting")}</div>
      <img class="bath-tub" src="${toAsset("cave_tub.webp")}" alt="">
      ${done ? speech(wishReplies.wash, "stage-reply")
        : `<div class="foam-field" aria-label="Пена">${foamPositions.map(([x, y], i) =>
          `<button class="foam-bubble" type="button" style="--x:${x}%;--y:${y}%;--i:${i}" aria-label="Убрать пену ${i + 1}"></button>`).join("")}</div>`}
    </div>
    ${done ? finishFooter() : `<div class="measure"><span>Проведи пальцем по пене</span><strong id="foam-count">0/${foamPositions.length}</strong></div>
      ${progressBar(0, foamPositions.length)}<p class="walk-note">На пузырьки можно нажимать.</p>`}
  </section>`;
  const pet = taskMeerkat({ mood: done ? "happy" : "calm", action: done ? "hop" : "", sit: done ? 0 : .65, direction: () => -1 });
  if (done) return;
  const field = screen.querySelector(".foam-field");
  const counter = screen.querySelector("#foam-count");
  const indicator = screen.querySelector(".stage-progress span");
  let remaining = foamPositions.length;
  let pointer;
  function clearBubble(bubble) {
    if (!bubble || bubble.disabled) return;
    bubble.disabled = true;
    bubble.classList.add("foam-cleared");
    pet.play("perk");
    remaining--;
    counter.textContent = `${foamPositions.length - remaining}/${foamPositions.length}`;
    indicator.style.width = `${100 * (1 - remaining / foamPositions.length)}%`;
    if (remaining === 0) training ? finishPractice(episode+1) : mark("wash");
  }
  function wipe(event) {
    if (event.pointerId !== pointer) return;
    const bubble = document.elementFromPoint(event.clientX, event.clientY)?.closest(".foam-bubble");
    if (field.contains(bubble)) clearBubble(bubble);
  }
  field.addEventListener("pointerdown", (event) => {
    if (event.button !== 0 || pointer != null) return;
    pointer = event.pointerId;
    field.setPointerCapture(pointer);
    wipe(event);
  });
  field.addEventListener("pointermove", wipe);
  field.addEventListener("lostpointercapture", () => { pointer = null; });
  field.addEventListener("click", (event) => clearBubble(event.target.closest(".foam-bubble")));
}

function postcardPage() {
  const done = Boolean(maskOn(profile, day) & 4);
  screen.innerHTML = `<section class="page task-page postcard-page">${done ? "" : back("missions", "К хотелкам")}<h1>Письмо из пещеры</h1>
    <figure class="postcard"><img src="${toAsset("story_postcard.jpg")}" alt="Следы на снегу у светящегося окна"></figure>
    <div class="wish-mascot postcard-mascot">${speech(done ? wishReplies.postcard
    : "Если однажды забудешь, как здорово гулять вместе, посмотри на эти следы. Я нарисовал их для нас.", "list-speech")}
    <img src="${sprite(profile.outfit, done ? "happy" : "calm")}" alt="Сурикат"></div>
    ${done ? finishFooter() : '<footer class="postcard-actions"><button class="primary wide" type="button" data-hang-postcard>Повесить в пещере</button><button class="secondary wide" type="button" data-finish="postcard">Сохранить в гардеробе</button></footer>'}
  </section>`;
}

function fillBowl(count) {
  const pile = screen.querySelector(".food-pile");
  pile.innerHTML = Array.from({ length: count * 7 }, (_, index) => {
    const row = Math.floor(index / 7), col = index % 7;
    const x = 23 + col * 9 + row % 2 * 2.5;
    const y = 31 - row * 7 - (col === 0 || col === 6 ? 3 : 0);
    return `<span class="pellet" style="left:${x}%;top:${y}%"></span>`;
  }).join("");
}

function postcardArt(id, width = 600) {
  return `<canvas width="${width}" height="${width * .6}" data-postcard="${id}" aria-hidden="true"></canvas>`;
}

function showDiscovery(id) {
  const scene = discoveries[id];
  showDialog(scene.title, `<div class="still-scene">${postcardArt(id)}</div><p>${scene.story}</p>
    ${route === "home" ? '<button class="primary wide" type="button" data-sheet-go="album">В альбом</button>' : ""}`, "Закрыть");
  if (route === "home") dialog.querySelector(".dialog-actions button").className = "secondary";
  paintDiscoveries(dialog, profile);
}

function archivedScene(scene) {
  // A replay of stored furniture uses a temporary room, never the saved inventory.
  const room = sceneRoom(scene, profile);
  const mood = moodOf(profile.happiness);
  showDialog(scene.title, `<div class="home replay-room" inert><div class="room">${roomMarkup(mood)}</div></div>
    <p>${scene.story}</p>`, "В альбом");
  const stop = mountBurrow(dialog.querySelector(".room"), room, mood, { replay: scene.key, onDiscover() {} });
  dialog.addEventListener("close", stop, { once: true });
}

function sceneRequirement(scene) {
  const owned = availableOptions(profile, scene.slot).some(item => item.id === scene.kind);
  const instruction = scene.kind === "empty" ? "Сними украшение с нижней полки."
    : owned ? "Установи предмет в инвентаре, затем коснись его в пещере."
    : scene.kind === "postcard" ? "Открой письмо от суриката на третий день."
    : scene.kind === "lantern" ? "Заверши первые раскопки и повесь картину."
    : scene.kind === "excavationlamp" ? "Ищи этот светильник на третьей глубине раскопок."
    : "Получи этот предмет и установи его в пещере.";
  showDialog(sceneLabel(scene), `<div class="still-scene">${postcardArt(scene.key)}</div><p>${instruction}</p>
    ${owned ? '<button class="primary wide" data-sheet-go="wardrobe">В инвентарь</button>' : ""}`, "Закрыть");
  paintDiscoveries(dialog, profile);
}

function albumScenes() {
  const book = screen.querySelector(".scene-book");
  const filter = book.querySelector("select");
  const list = book.querySelector(".scene-pages");
  const current = sceneList.filter(scene => inRoom(scene, profile));
  const collected = sceneList.filter(scene => profile.discoveries[scene.key]);
  const categories = { current: "В пещере", collected: "Собрано", lantern: "Фонари", books: "Книги", telescope: "Телескоп на полке" };
  const sets = { current, collected, ...groups };
  filter.innerHTML = Object.entries(sets).map(([id, entries]) => {
    const title = categories[id] || wardrobeSlots[id].title;
    const known = entries.filter(scene => profile.discoveries[scene.key]).length;
    return `<option value="${id}">${title} · ${known}/${id === "collected" ? sceneList.length : entries.length}</option>`;
  }).join("");
  const focus = discoveries[albumFocus];
  albumFocus = "";
  if (focus) current.sort((a,b) => Number(b === focus) - Number(a === focus));
  let page = 0;
  function show() {
    const entries = sets[filter.value];
    const pages = Math.ceil(entries.length / 5);
    list.innerHTML = entries.slice(page*5,page*5+5).map(scene => {
      const known = profile.discoveries[scene.key];
      const available = inRoom(scene, profile);
      const caption = known ? "Посмотреть" : available ? "Открыть в пещере" : "Как открыть?";
      return `<button class="scene-card ${known ? "collected" : ""}" type="button" data-scene="${scene.key}">
        ${postcardArt(scene.key, 320)}
        <span><strong>${scene.title}</strong><em>${sceneLabel(scene)}</em><small>${caption}</small></span>
        <i aria-hidden="true">${known ? "▶" : available ? "›" : uiIcon("lock")}</i></button>`;
    }).join("") || "<p>Коснись предмета в пещере, чтобы сохранить первую сцену.</p>";
    book.querySelector(".scene-pager").hidden = pages <= 1;
    book.querySelector("output").textContent = (page + 1) + " / " + pages;
    paintDiscoveries(list, profile);
  }
  filter.onchange = () => { page = 0; show(); };
  for (const button of book.querySelectorAll("[data-page-step]")) {
    button.onclick = () => {
      const pages = Math.ceil(sets[filter.value].length / 5);
      page = (page + Number(button.dataset.pageStep) + pages) % pages;
      show();
      book.scrollIntoView({ block: "start" });
    };
  }
  show();
}

function deliverPracticeMedal(card,beforeOpen) {
  dialog.querySelector(".practice-medal-stage").insertAdjacentHTML("afterend",
    '<button type="button" class="secondary wide practice-medal-destination" data-medal-destination>В альбом медалей ›</button>');
  dialog.querySelector("[data-medal-destination]").onclick=()=>{
    beforeOpen?.();
    dialog.close();
    if(route!=="album")navigate("album");
    const book=screen.querySelector(".practice-medal-album");
    book.open=true;
    book.scrollIntoView({block:"start"});
  };
  const cancel=flyPracticeMedal(dialog,card);
  dialog.addEventListener("close",cancel,{once:true});
}

function showPracticeTrophy() {
  syncProfile(profile);
  const medals=earnedPracticeMedals(profile,cards);
  if(!quantityOf(profile,trophyId))return;
  const celebrate=!profile.practiceTrophyPresented;
  if(celebrate){
    profile.practiceTrophyPresented=true;
    saveProfile(profile);
    const entry=screen.querySelector(".practice-trophy-progress [data-practice-trophy]");
    if(entry)entry.textContent="Открыть кубок ›";
  }
  showDialog("Кубок мастера практик",trophyCeremony(profile,medals,celebrate),"Закрыть");
  const heading=dialog.querySelector("h2");
  heading.tabIndex=-1;
  heading.focus({preventScroll:true});
  dialog.scrollTop=0;
  if(celebrate)dialog.addEventListener("close",animateTrophyCeremony(dialog,chestChime),{once:true});
}

function showPracticeMedal(card, earnedNow=false) {
  showDialog("Медаль практики",`${earnedNow?`<div class="practice-medal-pet">${meerkatArt(profile.outfit,"happy","")}</div>`:""}${medalMarkup(card,earnedNow)}`,"Готово");
  if(!earnedNow)return;
  deliverPracticeMedal(card);
  if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;
  previewActor=animateMeerkat(dialog.querySelector(".practice-medal-pet .meerkat-rig"),{mood:"happy",action:medalPose(card)});
  previewActor.play(medalPose(card),1900);
  const stop=lightPracticeMedal(dialog);
  dialog.addEventListener("close",stop,{once:true});
}

function updateAlbumProfile(write) {
  syncProfile(profile);
  write(profile);
  saveProfile(profile);
}

function albumPage() {
  const count = profile.memoryKeys.length;
  const medals=earnedPracticeMedals(profile,cards).length;
  if(unlockPracticeTrophy(profile,medals))saveProfile(profile);
  screen.innerHTML = `<section class="page album">
    ${back("profile", "В профиль")}
    <header class="album-head"><div><h1>Альбом пещеры</h1><p>${count} из ${memories.length} воспоминаний</p></div>${uiIcon("album")}</header>
    ${storyAlbum(profile)}
    ${postcardShelf(profile)}
    ${trophyProgress(profile,medals)}
    ${medalAlbum(profile,cards)}
    <section class="scene-book">
      <h2>Открытия пещеры <small>${Object.keys(profile.discoveries).length} / ${sceneList.length}</small></h2>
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
    ${progressBar(count, memories.length)}
    <div class="album-grid">${memories.map((memory) => {
      const earned = profile.memoryKeys.includes(memory.id);
      return `<button class="memory-card ${earned ? "" : "memory-locked"}" type="button" data-memory="${memory.id}">
        <img src="${toAsset(memory.image)}" alt="">
        <span><strong>${memory.title}</strong><small>${earned ? "Открыть карточку" : memory.hint}</small></span>
      </button>`;
    }).join("")}</div>
  </section>`;
  albumScenes();
  const stopPostcards=mountPostcardArrival(screen.querySelector("[data-postcard-arrival]"),profile,updateAlbumProfile,(_id,caption)=>{
    screen.querySelector(".postcard-album-entry small").textContent=caption;
  });
  const stopMedals=mountMedalInbox(screen.querySelector(".practice-medal-album"),profile,cards,updateAlbumProfile);
  clean=()=>{stopMedals();stopPostcards();};
}

function showMemory(id) {
  const item = memories.find((memory) => memory.id === id);
  if (!item) return;
  const earned = profile.memoryKeys.includes(id);
  const picture = { lantern: "lantern", letter: "postcard" }[id];
  showDialog(item.title, `<img class="memory-detail" src="${toAsset(item.image)}" alt="">
    <p>${earned ? item.story : item.hint}</p>
    ${earned && picture && profile.picture !== picture
      ? `<button class="primary wide" type="button" data-memory-picture="${picture}">Повесить в пещере</button>` : ""}
    ${earned && picture && profile.picture === picture ? '<p class="purchase-status">Уже висит в пещере</p>' : ""}`, "Закрыть");
}

function itemArt(slot, item) {
  const image = slot === "outfit" ? sprite(item.id) : item.image ? toAsset(item.image) : null;
  return image ? `<img src="${image}" alt="">`
    : `<canvas width="288" height="176" data-art="${item.id}" aria-hidden="true"></canvas>`;
}

function drawItemArt(container) {
  for (const canvas of container.querySelectorAll("[data-art]")) paintItemPreview(canvas, canvas.dataset.art);
}

const tiers = ["", "I", "II", "III"];
const tierLabel = (tier) => `Уровень ${tiers[tier]}`;
const itemGrade = (item) => item.id === "pushkarik" ? item.rarity : item.tier ? tierLabel(item.tier) : ["postcard", "lantern"].includes(item.id) ? "Памятный" : "Базовый";

function wardrobe(focus = false) {
  const upgrade = nextEquipment(profile);
  const categories = Object.entries(wardrobeSlots).map(([slot, category]) => {
    const items = availableOptions(profile, slot).filter((item) => item.id !== "empty")
      .sort((a, b) => (b.tier ?? 0) - (a.tier ?? 0));
    if (!items.length) return "";
    return `<section class="inventory-group" data-inventory-group="${slot}">
      <header><h2>${category.title}</h2><small>${items.length}</small></header>
      ${slot === "equipment" && upgrade ? `<button type="button" class="equipment-upgrade" data-purchase="equipment" data-purchase-id="${upgrade.item.id}">
        <span><b>Улучшить снаряжение</b><small>${upgrade.item.label} · ${itemBonus(upgrade.item)}</small></span><strong>${upgrade.price} ${uiIcon("stars")}</strong></button>` : ""}
      <div class="inventory-grid">
        ${slot === "outfit" && !quantityOf(profile, "pushkarik") ? `<button class="inventory-cell grade-3" type="button" data-bundle-details="pushkarik">
          <span class="inventory-art">${itemArt(slot, itemById("pushkarik"))}</span>
          <strong>Пушкарик</strong><small>Легендарный · Примерить</small>
        </button>` : ""}
        ${items.map((item) => `<button class="inventory-cell grade-${item.tier ?? 0}${profile[slot] === item.id ? " equipped" : ""}" type="button"
        data-inventory-item="${item.id}" data-item-slot="${slot}">
        <span class="inventory-art">${itemArt(slot, item)}${item.tier ? `<small class="inventory-qty">×${quantityOf(profile, item.id)}</small>` : ""}</span>
        <strong>${item.label}</strong><small>${profile[slot] === item.id ? "Установлено" : itemGrade(item)}</small>
      </button>`).join("")}</div></section>`;
  });
  screen.innerHTML = `<section class="page inventory deck">${collectionHeader("items", !profile.giftDays[day])}
    <button class="contract-launch" type="button" data-open-contract><span aria-hidden="true">${uiIcon("craft")}</span>
      <span><strong>Крафт</strong><small>Три предмета одного типа и уровня</small></span><span aria-hidden="true">›</span></button>
    <div class="inventory-groups">${categories.join("")}</div>
  </section>`;
  drawItemArt(screen);
  clean = watchItems(screen,dialog,profile,focus,chestChime);
}

function refreshInventory() {
  const scroll = screen.scrollTop;
  clean();
  wardrobe();
  markArrivals(profile);
  screen.scrollTop = scroll;
}

function fittingRoom(items) {
  if (items.every(item => profile[item.slot] === item.id)) return;
  const slot = items.length > 1 ? "bundle" : items[0].slot;
  // Crop the same painted room on both sides so even small shelf items line up.
  const [x, y, width] = {
    outfit: [368, 325, 850], bundle: [0, 130, 1500], bed: [0, 465, 870],
    window: [424, 236, 650], rug: [350, 515, 870], shelf: [155, 188, 395],
    charm: [803, 166, 434], clock: [245, 180, 455], desk: [972, 322, 528],
    equipment: [1050, 566, 450], cushion: [733, 571, 413], plant: [296, 525, 427], picture: [984, 230, 483]
  }[slot];
  const preview = document.createElement("div");
  preview.className = "fitting";
  preview.innerHTML = `<div class="fitting-view"></div>
    <div class="compare" role="group" aria-label="Сравнить в пещере">
      <button type="button" aria-pressed="false">Сейчас</button>
      <button type="button" aria-pressed="true">Примерка</button>
    </div>`;
  const art = dialog.querySelector(".product-art");
  if (art) art.replaceWith(preview);
  else dialog.querySelector(".bundle-items").before(preview);
  const view = preview.firstElementChild;
  const buttons = preview.querySelectorAll("button");
  const candidate = { ...profile };
  for (const item of items) candidate[item.slot] = item.id;
  const room = document.createElement("canvas");
  room.width = 1500;
  room.height = 1000;
  async function display(after) {
    buttons.forEach((button, i) => button.setAttribute("aria-pressed", String(i === Number(after))));
    const state = after ? candidate : profile;
    const frame = document.createElement("canvas");
    frame.width = 720;
    frame.height = 400;
    frame.setAttribute("aria-hidden", "true");
    await paintBurrow(room, state);
    if (!view.isConnected || !dialog.open || buttons[Number(after)].getAttribute("aria-pressed") !== "true") return;
    stopPreview();
    view.replaceChildren(frame);
    frame.getContext("2d").drawImage(room, x, y, width, width * 5 / 9, 0, 0, 720, 400);
    if (slot === "outfit" || slot === "bundle") {
      view.classList.toggle("whole-room", slot === "bundle");
      view.insertAdjacentHTML("beforeend", meerkatArt(state.outfit));
      previewActor = animateMeerkat(view.querySelector(".meerkat-rig"), { action: "perk" });
      if (state.outfit === "heisenberg") previewActor.play("crystal", 3250);
    }
  }
  buttons.forEach((button, i) => button.onclick = () => {
    if (button.getAttribute("aria-pressed") !== "true") display(Boolean(i));
  });
  display(true);
}

function showInventoryItem(slot, id) {
  const item = availableOptions(profile, slot).find((entry) => entry.id === id);
  if (!item) return;
  const active = profile[slot] === id;
  const attributes = `data-item-slot="${slot}" data-use-item="${id}"`;
  showDialog(item.label, `<div class="item-art product-art grade-${item.tier ?? 0}">${itemArt(slot, item)}</div>
    <p class="product-kind">${wardrobeSlots[slot].title} · ${itemGrade(item)}${item.tier ? ` · ×${quantityOf(profile, id)}` : ""}</p>
    ${item.description ? `<p>${item.description}</p>` : ""}
    ${item.tier && itemBonus(item) ? `<p class="item-bonus">${itemBonus(item)}</p>` : ""}
    <div class="product-actions">${active
      ? `<span class="purchase-status">Установлено</span><button class="secondary" type="button" data-sheet-go="home" data-focus-slot="${slot}">Посмотреть в пещере</button>
        ${id !== wardrobeSlots[slot].options[0].id ? `<button class="secondary" type="button" data-item-slot="${slot}" data-clear-item="${id}">Снять</button>` : ""}`
      : `<button class="primary" type="button" ${attributes}>Использовать</button>`}</div>`, "Закрыть");
  dialog.scrollTop = 0;
  fittingRoom([{ slot, id }]);
  if (!active) dialog.querySelector(".dialog-actions button").className = "secondary";
  drawItemArt(dialog);
}

function showContract(focus) {
  const used = contractSlots.filter(Boolean);
  const otherSlots = contractSlots.filter((id, index) => id && index !== pickingSlot);
  const first = itemById(otherSlots[0]);
  const candidates = pickingSlot < 0 ? [] : collectibleItems.filter((item) => canAddMaterial(profile, otherSlots, item.id));
  const results = craftPreview(profile, contractSlots);
  const result = results[0];
  const activeMaterial = result && used.find((id) => profile[result.slot] === id
    && quantityOf(profile, id) === used.filter((entry) => entry === id).length);
  const scroll = dialog.scrollTop;
  dialog.innerHTML = `<div class="contract-panel">
    <form method="dialog"><button class="sheet-close" aria-label="Закрыть" autofocus>×</button></form>
    <h2 id="dialog-title">Контракт</h2><p>Три предмета одного типа и уровня дадут случайную вещь этого типа на уровень выше.</p>
    <div class="contract-slots" role="group" aria-label="Материалы">${contractSlots.map((id, index) => {
      const item = itemById(id);
      return `<button type="button" class="contract-slot ${item ? "grade-" + item.tier : ""}" data-contract-slot="${index}"
        aria-pressed="${index === pickingSlot}" aria-label="Ячейка ${index + 1}${item ? ` · ${item.label}` : " · добавить предмет"}">
        ${item ? `${itemArt(item.slot, item)}<strong>${item.label}</strong>` : '<span aria-hidden="true">+</span>'}</button>`;
    }).join("")}</div>
    <span class="contract-arrow" aria-hidden="true">↓</span>
    <div class="contract-output ${result ? `grade-${result.tier} contract-ready` : ""}" aria-live="polite">
      ${result ? `<div class="contract-results"><strong>${tierLabel(result.tier)} · ${results.length === 1 ? "Результат" : `Один из ${results.length} вариантов`}</strong>
        <div class="contract-result-grid">${results.map((item) => `<div>${itemArt(item.slot, item)}<small>${item.label}</small></div>`).join("")}</div></div>`
        : "<span aria-hidden='true'>✧</span><small>Результат появится после выбора трёх предметов</small>"}
    </div>
    ${activeMaterial ? `<p class="contract-warning">«${itemById(activeMaterial).label}» снимется: в контракт уйдёт последняя копия.</p>` : ""}
    ${pickingSlot >= 0 ? `<section class="contract-picker">
      <div class="section-header"><h3>${first ? `${wardrobeSlots[first.slot].type} · ${tierLabel(first.tier)}` : "Предметы для контракта"}</h3>
        ${contractSlots[pickingSlot] ? '<button class="text-button" type="button" data-remove-material>Убрать</button>' : ""}</div>
      ${candidates.length ? `<div class="contract-candidates">${candidates.map((item) =>
        `<button class="contract-material" type="button" data-material="${item.id}">${itemArt(item.slot, item)}
          <span><strong>${item.label}</strong><small>${tierLabel(item.tier)} · доступно ${quantityOf(profile, item.id) - otherSlots.filter((id) => id === item.id).length}</small></span><span aria-hidden="true">+</span></button>`).join("")}</div>`
        : '<p class="muted">Подходящих копий пока нет.</p>'}
    </section>` : ""}
    <div class="contract-actions">
      <button class="primary wide" type="button" data-craft-submit ${result ? "" : "disabled"}>Создать предмет</button>
      ${used.length ? '<button class="secondary wide" type="button" data-reset-contract>Очистить ячейки</button>' : ""}
    </div></div>`;
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = scroll;
  drawItemArt(dialog);
  if (focus) dialog.querySelector(focus)?.focus({ preventScroll: true });
}

function resetContract() {
  contractSlots = [null, null, null];
  pickingSlot = 0;
}

function addContractMaterial(id) {
  if (pickingSlot < 0 || !canAddMaterial(profile, contractSlots.filter((value, index) => value && index !== pickingSlot), id)) return;
  contractSlots[pickingSlot] = id;
  pickingSlot = contractSlots.indexOf(null);
  showContract(pickingSlot < 0 ? "[data-craft-submit]" : `[data-contract-slot="${pickingSlot}"]`);
}

function finishCraft() {
  syncProfile(profile);
  const item = craftItem(profile, contractSlots);
  if (item && profile.itemArrivals) {
    for (const id of contractSlots) {
      if (!quantityOf(profile,id)) delete profile.itemArrivals[id];
      else if (profile.itemArrivals[id]) profile.itemArrivals[id] = Math.min(profile.itemArrivals[id],quantityOf(profile,id));
    }
  }
  resetContract();
  if (!item) { showContract(); return; }
  rememberItems(profile, { item });
  recordCraft(profile, day);
  saveProfile(profile);
  refreshInventory();
  fuse(dialog, item, itemArt(item.slot, item), itemBonus(item), chestChime);
  drawItemArt(dialog);
}

let trailPet;

function refreshAdventure(hit, focus = false) {
  const scroll = screen.scrollTop;
  if (route === "dig") {
    clean();
    screen.innerHTML = digView(profile, day, hit, itemArt);
    drawItemArt(screen);
    const pet = screen.querySelector(".dig-cover-pet .meerkat-rig");
    clean = pet ? animateMeerkat(pet, { direction: () => -1 }).stop : () => {};
    if (focus && hit != null) {
      const cells = [...screen.querySelectorAll("[data-dig-cell]:not(:disabled)")];
      const next = cells.find((cell) => Number(cell.dataset.digCell) > hit) ?? cells[0]
        ?? screen.querySelector("[data-dig-repair]:not(:disabled)") ?? screen.querySelector("[data-dig-finish]");
      next?.focus({ preventScroll: true });
    }
  } else if (route === "missions") {
    missionPage();
  } else if (route === "trail") {
    clean();
    screen.innerHTML = trailView(profile, day);
    const actor = screen.querySelector(".trail-actor");
    trailPet = animateMeerkat(actor.querySelector(".meerkat-rig"), { direction: () => Number(actor.dataset.direction) || 1 });
    clean = trailPet.stop;
    updateTrailMap(screen, profile, day, { init: true });
    updateMotionNote();
  }
  if (route === "dig") {
    screen.scrollTop = hit == null || profile.expedition?.find ? 0 : scroll;
    screen.querySelector(".dig-verdict:not(.dig-found)")?.scrollIntoView({ block: "nearest" });
  } else screen.scrollTop = scroll;
  if (route === "missions") animateTaskCrowns();
  if (hit != null) {
    const cell = screen.querySelector(".just-dug");
    sparkle(cell, cell?.classList.contains("found") ? "#6ffffa" : "#ffbc61", cell?.classList.contains("found") ? 100 : 38);
  }
}

function showLoot(title, reward, deliver=false) {
  const image = reward.item ? `<span class="item-art">${itemArt(reward.item.slot, reward.item)}</span>`
    : reward.chests?.length ? chestArt(reward.chests[0]) : '<span class="reward-gem" aria-hidden="true">✦</span>';
  showDialog(title, `<div class="reward-burst">
    <span class="reward-halo"></span><span class="reward-rays">${rewardSparks()}</span>${image}</div>
    ${lootSummary(reward)}
    ${(deliver ? [] : reward.chests ?? []).map((key) => `<button class="primary wide" type="button" data-chest-open="${key}">
      ${reward.chests.length === 1 ? "Открыть сундук" : `Открыть ${chestTypes[key].title.toLowerCase()}`}</button>`).join("")}
    ${reward.fragment?.ready ? '<button class="primary wide" type="button" data-sheet-go="courses">К курсам</button>' : ""}`, "Забрать");
  drawItemArt(dialog);
  if(deliver){
    const heading=dialog.querySelector("h2");
    heading.tabIndex=-1;
    heading.focus({preventScroll:true});
    dialog.scrollTop=0;
    const stop=mountMissionRewardFlight(dialog,screen,reward,profile,prettyCount,chestChime);
    const stopPage=clean;
    clean=()=>{stop();stopPage();};
  }
}

function jumpToLevel(smooth = false, preferReward = false) {
  const current = (preferReward ? screen.querySelector(".level-ready") : null) ?? screen.querySelector(".level-row[aria-current]");
  if (!current) return;
  const view = screen.getBoundingClientRect();
  const row = current.getBoundingClientRect();
  const top = screen.scrollTop + row.top - view.top + row.height / 2 - view.height * .62;
  const animate = smooth && !matchMedia("(prefers-reduced-motion: reduce)").matches;
  screen.scrollTo({ top, behavior: animate ? "smooth" : "auto" });
}

function renderLevels(retainScroll = false) {
  const scroll = screen.scrollTop;
  screen.innerHTML = levelsView(profile);
  if (retainScroll) screen.scrollTop = scroll;
}

function previewLevel(level) {
  updateDay();
  syncProfile(profile);
  if (levelRewardState(profile, level) !== "ready") { renderLevels(true); return; }
  showChestPreview(levelRewards[level - 1].chest, `Награда ${level}-го уровня`, level);
}

function showChestPreview(key, title, level, quantity = 1) {
  const stock = level ? 0 : chestCount(profile, key);
  if (!level && !stock) return;
  const { title: name, rarity, stars } = chestTypes[key];
  const extra = level ? levelRewards[level - 1].extra : {};
  const starAmount = (stars + (extra.stars ?? 0)) * (hasDoubleStars(profile, day) ? 2 : 1);
  const bonusItem = extra.item ? itemById(extra.item).label : "";
  showDialog(title ?? name, `<section class="chest-preview chest-theme-${key}">
    <div class="chest-preview-art">${chestArt(key)}</div>
    ${title ? `<strong class="chest-preview-name">${name}</strong>` : ""}<p class="chest-rarity">${rarity}</p>
    ${stock > 1 ? `<p class="chest-bonus">В запасе ×${prettyCount(stock)} · Награды за один</p>` : ""}
    <ul class="chest-preview-loot" aria-label="Содержимое сундука">
      <li>${uiIcon("stars")}<strong>+${prettyCount(starAmount)}</strong><small>Звёзды</small></li>
      <li>${uiIcon("wardrobe")}<strong>${bonusItem ? "×2" : "×1"}</strong><small>${bonusItem ? "Предмета" : "Предмет"}</small></li>
      <li>${uiIcon("fragment")}<strong>100%</strong><small>Обрывки карты</small></li>
    </ul>
    ${bonusItem ? `<p class="chest-bonus">Бонус уровня · ${escapeHtml(bonusItem)}</p>` : ""}
    ${extra.crystals ? `<p class="chest-bonus">${uiIcon("crystals")} +${extra.crystals} кристаллов · до +${extra.vitality}% сил</p>` : ""}
    <button type="button" class="chest-action" data-reveal-chest="${key}"
      ${level ? `data-reveal-level="${level}"` : ""}>${stock > 1 ? "Открыть один" : "Открыть сундук"}</button>
    ${stock > 1 ? `<button type="button" class="chest-action open-stack" data-open-stack="${key}" data-open-count="${stock}">Открыть все ×${prettyCount(stock)}</button>` : ""}</section>`, quantity > 1 ? "Оставить в «Хотелках»" : "Позже");
  dialog.querySelector(".dialog-actions button").className = "secondary";
  const atlas = new Image();
  atlas.src = toAsset(`chest_${({ common: "wood", rare: "moon", epic: "crystal" })[key]}.png`);
  atlas.decode().then(() => document.documentElement.classList.add(`loaded-${key}`)).catch(() => {});
  dialog.querySelector("[data-reveal-chest]").focus({ preventScroll: true });
}

function chestItem(item, amount = 1) {
  return { title: item.label, art: itemArt(item.slot, item), count: "×" + amount, note: itemGrade(item), tone: `tier-${item.tier}` };
}

function chestCards(reward) {
  const { pieces } = reward;
  if (reward.drops) {
    const cards = chestCards({ stars: reward.stars });
    for (const drop of reward.drops) {
      const [card] = chestCards({ pieces: drop });
      if (drop.card.id === "wild") {
        card.title = drop.jokers ? "Обрывки · собрано джокеров ×" + drop.jokers : "Обрывок джокера";
        card.count = "+" + drop.amount;
        card.art = shardArt(false);
      }
      cards.push(card);
    }
    for (const [item, amount] of reward.items) cards.push(chestItem(item, amount));
    return cards;
  }
  const drop = pieces && ["common", "rare", "epic", "legendary"][pieces.card.rank];
  return [
    reward.stars && { title: "Звёзды", art: uiIcon("stars"), count: `+${prettyCount(reward.stars)}`, currency: "stars", balance: profile.stars, tone: "gold" },
    reward.item && chestItem(reward.item),
    pieces && pieces.card.id === "wild" ? {
      title: pieces.joker ? "Джокер собран!" : "Обрывок джокера", art: shardArt(pieces.joker),
      count: pieces.joker ? "+1" : "1 / 2", tone: drop, drop,
      note: pieces.joker ? "В запасе ×" + profile.jokers : "Ещё один обрывок до сборки"
    } : pieces && { title: pieces.card.title, art: momentImage(pieces.card, pieces.copies ? momentLevel(profile, pieces.card) : 1),
      count: `+${pieces.amount}`, tone: drop, drop,
      note: pieces.copies
        ? (pieces.amount === 1 ? "копия карты" : pieces.amount < 5 ? "копии карты" : "копий карты")
        : (pieces.amount === 1 ? "обрывок карты" : pieces.amount < 5 ? "обрывка карты" : "обрывков карты") },
    reward.bonusItem && { title: reward.bonusItem.label, art: itemArt(reward.bonusItem.slot, reward.bonusItem), count: "×1", note: "Бонус уровня", tone: `tier-${reward.bonusItem.tier}` },
    reward.crystals && { title: "Кристаллы", art: uiIcon("crystals"), count: `+${reward.crystals}`, currency: "crystals", balance: profile.crystals, tone: "violet" },
    (reward.vitality || reward.vitalityCap) && { title: "Жизненные силы", art: uiIcon("vitality"), tone: "mint", balance: profile.vitality,
      count: reward.vitality ? `+${reward.vitality}%` : "100%", note: reward.vitalityCap ? "Силы восстановлены полностью" : "" }
  ].filter(Boolean);
}

let chestAudio;
function chestChime(hz, delay = 0) {
  if (!window.AudioContext) return;
  const ctx = chestAudio ??= new AudioContext();
  if (ctx.state === "suspended") void ctx.resume();
  const t = ctx.currentTime + delay;
  for (const partial of [1, 2.01]) {
    const tone = ctx.createOscillator();
    const volume = ctx.createGain();
    tone.frequency.value = hz * partial;
    volume.gain.setValueAtTime(0, t);
    volume.gain.linearRampToValueAtTime(.052 / partial, t + .008);
    volume.gain.exponentialRampToValueAtTime(.0001, t + .34);
    tone.connect(volume).connect(ctx.destination);
    tone.start(t);
    tone.stop(t + .35);
  }
}

function scatterCoins(sparks) {
  for (let i = 0; i < 10; i++) {
    const coin = document.createElement("i");
    coin.className = "gold-piece";
    sparks.parentElement.append(coin);
    const x = (i % 2 ? 1 : -1) * (42 + i * 8);
    const y = -80 - (i * 43 % 85);
    coin.animate([
      { transform: "scale(.3)" },
      { transform: `translate(${x * .74}px,${y}px) rotateY(330deg)`, offset: .55, opacity: 1 },
      { transform: `translate(${x}px,-22px) rotateY(580deg) scale(.5)`, opacity: 0 }
    ], { delay: 110 + i * 19, duration: 680, fill: "backwards" }).onfinish = () => coin.remove();
  }
}

function playChest(key, reward, focusAfter) {
  const cards = chestCards(reward);
  const cardArt = ({ art, count, tone, drop }, summary = false) => drop
    ? `<span class="chest-card-art drop-art" aria-hidden="true"><span class="moment-grid">
        <span class="moment-card" data-rarity="${drop}"><span class="moment-art">${art}</span></span>
      </span>${summary ? `<b>${count}</b>` : ""}</span>`
    : `<span class="chest-card-art card-${tone}" aria-hidden="true">${art}<b>${count}</b></span>`;
  let step = -1;
  dialog.innerHTML = `<section class="chest-reveal chest-theme-${key}">
    <div class="chest-stage" data-chest-stage="sealed">
      <div class="chest-rays" aria-hidden="true"></div>
      <div class="chest-card-spot" aria-live="polite"></div>
      <button class="chest-prop" type="button" aria-label="Открыть крышку">
        <span class="chest-sparkles" aria-hidden="true">${rewardSparks(13)}</span>
        ${reward.drops ? chestArt(key, true) : `<span class="chest-shut">${chestArt(key)}</span>
        <span class="chest-base">${chestArt(key, true)}</span><span class="chest-lid">${chestArt(key, true)}</span>`}
        <span class="chest-counter" hidden></span>
      </button>
    </div>
    <audio preload="auto" src="${toAsset("chest_open.wav")}"></audio>
    <footer class="chest-controls"><button class="chest-action" type="button">Пропустить</button></footer>
  </section>`;
  const stage = dialog.querySelector(".chest-stage");
  const spot = stage.querySelector(".chest-card-spot");
  const prop = stage.querySelector(".chest-prop");
  const counter = prop.querySelector(".chest-counter");
  const sparks = prop.querySelector(".chest-sparkles");
  const sound = dialog.querySelector("audio");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const action = dialog.querySelector(".chest-action");
  const title = chestTypes[key].title;
  spot.innerHTML = `<h2 id="dialog-title">${title}</h2><p>Коснись сундука, чтобы открыть</p>`;

  let stopArt, stopFlight, stopWave;
  function clearDrop() {
    stopWave?.();
    stopFlight?.();
    stopArt?.();
    stopArt = stopFlight = undefined;
  }
  dialog.addEventListener("close", clearDrop, { once: true });

  function summary() {
    clearDrop();
    if (reward.drops) stage.parentElement.classList.add("chest-batch");
    const start = prop.getBoundingClientRect();
    stage.querySelectorAll(".loot-trail, .gold-piece").forEach(el => el.remove());
    stage.classList.remove("first-chest-draw");
    sparks.classList.remove("is-burst");
    stage.dataset.chestStage = "summary";
    counter.hidden = true;
    prop.disabled = true;
    spot.innerHTML = `<h2 id="dialog-title">${reward.drops ? "Открыто сундуков · " + prettyCount(reward.quantity) : "Твои награды"}</h2>
      <ul class="chest-card-grid">${cards.map((card, index) => `<li style="--card-order:${index}">
        ${cardArt(card, true)}<b>${escapeHtml(card.title)}</b><span class="chest-sr-only"> ${card.count}</span></li>`).join("")}</ul>`;
    if (reward.pieces) action.insertAdjacentHTML("beforebegin",
      `<button class="chest-link" type="button" data-reward-card="${reward.pieces.card.id}">${reward.pieces.card.id==="wild"?"К джокерам":"К карте"}</button>`);
    drawItemArt(spot);
    if (reward.pieces || reward.drops) mountFrames(spot);
    if (reward.drops && !reducedMotion.matches) {
      stopWave = openWave(stage, reward, action, chestChime, feature =>
        animateCardArt(feature, dialog, paintQuiet, paintCourse, paintTraining));
    } else {
      revealCards(stage, start);
      action.textContent = "Забрать";
    }
    action.focus({ preventScroll: true });
  }

  stage.addEventListener("click", () => {
    if (prop.disabled) return;
    if (!reducedMotion.matches && spot.querySelector(".chest-in-flight")) return;
    const card = cards[++step];
    if (!card) { summary(); return; }
    clearDrop();
    stage.classList.toggle("first-chest-draw", step === 0);
    if (step === 0) void sound.play().catch(() => {});
    else if (!card.drop || reducedMotion.matches) chestChime(660 + step * 110, .16);
    stage.dataset.chestStage = "open";
    prop.setAttribute("aria-label", step + 1 < cards.length ? "Следующая награда" : "Показать все награды");
    stage.dataset.tone = card.tone;
    counter.textContent = cards.length - step - 1;
    counter.hidden = false;
    const hint = step + 1 < cards.length ? "Коснись сундука для следующей награды" : "Коснись сундука, чтобы увидеть все награды";
    if (card.drop) {
      sparks.classList.remove("is-burst");
      const rarity = ["Обычная", "Редкая", "Эпическая", "Легендарная"][reward.pieces.card.rank];
      spot.innerHTML = `<div class="chest-feature drop-feature">
        <span class="drop-rank">${rarity}</span><h2 id="dialog-title">${escapeHtml(card.title)}</h2>
        ${cardArt(card)}
        <span class="drop-count"><b>${card.count}</b> ${escapeHtml(card.note)}</span><p>${hint}</p>
      </div>`;
      mountFrames(spot);
      if (spot.querySelector("img[data-illustration]")) stopArt = animateCardArt(spot, dialog, paintQuiet, paintCourse, paintTraining);
      if (!reducedMotion.matches) stopFlight = launchDrop(stage, spot.querySelector(".drop-art"), sparks, card.drop, chestChime);
      return;
    }
    spot.innerHTML = `<h2 id="dialog-title">${escapeHtml(card.title)}</h2>
      <div class="chest-feature">${cardArt(card)}
        <div><span class="chest-sr-only">${card.count}</span>
          ${card.currency ? `<small>На счету</small><strong>${prettyCount(card.balance)}</strong>` : ""}
          ${card.note ? `<small>${escapeHtml(card.note)}</small>` : ""}</div></div>
      <p>${hint}</p>`;
    drawItemArt(spot);
    if (reducedMotion.matches) return;
    sparks.classList.remove("is-burst");
    const mouth = sparks.getBoundingClientRect();
    if (card.tone === "gold") scatterCoins(sparks);
    const art = spot.querySelector(".chest-card-art");
    const target = art.getBoundingClientRect();
    art.style.setProperty("--flight-x", `${mouth.x - target.x - target.width / 2}px`);
    art.style.setProperty("--flight-y", `${mouth.y - target.y - target.height / 2}px`);
    const trail = document.createElement("span");
    trail.className = "loot-trail";
    trail.setAttribute("aria-hidden", "true");
    const dx = target.x + target.width / 2 - mouth.x;
    const dy = target.y + target.height / 2 - mouth.y;
    trail.style.height = Math.hypot(dx, dy) + "px";
    trail.style.rotate = Math.atan2(dx, -dy) + "rad";
    trail.addEventListener("animationend", () => trail.remove(), { once: true });
    sparks.append(trail);
    art.classList.add("chest-in-flight");
    const flight = art.getAnimations().find(animation => animation.animationName === "chest-card-flight");
    const finishFlight = () => {
      art.classList.remove("chest-in-flight");
      if (art.isConnected && dialog.open) sparkle(art, getComputedStyle(stage).getPropertyValue("--aura"), target.width * .85);
    };
    if (flight) flight.finished.then(finishFlight, finishFlight);
    else finishFlight();
    sparks.classList.add("is-burst");
  });
  action.addEventListener("click", () => {
    if (stage.classList.contains("is-waving")) { stopWave(); return; }
    if (stage.dataset.chestStage === "summary") {
      if (stage.inert) return;
      if (reward.pieces && (route === "courses" || route === "card")) {
        dialog.addEventListener("close", () => {
          if (route === "courses" || route === "card") openArrivals(reward.pieces.card);
        }, {once:true});
      }
      if (reducedMotion.matches) dialog.close();
      else collectLoot(dialog, stage, cards, reward, chestChime);
    }
    else {
      if (step < 0) void sound.play().catch(() => {});
      sparks.classList.remove("is-burst");
      summary();
    }
  });
  if (focusAfter) dialog.addEventListener("close", () => {
    screen.querySelector(focusAfter)?.focus({ preventScroll: true });
  }, { once: true });
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  if (reward.drops) action.click();
  else prop.focus({ preventScroll: true });
}

function revealChest(key, level, quantity = 1) {
  updateDay();
  syncProfile(profile);
  if (quantity > 1 && quantity !== chestCount(profile, key)) {
    if (chestCount(profile, key)) showChestPreview(key);
    else dialog.close();
    return;
  }
  const reward = level ? claimLevelReward(profile, day, level) : openChest(profile, day, key, quantity);
  if (reward) {
    rememberItems(profile,reward);
    if (reward.pieces) rememberArrival(profile, reward.pieces);
    for (const drop of reward.drops ?? []) rememberArrival(profile, drop);
    saveProfile(profile);
    markArrivals(profile);
  }
  if (level) renderLevels(true);
  else if (route === "dailyshop") refreshShop();
  else refreshAdventure();
  if (reward) {
    const focusAfter = level ? `[data-level-row="${level}"]`
      : route === "trail" ? ".trail-heading h1" : route === "dailyshop" ? `[data-purchase-id="${key}"]` : ".mission-heading h1";
    playChest(key, reward, focusAfter);
  } else dialog.close();
}

function updateMotionNote() {
  const note = screen.querySelector("[data-motion-note]");
  if (!note) return;
  const button = screen.querySelector("[data-motion]");
  if (motionTracking) {
    button.disabled = true;
    button.textContent = "Подсчёт включён ✓";
  }
  if (motionStatus) note.textContent = motionStatus;
  else if (!window.isSecureContext) note.textContent = "Для датчика нужна страница по HTTPS. Здесь доступен тест маршрута.";
  else if (button.disabled && !motionTracking) note.textContent = "Этот браузер не передаёт движения телефона. Доступен тест маршрута.";
}

function addWalkSteps(quantity) {
  updateDay();
  syncProfile(profile);
  const result = recordSteps(profile, day, quantity);
  if (!result) return;
  const hike=cards.find(card=>card.id==="hike");
  if(result.chest)recordPractice(profile,hike,momentLevel(profile,hike));
  const bonus = result.chest && grantTraining(profile,hike,day);
  saveProfile(profile);
  if (route === "trail") {
    updateTrailMap(screen, profile, day, { completed: Boolean(result.chest) });
    trailPet.play(result.chest ? "hop" : "walk", result.chest ? 760 : 420);
  }
  if (route === "home") updateWalkRing(screen.querySelector(".walk-ring"), result.steps);
  if (route === "missions") updateMissionSteps(screen, result.steps);
  if (!result.chest) return;
  if (route === "trail" && !dialog.open) showChestPreview(result.chest, bonus ? "Сундук и копия «Прогулки»!" : "Сурикат нашёл сундук!");
  if (route === "home") render();
  if (route === "missions") refreshAdventure();
}

function measureStep(event) {
  const data = event.accelerationIncludingGravity;
  if (document.hidden || !data || ![data.x, data.y, data.z].every(Number.isFinite)) return;
  clearTimeout(motionWatch);
  const magnitude = Math.hypot(data.x, data.y, data.z);
  if (magnitude === 0) return;
  motionBaseline ??= magnitude;
  motionBaseline = motionBaseline * .9 + magnitude * .1;
  const excess = magnitude - motionBaseline;
  if (excess < .38) motionPeak = false;
  if (motionPeak || excess <= 1.28) return;
  motionPeak = true;
  if (event.timeStamp - lastFootfall < 285) return;
  lastFootfall = event.timeStamp;
  if (localDay() !== day || stepsOn(profile, day) < walkGoal) addWalkSteps(1);
}

async function enableMotion(button) {
  button.disabled = true;
  try {
    if (typeof DeviceMotionEvent.requestPermission === "function"
      && await DeviceMotionEvent.requestPermission() !== "granted") throw new Error("denied");
    motionTracking = true;
    motionStatus = "Шаги засчитываются, пока приложение открыто.";
    window.addEventListener("devicemotion", measureStep);
    motionWatch = setTimeout(() => {
      window.removeEventListener("devicemotion", measureStep);
      motionTracking = false;
      motionStatus = "Датчик пока не передаёт движения. Можно повторить попытку или пройти тест.";
      const control = screen.querySelector("[data-motion]");
      if (control) { control.disabled = false; control.textContent = "Включить подсчёт шагов"; }
      updateMotionNote();
    }, 4500);
  } catch {
    motionStatus = "Разреши доступ к датчику движения или пройди тест.";
    const control = screen.querySelector("[data-motion]");
    if (control) control.disabled = false;
  }
  updateMotionNote();
}

function showPurchased(items, bundle = null, title = "Предмет куплен!") {
  const single = items[0];
  const equipped = !bundle && profile[single.slot] === single.id;
  showDialog(bundle ? "Набор куплен!" : title, `<div class="reward-burst purchased">
    <span class="reward-halo"></span><span class="reward-rays">${rewardSparks()}</span>
    <span class="purchase-trophy ${bundle ? "purchase-bundle" : ""}">${items.map((item) =>
      `<span class="item-art">${itemArt(item.slot, item)}</span>`).join("")}</span>
    </div><p class="crafted-label"><strong>${bundle ? bundle.title : single.label}</strong><small>Уже в инвентаре</small></p>
    ${bundle ? `<button class="primary wide" type="button" data-equip-bundle="${bundle.id}">Надеть и расставить</button>`
      : equipped ? `<button class="primary wide" type="button" data-sheet-go="home" data-focus-slot="${single.slot}">Посмотреть в пещере</button>`
        : `<button class="primary wide" type="button" data-equip-product="${single.id}">${single.slot === "outfit" ? "Надеть" : "Установить"}</button>`}`, "Продолжить");
  drawItemArt(dialog);
  dialog.querySelector(".dialog-actions button").className = "secondary";
}

function saveProfile(player) {
  persistProfile(player);
  updatePlayerBar();
}

function nextLevelPrize() {
  return levelRewards.find(({ level }) => levelRewardState(profile, level) === "ready");
}

function levelAction(prize) {
  const hint = prize ? ", есть награда за " + prize.level + "-й уровень" : "";
  return `data-go="levels" aria-label="Уровень ${profile.level}, открыть шкалу наград${hint}"`;
}

function updatePlayerBar() {
  const bar = document.querySelector("#player-bar");
  bar.hidden = route === "home";
  if (bar.hidden) return;
  const interactive = route !== "welcome" && route !== "tutorial";
  const prize = nextLevelPrize();
  const level = !interactive
    ? `<span aria-label="Уровень ${profile.level}">Ур. ${profile.level}</span>`
    : route === "levels"
      ? `<button type="button" data-level-jump aria-label="К моему уровню ${profile.level}">Ур. ${profile.level}</button>`
      : `<button type="button" class="${prize ? "level-prize-ready" : ""}" ${levelAction(prize)}>Ур. ${profile.level}${prize ? "<small>Получить</small>" : ""}</button>`;
  const balances = Object.entries(currencies).map(([id, { label }]) => {
    const action = route === "shop" ? (id === "stars" ? 'data-stat="stars"' : "data-crystal-info")
      : interactive ? `data-go="shop" data-filter="${id}"` : "";
    const tag = action ? "button" : "span";
    const mark = route === "shop" ? (id === "stars" ? "ⓘ" : "+") : "›";
    const value = prettyCount(profile[id]);
    return `<${tag} ${action} aria-label="${label}: ${value}">${uiIcon(id)}<b data-balance="${id}">${value}</b>${action ? mark : ""}</${tag}>`;
  });
  const amount = node => node.querySelector("b")?.textContent ?? node.textContent;
  const previous = [...bar.children].map(amount);
  bar.innerHTML = level + balances.join("");
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
    [...bar.children].forEach((node, i) => {
      if (previous[i] && previous[i] !== amount(node)) {
        node.animate([{}, { scale: "1.1", filter: "brightness(1.7)", offset: .36 }, {}], { duration: 440 });
      }
    });
  }
}

function shopCard(item, daily = false) {
  const count = quantityOf(profile, item.id);
  const locked = profile.level < (item.level ?? 1);
  const sold = daily && marketItemBought(profile, day, item.id);
  const { currency, price } = daily ? item : regularOffer(profile, item);
  return `<button class="shop-card ${currency}" type="button" data-product="${item.id}">
    <span class="item-art art-${item.id}">${itemArt(item.slot, item)}</span>
    <span class="item-copy"><small>${daily ? tierLabel(item.tier) : wardrobeSlots[item.slot].type}${count ? ` · В наличии ×${count}` : ""}</small><strong>${item.label}</strong>
      ${daily ? `<small>${itemBonus(item)}</small>` : ""}</span>
    <span class="price ${sold ? "owned" : locked ? "locked" : currency}">${sold ? "✓ Куплено" : locked ? `С уровня ${item.level}`
      : `${uiIcon(currency)} ${price}
        <span class="sr-only">${currency === "stars" ? "звёзд" : "кристалликов"}</span>`}</span>
  </button>`;
}

function shop() {
  const labels = { home: "В пещеру", profile: "В профиль", wardrobe: "В инвентарь" };
  screen.innerHTML = `<section class="page shop">
    <header class="section-header">${back(shopFrom, labels[shopFrom])}${shopFrom === "wardrobe" ? ""
      : '<button class="shop-collection" type="button" data-go="wardrobe">Мои вещи ›</button>'}</header>
    <h1>Магазин</h1>
    <button class="shop-feature" type="button" data-product="golden" ${shopFilter === "stars" ? "hidden" : ""}>
      <span><small>Легендарный облик</small><strong>Хранитель<br>звёзд</strong><span class="feature-link">Рассмотреть ›</span></span>
      <img src="${sprite("golden", "happy")}" alt="">
    </button>
    <div class="shop-filters" role="group" aria-label="Валюта покупки">${shopFilters.map(([id, label]) =>
      `<button type="button" data-shop-filter="${id}" aria-pressed="${id === shopFilter}">${label}</button>`).join("")}</div>
    <div id="shop-items"></div>
  </section>`;
  updateShopItems();
}

function updateShopItems() {
  const items = screen.querySelector("#shop-items");
  items.innerHTML = ["stars", "crystals"].filter((id) => shopFilter === "all" || shopFilter === id).map((id) =>
    `<section class="catalog-section"><h2>${id === "stars" ? "Для пещеры" : "За кристаллы"}</h2>
      <div class="catalog-grid">${catalog.filter((item) => regularOffer(profile, item).currency === id).map((item) => shopCard(item)).join("")}</div></section>`).join("");
  drawItemArt(items);
}

function refreshShop() {
  const scroll = screen.scrollTop;
  if (route === "dailyshop") dailyShop();
  else shop();
  markArrivals(profile);
  screen.scrollTop = scroll;
}

function timerText(now) {
  const seconds = marketSeconds(now);
  return `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
}

function giftCard() {
  const { item } = dailyGift(day);
  const claimed = Boolean(profile.giftDays[day]);
  if (claimed) tabs.querySelector(".shop-dot")?.remove();
  const art = itemArt(item.slot, item);
  return `<button class="shop-card market-gift" type="button" data-daily-gift ${claimed ? "disabled" : ""}>
    <span class="item-art">${art}<small class="market-free">Бесплатно</small></span>
    <span class="item-copy"><small>Подарок дня</small><strong>${item.label}</strong></span>
    <span class="price ${claimed ? "owned" : "stars"}">${claimed ? "✓ Получено" : "Забрать подарок"}</span></button>`;
}

function bundleBanner(bundle) {
  const [outfit, gear, cushion] = bundle.items;
  const art = bundle.id === "pushkarik"
    ? '<canvas class="deal-stage" width="660" height="600" aria-hidden="true"></canvas>'
    : `${bundle.id === "heisenberg" ? meerkatArt(outfit.id, "calm", "") : `<img class="legendary-actor" src="${sprite(outfit.id)}" alt="">`}
      <img class="legendary-bed" src="${toAsset(gear.image)}" alt="">
      <img class="legendary-cushion" src="${toAsset(cushion.image)}" alt="">`;
  return `<button class="legendary-promo promo-${bundle.id}" type="button" data-bundle-details="${bundle.id}">
    <span class="legendary-copy"><small>Легендарный набор</small><strong>${bundle.title}</strong><small>${bundle.details}</small>
      <span class="legendary-price">${profile[bundle.flag] ? "✓ В инвентаре" : `<del>${bundle.items.reduce((sum, item) => sum + item.price, 0)}</del> ${uiIcon("crystals")} ${bundle.price}`}</span></span>
    ${art}</button>`;
}

function dailyShop() {
  clean();
  const now = Date.now();
  shownMarketWindow = marketWindow(now);
  screen.innerHTML = `<section class="page daily-shop">
    <header class="section-header">${back("home", "В пещеру")}<button class="shop-collection" type="button" data-go="wardrobe">Мои вещи ›</button></header>
    <div class="section-header daily-shop-title"><h1>Лавка</h1></div>
    ${levelShopOffer(profile)}
    <button class="crystal-placeholder" type="button" data-crystal-packs>${uiIcon("crystals")}<span><strong>Купить кристаллики</strong>
      <small>Для наборов и редких предметов</small></span><span class="crystal-soon">Скоро ›</span></button>
    ${Object.values(bundles).map(bundleBanner).join("")}
    <section class="daily-section"><div class="section-header"><h2>Предметы дня</h2>
      <span class="market-timer">Через <strong data-market-countdown>${timerText(now)}</strong></span></div>
      <p class="muted">Витрина обновляется каждые 15 минут.</p>
      <div class="catalog-grid daily-offers">${giftCard()}${marketOffers(shownMarketWindow).map((item) => shopCard(item, true)).join("")}</div>
    </section><section class="daily-section"><h2>Сундуки</h2>
      <div class="catalog-grid chest-market">${Object.entries(chestTypes).map(([key, chest]) => `<button class="shop-card chest-market-card" type="button"
        data-purchase="chest" data-purchase-id="${key}"><span class="item-art">${chestArt(key)}</span>
        <span class="item-copy"><small>${chest.rarity}</small><strong>${chest.title}</strong></span>
        <span class="price crystals">${uiIcon("crystals")} ${chest.price}</span></button>`).join("")}</div></section>
  </section>`;
  const actor = screen.querySelector(".promo-heisenberg .meerkat-rig");
  const chemist = animateMeerkat(actor, { rest: () => "crystal" });
  const stopDeal = mountDeal(screen.querySelector(".deal-stage"));
  clean = () => { chemist.stop(); stopDeal(); };
}

function showBundle(key) {
  const bundle = bundles[key];
  if (!bundle) return;
  const bought = profile[bundle.flag];
  showDialog(bundle.title, `
    <div class="bundle-items" data-set="${key}">${bundle.items.map((item) => `<div class="grade-3">
      <span class="inventory-art">${itemArt(item.slot, item)}</span><strong>${item.label}</strong><small>${itemGrade(item)}</small></div>`).join("")}</div>
    ${key === "pushkarik" ? '<div class="push-contract"><img src="./assets/push_contract.webp" alt=""><span lang="zh">合作协议</span><small>Соглашение о сотрудничестве</small></div>' : ""}
    ${bought ? `<p class="purchase-status">Набор в инвентаре</p><button class="primary wide" type="button" data-equip-bundle="${key}">Надеть и расставить</button>`
      : `<button class="primary wide" type="button" data-purchase="bundle" data-purchase-id="${key}">Купить набор за ${bundle.price} ${uiIcon("crystals")}</button>`}`, "Закрыть");
  fittingRoom(bundle.items);
  dialog.querySelector(".dialog-actions button").className = "secondary";
}

function showCrystalPacks() {
  showDialog("Купить кристаллики", `<p>Оплата за деньги появится позже.</p>
    <button class="secondary wide" type="button" data-crystal-info>Тестовое пополнение</button>`, "Закрыть");
}

function showProduct(id) {
  const daily = route === "dailyshop";
  if (daily && shownMarketWindow !== marketWindow()) { refreshShop(); return; }
  const item = (daily ? marketOffers(shownMarketWindow) : catalog).find((entry) => entry.id === id);
  if (!item) return;
  const count = quantityOf(profile, id);
  const active = profile[item.slot] === id;
  const sold = daily && marketItemBought(profile, day, id);
  const locked = profile.level < (item.level ?? 1);
  const { currency, price } = daily ? item : regularOffer(profile, item);
  const enough = profile[currency] >= price;
  const { label } = currencies[currency];
  const icon = uiIcon(currency);
  const bonus = itemBonus(itemById(id));
  dialog.innerHTML = `<form method="dialog"><button class="sheet-close" aria-label="Закрыть" autofocus>×</button></form>
    <div class="item-art product-art art-${item.id}">${itemArt(item.slot, item)}</div>
    <p class="product-kind">${wardrobeSlots[item.slot].type} · ${tierLabel(itemById(id).tier)}</p>
    <h2 id="dialog-title">${item.label}</h2><p>${item.description}</p>
    ${bonus ? `<p class="item-bonus">${bonus}</p>` : ""}
    ${count ? `<p class="purchase-status" role="status">В инвентаре ×${count}${active ? " · установлено" : ""}</p>` : ""}
    ${sold ? '<p class="purchase-note">Этот предмет дня уже куплен.</p>' : locked ? `<p class="purchase-note">Покупка откроется на ${item.level}-м уровне.</p>`
      : `<div class="purchase-balance"><span class="price ${currency}">${icon} ${price}</span><span>На счету · ${label.toLowerCase()} ${profile[currency]}</span></div>
        ${enough ? "" : `<p class="purchase-note">${currency === "stars" ? "Нужно больше звёзд." : "Нужно больше кристалликов."}</p>`}`}
    <div class="product-actions">
      ${locked || sold ? "" : `<button class="primary purchase-button ${currency}" type="button" data-purchase="${daily ? "market" : "item"}" data-purchase-id="${id}" ${daily ? `data-market-window="${shownMarketWindow}"` : ""}>${count && !daily ? "Купить ещё" : "Купить"} за ${icon} ${price}</button>`}
      ${count ? (active ? `<button class="secondary" type="button" data-sheet-go="home" data-focus-slot="${item.slot}">Посмотреть в пещере</button>`
        : `<button class="secondary" type="button" data-equip-product="${id}">${item.slot === "outfit" ? "Надеть" : "Установить"}</button>`) : ""}
      ${!daily && !locked && !enough && currency === "crystals" ? '<button class="secondary" type="button" data-crystal-info>Получить кристаллики</button>' : ""}
    </div>`;
  stopPreview();
  fittingRoom([item]);
  drawItemArt(dialog);
  if (!dialog.open) dialog.showModal();
  else dialog.querySelector("[autofocus]").focus();
  dialog.scrollTop = 0;
}

function purchaseOffer(kind, id, period) {
  if (kind === "item" || kind === "market") {
    const market = kind === "market";
    if (market && (period !== marketWindow() || marketItemBought(profile, day, id))) return null;
    const item = (market ? marketOffers(period) : catalog).find((entry) => entry.id === id);
    if (!item || profile.level < (item.level ?? 1)) return null;
    const { price, currency } = market ? item : regularOffer(profile, item);
    return { item, title: item.label, currency, price };
  }
  if (kind === "bundle" && Object.hasOwn(bundles, id)) {
    const bundle = bundles[id];
    return profile[bundle.flag] ? null : { bundle, item: bundle.items[0], title: bundle.title, currency: "crystals", price: bundle.price };
  }
  if (kind === "chest" && Object.hasOwn(chestTypes, id)) {
    const chest = chestTypes[id];
    return { chest, title: chest.title, currency: "crystals", price: chest.price };
  }
  if (kind === "course") {
    const course = courseCatalog.find((entry) => entry.id === id);
    return course && !courseAvailable(profile, course) && fragmentsOf(profile, course) === fragmentsNeeded
      ? { course, title: course.title, currency: "stars", price: coursePrice } : null;
  }
  if (kind === "equipment") {
    const next = nextEquipment(profile);
    return next?.item.id === id ? { ...next, title: next.item.label } : null;
  }
  return null;
}

function setupChestQuantity(order) {
  const max = chestLimit(profile, order.id);
  const input = dialog.querySelector("#chest-quantity");
  const [less, more] = dialog.querySelectorAll(".chest-quantity button");
  const pay = dialog.querySelector("[data-confirm-purchase]");
  const note = dialog.querySelector(".chest-quantity-note");
  input.max = Math.max(1, max);
  function update() {
    const n = input.valueAsNumber;
    const valid = /^[0-9]+$/.test(input.value) && Number.isSafeInteger(n) && n > 0;
    order.quantity = valid ? n : 0;
    less.disabled = !valid || n <= 1;
    more.disabled = !max || (valid && n >= max);
    pay.disabled = !valid || n > max;
    input.setAttribute("aria-invalid", String(pay.disabled));
    pay.querySelector("b").textContent = valid && Number.isSafeInteger(n * order.price) ? prettyCount(n * order.price) : "—";
    note.textContent = !max ? "Не хватает кристаллов" : !valid ? "Введи целое число от 1 до " + prettyCount(max)
      : n > max ? "Доступно для покупки · " + prettyCount(max)
      : "Останется кристаллов · " + prettyCount(profile.crystals - n * order.price);
  }
  input.addEventListener("input", update);
  input.addEventListener("click", () => input.select());
  less.onclick = () => { input.value = Math.max(1, Math.min(max, order.quantity - 1)); update(); };
  more.onclick = () => { input.value = order.quantity + 1; update(); };
  update();
}

function requestPurchase(button) {
  const { purchase: kind, purchaseId: id } = button.dataset;
  const period = Number(button.dataset.marketWindow);
  updateDay();
  syncProfile(profile);
  const offer = purchaseOffer(kind, id, period);
  if (!offer) { if (dialog.open) dialog.close(); return; }
  const { currency, price, title, chest, course, item } = offer;
  const enough = profile[currency] >= price;
  pendingPurchase = { kind, id, period, currency, price };
  const art = chest ? chestArt(id) : course ? `<img src="${toAsset(course.image)}" alt="">` : itemArt(item.slot, item);
  showDialog(kind === "course" ? "Открыть курс?" : "Подтвердить покупку", `
    <div class="checkout-preview"><div class="item-art">${art}</div><strong>${title}</strong>
      ${chest ? `<small>${chest.rarity} · звёзды, предмет и обрывки карты</small>` : ""}</div>
    ${kind === "market" ? `<p class="checkout-timer">Предложение обновится через <b data-market-quote-time>${timerText(Date.now())}</b></p>` : ""}
    <p class="checkout-balance">${chest ? `За шт. ${uiIcon(currency)} <strong>${price}</strong> ·` : ""} На счету ${uiIcon(currency)} <strong>${prettyCount(profile[currency])}</strong></p>
    ${chest ? `<div class="chest-quantity">
      <button class="secondary" type="button" aria-label="Уменьшить количество">‹</button>
      <input id="chest-quantity" aria-label="Количество сундуков" aria-describedby="quantity-note" type="number" inputmode="numeric" min="1" value="1">
      <button class="secondary" type="button" aria-label="Увеличить количество">›</button>
    </div><p class="chest-quantity-note" id="quantity-note" role="status"></p>` : ""}
    <button class="adventure-gold wide checkout-pay" type="button" data-confirm-purchase
      ${kind === "market" ? `data-market-window="${period}"` : ""} ${enough ? "" : "disabled"}>${uiIcon(currency)} <b>${prettyCount(price)}</b> <span>Оплатить</span></button>
    ${enough || chest ? "" : `<p class="purchase-note">${currency === "stars" ? "Не хватает звёзд." : "Не хватает кристаллов."}</p>`}`, "Отмена");
  if (chest) setupChestQuantity(pendingPurchase);
  drawItemArt(dialog);
  const cancel = dialog.querySelector(".dialog-actions button");
  cancel.className = "secondary";
  cancel.focus({ preventScroll: true });
}

function confirmPurchase() {
  const pending = pendingPurchase;
  pendingPurchase = null;
  if (!pending) return;
  updateDay();
  syncProfile(profile);
  const { kind, id, period, price, currency, quantity = 1 } = pending;
  const offer = purchaseOffer(kind, id, period);
  if (!offer || offer.price !== price || offer.currency !== currency || profile[currency] < price * quantity) {
    showDialog("Покупка недоступна", "<p>Баланс или предложение изменились.</p>", "Закрыть");
    return;
  }
  let bought;
  switch (kind) {
    case "item": bought = buyItem(profile, id); break;
    case "market": bought = buyMarketItem(profile, period, id); break;
    case "bundle": bought = buyBundle(profile, id); break;
    case "chest": bought = buyChest(profile, id, quantity); break;
    case "equipment": bought = upgradeEquipment(profile, id); break;
    case "course": bought = unlockCourse(profile, id); break;
  }
  if (!bought) {
    showDialog("Покупка недоступна", "<p>Предложение обновилось. Открой его ещё раз.</p>", "Закрыть");
    return;
  }
  if (kind === "course") delete profile.chestArrivals?.[id];
  saveProfile(profile);
  if (kind === "course") {
    const card = cards.find(c=>c.id === id);
    momentTab = "info";
    render();
    revealCourse(showDialog,dialog,card,1);
    return;
  }
  if (route === "wardrobe") refreshInventory();
  else refreshShop();
  if (kind === "chest") showChestPreview(id, quantity > 1 ? `Куплено сундуков · ${prettyCount(quantity)}` : "Сундук куплен!", 0, quantity);
  else if (kind === "bundle") showPurchased(offer.bundle.items, offer.bundle);
  else {
    if (kind === "item" || kind === "equipment") roomComment = { line: furnishingReactions[offer.item.slot] };
    showPurchased([offer.item]);
  }
}

function showCrystals(credited = false) {
  showDialog("Кристаллы", `<p class="crystal-total">${uiIcon("crystals")} ${profile.crystals}</p>
    ${credited ? '<p class="purchase-status" role="status">✓ Начислено 10 тестовых кристаллов</p>' : ""}
    <p>Кристаллы открывают особые облики и декор для пещеры. Сейчас доступно тестовое пополнение, без оплаты.</p>
    <button class="primary wide purchase-button crystals" type="button" data-top-up ${profile.crystals > Number.MAX_SAFE_INTEGER - 10 ? "disabled" : ""}>Получить 10 тестовых кристаллов</button>`, "Закрыть");
  dialog.querySelector("[data-top-up]:not(:disabled)")?.focus();
}

function profilePage() {
  const outfit = availableOptions(profile, "outfit").find((item) => item.id === profile.outfit);
  const completeDays = Object.values(profile.days).filter((mask) => (Number(mask) & allWishes) === allWishes).length;
  const today = wishCount(maskOn(profile, day));
  const dailyTotal = wishesOn(profile, day).length;
  const recent = profile.owned.slice(-3).reverse().map(itemById);
  screen.innerHTML = `<section class="page profile"><h1>Профиль</h1>
    <div class="profile-hero">
      <div class="profile-portrait"><img src="${sprite(profile.outfit)}" alt=""></div>
      <div class="profile-pet"><button class="profile-name" type="button" data-rename aria-label="Изменить имя суриката">${escapeHtml(profile.petName)} <span aria-hidden="true">${uiIcon("pencil")}</span></button>
        <p>${outfit.label}</p><small>${outfit.rarity}</small></div>
      <button class="profile-level" type="button" data-go="levels" aria-label="Уровень ${profile.level}, открыть награды"><span>Уровень</span><strong>${profile.level}</strong></button>
    </div>
    <button class="profile-chat" type="button" data-go="chat">${uiIcon("postcard")} Чат с сурикатом <span aria-hidden="true">›</span></button>
    <button class="profile-album" type="button" data-go="album">${uiIcon("album")}
      <span><strong>Альбом пещеры</strong><small>${profile.memoryKeys.length}/${memories.length} воспоминаний · ${Object.keys(profile.discoveries).length}/${sceneList.length} открытий</small></span><span aria-hidden="true">›</span></button>
    <button class="profile-chat" type="button" data-go="tutorial">${uiIcon("courses")} Обучение <span aria-hidden="true">›</span></button>
    <section class="profile-progress">
      <header class="section-header"><h2>Хотелки</h2></header>
      <div class="profile-metrics"><div><strong>${today} из ${dailyTotal}</strong><small>Выполнено сегодня</small></div>
        <div><strong>${completeDays}</strong><small>Дней со всеми хотелками</small></div></div>
      ${progressBar(today, dailyTotal)}
    </section>
    <section class="profile-collection">
      <header class="section-header"><h2>Коллекция</h2><button type="button" class="text-button" data-go="wardrobe">Мои вещи ›</button></header>
      <p class="muted">В инвентаре ${Object.keys(profile.inventory).length} видов предметов</p>
      ${recent.length ? `<div class="recent-items">${recent.map((item) => `<div><span class="item-art art-${item.id}">${itemArt(item.slot, item)}</span><small>${item.label}</small></div>`).join("")}</div>`
        : '<button class="secondary wide" type="button" data-go="shop">Заглянуть в магазин</button>'}
    </section>
  </section>`;
  drawItemArt(screen);
}

function chatPage() {
  screen.innerHTML = `<section class="chat">
    <header class="chat-header">
      <span class="chat-avatar"><img src="${sprite(profile.outfit)}" alt=""></span>
      <button class="chat-name" type="button" data-rename aria-label="Изменить имя суриката">${escapeHtml(profile.petName)} ${uiIcon("pencil")}</button>
      <button class="secondary" type="button" data-go="${chatFrom}" aria-label="Закрыть чат">×</button>
    </header>
    <div class="messages" aria-live="polite"></div><div class="chat-status" role="status"></div>
    <form class="composer"><textarea aria-label="Сообщение" placeholder="Сообщение" rows="1" maxlength="2000"></textarea>
      <button class="primary" aria-label="Отправить" type="submit">${uiIcon("send")}</button></form>
  </section>`;
  const form = screen.querySelector(".composer");
  const field = form.querySelector("textarea");
  field.value = draft;
  field.addEventListener("input", () => { draft = field.value; updateChatStatus(); });
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (waiting || !draft.trim()) return;
    profile.messages.push({ role: "user", content: draft });
    saveProfile(profile);
    draft = "";
    field.value = "";
    displayMessages();
    sendChat();
  });
  displayMessages();
  updateChatStatus();
}

function displayMessages() {
  const area = screen.querySelector(".messages");
  const nodes = profile.messages.map(({ role, content }) => {
    const row = document.createElement("p");
    row.className = role === "user" ? "message user" : "message";
    row.textContent = content;
    return row;
  });
  if (!nodes.length) {
    const empty = document.createElement("div");
    empty.className = "empty-chat";
    const hello = maskOn(profile, day - 1) ? "Привет! Я тут думал про вчерашние хотелки." : "Привет! Если хочешь, расскажи мне про свой день.";
    const suggestion = maskOn(profile, day - 1) ? "Что мы сделали вчера?" : "Как тебе наша пещера?";
    empty.innerHTML = `<p class="message">${hello}</p><button class="secondary" type="button" data-chat-suggestion>${suggestion}</button>`;
    empty.querySelector("button").addEventListener("click", () => {
      const field = screen.querySelector(".composer textarea");
      field.value = draft = suggestion;
      field.focus();
      updateChatStatus();
    });
    nodes.push(empty);
  }
  area.replaceChildren(...nodes);
  requestAnimationFrame(() => { area.scrollTop = area.scrollHeight; });
}

function updateChatStatus() {
  if (route !== "chat") return;
  const status = screen.querySelector(".chat-status");
  const send = screen.querySelector(".composer button");
  send.disabled = waiting || !draft.trim();
  const message = waiting ? `${profile.petName} печатает…` : chatError;
  status.textContent = message;
  if (!waiting && profile.messages.at(-1)?.role === "user") {
    const retry = document.createElement("button");
    retry.type = "button"; retry.textContent = "Повторить";
    retry.addEventListener("click", sendChat);
    status.append(retry);
  }
}

async function sendChat() {
  if (waiting || profile.messages.at(-1)?.role !== "user") return;
  waiting = true;
  chatError = "";
  updateChatStatus();
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 32_000);
  try {
    const response = await fetch("./api/chat", {
      method: "POST", signal: controller.signal,
      headers: { "Content-Type": "application/json", "X-Preview-Pass": invite ?? "" },
      body: JSON.stringify({ pet_name: profile.petName, user_name: profile.userName,
        memory: chatMemory(profile, day), messages: profile.messages.slice(-12) })
    });
    if (response.status === 403) throw new Error("Открой ссылку-приглашение для доступа к чату.");
    if (response.status === 429) throw new Error("Слишком много сообщений за минуту. Попробуй чуть позже.");
    if (!response.ok) throw new Error("Ответ пока не пришёл.");
    const data = await response.json();
    if (typeof data.reply !== "string" || !data.reply.trim()) throw new Error("Ответ пока не пришёл.");
    profile.messages.push({ role: "assistant", content: data.reply });
    if (typeof data.learned_name === "string" && data.learned_name.trim()) profile.userName = data.learned_name;
    saveProfile(profile);
    if (route === "chat") displayMessages();
  } catch (error) {
    chatError = error.message?.startsWith("Открой") || error.message?.startsWith("Слишком") ? error.message : "Ответ пока не пришёл.";
  } finally {
    waiting = false;
    clearTimeout(timeout);
    updateChatStatus();
  }
}

function renamePet() {
  dialog.innerHTML = `<h2 id="dialog-title">Имя суриката</h2>
    <form id="rename-form"><input aria-label="Имя" maxlength="64" required value="${escapeHtml(profile.petName)}">
      <div class="dialog-actions"><button class="secondary" type="button">Отмена</button>
      <button class="primary" type="submit">Сохранить</button></div></form>`;
  const form = dialog.querySelector("form");
  form.querySelector(".secondary").addEventListener("click", () => dialog.close());
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const name = form.querySelector("input").value.trim();
    if (!name) return;
    profile.petName = name;
    if (route === "home") roomComment = companionLine(maskOn(profile, day));
    saveProfile(profile);
    dialog.close();
    render();
  });
  dialog.showModal();
}

function render(preserveScroll = false) {
  const scroll = preserveScroll ? screen.scrollTop : 0;
  clean();
  clean = () => {};
  if (wishes.some((wish) => wish.id === route) && !wishesOn(profile, day).some((wish) => wish.id === route)) {
    route = "missions";
    history.replaceState(routeState(), "");
  }
  document.querySelector('meta[name="theme-color"]').content = ["welcome", "tutorial", "dig", "levels"].includes(route) ? "#221830" : "#f7f0fb";
  updatePlayerBar();
  const previousTab = tabs.querySelector("[aria-current]")?.dataset.go;
  const selected = route === "wardrobe" || route === "card" ? "courses" : route;
  tabs.hidden = !areas.some(([id]) => id === selected);
  caveReturn.hidden = !tabs.hidden || route === "welcome" || route === "tutorial";
  tabs.innerHTML = areas.map(([id, label]) => {
    const gift = id === "dailyshop" && !profile.giftDays[day];
    return `<button class="tab" type="button" aria-label="${label}" data-go="${id}" ${selected === id ? 'aria-current="page"' : ""}>
      <span class="tab-icon">${uiIcon("nav/" + id)}${gift ? '<i class="shop-dot" aria-hidden="true"></i>' : ""}</span>
      ${selected === id ? label : ""}</button>`;
  }).join("");
  if (!tabs.hidden && previousTab && previousTab !== selected && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const current = tabs.querySelector("[aria-current]");
    const from = tabs.querySelector(`[data-go="${previousTab}"]`).offsetLeft - current.offsetLeft;
    current.style.setProperty("--from-tab", `${from}px`);
    current.classList.add("arriving");
    screen.animate([{ opacity: .7 }, { opacity: 1 }], { duration: 210, easing: "ease-out" });
  }
  switch (route) {
    case "welcome": welcome(); break;
    case "tutorial": intro(true); break;
    case "home": home(); break;
    case "affirmation": affirmation(); break;
    case "lesson": lessonPage(); break;
    case "read": lessonPage(false); break;
    case "trail": case "dig": case "missions": refreshAdventure(); break;
    case "treat": care(); break;
    case "wash": wash(); break;
    case "music": musicWish(); break;
    case "gratitude": gratitudePage(); break;
    case "postcard": postcardPage(); break;
    case "wardrobe": wardrobe(!preserveScroll); break;
    case "story": storyPage(); break;
    case "profile": profilePage(); break;
    case "levels": renderLevels(); break;
    case "shop": shop(); break;
    case "dailyshop": dailyShop(); break;
    case "chat": chatPage(); break;
    case "courses": courses(); break;
    case "card":
      if (momentTab==="info" || momentTab==="upgrade") {
        screen.innerHTML = cardGuide(profile,activeCard,day,activeMask,momentTab==="upgrade" ? "upgrade" : history.state?.guideTab);
        mountGuideLevels();
        if (activeCard.group === "moments") mountGuideFavorites(screen,activeCard,profile,saveProfile);
        if(screen.querySelector(".guide-levels")) mountGuideContent(screen.querySelector(".card-guide"),activeCard,profile);
        mountFrames(screen);
      } else {
        courses();
        showTools();
      }
      break;
    case "practice": practicePage(); break;
    case "course": coursePage(); break;
    case "moment-diary":
      clean = mountDiary(screen,()=>navigate("courses"),profile,saveProfile,diaryArrival);
      mountDaily(screen.querySelector("[data-daily-host]"),profile,openDayQuestion);
      diaryArrival = undefined;
      break;
    case "album": albumPage(); break;
    case "postcard-studio":
      clean=mountPostcards(screen,profile,()=>navigate(postcardFrom),()=>navigate("album"),updateAlbumProfile,postcardFrom==="album");
      break;
  }
  if (practiceEntry) {
    practiceEntry=false;
    mountPracticeEntry();
  }
  markArrivals(profile);
  if (screen.querySelector("[data-illustration]")) {
    const stopPage = clean;
    const stopArt = animateCardArt(screen, dialog, paintQuiet, paintCourse, paintTraining);
    const stopArrivals = watchArrivals(screen, dialog, profile, route === "courses" && !preserveScroll, chestChime, upgradedCards);
    clean = () => { stopArrivals(); stopArt(); stopPage(); };
  }
  screen.scrollTop = scroll;
  if (route === "levels" && !preserveScroll) jumpToLevel(false, true);
  if (route==="card" && !preserveScroll && !screen.querySelector(".card-guide")) {
    if (group==="moments") screen.querySelector(".moment-card[aria-expanded]")?.scrollIntoView({block:"nearest"});
    fitTools();
  }
  if (route === "courses" && group === "joker" && !scroll) {
    const grid = screen.querySelector(".joker-grid");
    const nav = screen.querySelector(".deck-groups");
    const overflow = grid.getBoundingClientRect().bottom - tabs.getBoundingClientRect().top + 8;
    screen.scrollTop = Math.max(0, Math.min(overflow, nav.getBoundingClientRect().top - screen.getBoundingClientRect().top));
  }
}

function adventureClick(button, keyboard) {
  if (button.hasAttribute("data-motion")) { void enableMotion(button); return; }
  if (button.hasAttribute("data-test-walk")) { addWalkSteps(walkGoal); return; }
  if (button.dataset.chestOpen) { showChestPreview(button.dataset.chestOpen); return; }
  const { period, digCell: cell, digRepair: currency } = button.dataset;
  updateDay();
  syncProfile(profile);
  if (button.hasAttribute("data-claim-rewards")) {
    const reward = claimMissionRewards(profile, day, period.startsWith("week:"), period);
    if (reward) saveProfile(profile);
    refreshAdventure();
    if (reward) showLoot(period.startsWith("week:") ? "Награды недели" : "Награды дня", reward, true);
  } else if (button.hasAttribute("data-dig-start")) {
    if (startDig(profile, day)) saveProfile(profile);
    refreshAdventure();
    if (keyboard) screen.querySelector("[data-dig-cell]")?.focus({ preventScroll: true });
  } else if (cell != null) {
    const hit = Number(cell);
    if (digCell(profile, hit)) saveProfile(profile);
    refreshAdventure(hit, keyboard);
  } else if (currency) {
    const repaired = repairDig(profile, currency);
    if (repaired) saveProfile(profile);
    refreshAdventure();
    if (repaired && keyboard) screen.querySelector("[data-dig-down], [data-dig-cell]:not(:disabled)")?.focus({ preventScroll: true });
  } else if (button.hasAttribute("data-dig-down")) {
    if (descendDig(profile)) saveProfile(profile);
    refreshAdventure();
    if (keyboard) screen.querySelector("[data-dig-cell]")?.focus({ preventScroll: true });
  } else if (button.hasAttribute("data-dig-finish")) {
    const reward = finishDig(profile, day);
    if (reward) saveProfile(profile);
    refreshAdventure();
    if (reward) showLoot("Сурикат вернулся с добычей!", reward);
  }
}

function mountGuideLevels() {
  const toolbar = screen.querySelector(".guide-levels");
  if (!toolbar) return;
  for (const tile of screen.querySelectorAll(".phrase-preview")) {
    const row = tile.closest(".phrase-level");
    row.dataset.levelDetail = tile.dataset.previewLevel;
    row.hidden = !row.hasAttribute("aria-current");
    tile.dataset.locked = row.classList.contains("locked");
    if (tile.dataset.locked==="true") {
      row.querySelector("h3").insertAdjacentHTML("beforeend",'<small class="guide-lock-label">Закрыто</small>');
    }
    tile.setAttribute("aria-pressed","false");
    if (row.hasAttribute("aria-current")) tile.dataset.earned = "";
    tile.querySelector("b").textContent = tile.dataset.previewLevel;
    toolbar.append(tile);
  }
  const portrait = screen.querySelector(".guide-portrait img");
  portrait.dataset.originalArt = portrait.getAttribute("src");
  portrait.dataset.originalLevel = portrait.dataset.level;
}

function previewCardLevel(button) {
  const guide = screen.querySelector(".card-guide");
  const portrait = guide.querySelector(".guide-portrait");
  const image = portrait.querySelector("img");
  const next = button.dataset.previewLevel;
  for (const control of guide.querySelectorAll(".guide-levels button")) {
    control.setAttribute("aria-pressed",String(control===button));
  }
  for (const row of guide.querySelectorAll("[data-level-detail]")) {
    row.hidden = next ? row.dataset.levelDetail!==next : !row.hasAttribute("aria-current");
    if (!row.hidden && next) {
      const tasks = row.querySelector("details");
      if (tasks) tasks.open = true;
    }
  }
  guide.toggleAttribute("data-previewing",Boolean(next));
  // A tap can come before the upgrade animation hands the portrait back.
  if (portrait.querySelector(".card-reveal")) {
    portrait.querySelector(".card-reveal").remove();
    portrait.querySelector(".live-plant").getAnimations().forEach(animation=>animation.cancel());
  }
  const level = Number(next || image.dataset.originalLevel);
  if (Number(image.dataset.level)!==level) {
    previewArt(image,level,next ? button.querySelector("img").src : image.dataset.originalArt);
  }
  const top = button.getBoundingClientRect().top-screen.getBoundingClientRect().top;
  if (top < 10) button.scrollIntoView({block:"nearest"});
}

function leaveGuide() {
  if (momentTab==="upgrade" && history.state?.openedUpgrade) return history.back();
  const scroll = history.state?.guideScroll;
  momentTab = "";
  history.replaceState(routeState(),"");
  render();
  if (group === "moments" && scroll != null) screen.scrollTop = scroll;
  screen.querySelector(".moment-card[aria-expanded]")?.focus({preventScroll:true});
}

function foldCard() {
  if (screen.querySelector(".card-guide")) return leaveGuide();
  const tile = screen.querySelector(".moment-card[aria-expanded]");
  route = "courses";
  momentTab = "";
  history.replaceState(routeState(),"");
  tile.removeAttribute("aria-expanded");
  screen.querySelector(".card-tools").remove();
  tile.focus({preventScroll:true});
}

screen.addEventListener("keydown", event => {
  if (route==="card" && event.key==="Escape") foldCard();
});

document.querySelector("#app").addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (route==="card" && !button && !event.target.closest(".card-tools,.card-guide")) return foldCard();
  if (!button || button.disabled) return;
  if (button.hasAttribute("data-practice-trophy")) return showPracticeTrophy();
  if (button.dataset.claimPracticeMedal) {
    const card=cards.find(item=>item.id===button.dataset.claimPracticeMedal);
    syncProfile(profile);
    if(!awardPracticeMedal(profile,card))return render(true);
    const trophy=unlockPracticeTrophy(profile,earnedPracticeMedals(profile,cards).length);
    saveProfile(profile);
    render(true);
    const cabinet=screen.querySelector(".practice-medal-album");
    if(cabinet)cabinet.open=true;
    showPracticeMedal(card,true);
    if(trophy)dialog.querySelector("[data-medal-destination]").insertAdjacentHTML("afterend",
      '<button type="button" class="primary wide" data-practice-trophy>Вручается кубок ›</button>');
    return;
  }
  if (button.dataset.practiceMedal) {
    const card=cards.find(item=>item.id===button.dataset.practiceMedal);
    if(card && profile.practiceMedals?.[card.id])return showPracticeMedal(card);
  }
  if (button.dataset.storyAlbum!=null) return openStoryChapter(Number(button.dataset.storyAlbum));
  if (button.hasAttribute("data-unlocked")) return openLevelReveal?.(true);
  if (button.hasAttribute("data-guide-back")) return leaveGuide();
  if (event.target.closest(".item-badge")) {
    if (route === "wardrobe") return focusItem(screen, profile);
    return navigate("wardrobe");
  }
  if (button.dataset.go==="courses" || button.matches('.deck-groups [data-group]:not([data-group="moments"])')) {
    const next = latestArrival(profile, button.dataset.group);
    if (next) return openArrivals(next);
  }
  if (route==="card" && (button.matches(".moment-card[aria-expanded]") || button.dataset.go==="courses")) return foldCard();
  if (route==="card" && button.matches("[data-group]")) {
    route = "courses";
    momentTab = "";
    history.replaceState(routeState(),"");
  }
  if (button.dataset.confirmWild) {
    button.disabled = true;
    return growCard(button.dataset);
  }
  if (button.hasAttribute("data-cancel-wild")) {
    if (screen.querySelector(".card-guide")) return render(true);
    showTools();
    return fitTools();
  }
  if (button.dataset.mask) return openMask(button.dataset.mask);
  if (button.matches(".guide-levels button")) {
    if (openLevelReveal && button.hasAttribute("data-earned")) return openLevelReveal(true);
    return previewCardLevel(button);
  }
  if (button.dataset.upgradeMask) return improveMask(Number(button.dataset.upgradeMask));
  if (button.dataset.castId) return askJoker(cards.find(card=>card.id===button.dataset.castId));
  if (button.dataset.group) {
    group = button.dataset.group;
    if (route !== "courses") return navigate("courses");
    history.replaceState(routeState(), "");
    if (group === "moments") {
      screen.scrollTop = 0;
      return render(true);
    }
    return render();
  }
  if (button.dataset.openPhrase != null) {
    phraseIndex=Number(button.dataset.openPhrase);
    episode=Math.floor(phraseIndex/6)+1;
    practiceEntry=true;
    return navigate("practice");
  }
  if (button.dataset.openExercise != null) {
    episode=Number(button.dataset.openExercise);
    practiceEntry=true;
    return navigate("practice");
  }
  if (button.dataset.sunTask != null) {
    practiceEntry=Boolean(button.closest(".card-guide"));
    episode = Number(button.dataset.sunTask);
    return navigate("practice");
  }
  if (button.dataset.episode != null) {
    practiceEntry=Boolean(button.closest(".card-guide"));
    episode = Number(button.dataset.episode);
    navigate("practice");
    return;
  }
  if (button.dataset.momentTab) {
    const tab = button.dataset.momentTab;
    if (tab==="upgrade" && momentTab!=="upgrade") {
      const guideScroll = screen.scrollTop;
      history.replaceState({...history.state,cardScroll:guideScroll},"");
      momentTab = "upgrade";
      history.pushState({...routeState(),openedUpgrade:true,guideScroll},"");
      render();
    } else if (momentTab==="info" || momentTab==="upgrade") {
      if (momentTab==="upgrade" && tab!=="upgrade") momentTab="info";
      history.replaceState({...history.state,...routeState(),guideTab:tab},"");
      render(true);
    } else if (tab==="info") {
      const guideScroll = screen.scrollTop;
      momentTab = tab;
      history.pushState({...routeState(),guideScroll},"");
      render();
    } else {
      momentTab = momentTab===tab ? "" : tab;
      history.replaceState(routeState(),"");
      showTools();
      fitTools();
    }
    screen.querySelector(`[data-moment-tab="${tab}"]`)?.focus({preventScroll:true});
    return;
  }
  if (button.dataset.card) {
    const tab = button.matches(".moment-card") ? "" : button.hasAttribute("data-improve") ? "upgrade" : "info";
    return selectCard(button.dataset.card,tab);
  }
  if (button.dataset.exercise) {
    syncProfile(profile);
    const bonus = completeExercise(profile,activeCard,Number(button.dataset.exercise));
    saveProfile(profile);
    render(true);
    if (bonus) sparkle(screen.querySelector(`[data-finished="${button.dataset.exercise}"]`), "#ffd67a", 48, 65);
    return;
  }
  if (button.hasAttribute("data-start-card")) return startCard(Number(button.dataset.startCard));
  if (button.hasAttribute("data-upgrade")) return growCard(null,Number(button.dataset.upgrade));
  if (button.hasAttribute("data-wild")) return askJoker(activeCard);
  if (button.hasAttribute("data-enter")) {
    enterCave();
    return;
  }
  if (button.matches("[data-motion],[data-test-walk],[data-chest-open],[data-period],[data-dig-start],[data-dig-cell],[data-dig-repair],[data-dig-down],[data-dig-finish]")) {
    adventureClick(button, event.detail === 0);
    return;
  }
  if (button.hasAttribute("data-hide-speech")) button.closest(".companion-speech").remove();
  if (button.hasAttribute("data-level-jump")) { jumpToLevel(true); return; }
  if (button.dataset.claimLevel) { previewLevel(Number(button.dataset.claimLevel)); return; }
  if (button.hasAttribute("data-equipment-inventory")) {
    navigate("wardrobe");
    screen.querySelector('[data-inventory-group="equipment"]')?.scrollIntoView({ block: "nearest" });
    return;
  }
  if (button.dataset.purchase) { requestPurchase(button); return; }
  if (button.dataset.scene) {
    const id = button.dataset.scene;
    const scene = discoveries[id];
    if (!profile.discoveries[id] && !inRoom(scene, profile)) sceneRequirement(scene);
    else if (profile.discoveries[id] && matchMedia("(prefers-reduced-motion: reduce)").matches) showDiscovery(id);
    else if (!inRoom(scene, profile)) archivedScene(scene);
    else {
      replayScene = id;
      navigate("home");
    }
    return;
  }
  if (button.dataset.companion === "discover") return;
  if (button.dataset.companion === "rename") renamePet();
  else if (button.dataset.companion) navigate(button.dataset.companion);
  if (button.dataset.read) {
    readingId = button.dataset.read;
    if (route === "read") {
      history.replaceState(routeState(), "");
      return render();
    }
    navigate("read");
  }
  if (button.dataset.course) {
    courseId = button.dataset.course;
    navigate("course");
  }
  if (button.hasAttribute("data-hang-postcard")) mark("postcard", true);
  if (button.hasAttribute("data-celebrate")) celebrateAtHome = true;
  if (button.dataset.focusScene) albumFocus = button.dataset.focusScene;
  if (button.dataset.go) navigate(button.dataset.go, button.dataset.filter);
  if (button.dataset.stat) showStat(button.dataset.stat);
  if (button.dataset.finish) mark(button.dataset.finish);
  if (button.hasAttribute("data-rename")) renamePet();
  if (button.hasAttribute("data-crystal-info")) showCrystals();
  if (button.hasAttribute("data-crystal-packs")) showCrystalPacks();
  if (button.dataset.bundleDetails) showBundle(button.dataset.bundleDetails);
  if (button.dataset.product) showProduct(button.dataset.product);
  if (button.hasAttribute("data-daily-gift")) {
    if (localDay() !== day) { updateDay(); return; }
    syncProfile(profile);
    if (claimDailyGift(profile, day)) {
      saveProfile(profile);
      refreshShop();
      showPurchased([dailyGift(day).item], null, "Подарок получен!");
    } else refreshShop();
  }
  if (button.dataset.inventoryItem) showInventoryItem(button.dataset.itemSlot, button.dataset.inventoryItem);
  if (button.hasAttribute("data-open-contract")) {
    resetContract();
    showContract();
  }
  if (button.dataset.memory) showMemory(button.dataset.memory);
  if (button.hasAttribute("data-reset-wishes")) resetWishes();
  if (button.dataset.shopFilter && shopFilter !== button.dataset.shopFilter) {
    shopFilter = button.dataset.shopFilter;
    history.replaceState(routeState(), "");
    for (const filter of screen.querySelectorAll("[data-shop-filter]")) filter.setAttribute("aria-pressed", String(filter === button));
    screen.querySelector(".shop-feature").hidden = shopFilter === "stars";
    updateShopItems();
  }
});

dialog.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button || button.disabled) return;
  if (button.hasAttribute("data-practice-trophy")) {
    dialog.dataset.openTrophy="";
    dialog.addEventListener("close",()=>{
      delete dialog.dataset.openTrophy;
      showPracticeTrophy();
    },{once:true});
    dialog.close();
    return;
  }
  if (button.hasAttribute("data-place-practice-trophy")) {
    syncProfile(profile);
    if(!equipItem(profile,"shelf",trophyId))return;
    focusRoomSlot="shelf";
    roomComment={line:"Вот наше почётное место. В кубке блестят все девять медалей!"};
    saveProfile(profile);
    dialog.close();
    return navigate("home");
  }
  if (button.dataset.rewardCard) {
    dialog.close();
    if (button.dataset.rewardCard==="wild") {
      group = "joker";
      if (route!=="courses") return navigate("courses");
      history.replaceState(routeState(),"");
      return render();
    }
    return selectCard(button.dataset.rewardCard,"upgrade");
  }
  if (button.dataset.purchase) { requestPurchase(button); return; }
  if (button.hasAttribute("data-confirm-purchase")) { confirmPurchase(); return; }
  if (button.dataset.chestOpen) { showChestPreview(button.dataset.chestOpen); return; }
  if (button.dataset.openStack) { revealChest(button.dataset.openStack, 0, Number(button.dataset.openCount)); return; }
  if (button.dataset.revealChest) { revealChest(button.dataset.revealChest, Number(button.dataset.revealLevel)); return; }
  if (button.dataset.contractSlot != null) {
    pickingSlot = Number(button.dataset.contractSlot);
    showContract(".contract-material");
  }
  if (button.dataset.material) addContractMaterial(button.dataset.material);
  if (button.hasAttribute("data-remove-material")) {
    contractSlots[pickingSlot] = null;
    showContract(".contract-material");
  }
  if (button.hasAttribute("data-reset-contract")) {
    resetContract();
    showContract("[data-contract-slot]");
  }
  if (button.hasAttribute("data-craft-submit")) finishCraft();
  if (button.dataset.takeCraft) {
    const id = button.dataset.takeCraft;
    const target = screen.querySelector(`[data-inventory-item="${id}"]`);
    if (!target) { dialog.close(); return; }
    target.scrollIntoView({ block: "center", behavior: "instant" });
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      dialog.close();
      target.focus({ preventScroll: true });
      return;
    }
    const label = target.querySelector(".inventory-qty");
    label.textContent = "×" + Math.max(0, quantityOf(profile, id) - (profile.itemArrivals?.[id] || 0));
    deliverCraft(dialog, target, chestChime);
  }
  if (button.dataset.useItem || button.dataset.clearItem) {
    const { itemSlot: slot, useItem, clearItem } = button.dataset;
    syncProfile(profile);
    const target = useItem || wardrobeSlots[slot].options[0].id;
    const forge = button.closest(".forge-result");
    if (forge) {
      const previous = profile[slot];
      if (!equipItem(profile, slot, target)) return;
      saveProfile(profile);
      forge.inert = true;
      roomComment = { line: furnishingReactions[slot] };
      craftInstallation = {
        slot, previous,
        color: getComputedStyle(forge).getPropertyValue("--glint").trim(),
        fly(point) {
          return installCraft(dialog, new DOMRect(point.x, point.y, 0, 0), chestChime);
        }
      };
      navigate("home");
      return;
    }
    if ((useItem || profile[slot] === clearItem) && equipItem(profile, slot, target)) {
      if (useItem) {
        roomComment = { line: furnishingReactions[slot] };
        focusRoomSlot = slot;
      }
      saveProfile(profile);
    }
    refreshInventory();
    if (availableOptions(profile, slot).some((item) => item.id === (useItem || clearItem))) showInventoryItem(slot, useItem || clearItem);
    else dialog.close();
  }
  if (button.dataset.memoryPicture && equipItem(profile, "picture", button.dataset.memoryPicture)) {
    saveProfile(profile);
    roomComment = { line: button.dataset.memoryPicture === "lantern" ? "Теперь наш фонарь всегда со мной." : furnishingReactions.picture };
    focusRoomSlot = "picture";
    dialog.close();
    navigate("home");
  }
  if (button.dataset.sheetGo) {
    focusRoomSlot = button.dataset.focusSlot || "";
    if (focusRoomSlot) roomComment = { line: furnishingReactions[focusRoomSlot] };
    dialog.close();
    navigate(button.dataset.sheetGo);
  }
  if (button.hasAttribute("data-crystal-info")) showCrystals();
  if (button.hasAttribute("data-crystal-packs")) showCrystalPacks();
  if (button.dataset.equipBundle) {
    syncProfile(profile);
    if (equipBundle(profile, button.dataset.equipBundle)) {
      saveProfile(profile);
      focusRoomSlot = button.dataset.equipBundle === "pushkarik" ? "desk" : bundles[button.dataset.equipBundle].items[1].slot;
      roomComment = { line: {
        pushkarik: "Договор подписан! Посмотрим, что на табло?",
        coach: "Куртка на мне, лопата и подушка готовы!",
        heisenberg: "Костюм на мне, кровать и подушка на месте!"
      }[button.dataset.equipBundle] };
      dialog.close();
      navigate("home");
    }
  }
  if (button.hasAttribute("data-top-up") && profile.crystals <= Number.MAX_SAFE_INTEGER - 10) {
    profile.crystals += 10;
    saveProfile(profile);
    refreshShop();
    showCrystals(true);
  }
  if (button.dataset.equipProduct) {
    const item = itemById(button.dataset.equipProduct);
    if (!item || !equipItem(profile, item.slot, item.id)) return;
    saveProfile(profile);
    if (route === "wardrobe") {
      refreshInventory();
      showInventoryItem(item.slot, item.id);
      return;
    }
    refreshShop();
    if (route === "dailyshop" && !marketOffers(marketWindow()).some((offer) => offer.id === item.id)) dialog.close();
    else showProduct(item.id);
  }
});

window.addEventListener("storage", (event) => {
  if (event.key !== profileStorageKey || !event.newValue) return;
  syncProfile(profile);
  if (dialog.open) return;
  if (route === "shop") refreshShop();
  if (route === "wardrobe") refreshInventory();
  if (route === "levels") renderLevels(true);
  if (areas.some(([id]) => id === route) || route === "card") render(true);
  else if (route === "missions" || route === "dig" || route === "trail") refreshAdventure();
});

function updateDay() {
  const newDay = localDay();
  if (newDay === day) return;
  day = newDay;
  lastWish = "";
  miraclePending = false;
  if (entered) {
    visitDay(profile, day);
    planDailyLesson(profile, day);
    saveProfile(profile);
  }
  if (wishes.some((wish) => wish.id === route)) navigate("missions");
  else if (["home", "profile", "courses", "course", "album", "story", "trail", "missions", "dig"].includes(route)) render(true);
  else if (route === "shop" || route === "dailyshop") {
    if (route === "dailyshop" && dialog.open) dialog.close();
    refreshShop();
  }
}
function updateMarket() {
  if (route === "missions") updateMissionTimers(screen);
  if (route !== "dailyshop") return;
  const now = Date.now();
  if (marketWindow(now) !== shownMarketWindow) {
    if (dialog.querySelector("[data-market-window]") && dialog.open) dialog.close();
    refreshShop();
  } else {
    const remaining = timerText(now);
    screen.querySelector("[data-market-countdown]").textContent = remaining;
    const quote = dialog.querySelector("[data-market-quote-time]");
    if (quote) quote.textContent = remaining;
  }
}

document.addEventListener("visibilitychange", () => {
  motionBaseline = undefined;
  motionPeak = false;
  if (document.hidden) return;
  updateDay();
  updateMarket();
});
setInterval(updateDay, 5000);
setInterval(updateMarket, 1000);
if (entered) {
  visitDay(profile, day);
  planDailyLesson(profile, day);
}
saveProfile(profile);
render();
