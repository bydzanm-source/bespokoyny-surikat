// Published regular offers, pinned to Pages baseline 1c2a698; keep rotating markets and bundles separate.
import type { CurrencyId, ItemDefinition, Rarity } from '@shared/types';
type Offer = Pick<ItemDefinition, 'id' | 'slot' | 'label' | 'currency' | 'price' | 'description'> &
  Partial<Pick<ItemDefinition, 'image' | 'level' | 'tier' | 'craftBonus'>> & { rarity?: string };
const regular: Offer[] = [
  { id: "golden", slot: "outfit", label: "Хранитель звёзд", rarity: "Легендарный", currency: "crystals", price: 5,
    description: "Золотая корона и бархатный плащ со звездой. Новый облик будет виден в пещере, профиле и чате." },
  { id: "aurora", slot: "window", label: "Северное сияние", image: "cave_aurora.webp", currency: "crystals", price: 3,
    description: "Зелёные ленты над заснеженным лесом. Меняет вид из окна в пещере." },
  { id: "amethyst", slot: "desk", label: "Кристалл новолуния", image: "shop_amethyst.png", currency: "crystals", price: 2,
    description: "Гранёный аметист парит над подставкой. Займёт место настольной лампы." },
  { id: "peach", slot: "bed", label: "Персиковая кровать", image: "cave_peach.webp", currency: "stars", price: 1,
    description: "Тёплое персиковое одеяло, кремовая подушка и деревянное изголовье." },
  { id: "rose", slot: "rug", label: "Малиновый коврик", image: "cave_rose.webp", currency: "stars", price: 1,
    description: "Мягкий овальный коврик с цветами и кремовой каймой." },
  { id: "jade", slot: "desk", label: "Толстянка", image: "cave_jade.webp", currency: "stars", price: 1,
    description: "Денежное дерево в терракотовом горшке. Встанет на стол вместо лампы." },
  { id: "nightlight", slot: "desk", label: "Лунный ночник", image: "story_nightlight.png", currency: "stars", price: 1, level: 5,
    description: "Керамический полумесяц заливает стол тёплым светом." },
  { id: "nebula", slot: "picture", label: "Лунный постер", image: "cave_plaque.webp", currency: "stars", price: 1, level: 8,
    description: "Полумесяц и россыпь звёзд на сиреневом небе. Постер в рамке для стены у стола." },
  { id: "girl", slot: "picture", label: "Girl", image: "decor_girl.jpg", currency: "stars", price: 60, craftBonus: 1,
    description: "Портрет в рамке для стены у стола." },
  { id: "sunset", slot: "window", label: "Пурпурный закат", image: "cave_sunset.webp", currency: "stars", price: 60,
    description: "Лиловое небо и последние тёплые лучи над холмами." },
  { id: "meerkat", slot: "outfit", label: "Зомбик", rarity: "Редкий", currency: "stars", price: 150, tier: 2,
    description: "Мягкий зелёный костюм зомбика с капюшоном." }
];
const repeatPrices: Record<number, { currency: CurrencyId; price: number }> = {
  1: { currency: 'stars', price: 60 },
  2: { currency: 'stars', price: 150 },
  3: { currency: 'crystals', price: 4 },
};
const rarityByTier: Record<number, Rarity> = { 1: 'common', 2: 'rare', 3: 'legendary' };
const itemTiers: Record<string, ItemDefinition['tier']> = { golden: 3, aurora: 3, amethyst: 2, nightlight: 2, nebula: 2 };
export const shopCatalog = new Map(regular.map(({ rarity, ...offer }) => {
  const tier = offer.tier ?? itemTiers[offer.id] ?? 1;
  const item: ItemDefinition = { ...offer, tier, rarity: rarity === 'Редкий' ? 'rare' : rarityByTier[tier] ?? 'common' };
  return [item.id, item];
}));
export function shopOffer(item: ItemDefinition, owned: number): ItemDefinition {
  return owned > 0 && item.price === 1 ? { ...item, ...repeatPrices[item.tier] } : item;
}
