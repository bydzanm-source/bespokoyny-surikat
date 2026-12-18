// Игровые правила и расчёты (§11, §15.2)
// Вычисляемые значения получаются селекторами из фактических ресурсов

import { CardDefinition, ItemDefinition, PlayerProfile, Tier } from '@shared/types';

// -------- Цены --------

export function calculateUpgradeCost(_card: CardDefinition, currentLevel: number): number {
  // Цена улучшения карты: 100 звёзд за каждый текущий уровень
  return 100 * currentLevel;
}

export function calculateItemPrice(item: ItemDefinition, quantity: number = 1): number {
  return item.price * quantity;
}

// -------- Проверки улучшения --------

export function canUpgradeCard(
  profile: PlayerProfile,
  cardId: string,
  cardCatalog: Map<string, CardDefinition>
): { can: boolean; reason?: string } {
  const cardDef = cardCatalog.get(cardId);
  if (!cardDef) {
    return { can: false, reason: 'Карта не найдена' };
  }

  const playerCard = profile.playerCards.find((c) => c.cardId === cardId);
  const currentLevel = playerCard?.level || 1;

  if (currentLevel >= 7) {
    return { can: false, reason: 'Максимальный уровень' };
  }

  const cost = calculateUpgradeCost(cardDef, currentLevel);
  if (profile.wallet.stars < cost) {
    return { can: false, reason: 'Недостаточно звёзд' };
  }

  const copies = profile.cardPieces[cardId] || 0;
  if (copies < 3) {
    return { can: false, reason: 'Недостаточно копий' };
  }

  return { can: true };
}

export function canCraftItem(
  profile: PlayerProfile,
  materialIds: string[],
  itemCatalog: Map<string, ItemDefinition>
): { can: boolean; reason?: string; resultItem?: ItemDefinition } {
  if (materialIds.length !== 3) {
    return { can: false, reason: 'Нужно ровно 3 предмета' };
  }

  const materials = materialIds.map((id) => itemCatalog.get(id));
  if (materials.some((m) => !m)) {
    return { can: false, reason: 'Материал не найден' };
  }

  const first = materials[0]!;
  // Подсчитываем сколько раз каждый материал нужен и проверяем наличие в инвентаре
  const materialCounts: Record<string, number> = {};
  for (const materialId of materialIds) {
    materialCounts[materialId] = (materialCounts[materialId] || 0) + 1;
  }
  for (const [materialId, neededCount] of Object.entries(materialCounts)) {
    const available = profile.inventory[materialId] || 0;
    if (available < neededCount) {
      return { can: false, reason: `Недостаточно ${materialId}` };
    }
  }

  const candidates = Array.from(itemCatalog.values()).filter(
    (item) =>
      item.slot === first.slot &&
      item.tier === (first.tier + 1) as Tier &&
      !item.exclusive
  );

  if (candidates.length === 0) {
    return { can: false, reason: 'Нет результата крафта' };
  }

  return { can: true, resultItem: candidates[0] };
}
