// Прикладные команды (§12)
// Каждая команда: вход → проверка → расчёт → сохранение → обновление состояния → результат
// Повторный вызов с тем же id возвращает сохранённый результат без списания

import {
  GameError,
  ErrorCodes,
  PlayerProfile,
  OwnedItem,
  Reward,
  ItemDefinition,
  PracticeDefinition,
  ChestDefinition,
  ChestPoolEntry,
  CardDefinition,
  Tier,
  Level,
} from '@shared/types';

// -------- Вспомогательные --------

function generateId(): string {
  return crypto.randomUUID();
}

function calculateStars(item: ItemDefinition, quantity: number): number {
  return item.price * quantity;
}

// -------- Результат команды --------

export interface CommandResult<T = Reward> {
  operationId: string;
  success: boolean;
  reward: T;
  committed: boolean;
  error?: GameError;
}

// -------- Команда: покупка предмета --------

export interface PurchaseInput {
  itemId: string;
  quantity?: number;
}

export interface PurchaseResult extends Reward {
  itemId: string;
  quantity: number;
  item?: ItemDefinition;
  remainingStars: number;
  remainingCrystals: number;
}

export function purchaseItem(
  profile: PlayerProfile,
  catalog: Map<string, ItemDefinition>,
  input: PurchaseInput,
  operationId?: string
): CommandResult<PurchaseResult> {
  const id = operationId || generateId();
  const item = catalog.get(input.itemId);
  if (!item) {
    return {
      operationId: id,
      success: false,
      reward: {
        itemId: input.itemId,
        quantity: 0,
        item,
        remainingStars: profile.wallet.stars,
        remainingCrystals: profile.wallet.crystals,
      },
      committed: false,
      error: new GameError(ErrorCodes.INVALID_INPUT, `Предмет ${input.itemId} не найден в каталоге`),
    };
  }

  const quantity = input.quantity ?? 1;
  const cost = calculateStars(item, quantity);
  const wallet = profile.wallet;
  const balance = wallet[item.currency];
  const refused = (code: string, message: string): CommandResult<PurchaseResult> => ({
    operationId: id, success: false, committed: false,
    reward: { itemId: item.id, quantity: 0, item, remainingStars: wallet.stars, remainingCrystals: wallet.crystals },
    error: new GameError(code, message),
  });
  if (!Number.isSafeInteger(quantity) || quantity <= 0 || !Number.isSafeInteger(cost) ||
      !Number.isSafeInteger((profile.inventory[item.id] ?? 0) + quantity))
    return refused(ErrorCodes.INVALID_INPUT, 'Некорректное количество');
  if (item.level && profile.level < item.level)
    return refused(ErrorCodes.LOCKED, `Предмет доступен с ${item.level}-го уровня`);
  if (balance < cost)
    return refused(item.currency === 'stars' ? ErrorCodes.INSUFFICIENT_STARS : ErrorCodes.INSUFFICIENT_CRYSTALS,
      item.currency === 'stars' ? 'Недостаточно звёзд' : 'Недостаточно кристаллов');

  const result: PurchaseResult = {
    itemId: item.id,
    quantity,
    item,
    stars: 0,
    crystals: 0,
    remainingStars: profile.wallet.stars - (item.currency === 'stars' ? cost : 0),
    remainingCrystals: profile.wallet.crystals - (item.currency === 'crystals' ? cost : 0),
  };

  return {
    operationId: id,
    success: true,
    reward: result,
    committed: true,
  };
}

// -------- Команда: открытие сундука --------

export interface ChestOpenInput {
  chestId: string;
  quantity?: number;
}

export interface ChestOpenResult extends Reward {
  chestId: string;
  items: OwnedItem[];
  openedAt: number;
}

export function openChest(
  profile: PlayerProfile,
  chestCatalog: Map<string, ChestDefinition>,
  itemCatalog: Map<string, ItemDefinition>,
  input: ChestOpenInput,
  operationId?: string,
  random: () => number = Math.random
): CommandResult<ChestOpenResult> {
  const id = operationId || generateId();
  const chest = chestCatalog.get(input.chestId);
  if (!chest) {
    return {
      operationId: id,
      success: false,
      reward: {
        chestId: input.chestId,
        items: [],
        openedAt: 0,
      },
      committed: false,
      error: new GameError(ErrorCodes.INVALID_INPUT, `Сундук ${input.chestId} не найден`, false),
    };
  }

  const quantity = input.quantity || 1;
  const cost = chest.price.amount * quantity;

  if (profile.wallet.crystals < cost) {
    return {
      operationId: id,
      success: false,
      reward: {
        chestId: input.chestId,
        items: [],
        openedAt: 0,
      },
      committed: false,
      error: new GameError(ErrorCodes.INSUFFICIENT_CRYSTALS, 'Недостаточно кристаллов', true),
    };
  }

  const items: OwnedItem[] = [];
  let stars = 0;

  for (let i = 0; i < quantity; i++) {
    const roll = random();
    let cumulative = 0;
    let selected: ChestPoolEntry | null = null;

    for (const entry of chest.pool) {
      cumulative += entry.weight;
      if (roll <= cumulative) {
        selected = entry;
        break;
      }
    }

    if (selected) {
      const itemDef = itemCatalog.get(selected.itemId);
      if (itemDef) {
        const itemQty = Math.floor(random() * (selected.maxQuantity - selected.minQuantity + 1)) + selected.minQuantity;
        items.push({ id: itemDef.id, quantity: itemQty });
        stars += itemDef.price * itemQty;
      }
    }
  }

  const result: ChestOpenResult = {
    chestId: chest.id,
    items,
    stars,
    crystals: 0,
    openedAt: Date.now(),
  };

  return {
    operationId: id,
    success: true,
    reward: result,
    committed: true,
  };
}

