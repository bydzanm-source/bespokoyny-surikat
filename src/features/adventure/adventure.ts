import type {
  LevelLoot,
  ChestReward,
  Expedition,
  PlayerProfile,
  CurrencyId,
} from "../../game/types";
import { drawPieces } from "../collection/cards";
import {
  collectibleItems,
  courses,
  courseAvailable,
  dayMarketProgress,
  fragmentsNeeded,
  fragmentsOf,
  hasDoubleStars,
  itemById,
  maskOn,
  quantityOf,
  walkGoal,
  wishCount,
} from "../../game/player";

export const chestTypes: Record<
  string,
  { title: string; rarity: string; glyph: string; stars: number; price: number }
> = {
  common: {
    title: "Походный сундук",
    rarity: "Обычный",
    glyph: "✦",
    stars: 25,
    price: 2,
  },
  rare: {
    title: "Лунный сундук",
    rarity: "Редкий",
    glyph: "☾",
    stars: 50,
    price: 4,
  },
  epic: {
    title: "Кристальный сундук",
    rarity: "Эпический",
    glyph: "◆",
    stars: 90,
    price: 7,
  },
};

export const levelRewards = (
  [
    ["common", { stars: 25 }],
    ["common", { stars: 35 }],
    ["common", { item: "knitpillow" }],
    ["common", { stars: 50 }],
    ["rare", { item: "willowbed" }],
    ["common", { stars: 65 }],
    ["rare", { item: "hourglass" }],
    ["rare", { stars: 85 }],
    ["rare", { stars: 100 }],
    ["epic", { crystals: 5, vitality: 10 }],
    ["rare", { item: "velvetbed" }],
    ["rare", { stars: 125 }],
    ["rare", { item: "deco" }],
    ["rare", { stars: 145 }],
    ["epic", { item: "globe" }],
    ["rare", { stars: 170 }],
    ["epic", { item: "royalbed" }],
    ["epic", { stars: 200 }],
    ["epic", { item: "astroclock" }],
    ["epic", { crystals: 5, vitality: 10 }],
  ] as [string, LevelLoot][]
).map(([chest, extra], index) => ({ level: index + 1, chest, extra }));

export function levelRewardState(profile: PlayerProfile, level: number) {
  if (profile.levelClaims[level] === true) return "claimed";
  return profile.level >= level ? "ready" : "locked";
}

const pick = <T>(list: T[]): T => list[Math.floor(Math.random() * list.length)];
const count = (value: unknown) =>
  typeof value === "number" && Number.isSafeInteger(value) && value > 0
    ? value
    : 0;
const activityOn = (profile: PlayerProfile, day: number) =>
  (profile.activityDays[day] ??= {});
const itemRoll = (tier: number) =>
  pick(
    collectibleItems.filter(
      (item) => item.tier === tier && item.currency && !item.exclusive,
    ),
  ).id;

export const chestCount = (profile: PlayerProfile, key: string) =>
  Object.hasOwn(chestTypes, key) ? count(profile.chestCounts[key]) : 0;
function addChest(profile: PlayerProfile, key: string, quantity = 1) {
  profile.chestCounts[key] = chestCount(profile, key) + quantity;
}

export function chestLimit(profile: PlayerProfile, key: string) {
  if (!Object.hasOwn(chestTypes, key)) return 0;
  return Math.min(
    Math.floor(count(profile.crystals) / chestTypes[key].price),
    Number.MAX_SAFE_INTEGER - chestCount(profile, key),
  );
}

export function buyChest(profile: PlayerProfile, key: string, quantity = 1) {
  if (!count(quantity) || quantity > chestLimit(profile, key)) return false;
  profile.crystals -= chestTypes[key].price * quantity;
  addChest(profile, key, quantity);
  return true;
}

function grantStars(profile: PlayerProfile, day: number, base: number) {
  const amount = base * (hasDoubleStars(profile, day) ? 2 : 1);
  profile.stars = Math.min(Number.MAX_SAFE_INTEGER, profile.stars + amount);
  return amount;
}

function grantItem(profile: PlayerProfile, id?: string) {
  const item = id ? itemById(id) : undefined;
  if (!item || quantityOf(profile, item.id) >= Number.MAX_SAFE_INTEGER)
    return null;
  profile.inventory[item.id] = quantityOf(profile, item.id) + 1;
  return item;
}

