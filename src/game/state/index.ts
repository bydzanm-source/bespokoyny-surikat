// Единое долгосрочное состояние игрока (§13)
// Zustand с типизированными действиями и селекторами

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { PlayerProfile, Wallet, ErrorCodes, GameError, ExpeditionState } from '@shared/types';
import { storage } from '@infrastructure/storage';
import { performAdventure, type Action } from '@game/legacyAdventure';
import { purchaseItem } from '@game/commands';
import { shopCatalog, shopOffer } from '@content/items/shopCatalog';
import { legacyProfile } from '@infrastructure/storage/migrateLegacy';

const STORAGE_VERSION = 1;
const STORAGE_KEY = 'bespokoyny-surikat-v1';
let profileLoaded = false;
let purchasing = false;

const defaultWallet: Wallet = { stars: 0, crystals: 5 };

export const defaultProfile: PlayerProfile = {
  version: STORAGE_VERSION,
  wallet: defaultWallet,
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

export interface GameState {
  profile: PlayerProfile;
  isLoading: boolean;
  error: string | null;
  // Селекторы-действия
  setProfile: (profile: PlayerProfile) => void;
  updateWallet: (delta: Partial<Wallet>) => void;
  setLevel: (level: number) => void;
  setHappiness: (happiness: number) => void;
  setVitality: (vitality: number) => void;
  setOutfit: (outfitId: string) => void;
  setPetName: (name: string) => void;
  addItem: (itemId: string, quantity?: number) => void;
  removeItem: (itemId: string, quantity?: number) => void;
  equipItem: (slot: string, itemId: string) => void;
  setDayMask: (day: number, mask: number) => void;
  setExerciseDay: (day: number, wishId: string) => void;
  addStoryDate: (day: number) => void;
  setLastVisitDay: (day: number | null) => void;
  setGreetedDay: (day: number) => void;
  addMemoryKey: (key: string) => void;
  setDiscovery: (id: string, count: number) => void;
  setCardLevel: (cardId: string, level: number) => void;
  addCardCopies: (cardId: string, count: number) => void;
  setPracticeLevel: (practiceId: string, level: number) => void;
  completeExercise: (practiceId: string, exerciseId: string, day: number) => void;
  addMessage: (role: 'user' | 'assistant' | 'system', content: string) => void;
  setExpedition: (expedition: ExpeditionState | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  resetError: () => void;
  buyItem: (id: string) => Promise<void>;
  adventure: (action: Action) => Promise<string>;
  save: () => Promise<void>;
  load: () => Promise<void>;
  reset: () => void;
}

export const useGameStore = create<GameState>()(
  persist(
    (set, get) => ({
      profile: defaultProfile,
      isLoading: false,
      error: null,

      setProfile: (profile) => set({ profile }),

      updateWallet: (delta) => {
        const { wallet } = get().profile;
        set({
          profile: { ...get().profile, wallet: { ...wallet, ...delta } },
        });
      },

      setLevel: (level) =>
        set({
          profile: { ...get().profile, level },
        }),

      setHappiness: (happiness) =>
        set({
          profile: { ...get().profile, happiness: Math.min(100, Math.max(0, happiness)) },
        }),

      setVitality: (vitality) =>
        set({
          profile: { ...get().profile, vitality: Math.min(100, Math.max(0, vitality)) },
        }),

      setOutfit: (outfitId) =>
        set({
          profile: { ...get().profile, outfit: outfitId },
        }),

      setPetName: (name) =>
        set({
          profile: { ...get().profile, petName: name },
        }),

      addItem: (itemId, quantity = 1) => {
        const inventory = { ...get().profile.inventory };
        inventory[itemId] = (inventory[itemId] || 0) + quantity;
        set({
          profile: { ...get().profile, inventory },
        });
      },

      removeItem: (itemId, quantity = 1) => {
        const inventory = { ...get().profile.inventory };
        const current = inventory[itemId] || 0;
        const next = Math.max(0, current - quantity);
        if (next === 0) {
          delete inventory[itemId];
        } else {
          inventory[itemId] = next;
        }
        set({
          profile: { ...get().profile, inventory },
        });
      },

      equipItem: (slot, itemId) =>
        set({
          profile: {
            ...get().profile,
            equipped: { ...get().profile.equipped, [slot]: itemId },
          },
        }),

      setDayMask: (day, mask) =>
        set({
          profile: { ...get().profile, days: { ...get().profile.days, [day]: mask } },
        }),

      setExerciseDay: (day, wishId) =>
        set({
          profile: { ...get().profile, exerciseDays: { ...get().profile.exerciseDays, [day]: wishId } },
        }),

      addStoryDate: (day) =>
        set({
          profile: {
            ...get().profile,
            storyDates: [...get().profile.storyDates, day],
          },
        }),

      setLastVisitDay: (day) =>
        set({
          profile: { ...get().profile, lastVisitDay: day },
        }),

      setGreetedDay: (day) =>
        set({
          profile: { ...get().profile, greetedDay: day },
        }),

      addMemoryKey: (key) =>
        set({
          profile: {
            ...get().profile,
            memoryKeys: [...new Set([...get().profile.memoryKeys, key])],
          },
        }),

      setDiscovery: (id, count) =>
        set({
          profile: {
            ...get().profile,
            discoveries: { ...get().profile.discoveries, [id]: count },
          },
        }),

      setCardLevel: (cardId, level) =>
        set({
          profile: {
            ...get().profile,
            cardLevels: { ...get().profile.cardLevels, [cardId]: level },
          },
        }),

      addCardCopies: (cardId, count) => {
        const copies = { ...get().profile.cardPieces };
        copies[cardId] = (copies[cardId] || 0) + count;
        set({
          profile: { ...get().profile, cardPieces: copies },
        });
      },

      setPracticeLevel: (practiceId, level) =>
        set({
          profile: {
            ...get().profile,
            playerPractices: get().profile.playerPractices.map((p) =>
              p.practiceId === practiceId ? { ...p, level } : p
            ),
          },
        }),

      completeExercise: (practiceId, exerciseId, day) => {
        const practice = get().profile.playerPractices.find((p) => p.practiceId === practiceId);
        if (practice && !practice.completedExercises.includes(exerciseId)) {
          set({
            profile: {
              ...get().profile,
              playerPractices: get().profile.playerPractices.map((p) =>
                p.practiceId === practiceId
                  ? {
                      ...p,
                      completedExercises: [...p.completedExercises, exerciseId],
                    }
                  : p
              ),
              exerciseDays: { ...get().profile.exerciseDays, [day]: exerciseId },
            },
          });
        }
      },

      addMessage: (role, content) =>
        set({
          profile: {
            ...get().profile,
            messages: [...get().profile.messages, { role, content }],
          },
        }),

      setExpedition: (expedition) =>
        set({
          profile: { ...get().profile, expedition },
        }),

      setLoading: (isLoading) => set({ isLoading }),

      setError: (error) => set({ error }),

      resetError: () => set({ error: null }),

      adventure: async (action) => {
        if (!profileLoaded || purchasing) throw new GameError(ErrorCodes.INVALID_INPUT, 'Операция ещё обрабатывается');
        purchasing = true;
        try {
          const result = performAdventure(get().profile, action);
          if (!result) throw new GameError(ErrorCodes.INVALID_INPUT, 'Действие сейчас недоступно');
          await storage.save(STORAGE_KEY, result.next);
          set({ profile: result.next });
          return result.message;
        } finally {
          purchasing = false;
        }
      },

      buyItem: async (id) => {
        if (!profileLoaded || purchasing) throw new GameError(ErrorCodes.INVALID_INPUT, 'Покупка ещё обрабатывается');
        purchasing = true;
        try {
          const profile = get().profile;
          const initial = shopCatalog.get(id);
          const offer = initial ? new Map([[id, shopOffer(initial, profile.inventory[id] ?? 0)]]) : shopCatalog;
          const result = purchaseItem(profile, offer, { itemId: id });
          if (!result.success || !result.reward.item) throw result.error;
          const { item, remainingStars, remainingCrystals } = result.reward;
          const quantity = (profile.inventory[id] ?? 0) + 1;
          const next = {
            ...profile,
            wallet: { stars: remainingStars, crystals: remainingCrystals },
            inventory: { ...profile.inventory, [id]: quantity },
            equipped: { ...profile.equipped, [item.slot]: id },
            outfit: item.slot === 'outfit' ? id : profile.outfit,
            ownedItems: [...profile.ownedItems.filter(entry => entry.id !== id), { id, quantity, equipped: true }],
          };
          await storage.save(STORAGE_KEY, next);
          set({ profile: next });
        } finally {
          purchasing = false;
        }
      },

      save: async () => {
        set({ isLoading: true, error: null });
        try {
          await storage.save(STORAGE_KEY, get().profile);
        } catch (err) {
          set({
            error: err instanceof Error ? err.message : 'Ошибка сохранения',
            isLoading: false,
          });
          throw new GameError(ErrorCodes.SAVE_FAILED, 'Не удалось сохранить прогресс', true);
        } finally {
          set({ isLoading: false });
        }
      },

      load: async () => {
        set({ isLoading: true, error: null });
        try {
          const saved = await storage.load<PlayerProfile | { state: PlayerProfile }>(STORAGE_KEY);
          const data = saved && 'state' in saved ? saved.state : saved;
          if (data && data.version === STORAGE_VERSION) {
            set({ profile: data });
          } else {
            const migrated = legacyProfile(defaultProfile);
            if (migrated) await storage.save(STORAGE_KEY, migrated);
            set({ profile: migrated ?? defaultProfile });
          }
          profileLoaded = true;
        } catch (err) {
          // Повреждение сохранения обрабатывается явно (§13)
          set({
            error: err instanceof Error ? err.message : 'Ошибка загрузки сохранения',
            profile: defaultProfile,
          });
        } finally {
          set({ isLoading: false });
        }
      },

      reset: () => set({ profile: defaultProfile, error: null }),
    }),
    {
      name: STORAGE_KEY,
      skipHydration: true, // App loads the canonical IndexedDB record before rendering the game.
      storage: createJSONStorage(() => ({
        getItem: async (key) => {
          const data = await storage.load<PlayerProfile>(key);
          return data ? JSON.stringify({ state: data, version: 0 }) : null;
        },
        setItem: async (key, value) => {
          if (!profileLoaded) return;
          const snapshot = JSON.parse(value) as { state: PlayerProfile };
          await storage.save(key, snapshot.state);
        },
        removeItem: async (key) => {
          await storage.remove(key);
        },
      })),
      partialize: (state) => state.profile,
    }
  )
);

// Селекторы для компонентов (§13 — отдельные селекторы подписывают экран на необходимые данные)
export const selectWallet = (state: GameState) => state.profile.wallet;
export const selectStars = (state: GameState) => state.profile.wallet.stars;
export const selectLevel = (state: GameState) => state.profile.level;
export const selectHappiness = (state: GameState) => state.profile.happiness;
export const selectVitality = (state: GameState) => state.profile.vitality;
export const selectOutfit = (state: GameState) => state.profile.outfit;
export const selectPetName = (state: GameState) => state.profile.petName;
export const selectInventory = (state: GameState) => state.profile.inventory;
export const selectEquipped = (state: GameState) => state.profile.equipped;
export const selectPlayerCards = (state: GameState) => state.profile.playerCards;
export const selectPlayerPractices = (state: GameState) => state.profile.playerPractices;
export const selectDays = (state: GameState) => state.profile.days;
export const selectMemoryKeys = (state: GameState) => state.profile.memoryKeys;
export const selectDiscoveries = (state: GameState) => state.profile.discoveries;
export const selectJokers = (state: GameState) => state.profile.jokers;
export const selectMessages = (state: GameState) => state.profile.messages;
export const selectIsLoading = (state: GameState) => state.isLoading;
export const selectError = (state: GameState) => state.error;
