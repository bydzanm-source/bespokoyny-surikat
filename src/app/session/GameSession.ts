import type {
  CompanionMessage,
  PurchaseOrder,
  Installation,
  DiaryArrival,
  UpgradeSnapshot,
} from "./contracts";
import type { animateMeerkat } from "../../rendering/character/meerkat";
import type { ItemDefinition } from "../../game/types";
import { disposeMarkup } from "../../shared/ui/markup";
import { masks } from "../../features/jokers/jokers";
import { cards, collectionGroup } from "../../features/collection/cards";
import { discoveries } from "../../content/world/discoveries";
import {
  craftOf,
  craftStars,
  dailyRecovery,
  faithOf,
  happinessDecay,
  hasDoubleStars,
  planDailyLesson,
  loadProfile,
  localDay,
  visitDay,
  walkGoal,
  wishHappiness,
  wishes,
} from "../../game/player";
import { earnedCrowns } from "../../features/adventure/adventure";
import { uiIcon, prettyCount } from "../../features/adventure/adventure_ui";
import { eventsActions, type EventsActions } from "./events";
import { navigationActions, type NavigationActions } from "./navigation";
import {
  dialogsActions,
  type DialogsActions,
} from "../../features/rewards/actions";
import { caveActions, type CaveActions } from "../../features/cave/actions";
import {
  collectionActions,
  type CollectionActions,
} from "../../features/collection/actions";
import {
  practicesActions,
  type PracticesActions,
} from "../../features/moments/actions";
import {
  storyAlbumActions,
  type StoryAlbumActions,
} from "../../features/story/actions";
import {
  inventoryActions,
  type InventoryActions,
} from "../../features/inventory/actions";
import {
  adventureActions,
  type AdventureActions,
} from "../../features/adventure/actions";
import {
  shopProfileActions,
  type ShopProfileActions,
} from "../../features/shop/actions";

