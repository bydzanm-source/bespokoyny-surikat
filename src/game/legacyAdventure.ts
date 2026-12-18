// Adapt the published rules to the new profile without mutating React state.
import { buyChest, openChest, startDig, digCell, descendDig, finishDig, repairDig, digTaskProgress } from './legacy/adventure';
import type { ChestKey, LegacyProfile } from './legacy/adventure';
import type { PlayerProfile, Wallet } from '@shared/types';
export const localDay = (date = new Date()) => Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000;
function toLegacy(profile: PlayerProfile): LegacyProfile {
  return { ...structuredClone(profile), ...profile.wallet, equipment: profile.equipped.equipment ?? 'basictools' };
}
export const digProgress = (profile: PlayerProfile) => digTaskProgress(toLegacy(profile), localDay());
export type Action =
  | { kind: 'buyChest' | 'openChest'; key: ChestKey }
  | { kind: 'startDig' | 'descendDig' | 'finishDig' }
  | { kind: 'digCell'; index: number }
  | { kind: 'repairDig'; currency: keyof Wallet };
export function performAdventure(profile: PlayerProfile, action: Action, day = localDay()) {
  const legacy = toLegacy(profile);
  let message: string;
  switch (action.kind) {
    case 'buyChest':
      if (!buyChest(legacy, action.key)) return null;
      message = 'Сундук куплен';
      break;
    case 'openChest': {
      const reward = openChest(legacy, day, action.key);
      if (!reward) return null;
      const card = reward.pieces.card.label || reward.pieces.card.title || reward.pieces.card.id;
      message = [`+${reward.stars} звёзд`, reward.item?.label, `${card}: +${reward.pieces.amount}`].filter(Boolean).join(' · ');
      break;
    }
    case 'startDig':
      if (!startDig(legacy, day)) return null;
      message = 'Раскопки начаты';
      break;
    case 'digCell': {
      const mark = digCell(legacy, action.index);
      if (!mark) return null;
      message = mark === 'found' ? 'Найдена награда' : 'Здесь пусто';
      break;
    }
    case 'descendDig':
      if (!descendDig(legacy)) return null;
      message = 'Следующий слой';
      break;
    case 'repairDig':
      if (!repairDig(legacy, action.currency)) return null;
      message = 'Инструмент починен';
      break;
    case 'finishDig': {
      const reward = finishDig(legacy, day);
      if (!reward) return null;
      message = [`+${reward.stars} звёзд`, reward.item?.label, reward.fragment?.course.title].filter(Boolean).join(' · ');
      break;
    }
  }
  const { stars, crystals, equipment, ...next } = legacy;
  next.equipped = { ...next.equipped, equipment };
  next.wallet = { stars, crystals };
  next.ownedItems = Object.entries(next.inventory).filter(([, quantity]) => quantity > 0)
    .map(([id, quantity]) => ({ id, quantity, equipped: Object.values(next.equipped).includes(id) }));
  if (action.kind === 'openChest') {
    next.playerCards = [...new Set([...Object.keys(next.cardLevels), ...Object.keys(next.cardPieces)])].map(cardId =>
      ({ cardId, level: next.cardLevels[cardId] ?? 1, copies: next.cardPieces[cardId] ?? 0, completed: (next.cardLevels[cardId] ?? 0) >= 7 }));
  }
  return { next, message };
}
