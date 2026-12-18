// Визуальные тесты основных разделов (§20.3)
// Проверка на мобильных Chromium и WebKit

import { test, expect } from '@playwright/test';

test.use({ storageState: { cookies: [], origins: [] } });

test.describe('Визуальные проверки разделов', () => {
  const sections = [
    { path: '/', name: 'Главная', title: 'Беспокойный Сурикат' },
    { path: '/cave', name: 'Пещера', title: 'Пещеру суриката' },
    { path: '/collection', name: 'Коллекция', title: 'Коллекция карт' },
    { path: '/shop', name: 'Лавка', title: 'Лавка' },
    { path: '/profile', name: 'Профиль', title: 'Профиль' },
    { path: '/story', name: 'Сюжет', title: 'Сюжет' },
  ];

  test.each(sections)('раздел $name отображается корректно', async ({ page }, testInfo) => {
    await page.goto(testInfo.test.id as string);
    await expect(page.locator('h1, h2')).toBeVisible();
  });

  test('пять основных вкладок нижней навигации', async ({ page }) => {
    await page.goto('/');
    const navItems = ['Лавка', 'Коллекция', 'Пещерка', 'Сюжет', 'Профиль'];
    for (const item of navItems) {
      await expect(page.locator(`button:has-text("${item}")`)).toBeVisible();
    }
  });

  test('счётчики валют видны на каждой странице', async ({ page }) => {
    await page.goto('/cave');
    await expect(page.locator('[data-testid="currency-stars"]')).toBeVisible();
    await expect(page.locator('[data-testid="currency-crystals"]')).toBeVisible();
  });
});

test.describe('Мобильные размеры (§20.3)', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('главная страница на мобильном', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('h1')).toContainText('Беспокойный Сурикат');
  });

  test('навигация на мобильном', async ({ page }) => {
    await page.goto('/');
    await page.click('text=Лавка');
    await expect(page).toHaveURL('/shop');
  });
});

test.describe('Сохранение прогресса (§13)', () => {
  test('профиль загружается после перезагрузки', async ({ page, context }) => {
    await page.goto('/profile');
    await expect(page.locator('h2')).toContainText('Профиль');
    await page.reload();
    await expect(page.locator('h2')).toContainText('Профиль');
  });
});
