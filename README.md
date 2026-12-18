# Беспокойный Сурикат — новая архитектура

Игра «Беспокойный сурикат» — модульная переработка на React, TypeScript и Vite.

## Требования

- Node.js ≥ 20.0.0
- npm ≥ 10.5.0

## Установка

```bash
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

Прогресс сохраняется в IndexedDB (`src/infrastructure/storage/`). Схема имеет версию и валидируется при чтении (§13).

## Добавление контента

См. `docs/architecture.md` — примеры добавления карты, уровня, практики, облика, предмета, эффекта и нового раздела.

## Ограничения

- Полноценные аккаунты, облачная синхронизация, серверная база и реальный эквайринг не входят в первую версию (§5).
- При первом входе на том же домене распознанный локальный профиль старой игры импортируется в IndexedDB. Исходная запись не удаляется.
- Чат временно отключён. Обычные покупки в лавке работают за игровую валюту; торговые ротации, наборы и полный паритет игровых разделов ещё не приняты.
- Реальные платежи не реализованы; границы подключения сервера предусмотрены (§18).