const incompleteCourses = (profile: PlayerProfile) =>
  courses.filter(
    (entry) =>
      !courseAvailable(profile, entry) &&
      fragmentsOf(profile, entry) < fragmentsNeeded,
  );

function grantFragment(profile: PlayerProfile) {
  const course = pick(incompleteCourses(profile));
  if (!course) return null;
  const amount = fragmentsOf(profile, course) + 1;
  profile.courseFragments[course.id] = amount;
  return { course, amount, ready: amount === fragmentsNeeded };
}

function rollChest(profile: PlayerProfile, day: number, key: string) {
  const chest = chestTypes[key];
  const tier =
    key === "epic"
      ? Math.random() < 0.42
        ? 3
        : 2
      : key === "rare" && Math.random() < 0.67
        ? 2
        : 1;
  return {
    key,
    stars: grantStars(profile, day, chest.stars),
    item: grantItem(profile, itemRoll(tier)),
    pieces: drawPieces(profile, key),
  };
}

export function openChest(
  profile: PlayerProfile,
  day: number,
  key: string,
  quantity = 1,
): ChestReward | null {
  if (!count(quantity) || quantity > chestCount(profile, key)) return null;
  profile.chestCounts[key] -= quantity;
  if (quantity === 1) return rollChest(profile, day, key);

  // Roll in order so completed cards leave the pool before the next draw.
  const items = new Map(),
    drops = new Map(),
    rolls = [];
  const before = profile.stars;
  for (let i = 0; i < quantity; i++) {
    const { item, pieces, stars } = rollChest(profile, day, key);
    rolls.push({ item, stars, id: pieces.card.id, amount: pieces.amount });
    if (item) items.set(item, (items.get(item) || 0) + 1);
    const previous = drops.get(pieces.card.id);
    if (previous) {
      previous.amount += pieces.amount;
      if (pieces.joker) previous.jokers++;
    } else
      drops.set(pieces.card.id, { ...pieces, jokers: pieces.joker ? 1 : 0 });
  }
  return {
    key,
    quantity,
    stars: profile.stars - before,
    rolls,
    items,
    drops: [...drops.values()].sort((a, b) => b.card.rank - a.card.rank),
  };
}

export function claimLevelReward(
  profile: PlayerProfile,
  day: number,
  level: number,
) {
  if (!Number.isInteger(level)) return null;
  const entry = levelRewards[level - 1];
  if (!entry || levelRewardState(profile, level) !== "ready") return null;
  const { chest, extra } = entry;
  const previousStars = profile.stars;
  const previousCrystals = profile.crystals;
  const previousVitality = profile.vitality;
  const reward = rollChest(profile, day, chest);
  if (extra.stars) grantStars(profile, day, extra.stars);
  if (extra.crystals)
    profile.crystals = Math.min(
      Number.MAX_SAFE_INTEGER,
      profile.crystals + extra.crystals,
    );
  if (extra.vitality)
    profile.vitality = Math.min(100, profile.vitality + extra.vitality);
  profile.levelClaims[level] = true;
  return {
    ...reward,
    stars: profile.stars - previousStars,
    crystals: profile.crystals - previousCrystals,
    vitality: profile.vitality - previousVitality,
    vitalityCap: Boolean(
      extra.vitality && profile.vitality - previousVitality < extra.vitality,
    ),
    bonusItem: extra.item ? grantItem(profile, extra.item) : null,
  };
}

export const stepsOn = (profile: PlayerProfile, day: number) =>
  Math.min(walkGoal, count(profile.activityDays[day]?.steps));
export const walkChestOn = (profile: PlayerProfile, day: number) =>
  profile.activityDays[day]?.walkChest;

export function recordSteps(
  profile: PlayerProfile,
  day: number,
  added: number,
) {
  if (!Number.isSafeInteger(added) || added < 1) return null;
  const previous = stepsOn(profile, day);
  if (previous >= walkGoal) return null;
  const entry = activityOn(profile, day);
  entry.steps = Math.min(walkGoal, previous + added);
  if (entry.steps < walkGoal || entry.walkChest) return { steps: entry.steps };
  const roll = Math.random();
  entry.walkChest = roll < 0.12 ? "epic" : roll < 0.44 ? "rare" : "common";
  addChest(profile, entry.walkChest);
  return { steps: entry.steps, chest: entry.walkChest };
}

