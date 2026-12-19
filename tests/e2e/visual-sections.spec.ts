import { test, expect } from "@playwright/test";

test.use({ viewport: { width: 320, height: 568 }, reducedMotion: "reduce" });

test("small mobile screen remains usable through every tab", async ({
  page,
}, testInfo) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("response", (response) => {
    if (response.status() >= 400)
      errors.push(`${response.status()} ${response.url()}`);
  });
  await page.addInitScript(() =>
    sessionStorage.setItem("meerkat-entered", "yes"),
  );
  await page.goto("./");
  const game = page;
  await game.locator(".room").waitFor();
  for (const id of ["home", "dailyshop", "courses", "story", "profile"]) {
    await game.locator(`#tabs [data-go="${id}"]`).tap();
    await expect(game.locator("#tabs")).toBeVisible();
    const dimensions = await game.locator("#screen").evaluate((screen) => {
      screen.scrollTop = screen.scrollHeight;
      return {
        width: screen.clientWidth,
        contentWidth: screen.scrollWidth,
        scroll: screen.scrollTop,
      };
    });
    expect(dimensions.contentWidth).toBeLessThanOrEqual(dimensions.width + 1);
    await testInfo.attach(id, {
      body: await page.screenshot(),
      contentType: "image/png",
    });
  }
  expect(errors).toEqual([]);
});
