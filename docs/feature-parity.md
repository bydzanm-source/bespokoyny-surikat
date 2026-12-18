# Таблица функционального паритета «Беспокойный сурикат»

Источник: текущий проект `outputs/play/` → новая архитектура `src/`
Версия документа: 1.0

## 1. Общая оболочка (§15.1)

| Возможность | Исходный файл | Целевой модуль | Статус |
|---|---|---|---|
| Пять нижних разделов (лавка, коллекция, пещера, сюжет, профиль) | `app.js` routes | `src/app/router.tsx`, `src/pages/` | Планируется |
| Название вкладки только у активного раздела | `app.js` | `src/shared/ui/BottomNavigation.tsx` | Планируется |
| Уровень и счётчики валют на каждой странице | `app.js` HUD | `src/shared/ui/CurrencyCounter.tsx` | Планируется |
| Почта справа вверху | `app.js` | `src/features/mail/` | Планируется |
| Кнопка «ХОТЕЛКИ» и переход к упражнениям | `app.js` missionPage | `src/features/missions/` | Планируется |
| Нажатие на уровень → шкала с сундуками | `app.js` level-meter | `src/features/collection/` | Планируется |
| Прокрутка, меню, окна не блокируют клики | `app.css` | `src/shared/styles/` | Планируется |

## 2. Карты и коллекция (§15.2)

| Возможность | Исходный файл | Целевой модуль | Статус |
|---|---|---|---|
| Рамки редкостей, цвета, интенсивность | `cards.js`, `app.css` | `src/shared/ui/RarityFrame.tsx` | Планируется |
| Семя/Росток/Ствол/Цветок для аффирмаций | `cards.js` | `src/content/cards/` | Планируется |
| Уровень на каждой карте, 7 уровней | `cards.js` | `src/features/collection/` | Планируется |
| Карта и действия в общей рамке | `cards.js` | `src/features/collection/ui/CardDetails.tsx` | Планируется |
| Кнопка улучшения зелёная при выполнении условий | `cards.js` | `src/features/collection/ui/UpgradeDialog.tsx` | Планируется |
| Инфо на отдельном экране, по умолчанию выбран | `cards.js` | `src/features/collection/ui/CardDetails.tsx` | Планируется |
| 8 элементов сетки 2×4 (инфо + уровни 1–7) | `cards.js` | `src/features/collection/` | Планируется |
| Выбор уровня меняет большой облик с переходом | `cards.js` | `src/features/collection/` | Планируется |
| Улучшение: окно с текущим/следующим уровнем | `cards.js` | `src/features/collection/ui/UpgradeDialog.tsx` | Планируется |
| Эффекты поглощения копий, звёзд, уровня | `upgrade-effects.js` | `src/rendering/effects` | Планируется |
| Получённая карта подсвечивается при открытии | `cards.js` | `src/features/collection/` | Планируется |
| Новые фразы и задания помечаются | `cards.js` | `src/features/collection/` | Планируется |

## 3. Моменты и тренажёры (§15.3)

| Возможность | Исходный файл | Целевой модуль | Статус |
|---|---|---|---|
| Блоки: Момент дня, Аффирмации, Позитивная психология, Тренажёры | `moments.js`, `practice.js` | `src/features/moments/` | Планируется |
| «Мои моменты», избранные фразы | `moment-favorites.js` | `src/features/moments/` | Планируется |
| 9 тренажёров, 7 уровней, реакции суриката | `practice-levels.js` | `src/content/practices/` | Планируется |
| Прогресс по 7 уровням на карточках | `practice.js` | `src/features/moments/` | Планируется |
| Сохранение завершения, награды, отметки | `practice-completion.js` | `src/features/moments/` | Планируется |
| Избранное в аффирмациях внизу | `moment-favorites.js` | `src/features/moments/` | Планируется |
| Открытки, запечатывание конверта, перелёт в альбом | `postcard-studio.js` | `src/features/mail/` | Планируется |
| 9 медалей, общий прогресс, кубок | `practice-medals.js`, `practice-trophy.js` | `src/features/album/` | Планируется |

## 4. Курсы, тишина и джокеры (§15.4)

| Возможность | Исходный файл | Целевой модуль | Статус |
|---|---|---|---|
| Весь каталог курсов, 7 уровней | `course-catalog.js` | `src/content/courses/` | Планируется |
| Задания, живые изображения, переходы | `course-*` | `src/content/courses/`, `src/features/courses/` | Планируется |
| Тишина: звуки и покой, затем сказки | `quiet.js`, `quiet-audio.js` | `src/features/quiet/` | Планируется |
| Анимации улучшения и использования джокеров | `jokers.js`, `joker-fx.js` | `src/features/jokers/` | Планируется |

## 5. Сундуки и награды (§15.5)

