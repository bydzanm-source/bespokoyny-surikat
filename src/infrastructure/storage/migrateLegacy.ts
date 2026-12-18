import type { PlayerProfile } from '@shared/types';

const LEGACY_KEY = 'meerkat-web-profile-v1';
const count = (value: unknown, fallback = 0): number =>
  typeof value === 'number' && Number.isSafeInteger(value) && value >= 0 ? value : fallback;
const object = (x: unknown): Record<string, unknown> | null =>
  x !== null && typeof x === 'object' && !Array.isArray(x) ? x as Record<string, unknown> : null;
const counts = (value: unknown): Record<string, number> =>
  Object.fromEntries(Object.entries(object(value) ?? {}).filter(([key, n]) =>
    key !== '__proto__' && key !== 'constructor' && key !== 'prototype' && count(n, -1) >= 0
  )) as Record<string, number>;

export function migrateLegacy(raw: string | null, base: PlayerProfile): PlayerProfile | null {
  if (!raw) return null;
  let old: Record<string, unknown> | null;
  try { old = object(JSON.parse(raw)); } catch { return null; }
  if (!old || !('petName' in old || 'stars' in old || 'inventory' in old)) return null;
  const values = { ...base };
  const quantity = { ...counts(old.inventory) };
  if (!object(old.inventory) && Array.isArray(old.owned)) {
    for (const id of old.owned) if (typeof id === 'string' && !['__proto__', 'constructor', 'prototype'].includes(id)) quantity[id] = 1;
  }
  const slots = ['outfit', 'bed', 'rug', 'picture', 'window', 'desk', 'shelf', 'charm', 'cushion', 'plant', 'clock', 'equipment'];
  const equipped = Object.fromEntries(slots.flatMap(slot => typeof old?.[slot] === 'string' ? [[slot, old[slot] as string]] : []));
  const readRole = (role: unknown): 'user' | 'assistant' | 'system' | null =>
    role === 'user' || role === 'assistant' || role === 'system' ? role : null;
  const messages = Array.isArray(old.messages) ? old.messages.flatMap((message: unknown) => {
    const row = object(message);
    const role = readRole(row?.role);
    return role && typeof row?.content === 'string' ? [{ role, content: row.content }] : [];
  }) : [];
  // Preserve fields the React game shares with the original profile, without exposing
  // or changing the old storage key. New names (wallet, equipped, ownedItems) are mapped below.
  for (const key of Object.keys(base) as (keyof PlayerProfile)[]) {
    const value = old[key], initial = base[key];
    if (initial !== null && typeof initial === 'object' && !Array.isArray(initial) && object(value)) {
      Object.assign(values, { [key]: value });
    } else if (typeof initial === 'boolean' && typeof value === 'boolean') {
      Object.assign(values, { [key]: value });
    }
  }
  const run = object(old.expedition);
  const target = count(run?.target, -1), depth = count(run?.depth, -1), swings = count(run?.swings, -1);
  const find = object(run?.find);
  const expedition = run && target >= 0 && target < 25 && depth >= 0 && depth < 3 && swings >= 0
    ? { target, depth, swings, maxSwings: count(run.maxSwings, 8), repaired: run.repaired === true,
      marks: Object.fromEntries(Object.entries(object(run.marks) ?? {}).filter(
        (entry): entry is [string, 'found'|'empty'] => /^\d+$/.test(entry[0]) && Number(entry[0]) < 25 &&
          (entry[1] === 'found' || entry[1] === 'empty'))),
      find: find ? { item: typeof find.item === 'string' ? find.item : undefined,
        stars: count(find.stars), fragment: find.fragment === true } : null }
    : null;
  const levels = counts(old.cardLevels), pieces = counts(old.cardPieces);
  return {
    ...values, version: base.version,
    wallet: { stars: count(old.stars, base.wallet.stars), crystals: count(old.crystals, base.wallet.crystals) },
    level: Math.max(1, count(old.level, base.level)),
    happiness: Math.min(100, count(old.happiness, base.happiness)),
    vitality: Math.min(100, count(old.vitality, base.vitality)),
    outfit: equipped.outfit || base.outfit,
    petName: typeof old.petName === 'string' && old.petName.trim() ? old.petName : base.petName,
    userName: typeof old.userName === 'string' ? old.userName : null,
    inventory: quantity, equipped,
    ownedItems: Object.entries(quantity).filter(([, n]) => n > 0).map(([id, quantity]) => ({ id, quantity })),
    playerCards: [...new Set([...Object.keys(levels), ...Object.keys(pieces)])].map(cardId =>
      ({ cardId, level: Math.max(1, levels[cardId] ?? 1), copies: pieces[cardId] ?? 0, completed: (levels[cardId] ?? 0) >= 7 })),
    cardLevels: levels, cardPieces: pieces, messages, expedition,
    storyDates: Array.isArray(old.storyDates) ? old.storyDates.filter((n): n is number => count(n, -1) >= 0) : [],
    memoryKeys: Array.isArray(old.memoryKeys) ? old.memoryKeys.filter((id): id is string => typeof id === 'string') : [],
    lastVisitDay: count(old.lastVisitDay, -1) >= 0 ? Number(old.lastVisitDay) : null,
    greetedDay: count(old.greetedDay, -1) >= 0 ? Number(old.greetedDay) : null,
    craftedStars: count(old.craftedStars), jokers: count(old.jokers, base.jokers),
  };
}
export function legacyProfile(base: PlayerProfile): PlayerProfile | null {
  try { return migrateLegacy(localStorage.getItem(LEGACY_KEY), base); } catch { return null; }
}
