import {
  ProfilePersistenceError,
  readSerializedProfile,
  writeProfile,
} from "./profile-store";
import type {
  WishReward,
  BundleDefinition,
  CurrencyId,
  LessonProgress,
  PlayerProfile,
  SlotId,
  CourseDefinition,
  LessonDefinition,
  ItemDefinition,
} from "./types";
import { journeys } from "../content/courses/course-catalog";
import { discoveries } from "../content/world/discoveries";
export const outfits = [
  { id: "plain", label: "В белой майке", rarity: "Обычный" },
  { id: "meerkat", label: "Зомбик", rarity: "Редкий" },
  { id: "devil", label: "Дьяволёнок", rarity: "Легендарный" },
];
export const beds = [
  { id: "classic", label: "Медовая", image: "cave_bed.webp" },
  { id: "mint", label: "Мятная", image: "cave_mintbed.webp" },
];
export const rugs = [
  { id: "stars", label: "Звёздный", image: "cave_rug.webp" },
  { id: "moon", label: "Лунный", image: "cave_moonrug.webp" },
];
export const pictures = [
  { id: "tupac", label: "Tupac", image: "decor_tupac.jpg" },
  { id: "girl", label: "Girl", image: "decor_girl.jpg" },
];
export const catalog: ItemDefinition[] = [
  {
    id: "golden",
    slot: "outfit",
    label: "Хранитель звёзд",
    rarity: "Легендарный",
    currency: "crystals",
    price: 5,
    description:
      "Золотая корона и бархатный плащ со звездой. Новый облик будет виден в пещере, профиле и чате.",
  },
  {
    id: "aurora",
    slot: "window",
    label: "Северное сияние",
    image: "cave_aurora.webp",
    currency: "crystals",
    price: 3,
    description:
      "Зелёные ленты над заснеженным лесом. Меняет вид из окна в пещере.",
  },
  {
    id: "amethyst",
    slot: "desk",
    label: "Кристалл новолуния",
    image: "shop_amethyst.png",
    currency: "crystals",
    price: 2,
    description:
      "Гранёный аметист парит над подставкой. Займёт место настольной лампы.",
  },
  {
    id: "peach",
    slot: "bed",
    label: "Персиковая кровать",
    image: "cave_peach.webp",
    currency: "stars",
    price: 1,
    description:
      "Тёплое персиковое одеяло, кремовая подушка и деревянное изголовье.",
  },
  {
    id: "rose",
    slot: "rug",
    label: "Малиновый коврик",
    image: "cave_rose.webp",
    currency: "stars",
    price: 1,
    description: "Мягкий овальный коврик с цветами и кремовой каймой.",
  },
  {
    id: "jade",
    slot: "desk",
    label: "Толстянка",
    image: "cave_jade.webp",
    currency: "stars",
    price: 1,
    description:
      "Денежное дерево в терракотовом горшке. Встанет на стол вместо лампы.",
  },
  {
    id: "nightlight",
    slot: "desk",
    label: "Лунный ночник",
    image: "story_nightlight.png",
    currency: "stars",
    price: 1,
    level: 5,
    description: "Керамический полумесяц заливает стол тёплым светом.",
  },
  {
    id: "nebula",
    slot: "picture",
    label: "Лунный постер",
    image: "cave_plaque.webp",
    currency: "stars",
    price: 1,
    level: 8,
    description:
      "Полумесяц и россыпь звёзд на сиреневом небе. Постер в рамке для стены у стола.",
  },
  {
    id: "girl",
    slot: "picture",
    label: "Girl",
    image: "decor_girl.jpg",
    currency: "stars",
    price: 60,
    craftBonus: 1,
    description: "Портрет в рамке для стены у стола.",
  },
  {
    id: "sunset",
    slot: "window",
    label: "Пурпурный закат",
    image: "cave_sunset.webp",
    currency: "stars",
    price: 60,
    description: "Лиловое небо и последние тёплые лучи над холмами.",
  },
  {
    id: "meerkat",
    slot: "outfit",
    label: "Зомбик",
    rarity: "Редкий",
    currency: "stars",
    price: 150,
    tier: 2,
    description: "Мягкий зелёный костюм зомбика с капюшоном.",
  },
];
const postcard = {
  id: "postcard",
  label: "Открытка от суриката",
  image: "story_postcard.jpg",
};
const lanternPicture = {
  id: "lantern",
  label: "Фонарь светлячков",
  image: "memory_lantern.jpg",
};
export const wardrobeSlots = {
  outfit: { title: "Облики", type: "Облик", options: outfits },
  bed: { title: "Кровать", type: "Кровать", options: beds },
  rug: { title: "Коврик", type: "Коврик", options: rugs },
  picture: { title: "Картина", type: "Картина", options: pictures },
  window: {
    title: "Вид из окна",
    type: "Вид из окна",
    options: [{ id: "sunrise", label: "Зимний вечер" }],
  },
  desk: {
    title: "На столе",
    type: "На стол",
    options: [
      { id: "lamp", label: "Настольная лампа", image: "cave_lamp.webp" },
    ],
  },
  shelf: {
    title: "Полка",
    type: "На полку",
    options: [{ id: "empty", label: "Без украшения" }],
  },
  charm: {
    title: "Подвес",
    type: "У окна",
    options: [{ id: "empty", label: "Без подвеса" }],
  },
  cushion: {
    title: "Уголок отдыха",
    type: "Подушка",
    options: [{ id: "empty", label: "Без подушки" }],
  },
  plant: {
    title: "Напольное растение",
    type: "Растение",
    options: [{ id: "empty", label: "Без растения" }],
  },
  clock: {
    title: "Настенные часы",
    type: "Часы",
    options: [{ id: "empty", label: "Без часов" }],
  },
  equipment: {
    title: "Раскопочное оборудование",
    type: "Снаряжение",
    options: [
      { id: "basictools", label: "Базовая лопата", image: "gear_basic.png" },
    ],
  },
};

const tierPrices: ({ currency: CurrencyId; price: number } | null)[] = [
  null,
  { currency: "stars", price: 60 },
  { currency: "stars", price: 150 },
  { currency: "crystals", price: 4 },
];
export const denItems = (
  [
    [
      "shelf",
      [
        ["figurine", "Сурикат из глины", "Терракотовая фигурка для полки."],
        [
          "musicbox",
          "Шкатулка мелодий",
          "Лиловая шкатулка с латунными ручками.",
        ],
        [
          "globe",
          "Звёздный глобус",
          "Глобус с золотыми созвездиями в медном кольце.",
        ],
      ],
    ],
    [
      "charm",
      [
        ["bell", "Медный колокольчик", "Тихо звенит на сквозняке у окна."],
        ["crescent", "Лунный подвес", "Полумесяц с нитями аметистовых бусин."],
        [
          "mobile",
          "Созвездие на нитях",
          "Подвес с латунными звёздами и фиолетовыми призмами.",
        ],
      ],
    ],
    [
      "cushion",
      [
        ["pillow", "Тёплая подушка", "Круглая подушка с медовой строчкой."],
        ["cloud", "Плюшевое облако", "Мягкая подушка для дневного сна."],
        ["pouf", "Пуф полуночи", "Глубокий фиолетовый пуф с золотой вышивкой."],
      ],
    ],
  ] satisfies [SlotId, [string, string, string][]][]
).flatMap(([slot, variants]) =>
  variants.map(([id, label, description], index) => ({
    id,
    label,
    description,
    slot,
    tier: index + 1,
    image: `den_${id}.png`,
    ...tierPrices[index + 1],
  })),
);