export function recordCraft(profile: PlayerProfile, day: number) {
  const entry = activityOn(profile, day);
  entry.crafts = count(entry.crafts) + 1;
}

export const mondayOf = (day: number) => day - ((((day + 3) % 7) + 7) % 7);
const activityTasks = [
  {
    id: "steps",
    title: "Пройди 5 000 шагов",
    goal: walkGoal,
    crowns: 20,
    go: "trail",
    image: "cave_trail.webp",
  },
  {
    id: "digs",
    title: "Заверши раскопки",
    goal: 1,
    crowns: 15,
    go: "dig",
    image: "cave_excavation.webp",
  },
  {
    id: "crafts",
    title: "Создай предмет в контракте",
    goal: 1,
    crowns: 10,
    go: "wardrobe",
    image: "cave_wardrobe.webp",
  },
  {
    id: "market",
    title: "Собери два предмета дня",
    goal: 2,
    crowns: 5,
    go: "dailyshop",
    image: "cave_shop.webp",
    hint: "Можно забрать подарок и купить одну вещь.",
  },
];

export function activitiesOn(profile: PlayerProfile, day: number) {
  return activityTasks.map((task) => ({
    ...task,
    value: Math.min(
      task.goal,
      task.id === "steps"
        ? stepsOn(profile, day)
        : task.id === "market"
          ? dayMarketProgress(profile, day)
          : count(profile.activityDays[day]?.[task.id]),
    ),
  }));
}

const dayRewards: [number, string, number | string, number][] = [
  [20, "stars", 30, 20],
  [45, "chest", "common", 40],
  [80, "crystals", 1, 60],
];
const weekRewards: [number, string, number | string, number][] = [
  [80, "stars", 120, 25],
  [240, "chest", "rare", 50],
  [400, "chest", "epic", 75],
  [560, "crystals", 5, 100],
];
const creditedMask = (profile: PlayerProfile, day: number) =>
  maskOn(profile, day) | (profile.activityDays[day]?.wishMask ?? 0);
export const wishCrowns = { 1: 10, 2: 15, 4: 10, 8: 15 };
export const dailyCrownGoal = dayRewards[dayRewards.length - 1][0];

export function earnedCrowns(profile: PlayerProfile, day: number) {
  const mask = creditedMask(profile, day);
  return [
    ...Object.entries(wishCrowns)
      .filter(([bit]) => mask & Number(bit))
      .map(([bit, crowns]) => ({ id: `wish-${bit}`, crowns })),
    ...activitiesOn(profile, day).filter((task) => task.value === task.goal),
  ];
}

export const digTaskGoal = 5;
export function digTaskProgress(profile: PlayerProfile, day: number) {
  const otherTasks = activitiesOn(profile, day).filter(
    (task) => task.id !== "digs" && task.value === task.goal,
  ).length;
  return Math.min(
    digTaskGoal,
    wishCount(creditedMask(profile, day)) + otherTasks,
  );
}

export function missionBoard(
  profile: PlayerProfile,
  day: number,
  weekly = false,
) {
  const first = weekly ? mondayOf(day) : day;
  const key = `${weekly ? "week" : "day"}:${first}`;
  const claims = profile.missionClaims[key] ?? {};
  const days = Array.from({ length: weekly ? 7 : 1 }, (_, index) =>
    first + index <= day
      ? Math.min(
          dailyCrownGoal,
          earnedCrowns(profile, first + index).reduce(
            (sum, entry) => sum + entry.crowns,
            0,
          ),
        )
      : 0,
  );
  // Preserve the claim keys for chests already awarded on the previous scales.
  const milestones = (weekly ? weekRewards : dayRewards).map(
    ([threshold, kind, amount, claimKey]) => ({
      threshold,
      kind,
      amount,
      claimKey,
      claimed: claims[claimKey] === true,
    }),
  );
  return {
    key,
    points: days.reduce((sum, value) => sum + value, 0),
    milestones,
    max: days.length * dailyCrownGoal,
    end: first + days.length,
  };
}

