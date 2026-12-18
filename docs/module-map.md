# Карта модулей «Беспокойный сурикат»

| Модуль | Ответственность | Публичный API |
|---|---|---|
| `features/cave` | Комната, размещение вещей, взаимодействие с предметами | `equipItem`, `useCaveInteractions` |
| `features/collection` | Карты коллекции, 7 уровней, улучшение | `useCollection`, `upgradeCard` |
| `features/chests` | Покупка и открытие сундуков, массовое открытие | `buyChest`, `openChest` |
| `features/inventory` | Количество предметов, экипировка | `useInventory`, `equipItem` |
| `features/crafting` | Крафт трёх предметов | `craftItem` |
| `features/moments` | Момент дня, аффирмации, тренажёры, дневник | `usePractices`, `completePractice` |
| `features/courses` | Курсы, занятия, доступ | `useCourses` |
| `features/quiet` | Звуки, покой, сказки на ночь | `useQuiet` |
| `features/jokers` | Джокеры, улучшение, применение | `useJokers` |
| `features/shop` | Каталоги, предложения, наборы | `useShop`, `purchaseItem` |
| `features/profile` | Профиль, настройки, экспорт/импорт | `useProfile`, `exportProfile`, `importProfile` |
| `features/story` | Сюжетные экраны и сцены | `useStory` |
| `features/mail` | Почта, открытки, вложения | `useMail` |
| `features/missions` | Хотелки, ежедневные цели, награды | `useMissions`, `claimReward` |
| `features/expeditions` | Раскопки | `useExpeditions` |
| `features/album` | Открытия, открытки, медали, кубок | `useAlbum` |
| `game/model` | Типы данных, схема профиля | Типы из `@shared/types` |
| `game/rules` | Правила экономики и прогрессии | `calculateUpgradeCost`, `canUpgradeCard` |
| `game/commands` | Прикладные команды (покупка, крафт, улучшение…) | Все функции `command*` |
| `game/state` | Zustand хранилище, селекторы | `useGameStore`, селекторы `select*` |
| `game/ports` | Контракты хранения, время, случайность | `storage`, `audio` |
| `rendering/scenes` | Адаптер сцены пещеры, жизненный цикл | `mountScene`, `unmountScene` |
| `rendering/character` | Скелет, облик, анимации суриката | `mountMeerkat`, `animateMeerkat` |
| `rendering/effects` | Эффекты сундуков, крафта, улучшения | `sparkle`, `collectLoot` |
| `rendering/bridge` | Контракт между React и Canvas/WebGL | `SceneAdapter` |
| `infrastructure/storage` | IndexedDB хранение | `storage.save`, `storage.load` |
| `infrastructure/audio` | Аудио, музыка, звуковые эффекты | `audio` |
| `shared/ui` | Общие компоненты UI | `GameButton`, `CurrencyCounter`, `RarityFrame` |
| `shared/styles` | Общие CSS переменные | CSS переменные темы |
| `shared/types` | Типизированные контракты | Все типы из `@shared/types` |

## Правила импорта

- `game/model` ← `shared/types` только
- `content/*` ← никаких импортов из `features/` или `pages/`
- `features/*` ← `game/commands`, `game/state`, `content/*`, `shared/*`
- `rendering/*` ← `content/*`, `shared/*` (не владеет состоянием)
