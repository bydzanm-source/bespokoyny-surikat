// MomentDiaryPage — дневник моментов, избранные фразы (§15.3)

import React from 'react';
import { useGameStore } from '@game/state';
import { CurrencyCounter } from '@shared/ui/CurrencyCounter';
import { BottomNavigation } from '@shared/ui/BottomNavigation';

export const MomentDiaryPage: React.FC = () => {
  const memories = useGameStore((state) => state.profile.memoryKeys);

  return (
    <div className="flex flex-col h-screen relative">
      <div className="flex-1 overflow-y-auto pb-20">
        <div className="px-4 py-4">
          <CurrencyCounter />
          <h2 className="text-2xl font-serif font-bold text-purple-800 mt-2">Дневник моментов</h2>
        </div>

        <div className="p-4 space-y-4">
          <div className="bg-white rounded-2xl p-6 border border-purple-100">
            <h3 className="font-semibold text-purple-800 mb-4">Мои моменты</h3>
            <p className="text-purple-600 mb-4">Избранные фразы и способы записи</p>
            <div className="space-y-2">
              {memories.map((key, index) => (
                <div key={index} className="p-3 rounded border border-purple-200 bg-white">
                  <p className="text-sm text-purple-800">Запись {index + 1}: {key}</p>
                </div>
              ))}
              {memories.length === 0 && (
                <p className="text-purple-600 text-center">Пока нет записей</p>
              )}
            </div>
          </div>
        </div>
      </div>

      <BottomNavigation activeId="profile" />
    </div>
  );
};
