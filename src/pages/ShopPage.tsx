// ShopPage — лавка с сундуками и предметами (§15.5, §18)

import React, { useState } from 'react';
import { useGameStore, selectWallet } from '@game/state';
import { dailyShop, type Action } from '@game/legacyAdventure';
import { CurrencyCounter } from '@shared/ui/CurrencyCounter';
import { BottomNavigation } from '@shared/ui/BottomNavigation';
import { shopCatalog, shopOffer } from '@content/items/shopCatalog';
import { RarityFrame } from '@shared/ui/RarityFrame';
import { ChestOpenDialog } from '@features/chests/ChestOpenDialog';

export const ShopPage: React.FC = () => {
  const wallet = useGameStore(selectWallet);
  const level = useGameStore(state => state.profile.level);
  const buyItem = useGameStore(state => state.buyItem);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  async function buy(id: string) {
    if (busy) return;
    setBusy(true);
    try { await buyItem(id); setNotice('Предмет куплен и экипирован'); }
    catch (error) { setNotice(error instanceof Error ? error.message : 'Не удалось сохранить покупку'); }
    finally { setBusy(false); }
  }
  const profile = useGameStore(state => state.profile);
  const adventure = useGameStore(state => state.adventure);
  const market = dailyShop();
  const boughtToday = profile.activityDays[market.day]?.marketPurchases ?? [];
  async function marketAct(action: Action) {
    if (busy) return;
    setBusy(true);
    try { setNotice(await adventure(action)); }
    catch (error) { setNotice(error instanceof Error ? error.message : 'Не удалось сохранить действие'); }
    finally { setBusy(false); }
  }
  const [showChests, setShowChests] = useState(false);
  const inventory = useGameStore(state => state.profile.inventory);
  const items = Array.from(shopCatalog.values(), item => shopOffer(item, inventory[item.id] ?? 0));

  return (
    <div className="flex flex-col h-screen relative">
      <div className="flex-1 overflow-y-auto pb-20">
        <div className="px-4 py-4">
          <CurrencyCounter />
          <h2 className="text-2xl font-serif font-bold text-purple-800 mt-2">Лавка</h2>
        </div>

        <div className="p-4">
          <GameButtonShop onClick={() => setShowChests(true)}>
            Открыть сундуки
          </GameButtonShop>

          <section className="mt-4 p-3 border rounded bg-white space-y-2">
            <h3 className="font-semibold">Предметы дня</h3>
            <p>Подарок: {market.gift.label}</p>
            <button type="button" disabled={busy || profile.giftDays[market.day]}
              onClick={() => void marketAct({kind:'gift'})}>Забрать подарок</button>
            {market.offers.map(offer => <div key={offer.id} className="flex justify-between gap-2">
              <span>{offer.label}</span>
              <button type="button" disabled={busy || boughtToday.includes(offer.id) || wallet[offer.currency] < offer.price || level < (offer.level ?? 1)}
                onClick={() => void marketAct({kind:'market', id:offer.id, period:market.period})}>
                {boughtToday.includes(offer.id) ? 'Куплено' : `Купить · ${offer.price} ${offer.currency === 'stars' ? '★' : '◆'}`}
              </button>
            </div>)}
          </section>
          <p role="status">{notice}</p>
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {items.map((item) => {
              const affordable =
                item.currency === 'stars' ? wallet.stars >= item.price : wallet.crystals >= item.price;
              return (
                <RarityFrame key={item.id} rarity={item.rarity} className="p-3">
                  <h3 className="font-semibold text-purple-800">{item.label}</h3>
                  <p className="text-xs text-purple-600">{item.description}</p>
                  <div className="mt-2 flex items-center gap-1">
                    {item.currency === 'stars' ? '★' : '◆'}
                    <span className="text-sm font-medium">{item.price}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => void buy(item.id)}
                    disabled={busy || !affordable || level < (item.level ?? 1)}
                    className={`w-full mt-2 py-2 rounded-lg font-medium ${
                      affordable
                        ? 'bg-purple-600 text-white hover:bg-purple-700 disabled:opacity-50'
                        : 'bg-gray-100 text-gray-400'
                    }`}
                  >
                    {level < (item.level ?? 1) ? `С уровня ${item.level}` : 'Купить'}
                  </button>
                </RarityFrame>
              );
            })}
          </div>
        </div>
      </div>

      {showChests && <ChestOpenDialog onClose={() => setShowChests(false)} />}

      <BottomNavigation activeId="shop" />
    </div>
  );
};

function GameButtonShop({ onClick, children }: { onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className="w-full py-3 rounded-lg font-semibold bg-purple-600 text-white shadow-[0_3px_0_#5b3a6e] active:translate-y-[2px]"
    >
      {children}
    </button>
  );
}
