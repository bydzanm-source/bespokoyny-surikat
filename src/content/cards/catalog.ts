// Каталог карт коллекции (§11, §15.2)
// 7 уровней на каждую карту, рамки редкостей, аффирмации: Семя/Росток/Ствол/Цветок

import { CardDefinition, CardLevelDefinition } from '@shared/types';

const affirmationLevels: CardLevelDefinition[] = [
  { level: 1, image: 'moments/seed-1.webp', reactions: {}, unlocks: ['Аффирмация дня'] },
  { level: 2, image: 'moments/seed-2.webp', reactions: {}, unlocks: ['Новая фраза'] },
  { level: 3, image: 'moments/seed-3.webp', reactions: {}, unlocks: ['Фrase поддержки'] },
  { level: 4, image: 'moments/seed-4.webp', reactions: {}, unlocks: ['Фrase спокойствия'] },
  { level: 5, image: 'moments/seed-5.webp', reactions: {}, unlocks: ['Фrase уверенности'] },
  { level: 6, image: 'moments/seed-6.webp', reactions: {}, unlocks: ['Фrase отдыха'] },
  { level: 7, image: 'moments/seed-7.webp', reactions: {}, unlocks: ['Все фразы аффирмаций'] },
];

export const CARDS: CardDefinition[] = [
  {
    id: 'affirmation',
    label: 'Аффирмация дня',
    rarity: 'common',
    theme: 'affirmation',
    levels: affirmationLevels,
  },
  {
    id: 'treat',
    label: 'Кормление',
    rarity: 'common',
    theme: 'care',
    levels: Array.from({ length: 7 }, (_, i) => ({
      level: i + 1,
      image: `positive/treat-${i + 1}.webp`,
      reactions: {},
      unlocks: [`Реакция кормления ${i + 1}`],
    })),
  },
  {
    id: 'wash',
    label: 'Купание',
    rarity: 'common',
    theme: 'care',
    levels: Array.from({ length: 7 }, (_, i) => ({
      level: i + 1,
      image: `positive/wash-${i + 1}.webp`,
      reactions: {},
      unlocks: [`Реакция купания ${i + 1}`],
    })),
  },
  {
    id: 'music',
    label: 'Музыка',
    rarity: 'common',
    theme: 'care',
    levels: Array.from({ length: 7 }, (_, i) => ({
      level: i + 1,
      image: `positive/music-${i + 1}.webp`,
      reactions: {},
      unlocks: [`Реакция музыки ${i + 1}`],
    })),
  },
  {
    id: 'gratitude',
    label: 'Благодарность',
    rarity: 'rare',
    theme: 'gratitude',
    levels: Array.from({ length: 7 }, (_, i) => ({
      level: i + 1,
      image: `moments/flower-${i + 1}.webp`,
      reactions: {},
      unlocks: [`Фраза благодарности ${i + 1}`],
    })),
  },
  {
    id: 'postcard',
    label: 'Открытка',
    rarity: 'rare',
    theme: 'mail',
    levels: Array.from({ length: 7 }, (_, i) => ({
      level: i + 1,
      image: `moments/trunk-${i + 1}.webp`,
      reactions: {},
      unlocks: [`Открытка ${i + 1}`],
    })),
  },
  {
    id: 'lesson',
    label: 'Урок',
    rarity: 'epic',
    theme: 'practice',
    levels: Array.from({ length: 7 }, (_, i) => ({
      level: i + 1,
      image: `moments/trunk-${i + 1}.webp`,
      reactions: {},
      unlocks: [`Уровень урока ${i + 1}`],
    })),
  },
];

export const cardCatalog = new Map(CARDS.map((card) => [card.id, card]));

export function getCard(id: string): CardDefinition | undefined {
  return cardCatalog.get(id);
}

export function getCardLevel(card: CardDefinition, level: number): CardLevelDefinition | undefined {
  return card.levels.find((l) => l.level === level);
}