const starterItems = Object.entries(wardrobeSlots).flatMap(
  ([slot, { options }]) =>
    options.slice(1).map((item) => ({
      ...item,
      slot: slot as SlotId,
      tier: { meerkat: 2, devil: 3 }[item.id] ?? 1,
    })),
);
const itemTiers: Record<string, number> = {
  golden: 3,
  aurora: 3,
  amethyst: 2,
  nightlight: 2,
  nebula: 2,
};
const standardItems = catalog.map((item) => ({
  ...item,
  tier: item.tier ?? itemTiers[item.id] ?? 1,
}));
const contractItems: ItemDefinition[] = [
  {
    id: "cherry",
    slot: "bed",
    tier: 2,
    label: "Вишнёвый балдахин",
    image: "cave_cherry.webp",
    description: "Вишнёвые шторы над кроватью и мягкое стёганое одеяло.",
  },
  {
    id: "starbed",
    slot: "bed",
    tier: 3,
    label: "Звёздный балдахин",
    image: "cave_starbed.webp",
    description: "Бархатный полог с золотой каймой и вышитыми созвездиями.",
  },
  {
    id: "fern",
    slot: "rug",
    tier: 2,
    label: "Коврик «Папоротник»",
    image: "cave_fern.webp",
    description: "Зелёный ворс с узором из светлых листьев.",
  },
  {
    id: "starmap",
    slot: "rug",
    tier: 3,
    label: "Ковёр созвездий",
    image: "cave_starmap.webp",
    description: "Ковёр цвета ночного неба с вышитой картой звёзд.",
  },
  {
    id: "gladepainting",
    slot: "picture",
    tier: 3,
    label: "Лунная поляна",
    image: "memory_moon.jpg",
    description: "Картина с тихим ночным прудом и светлячками.",
  },
  {
    id: "moonwindow",
    slot: "window",
    tier: 2,
    label: "Лунная ночь",
    image: "cave_moonview.webp",
    description: "Полная луна над тёмными холмами.",
  },
  {
    id: "telescope",
    slot: "desk",
    tier: 3,
    label: "Латунный телескоп",
    image: "cave_telescope.webp",
    description: "Настольный телескоп для разглядывания далёких созвездий.",
  },
].map((item) => ({
  ...item,
  slot: item.slot as SlotId,
  craftBonus: item.tier,
}));
const newItems = (
  [
    [
      "outfit",
      [
        [
          "raincoat",
          "Любитель дождя",
          "Кремовый дождевик и ботинки для прогулок.",
        ],
        ["astronomer", "Юный астроном", "Синий жилет с латунными пуговицами."],
        [
          "forester",
          "Хранитель леса",
          "Зелёная бархатная накидка с золотой вышивкой.",
        ],
      ],
    ],
    [
      "bed",
      [
        ["willowbed", "Ивовая кровать", "Плетёный каркас и зелёное одеяло."],
        [
          "velvetbed",
          "Лунная кушетка",
          "Бархатное изголовье в форме полумесяца.",
        ],
        [
          "royalbed",
          "Сиреневый балдахин",
          "Фиолетовый полог с золотыми цветами.",
        ],
      ],
    ],
    [
      "rug",
      [
        ["clayrug", "Терракотовый коврик", "Тёплый плетёный коврик."],
        ["deco", "Мятное ар-деко", "Светлая геометрия на мятном ворсе."],
        ["cometrug", "Ковёр комет", "Золотые кометы на фиолетовом ворсе."],
      ],
    ],
    [
      "picture",
      [
        ["foxart", "Осенний лис", "Картина с задремавшим под листьями лисом."],
        [
          "bridgeart",
          "Мост над кувшинками",
          "Светящийся мост над тихим прудом.",
        ],
        [
          "galaxyart",
          "Золотая туманность",
          "Золотая спираль среди фиолетовых звёзд.",
        ],
      ],
    ],
    [
      "window",
      [
        ["rainview", "Дождливые холмы", "Тихий дождь над зелёной долиной."],
        [
          "autumnview",
          "Осенняя долина",
          "Янтарные деревья до самого горизонта.",
        ],
        ["peakview", "Аметистовые вершины", "Фиолетовое сияние над горами."],
      ],
    ],
    [
      "desk",
      [
        ["teacup", "Мятная чашка", "Чашка с блюдцем для тихого вечера."],
        ["bankerlamp", "Зелёная лампа", "Зелёный абажур на латунной ножке."],
        ["orrery", "Модель планет", "Планеты на тонких латунных дугах."],
      ],
    ],
    [
      "shelf",
      [
        ["ceramicfox", "Фарфоровый лис", "Кремовая фигурка с золотым носом."],
        [
          "hourglass",
          "Лиловые песочные часы",
          "Лавандовый песок в латунной оправе.",
        ],
        [
          "phoenix",
          "Фарфоровый феникс",
          "Кобальтовая птица с расписными крыльями.",
        ],
      ],
    ],
    [
      "charm",
      [
        ["sunhanger", "Ловец солнца", "Медовый кристалл на тонком шнуре."],
        ["cloudhanger", "Три облака", "Фетровые облака над окном."],
        ["phases", "Фазы луны", "Подвес с позолоченными лунами."],
      ],
    ],
    [
      "cushion",
      [
        ["knitpillow", "Подушка с корицей", "Круглая вязаная подушка."],
        ["moonpillow", "Бархатный полумесяц", "Синяя подушка в форме луны."],
        ["sunpouf", "Солнечный пуф", "Бордовый пуф с золотой вышивкой."],
      ],
    ],
    [
      "plant",
      [
        [
          "fernplant",
          "Напольный папоротник",
          "Папоротник в терракотовом горшке.",
        ],
        ["orchid", "Белая орхидея", "Орхидея в лавандовом горшке."],
        [
          "bonsai",
          "Цветущий бонсай",
          "Лиловые цветы в горшке с золотой каймой.",
        ],
      ],
    ],
    [
      "clock",
      [
        ["oakclock", "Дубовые часы", "Круглые часы с медовым деревом."],
        ["cuckoo", "Лавандовая кукушка", "Часы с крошечной птицей."],
        [
          "astroclock",
          "Астрономические часы",
          "Латунные часы с ночным циферблатом.",
        ],
      ],
    ],
  ] satisfies [SlotId, [string, string, string][]][]
).flatMap(([slot, entries]) =>
  entries.map(([id, label, description], index) => {
    const tier = index + 1;
    const image =
      slot === "outfit"
        ? undefined
        : `market_${id}.${["window", "picture"].includes(slot) ? "jpg" : "png"}`;
    return {
      id,
      slot,
      tier,
      label,
      description,
      image,
      craftBonus: tier,
      ...tierPrices[tier],
    };
  }),
);
const legendaryItems = (items: ItemDefinition[]) =>
  items.map((item) => ({ ...item, tier: 3, craftBonus: 3, ...tierPrices[3] }));
const setItems = legendaryItems([
  {
    id: "heisenberg",
    slot: "outfit",
    label: "Гайзенберг",
    description:
      "Жёлтый костюм целиком — капюшон, очки, респиратор, перчатки и ботинки.",
  },
  {
    id: "labbed",
    slot: "bed",
    label: "Кровать мастера",
    image: "cave_labbed.webp",
    description: "Стальной каркас, тёплое жёлтое одеяло и вышивка с колбой.",
  },
  {
    id: "labpillow",
    slot: "cushion",
    label: "Подушка Гайзенберга",
    image: "market_labpillow.png",
    description: "Плотная чёрная подушка с жёлтой вставкой и вышитыми очками.",
  },
]);
const coachItems = legendaryItems([
  {
    id: "coach",
    slot: "outfit",
    label: "Тренер",
    description: "Тренер с лендинга в синей клетчатой куртке.",
  },
  {
    id: "coachkit",
    slot: "equipment",
    label: "Снаряжение Тренера",
    image: "gear_coach.png",
    description:
      "Лопата с усиленной ручкой и клетчатая сумка для дальних вылазок.",
  },
  {
    id: "coachpillow",
    slot: "cushion",
    label: "Подушка Тренера",
    image: "gear_pillow.png",
    description: "Плотная синяя подушка в клетку для отдыха после раскопок.",
  },
]);
const pushkarikItems = legendaryItems([
  {
    id: "pushkarik",
    slot: "outfit",
    label: "Пушкарик",
    rarity: "Легендарный",
    description: "Очки-авиаторы, светлая куртка и улыбка перед важной сделкой.",
  },
  {
    id: "pushcase",
    slot: "shelf",
    label: "Портфель Пушкарика",
    image: "push_briefcase.webp",
    description: "Кожаный портфель с золотой застёжкой в форме звезды.",
  },
  {
    id: "pushcontract",
    slot: "desk",
    label: "Золотой договор",
    image: "push_contract.webp",
    description:
      "合作协议 — соглашение о сотрудничестве. Внизу красуется печать Пушкарика.",
  },
  {
    id: "pushticker",
    slot: "picture",
    label: "Табло TTS",
    image: "push_ticker.webp",
    description:
      "Игровой график монеты TTS. Коснись табло, чтобы запустить торги в пещере.",
  },
]);
export const bundles: Record<string, BundleDefinition> = {
  pushkarik: {
    id: "pushkarik",
    title: "Золотая сделка",
    details: "Пушкарик, портфель, договор и табло TTS",
    items: pushkarikItems,
    price: 9,
    flag: "pushkarikPurchased",
  },
  heisenberg: {
    id: "heisenberg",
    title: "Сет Гайзенберга",
    details: "Облик, кровать и подушка",
    items: setItems,
    price: 9,
    flag: "heisenbergPurchased",
  },
  coach: {
    id: "coach",
    title: "Набор Тренера",
    details: "Облик, снаряжение и подушка",
    items: coachItems,
    price: 9,
    flag: "coachPurchased",
  },
};
const equipmentItems = [
  {
    id: "fieldkit",
    label: "Полевой набор",
    image: "gear_basic.png",
    description: "Деревянная лопата и сумка для находок.",
  },
  {
    id: "copperkit",
    label: "Медный комплект",
    image: "gear_copper.png",
    description: "Усиленная лопата и латунный фонарь.",
  },
].map((item, index) => ({
  ...item,
  slot: "equipment" as SlotId,
  tier: index + 1,
  ...tierPrices[index + 1],
}));
const equipmentUpgrades = ["fieldkit", "copperkit", "coachkit"];
const equipmentPrices = [120, 300, 650];
const marketItems = [
  ...denItems,
  ...newItems,
  ...setItems,
  ...coachItems,
  ...equipmentItems,
  ...pushkarikItems,
];
const excavationLamp: ItemDefinition = {
  id: "excavationlamp",
  slot: "desk",
  label: "Светильник из глубин",
  tier: 3,
  image: "adventure_lamp.png",
  craftBonus: 3,
  exclusive: true,
  description:
    "Живые кристаллы отбрасывают лиловые и бирюзовые блики. Редкая находка на третьей глубине.",
};
const practiceTrophy: ItemDefinition = {
  id: "practice-trophy",
  slot: "shelf",
  label: "Кубок мастера практик",
  tier: 3,
  image: "practice_trophy.png",
  exclusive: true,
  description:
    "Легендарный кубок за девять медалей практик. Золотые блики оживают на полке.",
};
export const collectibleItems: ItemDefinition[] = [
  ...starterItems.filter((item) => !catalog.some(({ id }) => id === item.id)),
  ...standardItems,
  ...contractItems,
  ...marketItems,
  excavationLamp,
  practiceTrophy,
];
export const itemById = (id?: string | null) =>
  collectibleItems.find((item) => item.id === id);
