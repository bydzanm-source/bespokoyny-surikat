// MailPage — почта суриката, открытки (§15.3, §15.5)

import React from 'react';
import { useGameStore } from '@game/state';
import { CurrencyCounter } from '@shared/ui/CurrencyCounter';
import { BottomNavigation } from '@shared/ui/BottomNavigation';
import { GameButton } from '@shared/ui/GameButton';

export const MailPage: React.FC = () => {
  const postcard = useGameStore((state) => state.profile.postcard);

  return (
    <div className="flex flex-col h-screen relative">
      <div className="flex-1 overflow-y-auto pb-20">
        <div className="px-4 py-4">
          <CurrencyCounter />
          <h2 className="text-2xl font-serif font-bold text-purple-800 mt-2">Почта пещеры</h2>
        </div>

        <div className="p-4 space-y-4">
          <div className="bg-white rounded-2xl p-6 border border-purple-100">
            <h3 className="font-semibold text-purple-800 mb-4">Открытки</h3>
            <div className="flex items-center gap-4">
              <div className="w-24 h-24 rounded-xl bg-purple-100 flex items-center justify-center">
                <span className="text-4xl">📬</span>
              </div>
              <div>
                <h4 className="font-semibold text-purple-800">Письмо от суриката</h4>
                <p className="text-sm text-purple-600">{postcard ? 'Получено' : 'Ещё не получено'}</p>
              </div>
            </div>
            <GameButton onClick={() => {}} disabled={!postcard}>
              Открыть письмо
            </GameButton>
          </div>
        </div>
      </div>

      <BottomNavigation activeId="profile" />
    </div>
  );
};
