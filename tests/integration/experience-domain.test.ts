import { beforeEach, describe, expect, it, vi } from "vitest";
vi.hoisted(() => {
  Object.defineProperty(globalThis, "matchMedia", {
    configurable: true,
    value: () => ({
      matches: false,
      addEventListener() {},
      removeEventListener() {},
    }),
  });
});
import * as migrated from "../../src/game/player";
import {
  cards,
  status,
  upgradeCard,
} from "../../src/features/collection/cards";
import {
  buyChest,
  openChest,
  claimLevelReward,
  claimMissionRewards,
} from "../../src/features/adventure/adventure";
// These files remain comparison fixtures until the complete migration is accepted.
import * as original from "../fixtures/original/game.js";
import {
  cards as originalCards,
  status as originalStatus,
  upgradeCard as originalUpgrade,
} from "../fixtures/original/cards.js";
import {
  buyChest as originalBuy,
  openChest as originalOpen,
} from "../fixtures/original/adventure.js";

beforeEach(() => {
  localStorage.clear();
  vi.restoreAllMocks();
});

describe("preserved domain behavior", () => {
  it("preserves every existing item, course, lesson and collection card", () => {
    expect(migrated.collectibleItems).toEqual(original.collectibleItems);
    expect(migrated.courses).toEqual(original.courses);
    expect(migrated.lessons).toEqual(original.lessons);
    expect(cards).toEqual(originalCards);
  });

  it("loads the same clean profile and calculates the same upgrade", () => {
    const profile = migrated.loadProfile();
    const old = original.loadProfile();
    expect(profile).toEqual(old);
    profile.stars = old.stars = 300;
    profile.cardPieces.seed = old.cardPieces.seed = 8;
    const card = cards.find((card) => card.id === "seed")!;
    const oldCard = originalCards.find((card) => card.id === "seed");
    expect(status(profile, card)).toEqual(originalStatus(old, oldCard));
    expect(upgradeCard(profile, card, false, 1)).toBe(
      originalUpgrade(old, oldCard, false, 1),
    );
    expect(profile).toEqual(old);
  });

  it("preserves status and costs for all cards at all seven levels", () => {
    const profile = migrated.loadProfile();
    const old = original.loadProfile();
    for (const card of cards) {
      const oldCard = originalCards.find(
        (candidate) => candidate.id === card.id,
      );
      for (let level = 1; level <= 7; level++) {
        profile.cardLevels[card.id] = old.cardLevels[card.id] = level;
        profile.cardPieces[card.id] = old.cardPieces[card.id] = 20;
        expect(status(profile, card), `${card.id} at level ${level}`).toEqual(
          originalStatus(old, oldCard),
        );
      }
    }
  });

  it("rejects invalid quantities, insufficient currency and maximum level upgrades", () => {
    const profile = migrated.loadProfile();
    profile.crystals = 0;
    const before = structuredClone(profile);
    for (const quantity of [-1, 0, 0.5, Number.NaN, Number.MAX_SAFE_INTEGER]) {
      expect(buyChest(profile, "rare", quantity)).toBe(false);
    }
    expect(openChest(profile, 20000, "rare")).toBeNull();
    expect(profile).toEqual(before);
    const card = cards.find((card) => card.id === "seed")!;
    profile.cardLevels.seed = 7;
    profile.cardPieces.seed = 20;
    profile.stars = 10000;
    const maximum = structuredClone(profile);
    expect(upgradeCard(profile, card, false, 7)).toBe(false);
    expect(profile).toEqual(maximum);
  });

  it("consumes three craft materials and produces the same upgraded item", () => {
    vi.spyOn(Math, "random").mockReturnValue(0.37);
    const profile = migrated.loadProfile();
    const old = original.loadProfile();
    const material = migrated.collectibleItems.find(
      (item) =>
        item.tier === 1 &&
        migrated.collectibleItems.some(
          (next) =>
            next.slot === item.slot && next.tier === 2 && !next.exclusive,
        ),
    )!;
    profile.inventory[material.id] = old.inventory[material.id] = 3;
    const materials = [material.id, material.id, material.id];
    expect(migrated.craftItem(profile, materials)).toEqual(
      original.craftItem(old, materials),
    );
    expect(profile).toEqual(old);
    expect(profile.inventory[material.id]).toBeUndefined();
  });

  it("never grants an already claimed level or daily milestone twice", () => {
    vi.spyOn(Math, "random").mockReturnValue(0.37);
    const profile = migrated.loadProfile();
    expect(claimLevelReward(profile, 20000, 1)).not.toBeNull();
    const afterLevel = structuredClone(profile);
    expect(claimLevelReward(profile, 20000, 1)).toBeNull();
    expect(profile).toEqual(afterLevel);
    profile.days[20000] = 15;
    expect(
      claimMissionRewards(profile, 20000, false, "day:20000"),
    ).not.toBeNull();
    const afterDay = structuredClone(profile);
    expect(claimMissionRewards(profile, 20000, false, "day:20000")).toBeNull();
    expect(profile).toEqual(afterDay);
  });

  it("buys and opens a batch with the same deterministic rewards", () => {
    vi.spyOn(Math, "random").mockReturnValue(0.37);
    const profile = migrated.loadProfile();
    const old = original.loadProfile();
    profile.crystals = old.crystals = 35;
    expect(buyChest(profile, "rare", 3)).toBe(originalBuy(old, "rare", 3));
    expect(openChest(profile, 20000, "rare", 3)).toEqual(
      originalOpen(old, 20000, "rare", 3),
    );
    expect(profile).toEqual(old);
  });
});