export const quantityOf = (profile: PlayerProfile, id?: string | null) =>
  id ? (profile.inventory[id] ?? 0) : 0;

const furnishingBonus = (item: ItemDefinition | undefined) =>
  item?.craftBonus ?? (item?.currency ? 2 : 1);
export function itemBonus(item: ItemDefinition) {
  const { slot } = item;
  const tier = item.tier!;
  if (slot === "shelf") return `+${tier} к ремеслу`;
  if (slot === "charm") return `+${tier * 2}% счастья за хотелку`;
  if (slot === "cushion") return `+${tier * 4}% сил за ночь`;
  if (slot === "plant") return `−${tier} п. п. ночной потери счастья`;
  if (slot === "clock") return `+${tier} ★ от ремесла в новый день`;
  if (slot === "equipment") return `+${tier * 2} к числу ударов в раскопках`;
  return slot !== "outfit" ? `+${furnishingBonus(item)} к ремеслу` : "";
}
export const currencies = {
  stars: { label: "Звёзды", icon: "★" },
  crystals: { label: "Кристаллы", icon: "◆" },
};
export const wishes = [
  {
    id: "affirmation",
    bit: 1,
    title: "Аффирмация дня",
    hint: "Повтори фразу за сурикатом",
    image: "cave_affirmation.webp",
  },
  {
    id: "treat",
    bit: 2,
    title: "Позитивная психология",
    hint: "Покорми суриката",
    image: "cave_treat.webp",
  },
  {
    id: "wash",
    bit: 2,
    title: "Позитивная психология",
    hint: "Искупай суриката",
    image: "cave_wash.webp",
  },
  {
    id: "music",
    bit: 2,
    title: "Позитивная психология",
    hint: "Послушай музыку с сурикатом",
    image: "cave_music.webp",
  },
  {
    id: "gratitude",
    bit: 4,
    title: "Момент дня",
    hint: "Вспомни одну приятную мелочь",
    image: "memory_paw.jpg",
  },
  {
    id: "postcard",
    bit: 4,
    title: "Письмо от суриката",
    hint: "Открой открытку для пещеры",
    image: "cave_letter.webp",
  },
  {
    id: "lesson",
    bit: 8,
    title: "Короткий урок",
    hint: "",
    image: "cave_lesson.webp",
  },
];
const positiveWishes = ["treat", "wash", "music"];
export const walkGoal = 5000;
export const allWishes = 15;
export const toAsset = (file: string) => `./assets/${file}`;
export const spriteFile = (outfit: string, mood = "calm") =>
  `cave_${outfit}_${["plain", "astronomer"].includes(outfit) ? mood : "calm"}.webp`;
export const sprite = (outfit: string, mood = "calm") =>
  toAsset(spriteFile(outfit, mood));
export const moodOf = (happiness: number) =>
  happiness < 45 ? "tired" : happiness < 75 ? "calm" : "happy";

export { profileStorageKey } from "./profile-store";
export function defaults(): PlayerProfile {
  return {
    stars: 0,
    crystals: 5,
    owned: [],
    inventory: Object.fromEntries(starterItems.map(({ id }) => [id, 1])),
    giftDays: {},
    heisenbergPurchased: false,
    coachPurchased: false,
    pushkarikPurchased: false,
    level: 1,
    happiness: 28,
    vitality: 100,
    days: {},
    vitalityEdition: 1,
    outfit: "plain",
    bed: "classic",
    rug: "stars",
    picture: "tupac",
    window: "sunrise",
    desk: "lamp",
    shelf: "empty",
    charm: "empty",
    cushion: "empty",
    plant: "empty",
    clock: "empty",
    equipment: "basictools",
    petName: "Сурикат",
    userName: null,
    messages: [],
    postcard: false,
    storyDates: [],
    lastVisitDay: null,
    greetedDay: null,
    craftedStars: 0,
    exerciseDays: {},
    lessonProgress: {},
    fireflyDays: {},
    memoryKeys: [],
    discoveries: {},
    cardLevels: {},
    cardPieces: {},
    jokers: 1,
    activityDays: {},
    missionClaims: {},
    levelClaims: {},
    chestCounts: {},
    courseFragments: {},
    unlockedCourses: {},
    expedition: null,
  };
}

export function loadProfile(): PlayerProfile {
  const initial = defaults();
  try {
    const serialized = readSerializedProfile();
    if (serialized === null) return initial;
    const stored = JSON.parse(serialized);
    if (!stored || typeof stored !== "object" || Array.isArray(stored)) {
      throw new ProfilePersistenceError("invalid");
    }
    const profile = { ...initial, ...stored };
    if (
      !profile.fireflyDays ||
      typeof profile.fireflyDays !== "object" ||
      Array.isArray(profile.fireflyDays)
    )
      profile.fireflyDays = {};
    for (const key of [
      "cardLevels",
      "cardPieces",
      "activityDays",
      "missionClaims",
      "levelClaims",
      "chestCounts",
      "courseFragments",
    ]) {
      if (
        !profile[key] ||
        typeof profile[key] !== "object" ||
        Array.isArray(profile[key])
      )
        profile[key] = {};
    }
    profile.discoveries = Object.fromEntries(
      Object.keys(discoveries).flatMap((id) => {
        const count = stored.discoveries?.[id];
        return [1, 2, 3].includes(count) ? [[id, count]] : [];
      }),
    );
    const owned: string[] = Array.isArray(profile.owned) ? profile.owned : [];
    profile.owned = [...new Set(owned.filter((id) => itemById(id)?.currency))];
    const counts = stored.inventory ?? {
      ...initial.inventory,
      ...Object.fromEntries(profile.owned.map((id: string) => [id, 1])),
    };
    profile.inventory = Object.fromEntries(
      collectibleItems.flatMap(({ id }) =>
        Number.isSafeInteger(counts[id]) && counts[id] > 0
          ? [[id, counts[id]]]
          : [],
      ),
    );
    profile.giftDays = Object.fromEntries(
      Object.entries(stored.giftDays ?? {}).filter(
        ([key, claimed]) => /^-?\d+$/.test(key) && claimed === true,
      ),
    );
    profile.heisenbergPurchased = stored.heisenbergPurchased === true;
    profile.coachPurchased = stored.coachPurchased === true;
    profile.pushkarikPurchased = stored.pushkarikPurchased === true;
    profile.unlockedCourses = Object.fromEntries(
      courses
        .filter(
          (course) =>
            course.locked &&
            (stored.unlockedCourses?.[course.id] === true ||
              (course.classic &&
                !Object.hasOwn(stored, "unlockedCourses") &&
                fragmentsOf(profile, course) === fragmentsNeeded)),
        )
        .map(({ id }) => [id, true]),
    );
    profile.postcard = profile.postcard === true;
    for (const slot of Object.keys(wardrobeSlots) as SlotId[]) {
      if (
        !availableOptions(profile, slot).some(
          (option) => option.id === profile[slot as SlotId],
        )
      )
        profile[slot as SlotId] = initial[slot as SlotId];
    }
    for (const key of [
      "jokers",
      "stars",
      "crystals",
      "level",
      "happiness",
      "vitality",
    ] as const) {
      if (!Number.isSafeInteger(profile[key]) || profile[key] < 0)
        profile[key] = initial[key];
    }
    if (profile.level === 0) profile.level = initial.level;
    profile.happiness = Math.min(profile.happiness, 100);
    profile.vitality = Math.min(profile.vitality, 100);
    if (stored.vitalityEdition !== initial.vitalityEdition) {
      profile.vitality = 100;
      profile.vitalityEdition = initial.vitalityEdition;
    }
    profile.storyDates = Array.isArray(profile.storyDates)
      ? [...new Set<number>(profile.storyDates.filter(Number.isSafeInteger))]
          .sort((a, b) => a - b)
          .slice(0, 3)
      : [];
    for (const key of ["lastVisitDay", "greetedDay", "craftedStars"] as const) {
      if (!Number.isSafeInteger(profile[key])) profile[key] = initial[key];
    }
    if (!Array.isArray(profile.messages)) profile.messages = [];
    if (
      !profile.days ||
      typeof profile.days !== "object" ||
      Array.isArray(profile.days)
    )
      profile.days = {};
    if (
      !profile.exerciseDays ||
      typeof profile.exerciseDays !== "object" ||
      Array.isArray(profile.exerciseDays)
    )
      profile.exerciseDays = {};
    profile.lessonProgress = normalizeLessonProgress(stored);
    delete profile.readLessons;
    collectMemories(profile);
    return profile;
  } catch (cause) {
    if (cause instanceof ProfilePersistenceError) throw cause;
    throw new ProfilePersistenceError("invalid", { cause });
  }
}

