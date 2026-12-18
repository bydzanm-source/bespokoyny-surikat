// Базовые типы игровых сущностей (§11)
// Идентификаторы стабильны и не зависят от отображаемых названий

export type Id = string;
export type SlotId = string;
export type CurrencyId = 'stars' | 'crystals';
export type Rarity = 'common' | 'rare' | 'epic' | 'legendary';
export type Tier = 1 | 2 | 3;
export type Level = number; // 1..7
export type Day = number; // local day index

// -------- Кошелёк и валюты --------

export interface Wallet {
  stars: number;
  crystals: number;
}

// -------- Облик персонажа --------

export interface OutfitDefinition {
  id: Id;
  label: string;
  rarity: Rarity;
  description: string;
  skeleton: SkeletonDefinition;
  price?: { currency: CurrencyId; amount: number };
  tier?: Tier;
}

export interface SkeletonDefinition {
  joints: Record<string, [number, number]>;
  costumes: Record<string, CostumeDefinition>;
  stepLength: number;
}

export interface CostumeDefinition {
  mouth: [number, number, number, number];
  legSeam: number[];
  tailEdge?: number;
  neck?: [number, number];
  nearArm?: [number, number][];
  farArm?: [number, number][];
  nearLeg?: [number, number][];
  farLeg?: [number, number][];
  tail?: [number, number][];
  eyes?: [number, number, number, number][];
  layered?: boolean;
}

// -------- Предмет --------

export interface ItemDefinition {
  id: Id;
  slot: SlotId;
  label: string;
  rarity: Rarity;
  tier: Tier;
  description: string;
  currency: CurrencyId;
  price: number;
  craftBonus?: number;
  level?: Level;
  image?: string;
  exclusive?: boolean;
}

export interface OwnedItem {
  id: Id;
  quantity: number;
  equipped?: boolean;
}

// -------- Карта коллекции --------

export interface CardDefinition {
  id: Id;
  label: string;
  rarity: Rarity;
  theme: string;
  levels: CardLevelDefinition[];
}

export interface CardLevelDefinition {
  level: Level;
  image: string;
  reactions: Record<string, string>;
  unlocks: string[];
}

export interface PlayerCardState {
  cardId: Id;
  level: Level;
  copies: number;
  completed: boolean;
}

// -------- Практика --------

export interface PracticeDefinition {
  id: Id;
  title: string;
  levels: PracticeLevelDefinition[];
}

export interface PracticeLevelDefinition {
  level: Level;
  sections: PracticeSection[];
  questions: PracticeQuestion[];
}

export interface PracticeSection {
  id: Id;
  title: string;
  text: string;
}

export interface PracticeQuestion {
  id: Id;
  prompt: string;
  choices: string[];
  correct: number;
  explanation: string;
}

export interface PlayerPracticeState {
  practiceId: Id;
  level: Level;
  completedExercises: Id[];
  passed: boolean;
}

// -------- Курс --------

export interface CourseDefinition {
  id: Id;
  title: string;
  lessons: CourseLessonDefinition[];
}

export interface CourseLessonDefinition {
  id: Id;
  title: string;
  sections: CourseSection[];
  questions: CourseQuestion[];
}

export interface CourseSection {
  id: Id;
  title: string;
  text: string;
}

export interface CourseQuestion {
  id: Id;
  prompt: string;
  choices: string[];
  correct: number;
  explanation: string;
}

// -------- Сундук --------

export interface ChestDefinition {
  id: Id;
  title: string;
  rarity: Rarity;
  price: { currency: CurrencyId; amount: number };
  pool: ChestPoolEntry[];
}

export interface ChestPoolEntry {
  itemId: Id;
  weight: number;
  minQuantity: number;
  maxQuantity: number;
}

export interface ChestOpenResult {
  chestId: Id;
  items: OwnedItem[];
  stars: number;
  crystals: number;
}

// -------- Награда --------

