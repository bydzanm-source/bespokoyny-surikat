import type {
  CardDefinition,
  CurrencyId,
  ItemDefinition,
  SlotId,
  PlayerProfile,
  CardStatus,
  CourseDefinition,
} from "../../game/types";

export interface CompanionMessage {
  line: string;
  label?: string;
  action?: string;
}
export interface PurchaseOrder {
  kind: string;
  id: string;
  period?: number;
  currency: CurrencyId;
  price: number;
  quantity?: number;
}
export interface CardDrop {
  card: CardDefinition;
  amount: number;
  joker?: boolean;
  jokers?: number;
  copies?: boolean;
}
export interface PresentationReward {
  key?: string;
  stars?: number;
  item?: ItemDefinition | null;
  pieces?: CardDrop;
  drops?: CardDrop[];
  items?: ReadonlyMap<ItemDefinition, number>;
  chests?: string[];
  bonusItem?: ItemDefinition | null;
  crystals?: number;
  vitality?: number;
  doubled?: boolean;
  level?: number | boolean;
  happiness?: number;
  vitalityBonus?: number;
  alreadyClaimed?: boolean;
  rolls?: import("../../game/types").ChestReward["rolls"];
  unlock?: ItemDefinition;
  momentCopy?: CardDefinition;
  id?: string;
  miracle?: boolean;
  fragment?: {
    course: CourseDefinition;
    amount: number;
    ready: boolean;
  } | null;
  vitalityCap?: boolean;
  quantity?: number;
}
export interface ChestPresentation {
  title: string;
  art: string;
  count: string | number;
  note?: string;
  currency?: CurrencyId;
  balance?: number;
  tone?: string;
  drop?: string;
}
export interface Installation {
  slot: SlotId;
  previous: string;
  land?: () => void;
  color: string;
  fly: (point: { x: number; y: number }) => Promise<void>;
}
export type DiaryArrival =
  import("../../features/moments/moment-diary").DiaryArrival;
export type ProfileWriter = (profile: PlayerProfile) => void;
export type UpgradeSnapshot = Pick<CardStatus, "level" | "pieces" | "need"> &
  Partial<CardStatus> & { previous?: CardStatus };
