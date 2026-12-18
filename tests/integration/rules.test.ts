// Unit-тесты игровых правил (§20.1)
// Проверяются без браузера и графического движка

import { describe, it, expect } from 'vitest';
import { calculateUpgradeCost, canUpgradeCard, canCraftItem } from '@game/rules';
import { itemCatalog } from '@content/items/catalog';
import { cardCatalog } from '@content/cards/catalog';
import { createDefaultProfile } from '@game/model';

describe('calculateUpgradeCost', () => {
  it('возвращает 100 звёзд за каждый текущий уровень', () => {
    const card = cardCatalog.get('affirmation')!;
    expect(calculateUpgradeCost(card, 1)).toBe(100);
    expect(calculateUpgradeCost(card, 3)).toBe(300);
    expect(calculateUpgradeCost(card, 7)).toBe(700);
  });
});

describe('canUpgradeCard', () => {
  it('разрешает улучшение при выполнении всех условий', () => {
    const profile = createDefaultProfile();
    profile.wallet.stars = 500;
    profile.cardPieces = { affirmation: 5 };
    profile.playerCards = [{ cardId: 'affirmation', level: 1, copies: 5, completed: false }];
    const result = canUpgradeCard(profile, 'affirmation', cardCatalog);
    expect(result.can).toBe(true);
  });

  it('запрещает при максимальном уровне', () => {
    const profile = createDefaultProfile();
    profile.wallet.stars = 1000;
    profile.cardPieces = { affirmation: 5 };
    profile.playerCards = [{ cardId: 'affirmation', level: 7, copies: 5, completed: false }];
    const result = canUpgradeCard(profile, 'affirmation', cardCatalog);
    expect(result.can).toBe(false);
    expect(result.reason).toBe('Максимальный уровень');
  });

  it('запрещает при недостатке звёзд', () => {
    const profile = createDefaultProfile();
    profile.wallet.stars = 50;
    profile.cardPieces = { affirmation: 5 };
    profile.playerCards = [{ cardId: 'affirmation', level: 1, copies: 5, completed: false }];
    const result = canUpgradeCard(profile, 'affirmation', cardCatalog);
    expect(result.can).toBe(false);
    expect(result.reason).toBe('Недостаточно звёзд');
  });

  it('запрещает при недостатке копий', () => {
    const profile = createDefaultProfile();
    profile.wallet.stars = 500;
    profile.cardPieces = { affirmation: 2 };
    profile.playerCards = [{ cardId: 'affirmation', level: 1, copies: 2, completed: false }];
    const result = canUpgradeCard(profile, 'affirmation', cardCatalog);
    expect(result.can).toBe(false);
    expect(result.reason).toBe('Недостаточно копий');
  });

  it('запрещает для несуществующей карты', () => {
    const profile = createDefaultProfile();
    const result = canUpgradeCard(profile, 'nonexistent', cardCatalog);
    expect(result.can).toBe(false);
    expect(result.reason).toBe('Карта не найдена');
  });
});

describe('canCraftItem', () => {
  it('разрешает крафт при наличии 3 материалов одного слота и уровня+1', () => {
    const profile = createDefaultProfile();
    profile.inventory = { figurine: 3 };
    const result = canCraftItem(profile, ['figurine', 'figurine', 'figurine'], itemCatalog);
    expect(result.can).toBe(true);
    expect(result.resultItem).toBeDefined();
  });

  it('запрещает при неверном количестве материалов', () => {
    const profile = createDefaultProfile();
    const result = canCraftItem(profile, ['figurine', 'figurine'], itemCatalog);
    expect(result.can).toBe(false);
    expect(result.reason).toBe('Нужно ровно 3 предмета');
  });

  it('запрещает при недостатке материалов в инвентаре', () => {
    const profile = createDefaultProfile();
    profile.inventory = { figurine: 2 };
    const result = canCraftItem(profile, ['figurine', 'figurine', 'figurine'], itemCatalog);
    expect(result.can).toBe(false);
    expect(result.reason).toBe('Недостаточно figurine');
  });

  it('запрещает для несуществующего материала', () => {
    const profile = createDefaultProfile();
    const result = canCraftItem(profile, ['nonexistent', 'nonexistent', 'nonexistent'], itemCatalog);
    expect(result.can).toBe(false);
    expect(result.reason).toBe('Материал не найден');
  });
});