export class GameSession {
  screen = document.querySelector<HTMLElement>("#screen")!;
  tabs = document.querySelector<HTMLElement>("#tabs")!;
  caveReturn = document.querySelector<HTMLElement>("#cave-return")!;
  dialog = document.querySelector<HTMLDialogElement>("#dialog")!;
  profile = loadProfile();
  areas = [
    ["dailyshop", "Лавка"],
    ["courses", "Коллекция"],
    ["home", "Пещерка"],
    ["story", "Сюжет"],
    ["profile", "Профиль"],
  ];
  routes = new Set([
    ...this.areas.map(([id]) => id),
    "welcome",
    ...wishes.map(({ id }) => id),
    "course",
    "read",
    "chat",
    "shop",
    "wardrobe",
    "card",
    "practice",
    "album",
    "moment-diary",
    "postcard-studio",
    "dig",
    "trail",
    "missions",
    "levels",
    "tutorial",
  ]);
  routeAliases: Record<string, string> = {
    wishes: "missions",
    glade: "dig",
    walk: "trail",
  };
  restoredRoute = (id: string) =>
    Object.hasOwn(this.routeAliases, id)
      ? this.routeAliases[id]
      : this.routes.has(id)
        ? id
        : "home";
  shopOrigins = ["home", "profile", "wardrobe"];
  shopFilters = [
    ["all", "Все"],
    ["stars", "За звёзды"],
    ["crystals", "За кристаллы"],
  ];
  entered = (() => {
    try {
      return sessionStorage.getItem("meerkat-entered") === "yes";
    } catch {
      return false;
    }
  })();
  route = this.entered ? this.restoredRoute(history.state?.route) : "welcome";
  introStep = history.state?.introStep ?? 0;
  shopFrom = this.shopOrigins.includes(history.state?.shopFrom)
    ? history.state.shopFrom
    : "home";
  shopFilter = this.shopFilters.some(([id]) => id === history.state?.shopFilter)
    ? history.state.shopFilter
    : "all";
  chatFrom = history.state?.chatFrom === "home" ? "home" : "profile";
  readingId = history.state?.readingId;
  group = collectionGroup(history.state?.group ?? "courses");
  activeCard =
    cards.find((card) => card.id === history.state?.cardId) ?? cards[0];
  currentMask = () =>
    masks.find((mask) => mask.id === history.state?.maskId) ?? masks[0];
  activeMask = this.currentMask();
  momentTab = history.state?.momentTab ?? "";
  episode = history.state?.episode ?? 0;
  phraseIndex = history.state?.phraseIndex;
  practiceEntry = false;
  storyIndex: number | undefined;
  storyUnfold = false;
  diaryArrival: DiaryArrival | undefined;
  postcardFrom = history.state?.postcardFrom === "album" ? "album" : "home";
  upgradedCards = new Map<string, UpgradeSnapshot>();
  courseId = history.state?.courseId;
  contractSlots: (string | null)[] = [null, null, null];
  pickingSlot = 0;
  shownMarketWindow: number | undefined;
  pendingPurchase: PurchaseOrder | null = null;
  clean = () => {};
  day = localDay();
  crownAnimationDay = this.day;
  seenCrowns = new Set(
    earnedCrowns(this.profile, this.day).map((entry) => entry.id),
  );
  waiting = false;
  chatError = "";
  draft = "";
  celebrateAtHome = false;
  focusRoomSlot = "";
  craftInstallation: Installation | null | undefined;
  replayScene = "";
  hintedScene: import("../../content/world/discoveries").Discovery | undefined;
  roomComment: CompanionMessage | null = null;
  lastWish = "";
  miraclePending = false;
  motionTracking = false;
  motionStatus = "";
  motionBaseline: number | undefined;
  lastFootfall = -Infinity;
  motionPeak = false;
  motionWatch: ReturnType<typeof setInterval> | undefined;
  invite = new URLSearchParams(location.hash.slice(1)).get("key");
  routeState = (page = this.route) => ({
    route: page,
    group: this.group,
    momentTab: this.momentTab,
    episode: this.episode,
    phraseIndex: this.phraseIndex,
    maskId: this.activeMask.id,
    cardId: this.activeCard.id,
    shopFrom: this.shopFrom,
    shopFilter: this.shopFilter,
    chatFrom: this.chatFrom,
    readingId: this.readingId,
    courseId: this.courseId,
    postcardFrom: this.postcardFrom,
    introStep: ["welcome", "tutorial"].includes(page)
      ? this.introStep
      : undefined,
  });
  escapeHtml = (value: unknown) =>
    String(value).replace(
      /[&<>"']/g,
      (character) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[character] ?? character,
    );
  back = (
    where: string,
    label: string,
    emphasized = false,
  ) => `<button class="back ${where === "missions" ? "back-wish" : ""} ${emphasized ? "back-finished" : ""}"
  data-go="${where}" type="button"><span aria-hidden="true">‹</span> ${label}</button>`;
  progressBar = (current: number, total: number) =>
    `<div class="stage-progress" aria-hidden="true"><span style="width:${(current / total) * 100}%"></span></div>`;
  previewActor: ReturnType<typeof animateMeerkat> | undefined;
  openLevelReveal: ((focus?: boolean) => void) | undefined;
  details: Record<
    string,
    [string, string, string, () => number | string, () => string]
  > = {
    stars: [
      uiIcon("stars"),
      "Звёзды",
      "#8e5d20",
      () => this.profile.stars,
      () =>
        hasDoubleStars(this.profile, this.day)
          ? "Сегодня действует бонус ×2. Каждая выполненная хотелка приносит 200 звёзд."
          : "Каждая выполненная хотелка сегодня приносит 100 звёзд. За обустроенную пещеру сурикат приносит дополнительные звёзды при следующем визите в новый день.",
    ],
    vitality: [
      uiIcon("vitality"),
      "Жизненные силы",
      "#56629e",
      () => `${this.profile.vitality}%`,
      () =>
        `Хотелка тратит до 10% сил. Если сил меньше 10%, звёзды начислятся, а уровень останется прежним. За ночь восстанавливается ${dailyRecovery(this.profile)}% сил.${dailyRecovery(this.profile) > 45 ? ` Уголок отдыха добавляет ${dailyRecovery(this.profile) - 45} п. п.` : ""}`,
    ],
    happiness: [
      uiIcon("happiness"),
      "Счастье",
      "#a04473",
      () => `${this.profile.happiness}%`,
      () =>
        `Хотелка добавляет до ${wishHappiness(this.profile)}% счастья, максимум 100%.${wishHappiness(this.profile) > 20 ? ` Подвес добавляет ${wishHappiness(this.profile) - 20} п. п. за хотелку.` : ""} За ночь счастье уменьшается на ${happinessDecay(this.profile)} п. п., до 20%. ${happinessDecay(this.profile) < 12 ? "Растение замедляет потерю счастья. " : ""}Настроение влияет на звёзды за ремесло.`,
    ],
    craft: [
      uiIcon("craft"),
      "Ремесло",
      "#4c7565",
      () => `${craftOf(this.profile)}/10`,
      () =>
        `Ремесло растёт от установленного декора и фигур на полке, максимум 10. Часы добавляют звёзды к ремеслу в пределах дневного лимита. С текущей обстановкой и настроением это ${craftStars(this.profile)} ★ до бонуса ×2.`,
    ],
    faith: [
      uiIcon("faith"),
      "Вера в чудо",
      "#7652a1",
      () => `${faithOf(this.profile, this.day)}/10`,
      () =>
        "Вера растёт с каждой хотелкой дня. Когда она достигает 10/10, на следующий день все звёзды удваиваются.",
    ],
  };
  introSlides = [
    {
      art: "intro_meet.webp",
      title: "Беспокойный Сурикат",
      copy: "Это ваша пещера. Заглядывай к сурикату, заботься о нём и понемногу обустраивай ваш дом.",
    },
    {
      art: "intro_tasks.webp",
      title: "Исполняй хотелки",
      copy: "Открой «Хотелки» в пещере. Там каждый день есть маленькие дела для тебя и суриката. За выполненные хотелки получишь звёзды.",
    },
    {
      art: "intro_walk.webp",
      title: "Гуляйте вместе",
      copy: `Нажми на значок следов в пещере и включи подсчёт шагов. За ${prettyCount(walkGoal)} шагов за день сурикат найдёт сундук.`,
    },
    {
      art: "card_wild.webp",
      title: "Расти вместе с картами",
      copy: "В сундуках лежат обрывки карт. Загляни в «Коллекцию» и повысь уровень любимой практики за обрывки или джокера.",
    },
    {
      art: "intro_room.webp",
      title: "Обустраивай пещеру",
      copy: "Трать звёзды в лавке. Открой «Коллекция → Вещи», чтобы примерить новый облик или поставить мебель в пещере.",
    },
  ];
  sceneList = Object.values(discoveries);
  albumFocus: string | undefined;
  furnishingReactions: Record<string, string> = {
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
    equipment: "Лопата готова к новой вылазке!",
  };
  wishReplies: Record<string, string> = (() => {
    const session = this;
    return {
      affirmation:
        "Спасибо, что повторил за мной. Я тоже попробую вспомнить эти слова завтра.",
      get wash() {
        return session.careReply(
          "wash",
          "Чистый и пушистый! Теперь сделай что-нибудь приятное для себя.",
        );
      },
      get treat() {
        return session.careReply(
          "treat",
          "Мне стало так хорошо. Теперь порадуй и себя чем-нибудь приятным!",
        );
      },
      positive:
        "Ещё одна капля для нашей норки. Спасибо, что заботишься и о себе!",
      music:
        "Мне было приятно слушать вместе. Теперь выбери что-нибудь приятное для себя.",
      gratitude:
        "Мне тоже хочется запомнить сегодняшний день. Спасибо, что поделился этим моментом.",
      postcard: "Теперь у нас есть картинка на память об этом дне.",
      lesson: "Давай завтра вспомним одну мысль из урока. Мне одной хватит.",
    };
  })();

  finishFooter = () =>
    '<footer class="finish-footer"><button class="primary wide" type="button" data-go="missions">К хотелкам <span aria-hidden="true">›</span></button></footer>';
  lessonSteps = [
    ["video", "Сюжет"],
    ["text", "Практика"],
    ["test", "Тест"],
  ];
  lessonAction = (stage: string, label: string, secondary = false) =>
    `<button class="${secondary ? "secondary" : "primary"} wide" type="button" data-lesson-stage="${stage}">${label}</button>`;
  foamPositions = [
    [15, 42],
    [33, 24],
    [52, 29],
    [74, 34],
    [86, 59],
    [58, 67],
    [29, 65],
  ];
  tiers = ["", "I", "II", "III"];
  tierLabel = (tier: number) => `Уровень ${this.tiers[tier]}`;
  itemGrade = (item: ItemDefinition) =>
    item.id === "pushkarik"
      ? item.rarity
      : item.tier
        ? this.tierLabel(item.tier)
        : ["postcard", "lantern"].includes(item.id)
          ? "Памятный"
          : "Базовый";
  trailPet: ReturnType<typeof animateMeerkat> | undefined;
  chestAudio: AudioContext | undefined;
  lifetime = new AbortController();
  stopped = false;
  timers = new Set<number>();
  constructor() {
    for (const actions of [
      eventsActions,
      navigationActions,
      dialogsActions,
      caveActions,
      collectionActions,
      practicesActions,
      storyAlbumActions,
      inventoryActions,
      adventureActions,
      shopProfileActions,
    ]) {
      for (const name of Object.keys(actions)) {
        const method = Reflect.get(actions, name) as (
          this: GameSession,
          ...args: never[]
        ) => unknown;
        Object.defineProperty(this, name, {
          value: (...args: unknown[]) => Reflect.apply(method, this, args),
        });
      }
    }
  }
  delay(callback: () => void, milliseconds = 0): number {
    const id = window.setTimeout(() => {
      this.timers.delete(id);
      if (!this.stopped) callback();
    }, milliseconds);
    this.timers.add(id);
    return id;
  }
  destroy() {
    this.stopped = true;
    this.lifetime.abort();
    this.clean();
    this.stopPreview();
    for (const id of this.timers) {
      clearTimeout(id);
      clearInterval(id);
    }
    this.timers.clear();
    queueMicrotask(disposeMarkup);
  }

  start() {
    try {
      this.entered = sessionStorage.getItem("meerkat-entered") === "yes";
    } catch {
      /* Use in-memory routing. */
    }
    try {
      if (this.invite)
        localStorage.setItem("meerkat-preview-pass", this.invite);
      else this.invite = localStorage.getItem("meerkat-preview-pass");
    } catch {
      /* A private browsing session can still use the current invite. */
    }
    history.replaceState(
      this.routeState(),
      "",
      location.pathname + location.search,
    );
    this.dialog.addEventListener("close", this.handleDialogClose.bind(this), {
      signal: this.lifetime.signal,
    });
    window.addEventListener("popstate", this.handleWindowPopstate.bind(this), {
      signal: this.lifetime.signal,
    });
    window.addEventListener("storage", this.handleWindowStorage.bind(this), {
      signal: this.lifetime.signal,
    });
    document.addEventListener(
      "visibilitychange",
      this.handleDocumentVisibilitychange.bind(this),
      { signal: this.lifetime.signal },
    );
    this.timers.add(window.setInterval(this.updateDaySafely, 5000));
    this.timers.add(window.setInterval(this.updateMarket, 1000));
    if (this.entered) {
      visitDay(this.profile, this.day);
      planDailyLesson(this.profile, this.day);
    }
    this.saveProfile(this.profile);
    this.render();
  }
}

export interface GameSession
  extends
    EventsActions,
    NavigationActions,
    DialogsActions,
    CaveActions,
    CollectionActions,
    PracticesActions,
    StoryAlbumActions,
    InventoryActions,
    AdventureActions,
    ShopProfileActions {}
Object.assign(
  GameSession.prototype,
  eventsActions,
  navigationActions,
  dialogsActions,
  caveActions,
  collectionActions,
  practicesActions,
  storyAlbumActions,
  inventoryActions,
  adventureActions,
  shopProfileActions,
);
