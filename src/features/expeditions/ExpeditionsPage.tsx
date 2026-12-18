// ExpeditionsPage — раскопки и существующие активности (§15.6)

import React from 'react';
import { useGameStore } from '@game/state';
import { CurrencyCounter } from '@shared/ui/CurrencyCounter';
import { BottomNavigation } from '@shared/ui/BottomNavigation';
import { GameButton } from '@shared/ui/GameButton';

export const ExpeditionsPage: React.FC = () => {
  const expedition = useGameStore((state) => state.profile.expedition);

  return (
    <div className="flex flex-col h-screen relative">
      <div className="flex-1 overflow-y-auto pb-20">
        <div className="px-4 py-4">
          <CurrencyCounter />
          <h2 className="text-2xl font-serif font-bold text-purple-800 mt-2">Раскопки</h2>
        </div>

        <div className="p-4 space-y-4">
          <div className="bg-white rounded-2xl p-6 border border-purple-100">
            <h3 className="font-semibold text-purple-800 mb-4">Поиск сокровищ</h3>
            <p className="text-purple-600 mb-4">
              Новые результаты раскопок явно показываются.
            </p>
            {expedition ? (
              <div className="p-4 rounded-lg bg-purple-50 border border-purple-200">
                <h4 className="font-semibold text-purple-800 mb-2">Активная вылазка</h4>
                <p className="text-sm text-purple-600">Глубина: {expedition.depth}</p>
                <GameButton onClick={() => {}} className="w-full">
                  Продолжить
                </GameButton>
              </div>
            ) : (
              <GameButton onClick={() => {}} className="w-full">
                Начать раскопки
              </GameButton>
            )}
          </div>
        </div>
      </div>

      <BottomNavigation activeId="cave" />
    </div>
  );
};
