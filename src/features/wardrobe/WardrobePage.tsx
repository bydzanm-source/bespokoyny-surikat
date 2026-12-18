// WardrobePage — гардероб, облики, предметы (§15.6)

import React from 'react';
import { useGameStore, selectOutfit } from '@game/state';
import { ITEMS } from '@content/items/catalog';
import { CurrencyCounter } from '@shared/ui/CurrencyCounter';
import { BottomNavigation } from '@shared/ui/BottomNavigation';
import { RarityFrame } from '@shared/ui/RarityFrame';

export const WardrobePage: React.FC = () => {
  const outfit = useGameStore(selectOutfit);
  const ownedItems = useGameStore((state) => state.profile.ownedItems);
  const outfits = ITEMS.filter((i) => i.slot === 'outfit');

  return (
    <div className="flex flex-col h-screen relative">
      <div className="flex-1 overflow-y-auto pb-20">
        <div className="px-4 py-4">
          <CurrencyCounter />
          <h2 className="text-2xl font-serif font-bold text-purple-800 mt-2">Гардероб</h2>
        </div>

        <div className="p-4 space-y-4">
          <div className="bg-white rounded-2xl p-6 border border-purple-100">
            <h3 className="font-semibold text-purple-800 mb-4">Облики</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {outfits.map((item) => {
                const isEquipped = outfit === item.id;
                const isOwned = ownedItems.some((o) => o.id === item.id) || item.price === 0;
                return (
                  <RarityFrame
                    key={item.id}
                    rarity={item.rarity}
                    className={`p-3 cursor-pointer ${
                      isEquipped ? 'border-purple-400 ring-2 ring-purple-400' : 'border-purple-200 hover:border-purple-400'
                    }`}
                  >
                    <div className="flex flex-col items-center gap-2">
                      <div className="w-16 h-16 rounded-xl bg-purple-100 flex items-center justify-center">
                        <span className="text-2xl">🦫</span>
                      </div>
                      <p className="text-xs font-medium text-purple-800">{item.label}</p>
                      {isEquipped && <span className="text-[10px] text-green-600 bg-green-50 px-2 py-0.5 rounded">Надето</span>}
                      {!isOwned && <span className="text-[10px] text-purple-600 bg-purple-50 px-2 py-0.5 rounded">В магазине</span>}
                    </div>
                  </RarityFrame>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <BottomNavigation activeId="profile" />
    </div>
  );
};