export function availableOptions(
  profile: PlayerProfile,
  slot: SlotId,
): ItemDefinition[] {
  const options: ItemDefinition[] = [
    { ...wardrobeSlots[slot].options[0], slot },
    ...collectibleItems.filter(
      (item) => item.slot === slot && quantityOf(profile, item.id),
    ),
  ];
  if (slot === "picture" && profile.postcard)
    options.push({ ...postcard, slot });
  if (slot === "picture" && (fireflyNights(profile) || excavationDays(profile)))
    options.push({ ...lanternPicture, slot });
  return options;
}

export function equipItem(profile: PlayerProfile, slot: SlotId, id: string) {
  if (!availableOptions(profile, slot).some((item) => item.id === id))
    return false;
  profile[slot as SlotId] = id;
  return true;
}

export function regularOffer(profile: PlayerProfile, item: ItemDefinition) {
  return profile.owned.includes(item.id) && item.price === 1
    ? tierPrices[itemById(item.id)!.tier!]
    : item;
}

function purchase(
  profile: PlayerProfile,
  item: ItemDefinition,
  offer: Pick<ItemDefinition, "currency" | "price">,
) {
  const currency = offer.currency!;
  const price = offer.price!;
  const count = quantityOf(profile, item.id);
  if (
    profile.level < (item.level ?? 1) ||
    profile[currency] < price ||
    count >= Number.MAX_SAFE_INTEGER
  )
    return false;
  profile[currency] -= price;
  profile.inventory[item.id] = count + 1;
  profile.owned = [...profile.owned.filter((id) => id !== item.id), item.id];
  return true;
}

export function buyItem(profile: PlayerProfile, id: string) {
  const item = catalog.find((entry) => entry.id === id);
  if (!item || !purchase(profile, item, regularOffer(profile, item)!))
    return false;
  equipItem(profile, item.slot, id);
  return true;
}

export function nextEquipment(profile: PlayerProfile) {
  const index =
    equipmentUpgrades.findLastIndex((id) => quantityOf(profile, id)) + 1;
  const item = itemById(equipmentUpgrades[index]);
  return item
    ? { item, currency: "stars" as const, price: equipmentPrices[index] }
    : null;
}

export function upgradeEquipment(profile: PlayerProfile, id: string) {
  const offer = nextEquipment(profile);
  return Boolean(
    offer?.item.id === id &&
    purchase(profile, offer.item, offer) &&
    equipItem(profile, "equipment", id),
  );
}

function dailyPick<T>(pool: T[], day: number, salt: number) {
  const hash = Math.imul((day | 0) ^ salt, 0x45d9f3b);
  return pool[((hash ^ (hash >>> 16)) >>> 0) % pool.length];
}

function dailyRotation<T>(pool: T[], day: number, salt: number) {
  const pair = Math.floor(day / 2);
  const first = dailyPick(pool, pair, salt);
  if (day % 2 === 0) return first;
  const following = dailyPick(pool, pair + 1, salt);
  return dailyPick(
    pool.filter((item) => item !== first && item !== following),
    day,
    salt + 1,
  );
}

export const marketPeriod = 15 * 60 * 1000;
export const marketWindow = (now = Date.now()) =>
  Math.floor(now / marketPeriod);
export const marketSeconds = (now = Date.now()) =>
  Math.ceil(((marketWindow(now) + 1) * marketPeriod - now) / 1000);
const marketDay = (period: number) => localDay(new Date(period * marketPeriod));
const marketPurchasesOn = (profile: PlayerProfile, day: number) => {
  const purchases = profile.activityDays[day]?.marketPurchases;
  return Array.isArray(purchases) ? purchases : [];
};
export const marketItemBought = (
  profile: PlayerProfile,
  day: number,
  id: string,
) => marketPurchasesOn(profile, day).includes(id);
export const dayMarketProgress = (profile: PlayerProfile, day: number) =>
  Number(Boolean(profile.giftDays[day])) +
  marketPurchasesOn(profile, day).length;

export function marketOffers(period: number) {
  const giftItem = dailyGift(marketDay(period)).item;
  const picked: ItemDefinition[] = [];
  for (const [index, tier] of [1, 1, 2, 2, 3].entries()) {
    const pool = marketItems.filter(
      (item) =>
        item.tier === tier && item !== giftItem && !picked.includes(item),
    );
    picked.push(dailyRotation(pool, period, index * 389 + 117));
  }
  return picked;
}

export function buyMarketItem(
  profile: PlayerProfile,
  period: number,
  id: string,
) {
  const item = marketOffers(period).find((entry) => entry.id === id);
  const day = marketDay(period);
  if (
    !item ||
    marketItemBought(profile, day, id) ||
    !purchase(profile, item, item)
  )
    return false;
  const entry = (profile.activityDays[day] ??= {});
  entry.marketPurchases = [...marketPurchasesOn(profile, day), id];
  return true;
}

export function buyBundle(profile: PlayerProfile, key: string) {
  const bundle = Object.hasOwn(bundles, key) ? bundles[key] : null;
  if (
    !bundle ||
    profile[bundle.flag] ||
    profile.crystals < bundle.price ||
    bundle.items.some(
      (item) => quantityOf(profile, item.id) >= Number.MAX_SAFE_INTEGER,
    )
  )
    return false;
  profile.crystals -= bundle.price;
  for (const { id } of bundle.items) {
    profile.inventory[id] = quantityOf(profile, id) + 1;
    profile.owned = [...profile.owned.filter((entry) => entry !== id), id];
  }
  profile[bundle.flag] = true;
  return true;
}

export function equipBundle(profile: PlayerProfile, key: string) {
  const bundle = Object.hasOwn(bundles, key) ? bundles[key] : null;
  if (!bundle || !bundle.items.every((item) => quantityOf(profile, item.id)))
    return false;
  for (const { id, slot } of bundle.items) profile[slot as SlotId] = id;
  return true;
}

export function dailyGift(day: number) {
  return {
    item: dailyRotation(
      marketItems.filter((item) => item.tier === 1),
      day,
      15199,
    ),
  };
}

export function claimDailyGift(profile: PlayerProfile, day: number) {
  if (profile.giftDays[day]) return false;
  const { item } = dailyGift(day);
  const count = quantityOf(profile, item.id);
  if (count >= Number.MAX_SAFE_INTEGER) return false;
  profile.inventory[item.id] = count + 1;
  profile.giftDays[day] = true;
  return true;
}

export function canAddMaterial(
  profile: PlayerProfile,
  materials: (string | null)[],
  id: string | null,
) {
  const item = itemById(id);
  const first = itemById(materials[0]);
  return Boolean(
    item &&
    item.tier! < 3 &&
    (!first || (first.slot === item.slot && first.tier === item.tier)) &&
    quantityOf(profile, id) >
      materials.filter((entry) => entry === id).length &&
    upgradesFor(profile, item).length,
  );
}

function upgradesFor(profile: PlayerProfile, item: ItemDefinition) {
  return collectibleItems.filter(
    (result) =>
      result.slot === item.slot &&
      result.tier === item.tier! + 1 &&
      !result.exclusive &&
      quantityOf(profile, result.id) < Number.MAX_SAFE_INTEGER,
  );
}

export function craftPreview(
  profile: PlayerProfile,
  materials: (string | null)[],
) {
  if (!Array.isArray(materials) || materials.length !== 3) return [];
  if (
    materials.some(
      (id, index) => !canAddMaterial(profile, materials.slice(0, index), id),
    )
  )
    return [];
  return upgradesFor(profile, itemById(materials[0])!);
}

