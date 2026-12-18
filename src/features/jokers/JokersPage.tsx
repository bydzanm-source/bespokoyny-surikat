// JokersPage — карты джокеров, улучшение и применение (§15.4)

import React from 'react';
import { useGameStore, selectJokers } from '@game/state';
import { CurrencyCounter } from '@shared/ui/CurrencyCounter';
import { BottomNavigation } from '@shared/ui/BottomNavigation';

export const JokersPage: React.FC = () => {
  const jokers = useGameStore(selectJokers);

  return (
    <div className="flex flex-col h-screen relative">
      <div className="flex-1 overflow-y-auto pb-20">
        <div className="px-4 py-4">
          <CurrencyCounter />
          <h2 className="text-2xl font-serif font-bold text-purple-800 mt-2">Джокеры</h2>
        </div>

        <div className="p-4 space-y-4">
          <div className="bg-white rounded-2xl p-6 border border-purple-100">
            <h3 className="font-semibold text-purple-800 mb-4">Карты джокеров</h3>
            <div className="p-6 text-center">
              <div className="text-4xl mb-2">🃏</div>
              <p className="text-purple-600">У вас джокеров: {jokers}</p>
              <p className="text-sm text-purple-500 mt-2">Используйте джокеры для улучшения карт</p>
            </div>
          </div>
        </div>
      </div>

      <BottomNavigation activeId="collection" />
    </div>
  );
};
