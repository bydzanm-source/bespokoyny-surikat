// Селекторы игрового состояния (§13 — отдельные селекторы подписывают экран на необходимые данные)

import { PlayerProfile } from '@shared/types';

// Валюты
export const selectStars = (profile: PlayerProfile) => profile.wallet.stars;
export const selectCrystals = (profile: PlayerProfile) => profile.wallet.crystals;

// Уровень и характеристики
export const selectLevel = (profile: PlayerProfile) => profile.level;
export const selectHappiness = (profile: PlayerProfile) => profile.happiness;
export const selectVitality = (profile: PlayerProfile) => profile.vitality;

// Облик и имя
export const selectOutfit = (profile: PlayerProfile) => profile.outfit;
export const selectPetName = (profile: PlayerProfile) => profile.petName;

// Инвентарь и экипировка
export const selectInventory = (profile: PlayerProfile) => profile.inventory;
export const selectEquipped = (profile: PlayerProfile) => profile.equipped;
export const selectItemQuantity = (profile: PlayerProfile, itemId: string) =>
  profile.inventory[itemId] || 0;

// Карты коллекции
export const selectPlayerCards = (profile: PlayerProfile) => profile.playerCards;
export const selectCardLevel = (profile: PlayerProfile, cardId: string) => {
  const card = profile.playerCards.find((c) => c.cardId === cardId);
  return card?.level ?? 1;
};
export const selectCardCopies = (profile: PlayerProfile, cardId: string) =>
  profile.cardPieces[cardId] || 0;

// Практики
export const selectPlayerPractices = (profile: PlayerProfile) => profile.playerPractices;

// Дни и желалки
export const selectDayMask = (profile: PlayerProfile, day: number) => profile.days[day] ?? 0;
export const selectAllWishesCompleted = (profile: PlayerProfile, day: number) => {
  const mask = profile.days[day] ?? 0;
  return mask === 15; // все 4 бита (1+2+4+8)
};

// Сообщения
export const selectMessages = (profile: PlayerProfile) => profile.messages;

// Открытия и альбом
export const selectDiscoveries = (profile: PlayerProfile) => profile.discoveries;
export const selectMemoryKeys = (profile: PlayerProfile) => profile.memoryKeys;

// Прогресс курсов
export const selectCourseFragments = (profile: PlayerProfile) => profile.courseFragments;
export const selectUnlockedCourses = (profile: PlayerProfile) => profile.unlockedCourses;

// Экспедиция
export const selectExpedition = (profile: PlayerProfile) => profile.expedition;

// Маршрут дня
export const selectRouteSteps = (profile: PlayerProfile, day: number) =>
  profile.routeSteps[day] ?? {};
