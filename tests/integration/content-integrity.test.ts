import { describe, expect, it, vi } from "vitest";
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
import { existsSync } from "node:fs";
import path from "node:path";
import { cards } from "../../src/features/collection/cards";
import { collectibleItems, courses } from "../../src/game/player";
import { momentCards, momentArt } from "../../src/features/moments/moments";
import { momentPhrases } from "../../src/content/moments/moment-phrases";
import { sunlight, waterCards } from "../../src/features/moments/training";
import { quietCards } from "../../src/content/quiet/quiet-catalog";
import { practiceLevel } from "../../src/content/moments/practice-levels";
import { discoveries } from "../../src/content/world/discoveries";

import catalogIds from "../fixtures/catalog-ids.json";
import { activities } from "../../src/content/moments/training-data";
import { exercises } from "../../src/content/moments/oasis-data";
import { chapters } from "../../src/content/world/story-book";
import { momentPhrases as originalPhrases } from "../fixtures/original/moment-phrases.js";
import { activities as originalActivities } from "../fixtures/original/training-data.js";
import { exercises as originalExercises } from "../fixtures/original/oasis-data.js";
import { quietCards as originalQuietCards } from "../fixtures/original/quiet-catalog.js";
import { chapters as originalChapters } from "../fixtures/original/story-book.js";
import { discoveries as originalDiscoveries } from "../fixtures/original/discoveries.js";
import { practiceLevel as originalPracticeLevel } from "../fixtures/original/practice-levels.js";

const assetExists = (url: string) =>
  existsSync(path.resolve(url.replace(/^\.\//, "")));

describe("complete authored game content", () => {
  it("preserves every authored phrase, task, quiet episode, story and discovery", () => {
    expect(momentPhrases).toEqual(originalPhrases);
    expect(activities).toEqual(originalActivities);
    expect(exercises).toEqual(originalExercises);
    expect(quietCards).toEqual(originalQuietCards);
    expect(chapters).toEqual(originalChapters);
    expect(discoveries).toEqual(originalDiscoveries);
  });
  it("has unique stable identifiers in each public catalog", () => {
    for (const catalog of [cards, collectibleItems, courses]) {
      expect(new Set(catalog.map((entry) => entry.id)).size).toBe(
        catalog.length,
      );
    }
    expect(cards.map((card) => card.id)).toEqual(catalogIds.cards);
    expect(courses.map((course) => course.id)).toEqual(catalogIds.courses);
    expect(Object.keys(discoveries).length).toBeGreaterThanOrEqual(82);
  });

  it("includes real artwork for every collection card at every level", () => {
    for (const card of cards.filter((card) => card.id !== "wild")) {
      for (let level = 1; level <= 7; level += 1) {
        expect(
          assetExists(momentArt(card, level)),
          `${card.id} level ${level} image`,
        ).toBe(true);
      }
    }
  });

  it("retains all 168 phrases and both 168-task programs", () => {
    expect(momentCards).toHaveLength(4);
    for (const card of momentCards)
      expect(momentPhrases[card.id]).toHaveLength(42);
    expect(sunlight).toHaveLength(4);
    expect(waterCards).toHaveLength(4);
    for (const card of [...sunlight, ...waterCards])
      expect(card.tasks).toHaveLength(42);
  });

  it("retains all nine trainers with seven distinct authored programs and reactions", () => {
    for (const id of [
      "erase",
      "eyes",
      "pause",
      "breath",
      "hike",
      "pulse",
      "treat",
      "wash",
      "kind",
    ]) {
      const entries = Array.from({ length: 7 }, (_, index) =>
        practiceLevel({ id }, index + 1),
      );
      expect(
        new Set(entries.map((entry) => JSON.stringify(entry))).size,
        id,
      ).toBe(7);
      entries.forEach((entry, index) =>
        expect(entry).toEqual(originalPracticeLevel({ id }, index + 1)),
      );
      for (const entry of entries)
        expect(entry.reaction.length).toBeGreaterThanOrEqual(2);
    }
  });

  it("retains the complete quiet and course catalogs", () => {
    expect(quietCards).toHaveLength(8);
    for (const card of quietCards) {
      expect(card.chapters).toHaveLength(2);
      for (const chapter of card.chapters)
        expect(chapter.items).toHaveLength(7);
    }
    expect(courses.length).toBeGreaterThanOrEqual(18);
    for (const course of courses) {
      expect(course.lessons.length).toBeGreaterThan(0);
      for (const lesson of course.lessons) {
        expect(lesson.sections.length).toBeGreaterThan(0);
        expect(lesson.questions.length).toBeGreaterThan(0);
      }
    }
  });
});