export function claimMissionRewards(
  profile: PlayerProfile,
  day: number,
  weekly: boolean,
  period: string,
) {
  const board = missionBoard(profile, day, weekly);
  if (board.key !== period) return null;
  const ready = board.milestones.filter(
    (entry) => !entry.claimed && board.points >= entry.threshold,
  );
  if (!ready.length) return null;
  const beforeStars = profile.stars;
  const beforeCrystals = profile.crystals;
  const reward = { stars: 0, crystals: 0, chests: [] as string[] };
  const claims = (profile.missionClaims[board.key] ??= {});
  for (const { kind, amount, claimKey } of ready) {
    if (kind === "stars") grantStars(profile, day, Number(amount));
    if (kind === "crystals")
      profile.crystals = Math.min(
        Number.MAX_SAFE_INTEGER,
        profile.crystals + Number(amount),
      );
    if (kind === "chest") {
      addChest(profile, String(amount));
      reward.chests.push(String(amount));
    }
    claims[claimKey] = true;
  }
  reward.stars = profile.stars - beforeStars;
  reward.crystals = profile.crystals - beforeCrystals;
  return reward;
}

export const digCost = 10;
const baseDigSwings = 8;
export const digCapacity = (profile: PlayerProfile) =>
  baseDigSwings + (itemById(profile.equipment)?.tier ?? 0) * 2;
export const digLimit = (run: Expedition) => run.maxSwings ?? baseDigSwings;
export const digRepairOffers = {
  stars: { price: 500, swings: 4 },
  crystals: { price: 5 },
};
export const digSize = 5;
export const digLayers = ["Тёплый грунт", "Лиловый грот", "Хрустальная жила"];
const nextLayer = () => ({
  target: Math.floor(Math.random() * digSize ** 2),
  marks: {},
  find: null,
});

export function startDig(profile: PlayerProfile, day: number) {
  if (
    profile.expedition ||
    digTaskProgress(profile, day) < digTaskGoal ||
    profile.vitality < digCost
  )
    return false;
  profile.vitality -= digCost;
  const maxSwings = digCapacity(profile);
  profile.expedition = {
    depth: 0,
    swings: maxSwings,
    maxSwings,
    ...nextLayer(),
  };
  return true;
}

function drawTreasure(depth: number, profile: PlayerProfile) {
  const roll = Math.random();
  if (depth === 2 && roll < 0.2) return { item: "excavationlamp" };
  if (roll < [0.2, 0.38, 0.65][depth] && incompleteCourses(profile).length)
    return { fragment: true };
  if (depth === 0 && roll > 0.86) return { stars: 20 };
  const tier =
    depth === 2 ? (roll > 0.83 ? 3 : 2) : depth === 1 && roll < 0.85 ? 2 : 1;
  return { item: itemRoll(tier) };
}

export function digCell(profile: PlayerProfile, index: number) {
  const run = profile.expedition;
  if (
    !run ||
    run.find ||
    !run.swings ||
    !Number.isInteger(index) ||
    index < 0 ||
    index >= digSize ** 2 ||
    Object.hasOwn(run.marks, index)
  )
    return null;
  run.swings--;
  const mark = index === run.target ? "found" : "empty";
  run.marks[index] = mark;
  if (mark === "found") run.find = drawTreasure(run.depth, profile);
  return mark;
}

export function descendDig(profile: PlayerProfile) {
  const run = profile.expedition;
  if (!run?.find || !run.swings || run.depth >= digLayers.length - 1)
    return false;
  profile.expedition = { ...run, depth: run.depth + 1, ...nextLayer() };
  return true;
}

export function repairDig(profile: PlayerProfile, currency: CurrencyId) {
  const run = profile.expedition;
  if (
    run?.swings !== 0 ||
    run.repaired ||
    (run.find && run.depth >= digLayers.length - 1) ||
    !Object.hasOwn(digRepairOffers, currency)
  )
    return false;
  const offer = digRepairOffers[currency];
  const { price } = offer;
  const swings = "swings" in offer ? offer.swings : undefined;
  if (profile[currency] < price) return false;
  profile[currency] -= price;
  run.swings = swings ?? digLimit(run);
  run.repaired = true;
  return true;
}

export function finishDig(profile: PlayerProfile, day: number) {
  const run = profile.expedition;
  if (!run || (run.swings && !run.find)) return null;
  profile.expedition = null;
  const entry = activityOn(profile, day);
  entry.digs = count(entry.digs) + 1;
  return {
    stars: grantStars(profile, day, 10 + (run.find?.stars ?? 0)),
    item: grantItem(profile, run.find?.item),
    fragment: run.find?.fragment ? grantFragment(profile) : null,
  };
}
