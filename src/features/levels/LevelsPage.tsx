// LevelsPage — шкала с сундуками и получением доступной награды (§15.1)

import React from 'react';
import { useGameStore, selectLevel } from '@game/state';
import { CurrencyCounter } from '@shared/ui/CurrencyCounter';
import { BottomNavigation } from '@shared/ui/BottomNavigation';
import { GameButton } from '@shared/ui/GameButton';

export const LevelsPage: React.FC = () => {
  const level = useGameStore(selectLevel);

  return (
    <div className="flex flex-col h-screen relative">
      <div className="flex-1 overflow-y-auto pb-20">
        <div className="px-4 py-4">
          <CurrencyCounter />
          <h2 className="text-2xl font-serif font-bold text-purple-800 mt-2">Награды за уровни</h2>
        </div>

        <div className="p-4 space-y-4">
          <div className="bg-white rounded-2xl p-6 border border-purple-100">
            <h3 className="font-semibold text-purple-800 mb-4">Ваш уровень: {level}</h3>
            <div className="space-y-3">
              {[1, 5, 10, 15, 20].map((lvl) => (
                <div key={lvl} className="p-3 rounded border border-purple-200 bg-white flex justify-between items-center">
                  <div>
                    <p className="font-semibold text-purple-800">Уровень {lvl}</p>
                    <p className="text-xs text-purple-600">Сундук наград</p>
                  </div>
                  <span className="text-sm font-medium">{lvl <= level ? 'Получено' : 'Закрыто'}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4">
            <GameButton onClick={() => {}} className="w-full">
              Получить награду
            </GameButton>
          </div>
        </div>
      </div>

      <BottomNavigation activeId="profile" />
    </div>
  );
};