export function craftItem(
  profile: PlayerProfile,
  materials: (string | null)[],
) {
  const candidates = craftPreview(profile, materials);
  if (!candidates.length) return null;
  const result = candidates[Math.floor(Math.random() * candidates.length)];
  for (const id of materials as string[]) {
    profile.inventory[id]--;
    if (!profile.inventory[id]) {
      delete profile.inventory[id];
      if (profile[result.slot] === id)
        profile[result.slot] = wardrobeSlots[result.slot].options[0].id;
    }
  }
  profile.inventory[result.id] = quantityOf(profile, result.id) + 1;
  return result;
}
export function saveProfile(profile: PlayerProfile) {
  collectMemories(profile);
  writeProfile(profile);
}

/** Keep the same root object used by scenes while replacing all persisted fields. */
export function restoreLastSavedProfile(profile: PlayerProfile): void {
  const saved = loadProfile();
  const record = profile as unknown as Record<string, unknown>;
  for (const key of Object.keys(profile)) {
    if (!Object.hasOwn(saved, key)) delete record[key];
  }
  Object.assign(profile, saved);
}

export function syncProfile(profile: PlayerProfile) {
  if (readSerializedProfile() !== null) restoreLastSavedProfile(profile);
}

export function localDay(date = new Date()) {
  return (
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000
  );
}

export const maskOn = (profile: PlayerProfile, day: number) =>
  Number(profile.days[day]) & allWishes;
export const hasDoubleStars = (profile: PlayerProfile, day: number) =>
  maskOn(profile, day - 1) === allWishes;
export const wishCount = (mask: number) =>
  [1, 2, 4, 8].filter((bit) => Boolean(mask & bit)).length;
export const faithOf = (profile: PlayerProfile, day: number) =>
  [1, 3, 5, 7, 10][wishCount(maskOn(profile, day))];
const allFireflies = 31;
const firefliesOn = (profile: PlayerProfile, day: number) =>
  Number(profile.fireflyDays[day]) & allFireflies;
export const fireflyNights = (profile: PlayerProfile) =>
  Object.values(profile.fireflyDays).filter((mask) => mask === allFireflies)
    .length;
const excavationDays = (profile: PlayerProfile) =>
  Object.values(profile.activityDays).filter((entry) => (entry?.digs ?? 0) > 0)
    .length;

export const memories = [
  {
    id: "paw",
    image: "memory_paw.jpg",
    title: "Первый шаг",
    hint: "Выполни любую хотелку.",
    story:
      "Помнишь, как мы начали? Ты помог мне с первой хотелкой, и дома сразу стало чуть теплее.",
    earned: (profile: PlayerProfile) =>
      profile.level > 1 || Object.values(profile.days).some(Boolean),
  },
  {
    id: "stars",
    image: "memory_stars.jpg",
    title: "Четыре хотелки",
    hint: "Выполни все четыре хотелки за день.",
    story:
      "В тот вечер мы сделали всё, что задумали. Я ещё посидел на коврике и радовался.",
    earned: (profile: PlayerProfile) =>
      Object.values(profile.days).some((mask) => Number(mask) === allWishes),
  },
  {
    id: "home",
    image: "memory_home.jpg",
    title: "Дом по-нашему",
    hint: "Собери три предмета декора из магазина.",
    story:
      "Появились первые три вещи, которые ты выбрал для нас. Теперь уж точно видно, чей это дом.",
    earned: (profile: PlayerProfile) =>
      collectibleItems.filter(
        (item) =>
          item.currency &&
          item.slot !== "outfit" &&
          profile.owned.includes(item.id),
      ).length >= 3,
  },
  {
    id: "letter",
    image: "memory_letter.jpg",
    title: "Письмо у окна",
    hint: "Открой письмо на третьем визите.",
    story:
      "Разложил бумагу у окна, рисовал лапки и думал, узнаешь ли ты нашу тропинку.",
    earned: (profile: PlayerProfile) => profile.postcard,
  },
  {
    id: "lantern",
    image: "memory_lantern.jpg",
    title: "Первый огонёк",
    hint: "Заверши первые раскопки.",
    story:
      "В наш первый вечер с фонарём было так уютно, что я оставил на память картинку. Повесим её в пещере?",
    earned: (profile: PlayerProfile) =>
      fireflyNights(profile) > 0 || excavationDays(profile) > 0,
  },
  {
    id: "moon",
    image: "memory_moon.jpg",
    title: "Три тихих вечера",
    hint: "Заверши раскопки в три разных дня.",
    story:
      "Трижды мы выходили на поиски. Мне особенно нравилось возвращаться, когда в окне уже виднелась луна.",
    earned: (profile: PlayerProfile) =>
      fireflyNights(profile) >= 3 || excavationDays(profile) >= 3,
  },
];

export function collectMemories(profile: PlayerProfile) {
  const known = new Set(
    Array.isArray(profile.memoryKeys) ? profile.memoryKeys : [],
  );
  for (const item of memories) if (item.earned(profile)) known.add(item.id);
  profile.memoryKeys = memories
    .filter((item) => known.has(item.id))
    .map(({ id }) => id);
  return profile.memoryKeys;
}

export function craftOf(profile: PlayerProfile) {
  let score = 1;
  for (const [slot, { options }] of Object.entries(wardrobeSlots)) {
    if (
      slot === "outfit" ||
      slot === "equipment" ||
      profile[slot as SlotId] === options[0].id
    )
      continue;
    if (slot === "shelf") score += itemById(profile.shelf)?.tier ?? 0;
    else if (!["charm", "cushion", "plant", "clock"].includes(slot))
      score += furnishingBonus(itemById(profile[slot as SlotId]));
  }
  return Math.min(10, score);
}
export const dailyRecovery = (profile: PlayerProfile) =>
  45 + (itemById(profile.cushion)?.tier ?? 0) * 4;
export const wishHappiness = (profile: PlayerProfile) =>
  20 + (itemById(profile.charm)?.tier ?? 0) * 2;
export const happinessDecay = (profile: PlayerProfile) =>
  12 - (itemById(profile.plant)?.tier ?? 0);
export const craftStars = (profile: PlayerProfile) =>
  Math.min(
    30,
    Math.max(
      1,
      Math.round(craftOf(profile) * 3 * (0.5 + profile.happiness / 200)),
    ) + (itemById(profile.clock)?.tier ?? 0),
  );

export function visitDay(profile: PlayerProfile, day: number) {
  if (profile.lastVisitDay != null && day <= profile.lastVisitDay) return false;
  profile.craftedStars = 0;
  if (profile.lastVisitDay != null) {
    const elapsed = day - profile.lastVisitDay;
    profile.happiness = Math.max(
      20,
      profile.happiness - happinessDecay(profile) * elapsed,
    );
    profile.vitality = Math.min(
      100,
      profile.vitality + dailyRecovery(profile) * elapsed,
    );
    profile.craftedStars =
      craftStars(profile) * (hasDoubleStars(profile, day) ? 2 : 1);
    profile.stars += profile.craftedStars;
  }
  if (profile.storyDates.length < 3) profile.storyDates.push(day);
  profile.lastVisitDay = day;
  return true;
}

export function chapterOn(profile: PlayerProfile, day: number) {
  const index = profile.storyDates.indexOf(day);
  if (index >= 0) return index + 1;
  const last = profile.storyDates.at(-1);
  if (last == null || day <= last) return 1;
  return profile.storyDates.length + day - last;
}

export function wishesOn(profile: PlayerProfile, day: number) {
  const chapter = chapterOn(profile, day);
  const saved = profile.exerciseDays[day];
  const positive = positiveWishes.includes(saved)
    ? saved
    : positiveWishes[(chapter - 1) % positiveWishes.length];
  const ids = [
    "affirmation",
    positive,
    chapter === 3 ? "postcard" : "gratitude",
    "lesson",
  ];
  return ids.map((id) => wishes.find((wish) => wish.id === id)!);
}

export function chatMemory(profile: PlayerProfile, day: number) {
  const complete = (date: number) =>
    wishesOn(profile, date)
      .filter(({ bit }) => maskOn(profile, date) & bit)
      .map(({ id, bit }) =>
        bit === 2 ? (profile.exerciseDays[date] ?? id) : id,
      );
  return {
    today: complete(day),
    yesterday: complete(day - 1),
    fireflies: [day, day - 1].flatMap((date, index) =>
      firefliesOn(profile, date) === allFireflies
        ? [index === 0 ? "today" : "yesterday"]
        : [],
    ),
    room: (Object.keys(wardrobeSlots) as SlotId[]).map(
      (slot) => profile[slot as SlotId],
    ),
    recent: profile.owned.slice(-2),
  };
}

