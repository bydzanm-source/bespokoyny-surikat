// ShopPage — лавка с сундуками и предметами (§15.5, §18)

import React, { useState } from 'react';
import { useGameStore, selectWallet } from '@game/state';
import { CurrencyCounter } from '@shared/ui/CurrencyCounter';
import { BottomNavigation } from '@shared/ui/BottomNavigation';
import { ITEMS } from '@content/items/catalog';
import { RarityFrame } from '@shared/ui/RarityFrame';
import { ChestOpenDialog } from '@features/chests/ChestOpenDialog';

export const ShopPage: React.FC = () => {
  const wallet = useGameStore(selectWallet);
  const [showChests, setShowChests] = useState(false);
  const items = ITEMS.filter((i) => i.price > 0);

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
                    disabled={!affordable}
                    className={`w-full mt-2 py-2 rounded-lg font-medium ${
                      affordable
                        ? 'bg-purple-600 text-white hover:bg-purple-700 disabled:opacity-50'
                        : 'bg-gray-100 text-gray-400'
                    }`}
                  >
                    Купить
                  </button>
                </RarityFrame>
              );
            })}
          </div>
        </div>
      </div>

      {showChests && <ChestOpenDialog />}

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
