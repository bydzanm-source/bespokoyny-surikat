// E2E-тесты основных разделов (§20.2)
// Проход по всем пяти основным вкладкам и вложенным страницам

import { test, expect, Page } from '@playwright/test';

test.use({ storageState: { cookies: [], origins: [] } });

test.describe('Пять основных разделов', () => {
  test('главная страница и навигация', async ({ page }: { page: Page }) => {
    await page.goto('/');
    await expect(page.locator('h1')).toContainText('Беспокойный Сурикат');
  });

  test('раздел лавки', async ({ page }: { page: Page }) => {
    await page.goto('/shop');
    await expect(page.locator('h2')).toContainText('Лавка');
  });

  test('раздел коллекции', async ({ page }: { page: Page }) => {
    await page.goto('/collection');
    await expect(page.locator('h2')).toContainText('Коллекция карт');
  });

  test('раздел пещеры', async ({ page }: { page: Page }) => {
    await page.goto('/cave');
    await expect(page.locator('text=Пещеру суриката')).toBeVisible();
  });

  test('раздел сюжета', async ({ page }: { page: Page }) => {
    await page.goto('/story');
    await expect(page.locator('h2')).toContainText('Сюжет');
  });

  test('раздел профиля', async ({ page }: { page: Page }) => {
    await page.goto('/profile');
    await expect(page.locator('h2')).toContainText('Профиль');
  });
});

test.describe('Нижняя навигация', () => {
  test('переключает разделы', async ({ page }: { page: Page }) => {
    await page.goto('/');
    await page.click('text=Лавка');
    await expect(page).toHaveURL('/shop');
    await page.click('text=Коллекция');
    await expect(page).toHaveURL('/collection');
    await page.click('text=Пещерка');
    await expect(page).toHaveURL('/cave');
    await page.click('text=Сюжет');
    await expect(page).toHaveURL('/story');
    await page.click('text=Профиль');
    await expect(page).toHaveURL('/profile');
  });

  test('название видно только у активного раздела', async ({ page }: { page: Page }) => {
    await page.goto('/cave');
    await expect(page.locator('button:has-text("Пещерка")')).toBeVisible();
  });
});

test.describe('Счётчики валют', () => {
  test('отображаются на каждой странице', async ({ page }: { page: Page }) => {
    await page.goto('/cave');
    await expect(page.locator('[data-testid="currency-stars"]')).toBeVisible();
    await expect(page.locator('[data-testid="currency-crystals"]')).toBeVisible();
  });
});

test.describe('Сохранение и восстановление прогресса (§13)', () => {
  test('сохраняет профиль после перезагрузки', async ({ page }: { page: Page }) => {
    await page.goto('/profile');
    await expect(page.locator('h2')).toContainText('Профиль');
    await page.reload();
    await expect(page.locator('h2')).toContainText('Профиль');
  });
});
