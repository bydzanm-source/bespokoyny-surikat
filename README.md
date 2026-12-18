# Беспокойный Сурикат — новая архитектура

Игра запускается через React, TypeScript и Vite. Полный игровой процесс подключён через `src/features/runtime/GameRuntime.tsx` и `classic.html`. Перенос всех игровых экранов на новые компоненты ещё не завершён. Подробности в [отчёте восстановления](docs/recovery-2026-12-19.md).

## Требования

- Node.js ≥ 20.0.0
- npm ≥ 10.5.0

## Установка

```bash
cd /путь/к/bespokoyny-surikat
npm ci
```

Если зависимости отсутствуют, установите их:
```bash
npm install
```

## Запуск

```bash
# Локальный запуск с hot-reload
npm run dev

# Приложение будет доступно по адресу http://localhost:5173
```

## Проверки

```bash
# Проверка типов
npm run typecheck

# Линтер
npm run lint

# Unit-тесты
npm run test:unit

# Интеграционные тесты
npm run test:integration

# E2E-тесты (требуются браузеры Playwright)
npx playwright install
npm run test:e2e

# Визуальные тесты
npm run test:visual

# Полная проверка
npm run check

# Валидация контента
npm run validate:content
```

## Сборка

```bash
# Сборка для продакшена
npm run build

# Предпросмотр собранного приложения
npm run preview
```

## Структура проекта

```
src/
  app/          App.tsx, router.tsx, providers.tsx
  pages         CavePage, CollectionPage, ShopPage, ProfilePage, StoryPage, WelcomePage
  features/     cave, collection, chests, inventory, crafting, moments, courses, quiet, jokers, shop, profile, story, missions, expeditions, album, mail
  game/         model, rules, commands, selectors, state, ports
  rendering/    scenes, character, effects, bridge
  content/      cards, moments, courses, quiet, practices, items, characters, economy, story
  infrastructure/ storage, audio, assets
  shared/       ui, styles, types
tests/          integration, e2e, visual, fixtures
docs/           architecture.md, module-map.md, content-inventory.md, feature-parity.md, animation-guide.md, testing.md, decisions/
```

## Сохранение прогресса

Активная игра сохраняет профиль через прежний `game.js` в localStorage. Новые Zustand/IndexedDB-модули ещё не подключены к основному игровому потоку.

## Добавление контента

См. `docs/architecture.md` — примеры добавления карты, уровня, практики, облика, предмета, эффекта и нового раздела.

## Ограничения

- Полноценные аккаунты, облачная синхронизация, серверная база и реальный эквайринг не входят в первую версию (§5).
- Миграция старых тестовых профилей не требуется (§3).
- Реальные платежи не реализованы; границы подключения сервера предусмотрены (§18).

## Готовая версия для Mac и веба

`npm run build` создаёт самодостаточную папку `dist`. Её содержимое можно разместить в корне сайта или подпапке. Исходный `index.html` из корня репозитория не подходит для прямой публикации. GitHub Actions собирает и публикует `dist` автоматически.

На Mac запустите `Запустить.command`. В исходном проекте команда сначала собирает приложение. В готовой папке `dist` или поставке игры требуется Python 3 для локального сервера. Для проверки без открытия браузера используйте `zsh Запустить.command --no-browser`.
