// Unit-тесты игровых команд (§20.1)
// Проверяются без браузера и графического движка

import { describe, it, expect } from 'vitest';
import { purchaseItem, openChest, craftItem, upgradeCard, claimReward, equipItemCommand } from '@game/commands';
import { itemCatalog } from '@content/items/catalog';
import { chestCatalog } from '@content/chests/catalog';
import { cardCatalog } from '@content/cards/catalog';
import { defaultProfile } from '@game/state';

describe('purchaseItem', () => {
  it('покупает предмет при достаточном балансе', () => {
    const profile = { ...defaultProfile, wallet: { stars: 200, crystals: 0 }, level: 2 };
    const item = itemCatalog.get('meerkat')!;
    const result = purchaseItem(profile, itemCatalog, { itemId: 'meerkat' });
    expect(result.success).toBe(true);
    expect(result.reward.remainingStars).toBe(200 - item.price);
  });

  it('списывает только кристаллы и отклоняет отрицательное количество', () => {
    const profile = { ...defaultProfile, wallet: { stars: 9, crystals: 7 }, level: 3 };
    const result = purchaseItem(profile, itemCatalog, { itemId: 'devil' });
    expect(result.reward.remainingStars).toBe(9);
    expect(result.reward.remainingCrystals).toBe(2);
    expect(purchaseItem(profile, itemCatalog, { itemId: 'devil', quantity: -1 }).success).toBe(false);
  });

  it('отказывает при недостатке звёзд', () => {
    const profile = { ...defaultProfile, wallet: { stars: 10, crystals: 0 }, level: 2 };
    const result = purchaseItem(profile, itemCatalog, { itemId: 'meerkat' });
    expect(result.success).toBe(false);
    expect(result.error?.code).toBe('INSUFFICIENT_STARS');
  });

  it('отказывает при заблокированном уровне', () => {
    const profile = { ...defaultProfile, wallet: { stars: 1000, crystals: 0 }, level: 1 };
    const result = purchaseItem(profile, itemCatalog, { itemId: 'devil' });
    expect(result.success).toBe(false);
    expect(result.error?.code).toBe('LOCKED');
  });

  it('повторный вызов с тем же id возвращает сохранённый результат', () => {
    const profile = { ...defaultProfile, wallet: { stars: 200, crystals: 0 }, level: 2 };
    const opId = 'op-1';
    const r1 = purchaseItem(profile, itemCatalog, { itemId: 'meerkat' }, opId);
    const r2 = purchaseItem(profile, itemCatalog, { itemId: 'meerkat' }, opId);
    expect(r1.operationId).toBe(r2.operationId);
    expect(r2.success).toBe(true);
  });
});

describe('openChest', () => {
  it('открывает сундук при достаточном балансе кристаллов', () => {
    const profile = { ...defaultProfile, wallet: { stars: 0, crystals: 10 } };
    const result = openChest(profile, chestCatalog, itemCatalog, { chestId: 'chest_wood' });
    expect(result.success).toBe(true);
    expect(result.committed).toBe(true);
  });

  it('отказывает при недостатке кристаллов', () => {
    const profile = { ...defaultProfile, wallet: { stars: 0, crystals: 0 } };
    const result = openChest(profile, chestCatalog, itemCatalog, { chestId: 'chest_wood' });
    expect(result.success).toBe(false);
    expect(result.error?.code).toBe('INSUFFICIENT_CRYSTALS');
  });

  it('результат сундука определяется один раз (детерминированно при фиксированном random)', () => {
    const profile = { ...defaultProfile, wallet: { stars: 0, crystals: 100 } };
    const fixed = () => 0.5;
    const r1 = openChest(profile, chestCatalog, itemCatalog, { chestId: 'chest_wood' }, 'op-x', fixed);
    const r2 = openChest(profile, chestCatalog, itemCatalog, { chestId: 'chest_wood' }, 'op-x', fixed);
    expect(r1.reward.items).toEqual(r2.reward.items);
  });
});

describe('craftItem', () => {
  it('крафтит предмет из 3 материалов того же слота и уровня+1', () => {
    const profile = {
      ...defaultProfile,
      inventory: { figurine: 3 },
    };
    const result = craftItem(profile, itemCatalog, { materialIds: ['figurine', 'figurine', 'figurine'] });
    expect(result.success).toBe(true);
    expect(result.reward.resultItem.tier).toBeGreaterThan(1);
  });

  it('отказывает при недостатке материалов', () => {
    const profile = { ...defaultProfile, inventory: {} };
    const result = craftItem(profile, itemCatalog, { materialIds: ['figurine', 'figurine', 'figurine'] });
    expect(result.success).toBe(false);
    expect(result.error?.code).toBe('ITEM_NOT_OWNED');
  });
});

describe('upgradeCard', () => {
  it('улучшает карту при достаточном количестве копий и звёзд', () => {
    const profile = {
      ...defaultProfile,
      wallet: { stars: 500, crystals: 0 },
      cardPieces: { affirmation: 5 },
      playerCards: [{ cardId: 'affirmation', level: 1, copies: 5, completed: false }],
    };
    const result = upgradeCard(profile, cardCatalog, { cardId: 'affirmation' });
    expect(result.success).toBe(true);
    expect(result.reward.newLevel).toBe(2);
  });

  it('отказывает при максимальном уровне', () => {
    const profile = {
      ...defaultProfile,
      wallet: { stars: 500, crystals: 0 },
      cardPieces: { affirmation: 5 },
      playerCards: [{ cardId: 'affirmation', level: 7, copies: 5, completed: false }],
    };
    const result = upgradeCard(profile, cardCatalog, { cardId: 'affirmation' });
    expect(result.success).toBe(false);
    expect(result.error?.code).toBe('MAX_LEVEL');
  });
});

describe('claimReward', () => {
  it('выдаёт награду один раз за источник (§12 п.13)', () => {
    const profile = { ...defaultProfile, missionClaims: { 100: ['affirmation-day-100'] } };
    const result = claimReward(profile, { sourceId: 'affirmation-day-100', day: 100 });
    expect(result.success).toBe(false);
    expect(result.error?.code).toBe('ALREADY_COMPLETED');
  });

  it('выдаёт награду при первом вызове', () => {
    const profile = { ...defaultProfile, missionClaims: {} };
    const result = claimReward(profile, { sourceId: 'affirmation-day-100', day: 100 });
    expect(result.success).toBe(true);
  });
});

describe('equipItemCommand', () => {
  it('экипирует предмет из инвентаря', () => {
    const profile = { ...defaultProfile, inventory: { meerkat: 1 }, equipped: {} };
    const result = equipItemCommand(profile, { slot: 'outfit', itemId: 'meerkat' });
    expect(result.success).toBe(true);
    expect(result.reward.itemId).toBe('meerkat');
    expect(result.reward.previousItem).toBeNull();
  });

  it('отказывает если предмета нет в инвентаре', () => {
    const profile = { ...defaultProfile, inventory: {}, equipped: {} };
    const result = equipItemCommand(profile, { slot: 'outfit', itemId: 'meerkat' });
    expect(result.success).toBe(false);
    expect(result.error?.code).toBe('ITEM_NOT_OWNED');
  });
});
