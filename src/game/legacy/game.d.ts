import type { LegacyProfile } from './adventure';
import type { CurrencyId } from '@shared/types';
export interface Wish { id: string; bit: number; title: string; hint: string; image: string }
export interface Lesson {
  id: string; title: string; intro: string;
  sections: Array<[string,string]>;
  questions: Array<{prompt:string;choices:string[];correct:number;explanation:string}>;
}
export interface Offer {id:string;label:string;price:number;currency:CurrencyId;level?:number}
type LessonRecord = {stage: string; draft: Array<number|null>; result?: {day:number;passed:boolean;score:number}|null};
export function wishesOn(profile: LegacyProfile, day: number): Wish[];
export function affirmationOn(day: number, level?: number): string;
export function finishWish(profile: LegacyProfile, day: number, id: string): {stars:number}|null;
export function lessonOn(profile: LegacyProfile, day: number): Lesson;
export function lessonState(profile: LegacyProfile, lesson: Lesson): LessonRecord;
export function gradeLesson(profile: LegacyProfile, lesson: Lesson, day: number): boolean;
export function claimDailyGift(profile: LegacyProfile, day: number): boolean;
export function dailyGift(day: number): {item: Offer};
export function marketWindow(): number;
export function marketOffers(period: number): Offer[];
export function buyMarketItem(profile: LegacyProfile, period:number, id:string): boolean;
export function visitDay(profile: LegacyProfile, day: number): boolean;
