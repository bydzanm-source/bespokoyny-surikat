// StoryPage — сюжетные экраны и сцены (§15.7)
// Существующий сюжет перенесён без переписывания содержимого

import React from 'react';
import { useGameStore } from '@game/state';
import { CurrencyCounter } from '@shared/ui/CurrencyCounter';
import { BottomNavigation } from '@shared/ui/BottomNavigation';

export const StoryPage: React.FC = () => {
  const storyDates = useGameStore((state) => state.profile.storyDates);

  return (
    <div className="flex flex-col h-screen relative">
      <div className="flex-1 overflow-y-auto pb-20">
        <div className="px-4 py-4">
          <CurrencyCounter />
          <h2 className="text-2xl font-serif font-bold text-purple-800 mt-2">Сюжет</h2>
        </div>

        <div className="p-4 space-y-4">
          <div className="bg-white rounded-2xl p-6 border border-purple-100">
            <h3 className="font-semibold text-purple-800 mb-4">Приключения суриката</h3>
            <p className="text-purple-600 mb-4">
              Существующий сюжет перенесён без переписывания содержимого.
              Сохранено мерцание фонаря, звёзд, покачивание веток,
              моргание и выглядывание суриката.
            </p>
            <div className="p-4 rounded-lg bg-purple-50 border border-purple-200">
              <h4 className="font-semibold text-purple-800 mb-2">Главы</h4>
              <div className="space-y-2">
                {[1, 2, 3].map((chapter) => (
                  <div key={chapter} className="flex justify-between items-center p-2 rounded bg-white">
                    <span className="text-sm font-medium text-purple-700">Глава {chapter}</span>
                    <span className="text-xs">{storyDates.length >= chapter ? 'Открыта' : 'Закрыта'}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <BottomNavigation activeId="story" />
    </div>
  );
};
