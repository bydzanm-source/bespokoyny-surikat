// Каталог сундуков (§15.5)
// Качество, пул наград, цена

import { ChestDefinition } from '@shared/types';

export const CHESTS: ChestDefinition[] = [
  {
    id: 'chest_wood',
    title: 'Деревянный сундук',
    rarity: 'common',
    price: { currency: 'stars', amount: 10 },
    pool: [
      { itemId: 'figurine', weight: 40, minQuantity: 1, maxQuantity: 1 },
      { itemId: 'bell', weight: 30, minQuantity: 1, maxQuantity: 1 },
      { itemId: 'pillow', weight: 20, minQuantity: 1, maxQuantity: 1 },
      { itemId: 'stars', weight: 10, minQuantity: 50, maxQuantity: 100 },
    ],
  },
  {
    id: 'chest_moon',
    title: 'Лунный сундук',
    rarity: 'rare',
    price: { currency: 'crystals', amount: 2 },
    pool: [
      { itemId: 'musicbox', weight: 40, minQuantity: 1, maxQuantity: 1 },
      { itemId: 'crescent', weight: 30, minQuantity: 1, maxQuantity: 1 },
      { itemId: 'oakclock', weight: 20, minQuantity: 1, maxQuantity: 1 },
      { itemId: 'crystals', weight: 10, minQuantity: 1, maxQuantity: 3 },
    ],
  },
  {
    id: 'chest_crystal',
    title: 'Кристальный сундук',
    rarity: 'epic',
    price: { currency: 'crystals', amount: 4 },
    pool: [
      { itemId: 'globe', weight: 40, minQuantity: 1, maxQuantity: 1 },
      { itemId: 'bonsai', weight: 30, minQuantity: 1, maxQuantity: 1 },
      { itemId: 'astroclock', weight: 20, minQuantity: 1, maxQuantity: 1 },
      { itemId: 'crystals', weight: 10, minQuantity: 3, maxQuantity: 5 },
    ],
  },
  {
    id: 'chest_legendary',
    title: 'Легендарный сундук',
    rarity: 'legendary',
    price: { currency: 'crystals', amount: 7 },
    pool: [
      { itemId: 'pushcase', weight: 30, minQuantity: 1, maxQuantity: 1 },
      { itemId: 'labpillow', weight: 30, minQuantity: 1, maxQuantity: 1 },
      { itemId: 'coachkit', weight: 20, minQuantity: 1, maxQuantity: 1 },
      { itemId: 'crystals', weight: 20, minQuantity: 5, maxQuantity: 10 },
    ],
  },
];

export const chestCatalog = new Map(CHESTS.map((chest) => [chest.id, chest]));

export function getChest(id: string): ChestDefinition | undefined {
  return chestCatalog.get(id);
}
