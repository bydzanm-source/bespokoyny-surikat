# Инвентаризация контента «Беспокойный сурикат»

Источник: `/Users/mac/Documents/Codex/2026-12-14/g/outputs/play/`
Версия документа: 1.0

## 1. Исходные файлы (модули)

| Файл | Ответственность | Целевой модуль | Статус |
|---|---|---|---|
| `app.js` | Главный роутер, все экраны, состояние, навигация | `src/app/`, `src/pages/`, `src/game/state` | В переносе |
| `game.js` | Игровые данные, профиль, валюты, хотелки, крафт, предметы | `src/game/model`, `src/game/rules`, `src/content/items` | В переносе |
| `meerkat.js` | WebGL-риг суриката, скелет, анимации, облики | `src/rendering/character/` | В переносе |
| `scene.js` | Сцена пещеры, взаимодействие с предметами, opens | `src/rendering/scenes/`, `src/features/cave` | В переносе |
| `adventure.js` | Раскопки, сундуки, прогресс歩 | `src/features/expeditions`, `src/game/commands` | В переносе |
| `adventure_ui.js` | UI раскопок, счётчики, прогресс | `src/features/expeditions/ui` | В переносе |
| `cards.js` | Карточки коллекции, уровни, улучшение | `src/features/collection` | В переносе |
| `course-catalog.js` | Каталог курсов | `src/content/courses` | В переносе |
| `course-practices.js` | Упражнения курсов | `src/content/practices` | В переносе |
| `practice.js` | Практики, моменты | `src/features/moments` | В переносе |
| `practice-levels.js` | Уровни практик, реакции | `src/content/practices` | В переносе |
| `moments.js` | Момент дня, аффирмации | `src/features/moments` | В переносе |
| `quiet.js` | Тишина, звуки, сказки | `src/features/quiet` | В переносе |
| `jokers.js` | Джокеры | `src/features/jokers` | В переносе |
| `craft.js` | Крафт трёх предметов | `src/features/crafting`, `src/game/commands` | В переносе |
| `discoveries.js` | Открытия, альбом | `src/features/album` | В переносе |
| `story-book.js`, `story-ui.js` | Сюжет | `src/features/story` | В переносе |
| `mail.js` (postcard-studio) | Почта, открытки | `src/features/mail` | В переносе |
| `chest-collect.js`, `chest-wave.js`, `chest-drop.js` | Анимации сундуков | `src/rendering/effects` | В переносе |
| `effects.js` | Искры, частицы | `src/rendering/effects` | В переносе |

## 2. Контентные сущности

### Облики персонажа (11)
plain, astronomer, forester, meerkat, raincoat, heisenberg, golden, pushkarik, coach, hungry, devil

### Карты (коллекция)
- affirmation: Семя (обычный), Росток (редкий), Ствол (эпический), Цветок (легендарный)
- 9 тренажёров: pause, senses, kindness, small, breath, hike, kind, treat, wash, erase, pulse (всего 11 по practice-levels.js)
- Каждая карта: 7 уровней, облики, живые детали

### Предметы пещеры (инвентарь)
Кровати, коврики, картины, виды из окна, предметы на столе, полки, подвесы, подушки, растения, часы, снаряжение
Источники: `game.js` (catalog, wardrobeSlots, denItems, newItems, contractItems, setItems, coachItems, pushkarikItems, equipmentItems)

### Сундуки
Обычные, редкие, эпические, легендарные — через `chestTypes`

### Тренажёры (9 по ТЗ §15.3)
pause, senses, kindness, small, breath, hike, kind, treat, wash — 7 уровней каждый

### Курсы
alchemist, artist, astronaut, chef, detective, explorer, gardener, kind-habits, knight, ninja, professor, samurai, sleepy, small-pauses, spot-the-good, student, surfer, zombie — 7 уровней каждый

### Тишина (quiet)
dusk, forest, lake, moon, peace, serenity, stars — 7 фрагментов каждый

## 3. Экраны и разделы

5 основных разделов (нижняя навигация):
1. Лавка (dailyshop)
2. Коллекция (courses)
3. Пещерка (home)
4. Сюжет (story)
5. Профиль (profile)

Вложенные экраны: welcome, tutorial, chat, shop, wardrobe, card, read, practice, album, moment-diary, postcard-studio, dig, trail, missions, levels

## 4. Ресурсы (assets/)

- Изображения: `cave_*`, `course/*`, `quiet/*`, `training/*`, `positive/*`, `moments/*`, `joker/*`, `den_*`, `gear_*`, `shop_*`, `story_*`, `push_*`, `ui_*`, `wish_*`, `intro_*`
- Иконки: `icons/*.svg` (16 иконок + 5 навигационных)
- Шрифты: Jost, Nunito (woff2)
- Аудио: `chest_open.wav`, `wish_music.wav`, `quiet-audio.js` (звуки тишины)

## 5. Отсутствующие или неполные материалы

- `TS ТЗ.pages` — не найден в рабочей среде, отмечено как недоступный (§14.3)
- Видео материалы — не найдены
- Серверная часть — не требуется для первой версии (§5)

## 6. Количество элементов (до переноса)

| Категория | Количество |
|---|---|
| Исходные JS-файлы | ~70 |
| CSS-файлы | ~20 |
| Изображения ассетов | ~300+ |
| Иконки SVG | 21 |
| Шрифты | 2 |
| Аудио файлы | 2 |
| Облики персонажа | 11 |
| Карты коллекции | 11 |
| Уровней на карту | 7 |
| Тренажёров | 11 (в коде), 9 (по ТЗ) |
| Курсов | 18 |
| Уровней на курс | 7 |
| Предметов инвентаря | ~50 |

## 7. Статус инвентаризации

Все исходные файлы проинвентаризированы. Контент будет перенесён без изменений количества элементов. Описания, цены, вероятности и границы доступа сохраняются без изменений (§18).