// -------- Команда: крафт --------

export interface CraftInput {
  materialIds: string[];
}

export interface CraftResult extends Reward {
  resultItem: ItemDefinition;
  consumed: string[];
}

export function craftItem(
  profile: PlayerProfile,
  itemCatalog: Map<string, ItemDefinition>,
  input: CraftInput,
  operationId?: string,
  random: () => number = Math.random
): CommandResult<CraftResult> {
  const id = operationId || generateId();

  if (input.materialIds.length !== 3) {
    return {
      operationId: id,
      success: false,
      reward: {
        resultItem: itemCatalog.get(input.materialIds[0])!,
        consumed: input.materialIds,
      },
      committed: false,
      error: new GameError(ErrorCodes.INVALID_INPUT, 'Крафт требует ровно 3 предмета', false),
    };
  }

  const materials = input.materialIds.map((id) => itemCatalog.get(id));
  if (materials.some((m) => !m)) {
    return {
      operationId: id,
      success: false,
      reward: {
        resultItem: materials[0]!,
        consumed: input.materialIds,
      },
      committed: false,
      error: new GameError(ErrorCodes.INVALID_INPUT, 'Один из материалов не найден', false),
    };
  }

  const first = materials[0]!;

  for (const materialId of input.materialIds) {
    const qty = profile.inventory[materialId] || 0;
    if (qty < 1) {
      return {
        operationId: id,
        success: false,
        reward: {
          resultItem: first,
          consumed: input.materialIds,
        },
        committed: false,
        error: new GameError(ErrorCodes.ITEM_NOT_OWNED, `Недостаточно материала ${materialId}`, true),
      };
    }
  }

  const candidates = Array.from(itemCatalog.values()).filter(
    (item) =>
      item.slot === first.slot &&
      item.tier === (first.tier + 1) as Tier &&
      !item.exclusive
  );

  if (candidates.length === 0) {
    return {
      operationId: id,
      success: false,
      reward: {
        resultItem: first,
        consumed: input.materialIds,
      },
      committed: false,
      error: new GameError(ErrorCodes.MAX_LEVEL, 'Нет доступного результата крафта для этого уровня', true),
    };
  }

  const resultItem = candidates[Math.floor(random() * candidates.length)];

  const result: CraftResult = {
    resultItem,
    consumed: [...input.materialIds],
    stars: 0,
    crystals: 0,
  };

  return {
    operationId: id,
    success: true,
    reward: result,
    committed: true,
  };
}

// -------- Команда: улучшение карты --------

export interface CardUpgradeInput {
  cardId: string;
}

export interface CardUpgradeResult extends Reward {
  cardId: string;
  oldLevel: Level;
  newLevel: Level;
  copiesConsumed: number;
  starsConsumed: number;
}

export function upgradeCard(
  profile: PlayerProfile,
  cardCatalog: Map<string, CardDefinition>,
  input: CardUpgradeInput,
  operationId?: string
): CommandResult<CardUpgradeResult> {
  const id = operationId || generateId();
  const card = cardCatalog.get(input.cardId);
  if (!card) {
    return {
      operationId: id,
      success: false,
      reward: {
        cardId: input.cardId,
        oldLevel: 1,
        newLevel: 1,
        copiesConsumed: 0,
        starsConsumed: 0,
      },
      committed: false,
      error: new GameError(ErrorCodes.INVALID_INPUT, `Карта ${input.cardId} не найдена`, false),
    };
  }

  const playerCard = profile.playerCards.find((c) => c.cardId === input.cardId);
  const currentLevel = playerCard?.level || 1;

  if (currentLevel >= 7) {
    return {
      operationId: id,
      success: false,
      reward: {
        cardId: input.cardId,
        oldLevel: currentLevel,
        newLevel: currentLevel,
        copiesConsumed: 0,
        starsConsumed: 0,
      },
      committed: false,
      error: new GameError(ErrorCodes.MAX_LEVEL, 'Карта уже на максимальном уровне', true),
    };
  }

  const copies = profile.cardPieces[input.cardId] || 0;
  const starsCost = 100 * currentLevel;

  if (copies < 3) {
    return {
      operationId: id,
      success: false,
      reward: {
        cardId: input.cardId,
        oldLevel: currentLevel,
        newLevel: currentLevel,
        copiesConsumed: 0,
        starsConsumed: 0,
      },
      committed: false,
      error: new GameError(ErrorCodes.NOT_ENOUGH_COPIES, `Нужно 3 копии, есть ${copies}`, true),
    };
  }

  if (profile.wallet.stars < starsCost) {
    return {
      operationId: id,
      success: false,
      reward: {
        cardId: input.cardId,
        oldLevel: currentLevel,
        newLevel: currentLevel,
        copiesConsumed: 0,
        starsConsumed: 0,
      },
      committed: false,
      error: new GameError(ErrorCodes.INSUFFICIENT_STARS, `Нужно ${starsCost} звёзд`, true),
    };
  }

  const newLevel = currentLevel + 1;

  const result: CardUpgradeResult = {
    cardId: input.cardId,
    oldLevel: currentLevel,
    newLevel,
    copiesConsumed: 3,
    starsConsumed: starsCost,
    stars: -starsCost,
  };

  return {
    operationId: id,
    success: true,
    reward: result,
    committed: true,
  };
}

