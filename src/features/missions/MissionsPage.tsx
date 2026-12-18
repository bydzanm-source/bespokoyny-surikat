// MissionsPage — хотелки дня (§15.1, §15.3)
// Сохранена надпись «ХОТЕЛКИ», переход к упражнениям

import React from 'react';
import { useGameStore, selectDays } from '@game/state';
import { CurrencyCounter } from '@shared/ui/CurrencyCounter';
import { BottomNavigation } from '@shared/ui/BottomNavigation';
import { GameButton } from '@shared/ui/GameButton';

export const MissionsPage: React.FC = () => {
  const days = useGameStore(selectDays);
  const today = Date.now();
  const dayMask = days[today] ?? 0;

  const wishList = [
    { id: 'affirmation', title: 'Аффирмация дня', hint: 'Повтори фразу за сурикатом', bit: 1 },
    { id: 'treat', title: 'Кормление', hint: 'Покорми суриката', bit: 2 },
    { id: 'wash', title: 'Купание', hint: 'Искупай суриката', bit: 2 },
    { id: 'music', title: 'Музыка', hint: 'Послушай музыку с сурикатом', bit: 2 },
  ];

  return (
    <div className="flex flex-col h-screen relative">
      <div className="flex-1 overflow-y-auto pb-20">
        <div className="px-4 py-4">
          <CurrencyCounter />
          <h2 className="text-2xl font-serif font-bold text-purple-800 mt-2">ХОТЕЛКИ</h2>
        </div>

        <div className="p-4 space-y-4">
          <div className="bg-white rounded-2xl p-6 border border-purple-100">
            <h3 className="font-semibold text-purple-800 mb-4">Хотелки на сегодня</h3>
            <div className="space-y-3">
              {wishList.map((wish) => {
                const done = Boolean(dayMask & wish.bit);
                return (
                  <div key={wish.id} className={`p-4 rounded-xl border border-purple-200 ${done ? 'bg-green-50' : 'bg-white'}`}>
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-semibold text-purple-800">{wish.title}</h4>
                        <p className="text-sm text-purple-600">{wish.hint}</p>
                      </div>
                      {done && <span className="text-green-600 font-medium">✓ Выполнено</span>}
                    </div>
                    <GameButton
                      disabled={done}
                      onClick={() => {}}
                      variant={done ? 'secondary' : 'primary'}
                    >
                      {done ? 'Готово' : 'Выполнить'}
                    </GameButton>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-4">
            <GameButton onClick={() => {}} className="w-full">
              К упражнениям
            </GameButton>
          </div>
        </div>
      </div>

      <BottomNavigation activeId="missions" />
    </div>
  );
};