| Возможность | Исходный файл | Целевой модуль | Статус |
|---|---|---|---|
| Покупка сундуков количеством и стрелки | `adventure.js` | `src/features/chests/` | Планируется |
| Открытие всех сундуков одного качества | `adventure.js` | `src/features/chests/` | Планируется |
| Массовое появление, волна открытий, общий список | `chest-collect.js` | `src/rendering/effects`, `src/features/chests/` | Планируется |
| Рамки редкостей, легендарный эффект | `chests.css` | `src/shared/ui/RarityFrame.tsx` | Планируется |
| Карты летят в коллекцию, предметы в инвентарь | `chest-collect.js` | `src/features/chests/` | Планируется |
| Индикаторы нового, эффект первого просмотра | `discoveries.js` | `src/features/album/` | Планируется |
| Безопасный пропуск длительной последовательности | `chest-collect.js` | `src/features/chests/` | Планируется |

## 6. Инвентарь, крафт и пещера (§15.6)

| Возможность | Исходный файл | Целевой модуль | Статус |
|---|---|---|---|
| Крафт трёх предметов в один höheren уровня | `craft.js` | `src/features/crafting/` | Планируется |
| «Готово» → предмет в инвентарь | `craft.js` | `src/features/crafting/` | Планируется |
| «Использовать» → установить в пещере | `craft.js`, `scene.js` | `src/features/inventory/`, `src/features/cave/` | Планируется |
| Взаимодействия с предметами, тройные нажатия | `scene.js` | `src/features/cave/` | Планируется |
| Фонарь покачивается и мерцает | `scene.js`, `cave-light.js` | `src/rendering/scenes/` | Планируется |
| Окно: метеорный дождь | `scene.js`, `discoveries.js` | `src/rendering/scenes/` | Планируется |
| Реакции кошки, телескопа, вещей | `scene.js` | `src/features/cave/` | Планируется |
| Новые результаты раскопок | `adventure.js` | `src/features/expeditions/` | Планируется |
| Все облики и наборы, Гайзенберг, Пушкарик | `game.js` | `src/content/items/`, `src/content/characters/` | Планируется |
| Набор Пушкарика: договор, портфель, табло TTS | `game.js`, `pushkarik-show.js` | `src/content/items/`, `src/rendering/character/` | Планируется |
| Сцена лавки: договор, очки, два пальца, монеты | `pushkarik-show.js` | `src/features/shop/` | Планируется |

## 7. Сюжет (§15.7)

| Возможность | Исходный файл | Целевой модуль | Статус |
|---|---|---|---|
| Существующий сюжет без переписывания | `story-book.js`, `story-ui.js` | `src/features/story/` | Планируется |
| Мерцание фонаря, звёзд, покачивание веток | `story-motion.js`, `cave-light.js` | `src/rendering/scenes/` | Планируется |
| Моргание и выглядывание суриката | `meerkat.js` | `src/rendering/character/` | Планируется |

## 8. Рендеринг и анимации (§17)

| Возможность | Исходный файл | Целевой модуль | Статус |
|---|---|---|---|
| Canvas/WebGL через адаптер | `meerkat.js`, `scene.js` | `src/rendering/bridge/` | Планируется |
| Жизненный цикл сцены, освобождение ресурсов | — | `src/rendering/bridge/` | Планируется |
| Скелет, параметры облика, набор движений | `meerkat.js` | `src/rendering/character/` | Планируется |
| Состояния: покой, ходьба, поворот, остановка, приседание | `meerkat.js` | `src/rendering/character/` | Планируется |
| Контакт стопы с полом, скорость и шаг | `meerkat.js` | `src/rendering/character/` | Планируется |
| Исключение переломов коленей, локтей, растяжения одежды | `meerkat.js` | `src/rendering/character/` | Планируется |
| Портфель Пушкарика: рукав, локоть, кисть, договор | `pushkarik-show.js` | `src/rendering/character/` | Планируется |
| Мимика и моргание независимо от походки | `meerkat.js` | `src/rendering/character/` | Планируется |
| prefers-reduced-motion, выключение звука, приостановка сцен | — | `src/rendering/`, `src/infrastructure/audio/` | Планируется |

## 9. Сохранение и прогресс (§13, §25)

| Возможность | Исходный файл | Целевой модуль | Статус |
|---|---|---|---|
| Сохранение между перезагрузками | `game.js` localStorage | `src/infrastructure/storage/` IndexedDB | Планируется |
| Валидация схемы при чтении | `game.js` loadProfile | `src/infrastructure/storage/` | Планируется |
| Повреждение сохранения обработка явно | `game.js` | `src/infrastructure/storage/` | Планируется |

## 10. Статус паритета

Все разделы ТЗ §15 сопоставлены с целевыми модулями. Перенос выполняется без изменения экономики, цен, вероятностей и сюжета (§18).