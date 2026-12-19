import { test, expect, type Page } from "@playwright/test";

const profileKey = "meerkat-web-profile-v1";

async function start(page: Page, profile: Record<string, unknown>) {
  await page.addInitScript(
    ({ key, profile }) => {
      sessionStorage.setItem("meerkat-entered", "yes");
      if (!localStorage.getItem(key)) {
        localStorage.setItem(key, JSON.stringify(profile));
      }
    },
    { key: profileKey, profile },
  );
  await page.goto("./");
  await expect(page.locator(".room")).toBeVisible();
  const close = page.locator(".companion-close");
  if (await close.isVisible()) await close.tap();
}

async function saved(page: Page) {
  return page.evaluate(
    (key) => JSON.parse(localStorage.getItem(key)!),
    profileKey,
  );
}

async function inventory(page: Page) {
  await page.locator('#tabs [data-go="courses"]').tap();
  await page.locator('.deck-switch [data-go="wardrobe"]').tap();
}

test("upgrade spends four copies and stars once and returns the new level to collection", async ({
  page,
}) => {
  await start(page, {
    stars: 1000,
    level: 10,
    cardLevels: { seed: 1 },
    cardPieces: { seed: 6 },
  });
  await page.locator('#tabs [data-go="courses"]').tap();
  await page.locator('.deck-groups [data-group="moments"]').tap();
  await page.locator('.moment-card[data-card="seed"]').tap();
  await page.locator('[data-moment-tab="upgrade"]').tap();
  const upgrade = page.locator('[data-upgrade="1"]');
  await expect(upgrade).toBeEnabled();
  await expect(upgrade).toContainText("100");
  await upgrade.tap();
  await expect(page.locator(".upgrade-result")).toContainText("Ур. 2");
  const after = await saved(page);
  expect(after.stars).toBe(900);
  expect(after.cardLevels.seed).toBe(2);
  expect(after.cardPieces.seed).toBe(2);
  await page.locator("[data-guide-back]").tap();
  const card = page.locator('.moment-card[data-card="seed"]');
  await expect(card.locator(".moment-level")).toHaveText("Ур. 2");
  await expect(card).toContainText("2 / 4");
  await page.reload();
  expect((await saved(page)).cardLevels.seed).toBe(2);
  expect((await saved(page)).stars).toBe(900);
});

test("craft merges three copies and Done delivers exactly one item to inventory", async ({
  page,
}) => {
  await start(page, { stars: 1000, level: 10, inventory: { mint: 3 } });
  await inventory(page);
  const before = await saved(page);
  await page.locator("[data-open-contract]").tap();
  for (let index = 0; index < 3; index++) {
    await page.locator(`[data-contract-slot="${index}"]`).tap();
    await page.locator('[data-material="mint"]').tap();
  }
  await expect(page.locator("[data-craft-submit]")).toBeEnabled();
  await page.locator("[data-craft-submit]").tap();
  const done = page.locator("[data-take-craft]");
  await expect(done).toBeVisible();
  const id = (await done.getAttribute("data-take-craft"))!;
  const expected = (before.inventory[id] || 0) + 1;
  await done.tap();
  await expect(page.locator("dialog[open]")).toHaveCount(0);
  const cell = page.locator(`[data-inventory-item="${id}"]`);
  await expect(cell.locator(".inventory-qty")).toHaveText(`×${expected}`);
  const after = await saved(page);
  expect(after.inventory.mint || 0).toBe(0);
  expect(after.inventory[id]).toBe(expected);
  await page.reload();
  await expect(
    page.locator(`[data-inventory-item="${id}"] .inventory-qty`),
  ).toHaveText(`×${expected}`);
  expect((await saved(page)).inventory[id]).toBe(expected);
});

test("a crafted item can be installed in its cave slot", async ({ page }) => {
  await start(page, { stars: 1000, level: 10, inventory: { mint: 3 } });
  await inventory(page);
  await page.locator("[data-open-contract]").tap();
  for (let index = 0; index < 3; index++) {
    await page.locator(`[data-contract-slot="${index}"]`).tap();
    await page.locator('[data-material="mint"]').tap();
  }
  await page.locator("[data-craft-submit]").tap();
  const use = page.locator(".forge-result [data-use-item]");
  await expect(use).toBeVisible();
  const id = (await use.getAttribute("data-use-item"))!;
  const slot = (await use.getAttribute("data-item-slot"))!;
  await use.tap();
  await expect(page.locator(".room")).toBeVisible();
  expect((await saved(page))[slot]).toBe(id);
  await page.reload();
  await expect(page.locator(".room")).toBeVisible();
  expect((await saved(page))[slot]).toBe(id);
});

test("normal-motion Pushkarik rig, lantern and shop deal keep rendering without script errors", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await start(page, {
    crystals: 35,
    level: 10,
    outfit: "pushkarik",
    pushkarikPurchased: true,
    inventory: { pushkarik: 1, pushcase: 1, pushcontract: 1, pushticker: 1 },
    desk: "pushcontract",
    shelf: "pushcase",
    picture: "pushticker",
  });
  await expect(
    page.locator('.room [data-outfit="pushkarik"].rig-ready'),
  ).toBeVisible();
  const light = page.locator(".cave-light");
  const before = await light.evaluate((node) =>
    (node as HTMLCanvasElement).toDataURL(),
  );
  await page
    .locator('[data-furnishing="lantern"]')
    .first()
    .evaluate((node) => (node as HTMLElement).click());
  await expect
    .poll(() =>
      light.evaluate((node) => (node as HTMLCanvasElement).toDataURL()),
    )
    .not.toBe(before);
  await page.locator('#tabs [data-go="dailyshop"]').tap();
  const stage = page.locator(".deal-stage");
  await expect(stage).toBeVisible();
  const frames = new Set<string>();
  for (let index = 0; index < 4; index++) {
    frames.add(
      await stage.evaluate((node) => (node as HTMLCanvasElement).toDataURL()),
    );
    await page.waitForTimeout(650);
  }
  expect(frames.size).toBeGreaterThanOrEqual(3);
  expect(errors).toEqual([]);
});
