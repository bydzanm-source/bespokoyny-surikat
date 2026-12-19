# Карта действующих модулей

| Путь | Назначение |
|---|---|
| `src/app/GameApplication.tsx` | React-оболочка, события, обработка ошибок сохранения |
| `src/app/session/` | `GameSession`, контракты, навигация, события |
| `src/game/player.ts` | Профиль, экономика, каталоги предметов, загрузка и сохранение |
| `src/game/profile-store.ts` | localStorage, очередь действий, Web Locks, ошибки записи |
| `src/game/types.ts` | Общие строгие типы |
| `src/features/cave/` | Пещера и взаимодействия |
| `src/features/collection/` | Коллекция, инфо, семь уровней, улучшения, индикаторы |
| `src/features/adventure/` | Сундуки, хотелки, уровневые награды и раскопки |
| `src/features/inventory/` | Инвентарь, крафт, применение вещей |
| `src/features/moments/` | Момент дня, аффирмации, позитивная психология, тренажёры, дневник |
| `src/features/courses/`, `quiet/`, `jokers/` | Интерфейсы соответствующих коллекций |
| `src/features/shop/` | Лавка, наборы, профиль и почта |
| `src/features/rewards/` | Представление и получение наград |
| `src/features/story/` | Сюжет и маршруты альбома |
| `src/features/album/`, `postcards/`, `notes/` | Медали и кубок, открытки, IndexedDB записей и медиа |
| `src/content/` | Курсы, фразы, задания, тишина, сюжет и открытия |
| `src/rendering/character/`, `cave/`, `cards/`, `story/` | Персонаж и живые сцены |
| `src/rendering/rewards/`, `shared/` | Эффекты наград и общие графические функции |
| `src/shared/ui/markup.tsx` | Преобразование сохранённых шаблонов в React-элементы |
| `src/styles/` | Стили и визуальная оболочка |

Точная карта каждого перенесённого файла: [module-paths.json](module-paths.json). Контент не зависит от React; runtime-граф импортов проверяется `npm run check:boundaries`. Проверка не вводит вымышленных публичных API или полного запрета взаимодействия соседних feature-модулей.