export function finishWish(
  profile: PlayerProfile,
  day: number,
  id: string,
): WishReward | null {
  const wish = wishesOn(profile, day).find((item) =>
    id === "positive" ? item.bit === 2 : item.id === id,
  );
  const mask = maskOn(profile, day);
  if (!wish || mask & wish.bit) return null;
  if (id === "lesson") {
    const result = lessonState(profile, lessonOn(profile, day)).result;
    if (result?.day !== day || !result.passed) return null;
  }
  const doubled = hasDoubleStars(profile, day);
  const stars = doubled ? 200 : 100;
  const happiness = Math.min(wishHappiness(profile), 100 - profile.happiness);
  const vitality = Math.min(10, profile.vitality);
  const level = vitality === 10 ? 1 : 0;
  const previousLevel = profile.level;
  profile.days[day] = mask | wish.bit;
  const activity = (profile.activityDays[day] ??= {});
  activity.wishMask = (activity.wishMask ?? 0) | wish.bit;
  if (wish.bit === 2) profile.exerciseDays[day] = id;
  profile.stars += stars;
  profile.level += level;
  profile.happiness += happiness;
  profile.vitality -= vitality;
  const allDone = profile.days[day] === allWishes;
  const vitalityBonus =
    allDone && !activity.vitalityBonus
      ? Math.min(10, 100 - profile.vitality)
      : 0;
  if (allDone) activity.vitalityBonus = true;
  profile.vitality += vitalityBonus;
  if (id === "postcard") profile.postcard = true;
  const unlock = catalog.find(
    (item) =>
      (item.level ?? 1) > previousLevel &&
      (item.level ?? 1) <= profile.level &&
      !quantityOf(profile, item.id),
  );
  return {
    id,
    stars,
    happiness,
    vitality,
    vitalityBonus,
    doubled,
    level,
    unlock,
    miracle: allDone,
  };
}

const affirmations = [
  "Сегодня мне достаточно сделать один маленький шаг.",
  "Мне можно идти в своём темпе и делать паузы.",
  "Я замечаю, что уже получается, даже если это мелочь.",
  "Я могу поддержать себя так же, как поддержал бы друга.",
  "Отдых — тоже часть пути.",
];
const extraPhrases = [
  "Я могу попросить помощи.",
  "Сегодня я замечаю свои успехи.",
  "Я могу попробовать ещё раз.",
];
export const phrasesAt = (level: number) =>
  affirmations.concat(extraPhrases.slice(0, level - 1));
export function affirmationOn(day: number, level: number = 1) {
  const pool = phrasesAt(level);
  return pool[Math.abs(day) % pool.length];
}

const pauseLesson = [
  [
    "Заметь, что происходит",
    "Представь, что посреди обычного дня тебе прилетело сообщение, и рука уже тянется ответить. Прежде чем печатать, попробуй заметить одну деталь. Может быть, ты сжал челюсть, поднял плечи или стиснул телефон. Достаточно просто сказать себе: «Похоже, я напрягся».",
  ],
  [
    "Возьми маленькую паузу",
    "У паузы может быть очень конкретное действие. Положи телефон на стол, сделай глоток воды или переведи взгляд на окно. Дай себе несколько секунд, чтобы понять, что ты хочешь сказать и когда готов это сказать. Если нужно время, вполне можно ответить: «Я подумаю и вернусь чуть позже».",
  ],
  [
    "Сформулируй главное",
    "Спроси себя, чего ты хочешь от разговора. Может быть, тебе важно прояснить, что имели в виду, озвучить свою просьбу или спокойно договориться о времени. Попробуй начать ответ с одной короткой мысли. Например: «Я немного растерялся. Можешь пояснить, что ты имеешь в виду?»",
  ],
  [
    "Попробуй на простом",
    "Сегодня можно потренироваться на обычном сообщении. Прочитай его, отложи телефон на несколько секунд и потом набери ответ. Заметь, захотелось ли тебе изменить формулировку или ответить позже. Любой результат подойдёт: ты уже попробовал заметить промежуток между сообщением и своей реакцией.",
  ],
  [
    "Что взять с собой",
    "Выбери одно действие, которое было бы легко вспомнить завтра: опустить плечи, сделать глоток или переспросить. Сурикат бы выбрал глоток, потому что так ещё и кружка рядом. Теперь у тебя есть свой маленький способ дать себе время.",
  ],
];

const question = (
  prompt: string,
  choices: string[],
  correct: number,
  explanation: string,
) => ({ prompt, choices, correct, explanation });

const pauseLessons = [
  {
    id: "pause",
    title: "Маленькая пауза перед ответом",
    intro: "Как дать себе несколько секунд в разговоре.",
    sections: pauseLesson,
    questions: [
      question(
        "С чего начинается пауза перед ответом?",
        [
          "Придумать идеальную реплику",
          "Заметить, что происходит с телом",
          "Сразу отправить ответ",
        ],
        1,
        "Напряжённая челюсть или поднятые плечи помогают заметить, что тебе нужна пауза.",
      ),
      question(
        "Что можно сделать, чтобы взять короткую паузу?",
        [
          "Положить телефон и сделать глоток воды",
          "Перечитать переписку целиком",
          "Удалить сообщение собеседника",
        ],
        0,
        "Простое действие даёт несколько секунд, чтобы выбрать ответ.",
      ),
      question(
        "Как начать ответ, если хочешь прояснить ситуацию?",
        [
          "Объяснить собеседнику его мотивы",
          "Перечислить всё, что раздражает",
          "Коротко сказать, что хочешь уточнить",
        ],
        2,
        "Одной ясной мысли или вопроса достаточно для начала разговора.",
      ),
    ],
  },
  {
    id: "senses",
    title: "Вернись в комнату",
    intro: "Короткая пауза для тех дней, когда мысли скачут.",
    sections: [
      [
        "Остановись на три вдоха",
        "Положи ладонь на стол или на колено. Обрати внимание на то, тёплая поверхность или прохладная. Дыши как обычно, считать секунды не нужно.",
      ],
      [
        "Найди три детали",
        "Выбери глазами что-нибудь мягкое, что-нибудь круглое и вещь, на которую хочется посмотреть чуть дольше. Мне обычно хватает окна и собственного хвоста.",
      ],
      [
        "Заметь один звук",
        "Дай себе пару секунд, чтобы услышать, что есть вокруг. Будет это шорох, гул улицы или тишина — всё подходит.",
      ],
      [
        "Вернись к своему делу",
        "Если хочется продолжить паузу, можно. Если пора идти дальше, выбери одно маленькое действие и начни с него.",
      ],
    ],
    questions: [
      question(
        "Что предлагается заметить в начале практики?",
        [
          "Температуру поверхности под ладонью",
          "Время на часах",
          "Расстояние до окна",
        ],
        0,
        "Положи ладонь на поверхность и почувствуй, тёплая она или прохладная.",
      ),
      question(
        "Какие детали предлагает найти упражнение?",
        [
          "Три одинаковых предмета",
          "Самые маленькие предметы в комнате",
          "Что-то мягкое, круглое и то, на что приятно смотреть",
        ],
        2,
        "Три разные детали помогают обратить внимание на то, что тебя окружает.",
      ),
      question(
        "Что сделать, если пора вернуться к делу?",
        [
          "Повторять упражнение до идеального спокойствия",
          "Выбрать одно маленькое действие",
          "Составить план на оставшийся день",
        ],
        1,
        "Чтобы вернуться к делу, можно начать с одного небольшого шага.",
      ),
    ],
  },
  {
    id: "kindness",
    title: "Пара слов себе",
    intro: "Как поддержать себя после трудного дела.",
    sections: [
      [
        "Вспомни небольшое дело",
        "Подойдёт любая мелочь за сегодня. Ты убрал кружку, ответил на сообщение или нашёл минуту, чтобы отдышаться.",
      ],
      [
        "Представь друга",
        "Если бы друг сделал то же самое в похожих обстоятельствах, что бы ты ему сказал? Хватит одного честного предложения.",
      ],
      [
        "Скажи это себе",
        "Перефразируй ответ так, чтобы его было приятно услышать. Можно написать его на бумажке и оставить там, где увидишь завтра.",
      ],
    ],
    questions: [
      question(
        "Какое дело подойдёт для упражнения?",
        [
          "Только самое трудное за месяц",
          "Только то, что удалось без ошибок",
          "Любое небольшое дело за сегодня",
        ],
        2,
        "Даже ответ на сообщение или небольшая пауза могут стать поводом поддержать себя.",
      ),
      question(
        "Зачем в упражнении представить друга?",
        [
          "Чтобы подобрать честные слова поддержки",
          "Чтобы сравнить, кто сделал больше",
          "Чтобы переложить на него своё дело",
        ],
        0,
        "Представь, что сказал бы другу в такой же ситуации.",
      ),
      question(
        "Что сделать с выбранной фразой?",
        [
          "Запомнить её дословно",
          "Перефразировать и сказать себе",
          "Отправить её другу на проверку",
        ],
        1,
        "Скажи фразу себе так, чтобы её было приятно услышать.",
      ),
    ],
  },
  {
    id: "small",
    title: "Дело на одну минуту",
    intro: "Сделай первый шаг в том, что долго откладывалось.",
    sections: [
      [
        "Выбери один уголок",
        "Большое дело трудно начать, когда оно всё сразу перед глазами. Выбери одну маленькую часть: один документ, один предмет на столе, одно сообщение.",
      ],
      [
        "Поставь короткий таймер",
        "Дай делу одну минуту. После сигнала можешь продолжать или отложить его. Засчитывается сама попытка.",
      ],
      [
        "Назови следующий шаг",
        "Пусть он будет коротким и конкретным. Тогда завтра будет проще понять, с чего начать.",
      ],
    ],
    questions: [
      question(
        "Как начать дело, которое давно откладывается?",
        [
          "Взяться сразу за всё",
          "Выбрать одну маленькую часть",
          "Ждать свободного дня",
        ],
        1,
        "Конкретный первый шаг проще начать, чем большое дело целиком.",
      ),
      question(
        "На сколько ставится таймер в уроке?",
        ["На одну минуту", "На десять минут", "До полного завершения дела"],
        0,
        "Одной минуты достаточно для первой попытки.",
      ),
      question(
        "Каким стоит сделать следующий шаг?",
        [
          "Таким, чтобы закончить всё за раз",
          "Подробным планом из многих пунктов",
          "Коротким и конкретным",
        ],
        2,
        "Конкретный шаг проще вспомнить и продолжить завтра.",
      ),
    ],
  },
  {
    id: "rest",
    title: "Сделай место для отдыха",
    intro: "Найди паузу, которую хочется повторять.",
    sections: [
      [
        "Выбери удобный момент",
        "Может быть, после обеда или перед сном у тебя есть хотя бы две минуты. Вспомни, когда вокруг обычно становится тише.",
      ],
      [
        "Придумай маленький ритуал",
        "Посиди у окна, покрути кружку в руках или потянись. Выбери то, что уже доступно и не требует подготовки.",
      ],
      [
        "Проверь завтра",
        "Попробуй повторить. Если момент оказался неудобным, можно выбрать другой. У меня часто срабатывает просто свернуться на коврике.",
      ],
    ],
    questions: [
      question(
        "Когда подойдёт небольшой перерыв?",
        [
          "Только в конце рабочего дня",
          "Только когда всё уже сделано",
          "В удобный момент, когда есть пара минут",
        ],
        2,
        "Вспомни доступное время, например после обеда или перед сном.",
      ),
      question(
        "Что подходит для ритуала отдыха?",
        [
          "Простое действие, доступное сейчас",
          "Действие, требующее подготовки",
          "Новая сложная привычка",
        ],
        0,
        "Посидеть у окна, подержать кружку или потянуться можно сразу.",
      ),
      question(
        "Что делать, если выбранное время оказалось неудобным?",
        [
          "Отказаться от перерывов",
          "Попробовать другой момент",
          "Придерживаться времени любой ценой",
        ],
        1,
        "Ритуал можно подстроить под обычный день.",
      ),
    ],
  },
];