export interface Reward {
  stars?: number;
  crystals?: number;
  items?: OwnedItem[];
  cardCopies?: Record<Id, number>;
  levelUp?: boolean;
  vitality?: number;
  happiness?: number;
}

// -------- Практика / задание --------

export interface WishDefinition {
  id: Id;
  title: string;
  hint: string;
  bit: number;
  image: string;
}

export interface DailyWishState {
  day: Day;
  wishId: Id;
  completed: boolean;
}

// -------- Открытка, медаль, достижение --------

export interface PostcardDefinition {
  id: Id;
  label: string;
  image: string;
  description: string;
}

export interface MedalDefinition {
  id: Id;
  label: string;
  image: string;
  tier: Tier;
}

export interface AchievementDefinition {
  id: Id;
  title: string;
  hint: string;
  earned: boolean;
}

// -------- Профиль игрока --------

export interface PlayerProfile {
  version: number;
  wallet: Wallet;
  level: Level;
  happiness: number;
  vitality: number;
  outfit: Id;
  petName: string;
  userName: string | null;
  ownedItems: OwnedItem[];
  playerCards: PlayerCardState[];
  playerPractices: PlayerPracticeState[];
  inventory: Record<Id, number>;
  equipped: Record<SlotId, Id>;
  days: Record<Day, number>; // bitmask of completed wishes
  exerciseDays: Record<Day, Id>;
  storyDates: Day[];
  lastVisitDay: Day | null;
  greetedDay: Day | null;
  craftedStars: number;
  vitalityEdition: number;
  giftDays: Record<Day, boolean>;
  heisenbergPurchased: boolean;
  coachPurchased: boolean;
  pushkarikPurchased: boolean;
  messages: Array<{ role: 'user' | 'assistant' | 'system'; content: string }>;
  postcard: boolean;
  memoryKeys: Id[];
  discoveries: Record<Id, number>;
  cardLevels: Record<Id, Level>;
  cardPieces: Record<Id, number>;
  activityDays: Record<Day, { wishMask?: number; marketPurchases?: Id[] }>;
  missionClaims: Record<Day, Id[]>;
  levelClaims: Record<Level, boolean>;
  chestCounts: Record<Id, number>;
  courseFragments: Record<Id, number>;
  unlockedCourses: Record<Id, boolean>;
  lessonProgress: Record<Id, { passed: boolean; day: Day }>;
  fireflyDays: Record<Day, number>;
  expedition: ExpeditionState | null;
  routeSteps: Record<Day, Record<string, boolean>>;
  jokers: number;
}

// -------- Экспедиция (раскопки) --------

export interface ExpeditionState {
  depth: number;
  target: number;
  swings: number;
  maxSwings?: number;
  repaired?: boolean;
  marks: Record<number, 'found' | 'empty'>;
  find: { item?: string; stars?: number; fragment?: boolean } | null;
}

// -------- Сохранённая операция (§12) --------

export interface SavedOperation {
  id: Id;
  timestamp: Day;
  type: 'purchase' | 'chest_open' | 'craft' | 'upgrade' | 'practice_complete' | 'reward_claim' | 'equip';
  input: Record<string, unknown>;
  result: Reward;
  committed: boolean;
}

// -------- Ошибки команд --------

export class GameError extends Error {
  constructor(public code: string, message: string, public recoverable: boolean = true) {
    super(message);
    this.name = 'GameError';
  }
}

export const ErrorCodes = {
  INSUFFICIENT_STARS: 'INSUFFICIENT_STARS',
  INSUFFICIENT_CRYSTALS: 'INSUFFICIENT_CRYSTALS',
  ITEM_NOT_OWNED: 'ITEM_NOT_OWNED',
  MAX_LEVEL: 'MAX_LEVEL',
  NOT_ENOUGH_COPIES: 'NOT_ENOUGH_COPIES',
  ALREADY_COMPLETED: 'ALREADY_COMPLETED',
  LOCKED: 'LOCKED',
  SAVE_FAILED: 'SAVE_FAILED',
  INVALID_INPUT: 'INVALID_INPUT',
} as const;
