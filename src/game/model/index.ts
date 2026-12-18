// Игровая модель (§11 — соединение типов с состоянием)
// Определения контента и состояние игрока хранятся отдельно

import { PlayerProfile, OwnedItem, PlayerCardState, PlayerPracticeState } from '@shared/types';

// Создание пустого профиля с дефолтными значениями
export function createDefaultProfile(): PlayerProfile {
  return {
    version: 1,
    wallet: { stars: 0, crystals: 5 },
    level: 1,
    happiness: 28,
    vitality: 100,
    outfit: 'plain',
    petName: 'Сурикат',
    userName: null,
    ownedItems: [],
    playerCards: [],
    playerPractices: [],
    inventory: {},
    equipped: {},
    days: {},
    exerciseDays: {},
    storyDates: [],
    lastVisitDay: null,
    greetedDay: null,
    craftedStars: 0,
    vitalityEdition: 1,
    giftDays: {},
    heisenbergPurchased: false,
    coachPurchased: false,
    pushkarikPurchased: false,
    messages: [],
    postcard: false,
    memoryKeys: [],
    discoveries: {},
    cardLevels: {},
    cardPieces: {},
    activityDays: {},
    missionClaims: {},
    levelClaims: {},
    chestCounts: {},
    courseFragments: {},
    unlockedCourses: {},
    lessonProgress: {},
    fireflyDays: {},
    expedition: null,
    routeSteps: {},
    jokers: 1,
  };
}

// Вспомогательные конструкторы состояний
export function createOwnedItem(id: string, quantity: number = 1): OwnedItem {
  return { id, quantity };
}

export function createPlayerCardState(cardId: string, level: number = 1): PlayerCardState {
  return { cardId, level, copies: 0, completed: false };
}

export function createPlayerPracticeState(practiceId: string, level: number = 1): PlayerPracticeState {
  return { practiceId, level, completedExercises: [], passed: false };
}
