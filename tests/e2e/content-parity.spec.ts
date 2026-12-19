import { test, expect, type Page } from "@playwright/test";

import catalogIds from "../fixtures/catalog-ids.json";

const profileKey = "meerkat-web-profile-v1";
const runtimeFailures = new WeakMap<Page, string[]>();

test.beforeEach(async ({ page }) => {
  const failures: string[] = [];
  runtimeFailures.set(page, failures);
  page.on("pageerror", (error) => failures.push(error.message));
  page.on("response", (response) => {
    if (response.status() >= 400)
      failures.push(`${response.status()} ${response.url()}`);
  });
  await page.addInitScript(() =>
    sessionStorage.setItem("meerkat-entered", "yes"),
  );
  await page.goto("./");
  await expect(page.locator(".room")).toBeVisible();
  // Use the real catalog to seed access without duplicating or omitting content IDs.
  const richProfile = {
    stars: 50000,
    crystals: 500,
    level: 20,
    cardLevels: Object.fromEntries(catalogIds.cards.map((id) => [id, 7])),
    cardPieces: Object.fromEntries(catalogIds.cards.map((id) => [id, 20])),
    unlockedCourses: Object.fromEntries(
      catalogIds.courses.map((id) => [id, true]),
    ),
  };
  await page.addInitScript(
    ({ key, profile }) => {
      if (!sessionStorage.getItem("content-fixture-seeded")) {
        localStorage.setItem(key, JSON.stringify(profile));
        sessionStorage.setItem("content-fixture-seeded", "yes");
      }
    },
    { key: profileKey, profile: richProfile },
  );
  await page.reload();
  await expect(page.locator(".room")).toBeVisible();
});

test.afterEach(async ({ page }) => {
  expect(
    runtimeFailures.get(page),
    "No runtime exceptions or missing assets",
  ).toEqual([]);
});

async function collection(page: Page, group: string) {
  await page.locator('#tabs [data-go="courses"]').tap();
  await page.locator(`.deck-groups [data-group="${group}"]`).tap();
  await expect(
    page.locator(`.deck-groups [data-group="${group}"]`),
  ).toHaveAttribute("aria-pressed", "true");
}

async function info(page: Page, cardSelector: string) {
  await page.locator(cardSelector).first().tap();
  await page.locator('.card-tools [data-moment-tab="info"]').tap();
  await expect(page.locator(".card-guide")).toBeVisible();
}

test("all collection families preserve seven interactive level previews", async ({
  page,
}) => {
  test.setTimeout(120000);
  for (const [group, selector] of [
    ["courses", ".moment-card[data-card]"],
    ["moments", '[data-moment-section="moments"] .moment-card'],
    ["moments", '[data-moment-section="training"] .moment-card'],
    ["moments", '[data-moment-section="positive"] .moment-card'],
    ["moments", '[data-moment-section="classic"] .moment-card'],
    ["quiet", ".moment-card[data-card]"],
    ["joker", "[data-mask]"],
  ]) {
    await collection(page, group);
    await info(page, selector);
    const levels = page.locator(".guide-levels button:not(.guide-overview)");
    await expect(levels).toHaveCount(7);
    const first = page.locator(".guide-portrait img").first();
    await levels.nth(0).tap();
    const levelOneImage = await first.getAttribute("src");
    await levels.nth(6).tap();
    await expect(first).not.toHaveAttribute("src", levelOneImage!);
    await expect(levels.nth(6)).toHaveAttribute("aria-pressed", "true");
  }
});

test("an affirmation can be saved to favorites and remains saved after reload", async ({
  page,
}) => {
  await collection(page, "moments");
  await info(page, '[data-moment-section="moments"] .moment-card');
  const favorite = page.locator(".moment-bookmark:visible").first();
  await favorite.tap();
  await expect(favorite).toHaveAttribute("aria-pressed", "true");
  const saved = await page.evaluate(
    (key) => JSON.parse(localStorage.getItem(key)!).favoritePhrases,
    profileKey,
  );
  expect(saved).toHaveLength(1);
  await page.reload();
  await expect(
    page.locator(".moment-bookmark:visible").first(),
  ).toHaveAttribute("aria-pressed", "true");
});

test("a moment answer is saved and can be reopened in the diary", async ({
  page,
}) => {
  await collection(page, "moments");
  await info(page, '[data-moment-section="training"] .moment-card');
  await page.locator("[data-sun-task]:visible").first().tap();
  await page
    .locator("textarea")
    .fill("Сегодня нашёл время для спокойной прогулки.");
  await page.locator("[data-note-save]").tap();
  await expect(
    page.getByRole("heading", { name: "Мои моменты" }),
  ).toBeVisible();
  const background = await page
    .locator(".daily-sun")
    .evaluate((node) => getComputedStyle(node, "::before").backgroundImage);
  expect(background).toContain(new URL("assets/training/", page.url()).href);
  await expect(page.locator(".diary-list")).toContainText(
    "Сегодня нашёл время для спокойной прогулки.",
  );
  await page.locator(".deck-back").tap();
  await page.getByRole("button", { name: /Мои моменты/ }).tap();
  const entry = page.locator(".diary-list details").first();
  await entry.locator("summary").tap();
  await expect(entry).toContainText(
    "Сегодня нашёл время для спокойной прогулки.",
  );
});

test("quiet player supports voice, ambience, seeking, and returning to its card", async ({
  page,
}) => {
  await collection(page, "quiet");
  await info(page, ".moment-card[data-card]");
  await page.locator("[data-episode]:visible").first().tap();
  await expect(page.locator(".quiet-player")).toBeVisible();
  await page.locator("[data-voice]").tap();
  await expect(page.locator("[data-voice]")).toHaveAttribute(
    "aria-pressed",
    "false",
  );
  await page.locator("[data-bg]").tap();
  await expect(page.locator("[data-bg]")).toHaveAttribute(
    "aria-pressed",
    "false",
  );
  await page.locator('.quiet-player input[type="range"]').fill("20");
  await page.locator(".quiet-player [data-next]").tap();
  await expect(page.locator(".quiet-clock time")).not.toBeEmpty();
  await page.locator('.quiet-player [data-go="card"]').tap();
  await expect(page.locator(".card-guide")).toBeVisible();
});

test("course lessons, inventory, and discovery album remain reachable", async ({
  page,
}) => {
  await collection(page, "courses");
  await info(page, ".moment-card[data-card]");
  await page.locator("[data-start-card]").first().tap();
  await page.locator("[data-read]").first().tap();
  await page.locator('[data-lesson-stage="text"]').tap();
  await expect(
    page.getByRole("article", { name: "Текст урока" }),
  ).toBeVisible();
  await expect(page.locator("#screen")).toContainText(/Практика|Урок/);
  await page.locator(".back[data-course]").tap();
  await page.locator("[data-card]").first().tap();
  await page.locator("[data-guide-back]").tap();
  await page.locator('#tabs [data-go="courses"]').tap();
  await page.locator('.deck-switch [data-go="wardrobe"]').tap();
  await expect(page.locator(".inventory-art").first()).toBeVisible();
  await page.locator('#tabs [data-go="profile"]').tap();
  await page.locator('[data-go="album"]').first().tap();
  await expect(page.locator("#screen")).toContainText(/Альбом/);
});
