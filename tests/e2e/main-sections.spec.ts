import { test, expect } from "@playwright/test";

const profileKey = "meerkat-web-profile-v1";

test.beforeEach(async ({ page }) => {
  await page.addInitScript((key) => {
    sessionStorage.setItem("meerkat-entered", "yes");
    if (!localStorage.getItem(key)) {
      localStorage.setItem(
        key,
        JSON.stringify({ stars: 997, crystals: 35, level: 10 }),
      );
    }
  }, profileKey);
  await page.goto("./");
  await page.locator(".room").waitFor();
});

test("all main sections load without broken scripts or assets", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  const game = page;
  await expect(page.locator("iframe")).toHaveCount(0);
  if (process.env.PLAY_TEST_BUILD || process.env.PLAY_TEST_URL) {
    const missing = await page.request.get(
      "./assets/__missing_release_check__.webp",
    );
    expect(missing.status()).toBe(404);
  }
  for (const id of ["dailyshop", "courses", "story", "profile", "home"]) {
    await game.locator(`#tabs [data-go="${id}"]`).tap();
    await expect(game.locator(`#tabs [data-go="${id}"]`)).toHaveAttribute(
      "aria-current",
      "page",
    );
    await expect(game.locator("#screen")).not.toBeEmpty();
    await expect(
      game.locator('[data-balance="crystals"]:visible').first(),
    ).toBeVisible();
  }
  expect(errors).toEqual([]);
});

test("a purchased Pushkarik set is equipped and survives reload", async ({
  page,
}) => {
  const game = page;
  await game.locator('#tabs [data-go="dailyshop"]').tap();
  await game.locator(".promo-pushkarik").tap();
  await game.locator("#dialog .dialog-actions button").tap();
  await game.locator(".shop-collection").tap();
  await game.locator('[data-bundle-details="pushkarik"]').tap();
  await game.locator('[data-purchase-id="pushkarik"]').tap();
  await game.locator("[data-confirm-purchase]").tap();
  await game.locator('[data-equip-bundle="pushkarik"]').tap();
  await expect(game.locator('.room [data-outfit="pushkarik"]')).toBeVisible();
  await page.reload();
  await expect(game.locator('.room [data-outfit="pushkarik"]')).toBeVisible();
  const profile = await page.evaluate(
    (key) => JSON.parse(localStorage.getItem(key)!),
    profileKey,
  );
  expect(profile.crystals).toBe(26);
  expect([profile.desk, profile.shelf, profile.picture]).toEqual([
    "pushcontract",
    "pushcase",
    "pushticker",
  ]);
});

test("multiple chests open and collecting does not duplicate their rewards", async ({
  page,
}) => {
  const game = page;
  await game.locator('#tabs [data-go="dailyshop"]').tap();
  await game.locator('[data-purchase-id="common"]').tap();
  await game.locator("#chest-quantity").fill("3");
  await game.locator("[data-confirm-purchase]").tap();
  await game.locator('[data-open-count="3"]').tap();
  await expect(
    game.locator('.chest-batch [data-chest-stage="summary"]'),
  ).toBeVisible();
  await expect(game.locator(".is-waving")).toHaveCount(0, { timeout: 30000 });
  const before = await page.evaluate(
    (key) => JSON.parse(localStorage.getItem(key)!),
    profileKey,
  );
  expect(before.chestCounts.common).toBe(0);
  expect(before.stars).toBe(997 + 3 * 25);
  expect(before.crystals).toBe(29);
  await game.locator(".chest-controls .chest-action").tap();
  await expect(game.locator("dialog[open]")).toHaveCount(0);
  await page.reload();
  await expect(game.locator('#tabs [data-go="dailyshop"]')).toHaveAttribute(
    "aria-current",
    "page",
  );
  const after = await page.evaluate(
    (key) => JSON.parse(localStorage.getItem(key)!),
    profileKey,
  );
  expect(after.stars).toBe(before.stars);
  expect(after.chestCounts.common).toBe(0);
});
