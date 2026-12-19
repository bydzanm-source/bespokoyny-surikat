/** Stable contracts shared by the preserved game systems. */
export type SlotId =
  | "outfit"
  | "bed"
  | "rug"
  | "picture"
  | "window"
  | "desk"
  | "shelf"
  | "charm"
  | "cushion"
  | "plant"
  | "clock"
  | "equipment";
export type CurrencyId = "stars" | "crystals";
export type ChestQuality = "common" | "rare" | "epic";
export interface ItemDefinition {
  id: string;
  label: string;
  slot: SlotId;
  image?: string;
  description?: string;
  rarity?: string;
  tier?: number;
  currency?: CurrencyId;
  price?: number;
  level?: number;
  exclusive?: boolean;
  craftBonus?: number;
}
export interface PracticeTask {
  title: string;
  action?: string;
  question?: string;
  text?: string;
  prompt?: string;
}
export interface LessonResult {
  passed: boolean;
  answers: number[];
  score: number;
  copies?: number;
  day?: number | null;
}
export interface LessonProgress {
  stage: string;
  draft: (number | null)[];
  result: LessonResult | null;
  steps?: string[];
}
export interface CourseDefinition {
  id: string;
  title: string;
  topic?: string;
  rank: number;
  image?: string;
  intro?: string;
  locked?: boolean;
  classic?: boolean;
  lessons: LessonDefinition[];
  requires?: string[];
}
export interface LessonDefinition {
  id: string;
  title: string;
  course?: string;
  text?: string;
  video?: string;
  intro?: string;
  sections: string[][];
  questions: {
    prompt: string;
    choices: string[];
    correct: number;
    explanation: string;
  }[];
}
export interface CardDefinition {
  id: string;
  title: string;
  rank: number;
  group?: string;
  description?: string;
  art?: string;
  theme?: string;
  course?: CourseDefinition;
  tasks?: string[][];
  index?: number;
  stories?: boolean;
  chapters?: { title: string; items: QuietEpisode[] }[];
}
export type QuietEpisode = [
  title: string,
  duration: number,
  description?: string,
];
export interface ActivityDay {
  [key: string]: number | string | boolean | string[] | undefined;
  steps?: number;
  walkChest?: string;
  crafted?: number;
  crafts?: number;
  dig?: number;
  purchases?: number;
  digs?: number;
  wishMask?: number;
  dailyLesson?: string;
  courseReview?: string[];
  courseCopies?: string[];
  quietCopies?: string[];
  training?: string[];
  vitalityBonus?: boolean;
  momentCopy?: string;
  marketPurchases?: string[];
  items?: string[];
}
export interface QuietProgress {
  position: number;
  day?: number;
  done: boolean;
  elapsed: number;
}
export interface PlayerProfile extends Record<SlotId, string> {
  chestArrivals?: Record<string, number>;
  stars: number;
  crystals: number;
  owned: string[];
  inventory: Record<string, number>;
  giftDays: Record<number, boolean>;
  heisenbergPurchased: boolean;
  coachPurchased: boolean;
  pushkarikPurchased: boolean;
  level: number;
  happiness: number;
  vitality: number;
  vitalityEdition: number;
  days: Record<number, number>;
  petName: string;
  userName: string | null;
  messages: { role: string; content: string; date?: number }[];
  postcard: boolean;
  storyDates: number[];
  storyChoices?: number[];
  lastVisitDay: number | null;
  greetedDay: number | null;
  craftedStars: number;
  exerciseDays: Record<string, string>;
  lessonProgress: Record<string, LessonProgress>;
  fireflyDays: Record<number, number>;
  memoryKeys: string[];
  discoveries: Record<string, number>;
  cardLevels: Record<string, number>;
  cardPieces: Record<string, number>;
  jokers: number;
  activityDays: Record<number, ActivityDay>;
  missionClaims: Record<string, Record<number, boolean>>;
  levelClaims: Record<number, boolean>;
  chestCounts: Record<string, number>;
  courseFragments: Record<string, number>;
  unlockedCourses: Record<string, boolean>;
  expedition: Expedition | null;
  itemArrivals?: Record<string, number>;
  studioPostcards?: StudioPostcard[];
  journalNightOwned?: boolean;
  journalNightActive?: boolean;
  favoritePhrases?: string[];
  newCardContent?: Record<string, number[]>;
  practiceChecks?: Record<string, number[]>;
  practiceMedals?: Record<string, boolean>;
  practiceMedalMail?: Record<string, boolean>;
  practiceTrophyPresented?: boolean;
  readLessons?: string[];
  currentCourse?: string;
  courseExercises?: Record<string, number[]>;
  quietProgress?: Record<string, QuietProgress>;
  sunlight?: Record<string, number[]>;
  oasisProgress?: Record<string, number[]>;
}
export interface Expedition {
  depth: number;
  swings: number;
  maxSwings: number;
  target: number;
  marks: Record<number, string>;
  find: { item?: string; fragment?: boolean; stars?: number } | null;
  repaired?: boolean;
}
export interface MaskDefinition {
  id: string;
  title: string;
  section: string;
  theme: string;
  group: string;
}
export interface CardStatus {
  points?: number;
  earned?: number;
  level: number;
  pieces: number;
  need: number;
  ready: boolean;
  stars?: number;
  locked?: boolean;
  affordable?: boolean;
}
export type CardStatusReader = (
  profile: PlayerProfile,
  card: CardDefinition,
) => CardStatus;

export interface StudioPostcard {
  id: string;
  theme: number;
  stamp: number;
  text: string;
  queued?: boolean;
  created?: number;
}

export interface BundleDefinition {
  id: string;
  title: string;
  details: string;
  items: ItemDefinition[];
  price: number;
  flag: "heisenbergPurchased" | "coachPurchased" | "pushkarikPurchased";
}

export interface CardDrop {
  card: CardDefinition;
  amount: number;
  joker?: boolean;
  jokers?: number;
  copies?: boolean;
}
export interface ChestReward {
  key: string;
  stars: number;
  item?: ItemDefinition | null;
  pieces?: CardDrop;
  quantity?: number;
  rolls?: {
    item: ItemDefinition | null;
    stars: number;
    id: string;
    amount: number;
  }[];
  items?: Map<ItemDefinition, number>;
  drops?: CardDrop[];
}

export interface LevelLoot {
  stars?: number;
  item?: string;
  crystals?: number;
  vitality?: number;
}
export interface WishReward {
  id: string;
  stars: number;
  happiness: number;
  vitality: number;
  vitalityBonus: number;
  doubled: boolean;
  level: number;
  unlock?: ItemDefinition;
  miracle: boolean;
  momentCopy?: CardDefinition;
}
