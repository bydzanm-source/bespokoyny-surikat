import type { ExpeditionState, PlayerProfile, Wallet } from '@shared/types';
export type LegacyProfile = PlayerProfile & Wallet & { equipment: string; owned: string[]; expedition: ExpeditionState | null };
export type ChestKey = 'common' | 'rare' | 'epic';
export type Prize = { stars: number; item?: {id: string; label: string} | null; fragment?: {course: {title: string}} | null };
export const chestTypes: Record<ChestKey,{title:string;stars:number;price:number}>;
export const buyChest: (p: LegacyProfile, k: ChestKey, quantity?: number) => boolean;
export const openChest: (p: LegacyProfile, day: number, k: ChestKey, quantity?: number) =>
  (Prize & {pieces:{card:{title?:string;label?:string;id:string};amount:number}}) | null;
export const digCost: number;
export const digSize: number;
export const digLayers: string[];
export const digTaskGoal: number;
export const digTaskProgress: (p: LegacyProfile, day: number) => number;
export const startDig: (p: LegacyProfile, day: number) => boolean;
export const digCell: (p: LegacyProfile, index: number) => 'found'|'empty'|null;
export const descendDig: (p: LegacyProfile) => boolean;
export const repairDig: (p: LegacyProfile, currency: keyof Wallet) => boolean;
export const finishDig: (p: LegacyProfile, day: number) => Prize | null;
