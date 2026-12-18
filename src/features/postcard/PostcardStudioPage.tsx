// PostcardStudioPage — открытки, запечатывание конверта, перелёт в альбом (§15.3)

import React from 'react';
import { useGameStore } from '@game/state';
import { CurrencyCounter } from '@shared/ui/CurrencyCounter';
import { BottomNavigation } from '@shared/ui/BottomNavigation';

export const PostcardStudioPage: React.FC = () => {
  const postcard = useGameStore((state) => state.profile.postcard);

  return (
    <div className="flex flex-col h-screen relative">
      <div className="flex-1 overflow-y-auto pb-20">
        <div className="px-4 py-4">
          <CurrencyCounter />
          <h2 className="text-2xl font-serif font-bold text-purple-800 mt-2">Почта суриката</h2>
        </div>

        <div className="p-4 space-y-4">
          <div className="bg-white rounded-2xl p-6 border border-purple-100">
            <h3 className="font-semibold text-purple-800 mb-4">Открытка от суриката</h3>
            <div className="flex items-center gap-4">
              <div className="w-24 h-24 rounded-xl bg-purple-100 flex items-center justify-center">
                <span className="text-4xl">📬</span>
              </div>
              <div>
                <p className="text-purple-600">
                  {postcard ? 'Открытка получена и сохранена в альбоме' : 'Откройте письмо в профиле'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <BottomNavigation activeId="profile" />
    </div>
  );
};