export const fragmentsNeeded = 5;
export const coursePrice = 500;
const classics: Omit<CourseDefinition, "rank">[] = [
  {
    id: "small-pauses",
    title: "Маленькие паузы",
    intro: "Пять коротких практик для обычного дня.",
    image: "cave_lesson.webp",
    lessons: pauseLessons,
  },
  {
    id: "kind-habits",
    title: "Привычки без рывка",
    intro: "Три урока о том, как начать маленькое дело и к нему возвращаться.",
    image: "adventure_trail.jpg",
    locked: true,
    lessons: [
      {
        id: "habit-small",
        title: "Уменьши первый шаг",
        intro: "Выбери версию дела, которую легко начать даже в занятый день.",
        sections: [
          [
            "Найди начало",
            "Раздели дело на действия. Если хочешь чаще читать, первым шагом может быть открыть книгу на закладке.",
          ],
          [
            "Подготовь место",
            "Положи книгу рядом с кружкой ещё вечером. Утром решение уже будет под рукой.",
          ],
          [
            "Проверь размер",
            "Попробуй первую версию сегодня. Если и она кажется большой, оставь только одно действие.",
          ],
        ],
        questions: [
          question(
            "Что подойдёт в качестве первого шага?",
            [
              "Прочитать всю главу",
              "Открыть книгу на закладке",
              "Купить три новых книги",
            ],
            1,
            "Одно небольшое действие легче повторить.",
          ),
          question(
            "Что можно сделать с вечера?",
            [
              "Положить книгу рядом с кружкой",
              "Дождаться вдохновения",
              "Составить список из ста книг",
            ],
            0,
            "Пусть всё нужное будет под рукой.",
          ),
          question(
            "Как поступить, если первый шаг всё ещё большой?",
            [
              "Выбрать книгу подлиннее",
              "Добавить второе дело",
              "Уменьшить действие ещё раз",
            ],
            2,
            "Размер шага можно менять под свой день.",
          ),
        ],
      },
      {
        id: "habit-anchor",
        title: "Привяжи к привычному",
        intro: "Найди действие, которое и так происходит почти каждый день.",
        sections: [
          [
            "Выбери подсказку",
            "Подойдёт конкретный момент. Убрал чашку после завтрака — открыл книгу. Завязал шнурки — потянулся.",
          ],
          [
            "Спроси себя, где это будет",
            "Лучше опираться на место и действие, которые легко узнать. Фраза «как появится время» оставляет слишком много неопределённости.",
          ],
          [
            "Поправь план",
            "Если утро слишком плотное, попробуй делать это после обеда. Проверь, помогает ли новая подсказка вспомнить о деле.",
          ],
        ],
        questions: [
          question(
            "Какая подсказка конкретнее?",
            [
              "Когда-нибудь утром",
              "После того как уберу чашку",
              "Когда станет полегче",
            ],
            1,
            "Момент с чашкой легко узнать.",
          ),
          question(
            "На что опирается новая привычка?",
            [
              "На одно знакомое действие",
              "На пять напоминаний сразу",
              "На свободный день",
            ],
            0,
            "Знакомое действие напоминает о следующем шаге.",
          ),
          question(
            "Как поступить, если утром нет времени?",
            [
              "Всегда делать в спешке",
              "Ждать следующего месяца",
              "Найти подходящий момент после обеда",
            ],
            2,
            "Подсказку можно заменить, когда она неудобна.",
          ),
        ],
      },
      {
        id: "habit-return",
        title: "Вернись после пропуска",
        intro: "Подготовь запасной вариант для дня с неожиданностями.",
        sections: [
          [
            "Договорись с собой заранее",
            "Выбери облегчённую версию. В день без сил можно прочитать один абзац и закрыть книгу.",
          ],
          [
            "Вернись в следующий удобный момент",
            "Посмотри, когда обычно удобно читать, и оставь книгу на привычном месте.",
          ],
          [
            "Заметь, что помогло",
            "Когда снова получится, запомни, что сработало. Это подсказка на следующий загруженный день.",
          ],
        ],
        questions: [
          question(
            "Что подходит для запасной версии?",
            [
              "Прочитать один абзац",
              "Прочитать сразу две главы",
              "Выбрать новый курс",
            ],
            0,
            "Запасная версия должна быть посильной.",
          ),
          question(
            "Когда удобно вернуться к делу?",
            [
              "После того как накопится месяц",
              "В следующий подходящий момент",
              "Только в понедельник",
            ],
            1,
            "Можно вернуться при первой удобной возможности.",
          ),
          question(
            "Что стоит запомнить после возвращения?",
            [
              "Длительность всех пропусков",
              "Чужой график",
              "Что помогло снова начать",
            ],
            2,
            "Работающую подсказку можно использовать повторно.",
          ),
        ],
      },
    ],
  },
  {
    id: "spot-the-good",
    title: "Замечать хорошее",
    intro: "Три короткие практики для маленьких радостей обычного дня.",
    image: "wish_affirmation.jpg",
    locked: true,
    lessons: [
      {
        id: "good-detail",
        title: "Поймай одну деталь",
        intro:
          "Оглянись вокруг и найди деталь, на которой хочется задержаться.",
        sections: [
          [
            "Посмотри рядом",
            "Подойдут свет на стене, звук чайника или цвет любимой кружки.",
          ],
          [
            "Уточни, что заметил",
            "Опиши деталь в нескольких словах. Например, «спокойный тёплый свет на столе».",
          ],
          [
            "Оставь её на память",
            "Можно записать фразу в заметку. Выбери одно наблюдение, к которому захочешь вернуться.",
          ],
        ],
        questions: [
          question(
            "Какое наблюдение подходит?",
            [
              "Только редкое событие",
              "Только чей-то комплимент",
              "Мягкий свет на стене",
            ],
            2,
            "Достаточно одной доступной детали.",
          ),
          question(
            "Что даёт короткое описание?",
            [
              "Помогает вспомнить конкретную деталь",
              "Требует придумывать длинную историю",
              "Заменяет само наблюдение",
            ],
            0,
            "Несколько точных слов помогают сохранить момент.",
          ),
          question(
            "Что можно записать?",
            [
              "План на месяц",
              "Одну фразу о том, что заметил",
              "Все разговоры за день",
            ],
            1,
            "Одной фразы достаточно.",
          ),
        ],
      },
      {
        id: "good-share",
        title: "Поделись моментом",
        intro: "Выбери маленькую радость, о которой легко рассказать.",
        sections: [
          [
            "Начни с конкретного",
            "Вместо общего «день хороший» попробуй вспомнить одну сцену, например запах хлеба в подъезде.",
          ],
          [
            "Скажи коротко",
            "Поделись фразой или фотографией с человеком, которому хочется об этом рассказать.",
          ],
          [
            "Можно оставить себе",
            "Если сегодня хочется тишины, сохрани момент в заметке или вспомни его по дороге домой.",
          ],
        ],
        questions: [
          question(
            "Какой рассказ конкретнее?",
            [
              "Всё прошло в порядке",
              "Сегодня был красивый свет в парке",
              "Я весь день куда-то ходил",
            ],
            1,
            "Свет в парке легко представить.",
          ),
          question(
            "Что можно отправить близкому?",
            [
              "Короткую фразу или фотографию",
              "Полный отчёт за день",
              "Чужой список дел",
            ],
            0,
            "Достаточно одного момента.",
          ),
          question(
            "Как поступить, если не хочется делиться?",
            [
              "Сделать это через силу",
              "Бросить практику навсегда",
              "Оставить момент себе",
            ],
            2,
            "Память о моменте можно сохранить для себя.",
          ),
        ],
      },
      {
        id: "good-ritual",
        title: "Выбери маленькую радость",
        intro: "Найди действие, которое приятно повторять в обычный день.",
        sections: [
          [
            "Проверь, чего хочется сегодня",
            "Варианты могут быть разными. Послушать одну песню, налить тёплой воды в чашку или побыть у окна.",
          ],
          [
            "Выдели пару минут",
            "На время действия отложи соседнюю задачу. Заметь звук, температуру или цвет.",
          ],
          [
            "Попробуй ещё раз, когда удобно",
            "Действие можно повторить в похожий момент завтра или заменить другим, если изменилось настроение.",
          ],
        ],
        questions: [
          question(
            "Что подойдёт для маленькой радости?",
            [
              "Одна любимая песня",
              "Полная смена распорядка",
              "Большой список покупок",
            ],
            0,
            "Практика помещается в пару минут.",
          ),
          question(
            "На что направить внимание?",
            [
              "На планы других людей",
              "На ощущение в выбранный момент",
              "На все задачи сразу",
            ],
            1,
            "Звук, цвет или тепло помогут задержаться в моменте.",
          ),
          question(
            "Можно ли заменить действие завтра?",
            [
              "Только если прошла неделя",
              "Только вечером",
              "Да, можно выбрать другое",
            ],
            2,
            "Выбор можно менять под сегодняшний день.",
          ),
        ],
      },
    ],
  },
];
export const courses: CourseDefinition[] = [
  ...journeys,
  ...classics.map((course, rank) => ({
    ...course,
    classic: true,
    rank,
    topic: course.title,
  })),
];
export const lessons = courses.flatMap((course) => course.lessons);
export const fragmentsOf = (profile: PlayerProfile, course: CourseDefinition) =>
  Math.min(
    fragmentsNeeded,
    Math.max(0, Number(profile.courseFragments[course.id]) || 0),
  );
