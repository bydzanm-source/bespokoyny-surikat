// Adapt the published rules to the new profile without mutating React state.
import { buyChest, openChest, startDig, digCell, descendDig, finishDig, repairDig, digTaskProgress } from './legacy/adventure';
import { wishesOn, affirmationOn, finishWish, lessonOn, lessonState, gradeLesson, claimDailyGift, dailyGift, marketWindow, marketOffers, buyMarketItem, visitDay } from './legacy/game';
import type { ChestKey, LegacyProfile } from './legacy/adventure';
import type { PlayerProfile, Wallet } from '@shared/types';
export const localDay = (date = new Date()) => Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000;
function toLegacy(profile: PlayerProfile): LegacyProfile {
  return { ...structuredClone(profile), ...profile.wallet, ...profile.equipped,
    equipment: profile.equipped.equipment ?? 'basictools', owned: profile.ownedItems.map(item => item.id) };
}
export const digProgress = (profile: PlayerProfile) => digTaskProgress(toLegacy(profile), localDay());
export function dailyActions(profile: PlayerProfile) {
  const day = localDay();
  const legacy = toLegacy(profile);
  const lesson = lessonOn(legacy, day);
  return { day, wishes: wishesOn(legacy, day), lesson, affirmation: affirmationOn(day, profile.level) };
}
export function dailyShop() {
  const day = localDay(), period = marketWindow();
  return { day, period, gift: dailyGift(day).item, offers: marketOffers(period) };
}
export type Action =
  | { kind: 'wish'; id: string; answers?: number[]; lessonId?: string }
  | { kind: 'gift' }
  | { kind: 'market'; id: string; period: number }
  | { kind: 'buyChest' | 'openChest'; key: ChestKey }
  | { kind: 'startDig' | 'descendDig' | 'finishDig' }
  | { kind: 'digCell'; index: number }
  | { kind: 'repairDig'; currency: keyof Wallet };
export function performAdventure(profile: PlayerProfile, action: Action, day = localDay()) {
  const legacy = toLegacy(profile);
  if (action.kind === 'wish') visitDay(legacy, day);
  let message: string;
  switch (action.kind) {
    case 'gift':
      if (!claimDailyGift(legacy, day)) return null;
      message = 'Подарок в инвентаре';
      break;
    case 'market':
      if (action.period !== marketWindow() || !buyMarketItem(legacy, action.period, action.id)) return null;
      message = 'Предмет дня в инвентаре';
      break;
    case 'wish': {
      if ((legacy.days[day] ?? 0) === 15) return null;
      if (action.id === 'lesson') {
        const lesson = lessonOn(legacy, day);
        if (!action.answers || lesson.id !== action.lessonId || action.answers.length !== lesson.questions.length) return null;
        Object.assign(legacy.lessonProgress, {[lesson.id]: {stage:'test', draft:action.answers, result:lessonState(legacy,lesson).result}});
        if (!gradeLesson(legacy, lesson, day)) return null;
        if (!lessonState(legacy,lesson).result?.passed) {
          message = 'Ответы пока не засчитаны';
          break;
        }
      }
      const result = finishWish(legacy, day, action.id);
      if (!result) return null;
      message = `Задание выполнено · +${result.stars} звёзд`;
      break;
    }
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
  const next = Object.fromEntries(Object.keys(profile).map(key => [key, legacy[key as keyof PlayerProfile]])) as unknown as PlayerProfile;
  const { stars, crystals, equipment } = legacy;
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
