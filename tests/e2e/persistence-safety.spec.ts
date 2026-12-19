import { test, expect, type Page } from "@playwright/test";

const profileKey = "meerkat-web-profile-v1";

async function enterRichGame(page: Page) {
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
  await expect(page.locator(".room")).toBeVisible();
}

async function prepareChestPurchase(page: Page) {
  await page.locator('#tabs [data-go="dailyshop"]').tap();
  await page.locator('[data-purchase-id="common"]').tap();
  await expect(page.locator("[data-confirm-purchase]")).toBeVisible();
}

async function wallet(page: Page) {
  return page.evaluate((key) => {
    const profile = JSON.parse(localStorage.getItem(key)!);
    return {
      crystals: profile.crystals,
      chests: profile.chestCounts.common ?? 0,
    };
  }, profileKey);
}

test("corrupt save displays a startup error and preserves the original raw data", async ({
  page,
}) => {
  const corrupt = "{broken-profile";
  await page.addInitScript(
    ({ key, value }) => localStorage.setItem(key, value),
    { key: profileKey, value: corrupt },
  );
  await page.goto("./");
  await expect(page.getByRole("alert")).toContainText(
    "Не удалось открыть игру",
  );
  await expect(page.getByRole("alert")).toContainText("Данные повреждены");
  expect(
    await page.evaluate((key) => localStorage.getItem(key), profileKey),
  ).toBe(corrupt);
});

test("a storage quota failure rolls the purchase back and reports failure", async ({
  page,
}) => {
  await enterRichGame(page);
  await prepareChestPurchase(page);
  const before = await wallet(page);
  await page.evaluate((key) => {
    const write = Storage.prototype.setItem;
    Storage.prototype.setItem = function (name: string, value: string) {
      if (name === key)
        throw new DOMException("Simulated full storage", "QuotaExceededError");
      return write.call(this, name, value);
    };
  }, profileKey);
  await page.locator("[data-confirm-purchase]").tap();
  await expect(page.locator("#dialog-title")).toHaveText(
    "Изменения не сохранены",
  );
  expect(await wallet(page)).toEqual(before);
  await page.locator("#dialog .dialog-actions button").tap();
  await expect(
    page.locator('[data-balance="crystals"]:visible').first(),
  ).toHaveText(String(before.crystals));
});

test("two queued confirmations of one purchase charge only once", async ({
  page,
}) => {
  await enterRichGame(page);
  await prepareChestPurchase(page);
  await page
    .locator("[data-confirm-purchase]")
    .evaluate((button: HTMLButtonElement) => {
      button.click();
      button.click();
    });
  await expect.poll(() => wallet(page)).toEqual({ crystals: 33, chests: 1 });
  await expect(page.locator("[data-reveal-chest]")).toBeVisible();
  await page.waitForTimeout(100);
  expect(await wallet(page)).toEqual({ crystals: 33, chests: 1 });
});

test("simultaneous purchases in two tabs retain both results with Web Locks", async ({
  page,
  context,
}) => {
  await enterRichGame(page);
  expect(await page.evaluate(() => Boolean(navigator.locks))).toBe(true);
  const second = await context.newPage();
  await enterRichGame(second);
  await Promise.all([prepareChestPurchase(page), prepareChestPurchase(second)]);
  await Promise.all([
    page
      .locator("[data-confirm-purchase]")
      .evaluate((button: HTMLButtonElement) => button.click()),
    second
      .locator("[data-confirm-purchase]")
      .evaluate((button: HTMLButtonElement) => button.click()),
  ]);
  await expect.poll(() => wallet(page)).toEqual({ crystals: 31, chests: 2 });
  expect(await wallet(second)).toEqual({ crystals: 31, chests: 2 });
  await second.close();
});

test("test crystal top-up reports a failed save without changing the wallet", async ({
  page,
}) => {
  await enterRichGame(page);
  await page.locator('[data-go="shop"][data-filter="crystals"]').first().tap();
  await page.locator("[data-crystal-info]").first().tap();
  const before = await wallet(page);
  await page.evaluate((key) => {
    const write = Storage.prototype.setItem;
    Storage.prototype.setItem = function (name: string, value: string) {
      if (name === key) throw new DOMException("Full", "QuotaExceededError");
      return write.call(this, name, value);
    };
  }, profileKey);
  await page.locator("[data-top-up]").tap();
  await expect(page.locator("#dialog-title")).toHaveText(
    "Изменения не сохранены",
  );
  expect(await wallet(page)).toEqual(before);
});

test("diary cover purchase rolls back on a failed save and can be retried", async ({
  page,
}) => {
  await enterRichGame(page);
  await page.locator('#tabs [data-go="courses"]').tap();
  await page.locator('[data-group="moments"]').first().tap();
  await page.locator('[data-go="moment-diary"]').first().tap();
  await page.locator("[data-cover]").tap();
  await expect(page.locator("[data-buy]")).toBeVisible();
  const before = await wallet(page);
  await page.evaluate((key) => {
    const write = Storage.prototype.setItem;
    Storage.prototype.setItem = function (name: string, value: string) {
      if (name === key) throw new DOMException("Full", "QuotaExceededError");
      return write.call(this, name, value);
    };
    Object.assign(window, {
      restoreProfileWrites: () => {
        Storage.prototype.setItem = write;
      },
    });
  }, profileKey);
  await page.locator("[data-buy]").tap();
  await expect(page.locator(".diary-cover [role=status]")).toContainText(
    "Изменения не сохранены",
  );
  expect(await wallet(page)).toEqual(before);
  await expect(page.locator(".diary-cover")).not.toHaveClass(/polar-night/);
  await page.evaluate(() =>
    (
      window as unknown as { restoreProfileWrites: () => void }
    ).restoreProfileWrites(),
  );
  await page.locator("[data-cover]").tap();
  await page.locator("[data-buy]").tap();
  await expect(page.locator(".diary-cover")).toHaveClass(/polar-night/);
  expect((await wallet(page)).crystals).toBe(before.crystals - 2);
});

test("a starting tab waits for the profile lock and refreshes the latest wallet", async ({
  page,
  context,
}) => {
  await enterRichGame(page);
  await page.evaluate(async () => {
    await new Promise<void>((ready) => {
      void navigator.locks.request(
        "bespokoyny-surikat-profile-write",
        () =>
          new Promise<void>((release) => {
            Object.assign(window, { releaseStartupLock: release });
            ready();
          }),
      );
    });
  });
  const second = await context.newPage();
  await second.addInitScript(() =>
    sessionStorage.setItem("meerkat-entered", "yes"),
  );
  await second.goto("./");
  await expect(second.locator(".room")).toHaveCount(0);
  await page.evaluate((key) => {
    const latest = JSON.parse(localStorage.getItem(key)!);
    latest.crystals = 33;
    localStorage.setItem(key, JSON.stringify(latest));
    (
      window as unknown as { releaseStartupLock: () => void }
    ).releaseStartupLock();
  }, profileKey);
  await expect(second.locator(".room")).toBeVisible();
  expect((await wallet(second)).crystals).toBe(33);
  await second.close();
});