export function courseAvailable(
  profile: PlayerProfile,
  course: CourseDefinition,
) {
  return (
    !course.locked ||
    profile.unlockedCourses[course.id] === true ||
    !!course.requires?.some((id) =>
      courses
        .find((c) => c.id === id)!
        .lessons.every((item) => passedLesson(profile, item)),
    )
  );
}

export const passedLesson = (
  profile: PlayerProfile,
  lesson: LessonDefinition,
) => !!profile.lessonProgress[lesson.id]?.result?.passed;

export function unlockCourse(profile: PlayerProfile, id: string) {
  const course = courses.find((entry) => entry.id === id);
  if (
    !course ||
    courseAvailable(profile, course) ||
    fragmentsOf(profile, course) < fragmentsNeeded ||
    profile.stars < coursePrice
  )
    return false;
  profile.stars -= coursePrice;
  profile.unlockedCourses[id] = true;
  return true;
}

export function lessonAvailable(
  profile: PlayerProfile,
  lesson: LessonDefinition,
) {
  const course = courses.find((entry) => entry.lessons.includes(lesson));
  if (!course || !courseAvailable(profile, course)) return false;
  const index = course.lessons.indexOf(lesson);
  return (
    index === 0 ||
    passedLesson(profile, lesson) ||
    passedLesson(profile, course.lessons[index - 1])
  );
}

export function lessonOn(profile: PlayerProfile, day: number) {
  const planned = lessons.find(
    (lesson) => lesson.id === profile.activityDays[day]?.dailyLesson,
  );
  if (planned && lessonAvailable(profile, planned)) return planned;
  const active = journeys.find((c) => c.id === profile.currentCourse);
  if (active && courseAvailable(profile, active)) {
    const next = active.lessons.find((item) => !passedLesson(profile, item));
    if (next) return next;
  }
  const preferred = (chapterOn(profile, day) - 1) % pauseLessons.length;
  return (
    pauseLessons
      .slice(0, preferred)
      .find((lesson) => !lessonState(profile, lesson).result) ??
    pauseLessons[preferred]
  );
}

export function planDailyLesson(profile: PlayerProfile, day: number) {
  const lesson = lessonOn(profile, day);
  (profile.activityDays[day] ??= {}).dailyLesson = lesson.id;
}

const emptyAnswers = (lesson: LessonDefinition) =>
  lesson.questions.map(() => null);
const validAnswers = (lesson: LessonDefinition, answers: unknown) =>
  lesson.questions.map(({ choices }, index) => {
    const answer = Array.isArray(answers) ? answers[index] : null;
    return Number.isInteger(answer) && answer >= 0 && answer < choices.length
      ? answer
      : null;
  });
const scoreAnswers = (lesson: LessonDefinition, answers: (number | null)[]) =>
  lesson.questions.filter(({ correct }, index) => answers[index] === correct)
    .length;

function normalizeLessonProgress(stored: Partial<PlayerProfile>) {
  const records: Record<string, LessonProgress> = {};
  for (const lesson of lessons) {
    const entry = stored.lessonProgress?.[lesson.id];
    const read =
      Array.isArray(stored.readLessons) &&
      stored.readLessons.includes(lesson.id);
    if (!entry && !read) continue;
    const answers = validAnswers(lesson, entry?.result?.answers);
    const result = answers.every((answer) => answer != null)
      ? {
          answers,
          score: scoreAnswers(lesson, answers),
          passed: entry!.result!.passed !== false,
          copies: Number(entry!.result!.copies) || 0,
          day: Number.isSafeInteger(entry!.result!.day)
            ? entry!.result!.day
            : null,
        }
      : null;
    const stage = ["video", "text", "test"].includes(entry?.stage ?? "")
      ? entry!.stage
      : result
        ? "result"
        : read
          ? "test"
          : "video";
    records[lesson.id] = {
      stage,
      draft: validAnswers(lesson, entry?.draft),
      result,
    };
  }
  return records;
}

export function lessonState(profile: PlayerProfile, lesson: LessonDefinition) {
  return (
    profile.lessonProgress[lesson.id] ?? {
      stage: "video",
      draft: emptyAnswers(lesson),
      result: null,
    }
  );
}

export function gradeLesson(
  profile: PlayerProfile,
  lesson: LessonDefinition,
  day: number,
) {
  if (!lessonAvailable(profile, lesson)) return false;
  const progress = lessonState(profile, lesson);
  if (progress.stage !== "test") return false;
  const answers = validAnswers(lesson, progress.draft);
  if (answers.some((answer) => answer == null)) return false;
  const score = scoreAnswers(lesson, answers);
  const course = courses.find((c) => c.lessons.includes(lesson));
  if (!course!.classic) profile.currentCourse = course!.id;
  const passed =
    !!progress.result?.passed ||
    course!.classic === true ||
    score === lesson.questions.length;
  profile.lessonProgress[lesson.id] = {
    stage: "result",
    draft: emptyAnswers(lesson),
    result: { answers, score, passed, day },
  };
  return true;
}