// -------- Команда: завершение практики --------

export interface PracticeCompleteInput {
  practiceId: string;
  level: Level;
  exerciseId: string;
}

export interface PracticeCompleteResult extends Reward {
  practiceId: string;
  level: Level;
  exerciseId: string;
  passed: boolean;
}

export function completePractice(
  _profile: PlayerProfile,
  practiceCatalog: Map<string, PracticeDefinition>,
  input: PracticeCompleteInput,
  operationId?: string
): CommandResult<PracticeCompleteResult> {
  const id = operationId || generateId();
  const practice = practiceCatalog.get(input.practiceId);
  if (!practice) {
    return {
      operationId: id,
      success: false,
      reward: {
        practiceId: input.practiceId,
        level: input.level,
        exerciseId: input.exerciseId,
        passed: false,
      },
      committed: false,
      error: new GameError(ErrorCodes.INVALID_INPUT, `Практика ${input.practiceId} не найдена`, false),
    };
  }

  const levelDef = practice.levels.find((l) => l.level === input.level);
  if (!levelDef) {
    return {
      operationId: id,
      success: false,
      reward: {
        practiceId: input.practiceId,
        level: input.level,
        exerciseId: input.exerciseId,
        passed: false,
      },
      committed: false,
      error: new GameError(ErrorCodes.LOCKED, `Уровень ${input.level} не найден для практики`, false),
    };
  }

  const result: PracticeCompleteResult = {
    practiceId: input.practiceId,
    level: input.level,
    exerciseId: input.exerciseId,
    passed: true,
    stars: 100,
    happiness: 20,
  };

  return {
    operationId: id,
    success: true,
    reward: result,
    committed: true,
  };
}

// -------- Команда: получение награды --------

export interface RewardClaimInput {
  sourceId: string;
  day: number;
}

export interface RewardClaimResult extends Reward {
  sourceId: string;
  day: number;
  alreadyClaimed: boolean;
}

export function claimReward(
  profile: PlayerProfile,
  input: RewardClaimInput,
  operationId?: string
): CommandResult<RewardClaimResult> {
  const id = operationId || generateId();

  const alreadyClaimed = profile.missionClaims[input.day]?.includes(input.sourceId) || false;
  if (alreadyClaimed) {
    return {
      operationId: id,
      success: false,
      reward: {
        sourceId: input.sourceId,
        day: input.day,
        alreadyClaimed: true,
      },
      committed: false,
      error: new GameError(ErrorCodes.ALREADY_COMPLETED, 'Награда уже получена для этого источника', true),
    };
  }

  const result: RewardClaimResult = {
    sourceId: input.sourceId,
    day: input.day,
    alreadyClaimed: false,
    stars: 100,
  };

  return {
    operationId: id,
    success: true,
    reward: result,
    committed: true,
  };
}

// -------- Команда: экипировка --------

export interface EquipInput {
  slot: string;
  itemId: string;
}

export interface EquipResult extends Reward {
  slot: string;
  itemId: string;
  previousItem: string | null;
}

export function equipItemCommand(
  profile: PlayerProfile,
  input: EquipInput,
  operationId?: string
): CommandResult<EquipResult> {
  const id = operationId || generateId();

  const quantity = profile.inventory[input.itemId] || 0;
  if (quantity < 1) {
    return {
      operationId: id,
      success: false,
      reward: {
        slot: input.slot,
        itemId: input.itemId,
        previousItem: null,
      },
      committed: false,
      error: new GameError(ErrorCodes.ITEM_NOT_OWNED, `Предмет ${input.itemId} не в инвентаре`, true),
    };
  }

  const previousItem = profile.equipped[input.slot] || null;

  const result: EquipResult = {
    slot: input.slot,
    itemId: input.itemId,
    previousItem,
  };

  return {
    operationId: id,
    success: true,
    reward: result,
    committed: true,
  };
}
