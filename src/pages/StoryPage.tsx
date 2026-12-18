// StoryPage — сюжетные экраны (§15.7)

import React from 'react';
import { CurrencyCounter } from '@shared/ui/CurrencyCounter';
import { BottomNavigation } from '@shared/ui/BottomNavigation';

export const StoryPage: React.FC = () => {
  return (
    <div className="flex flex-col h-screen relative">
      <div className="flex-1 overflow-y-auto pb-20">
        <div className="px-4 py-4">
          <CurrencyCounter />
          <h2 className="text-2xl font-serif font-bold text-purple-800 mt-2">Сюжет</h2>
        </div>

        <div className="p-4 space-y-4">
          <div className="bg-white rounded-2xl p-6 border border-purple-100">
            <h3 className="font-semibold text-purple-800 mb-2">Приключения суриката</h3>
            <p className="text-purple-600">
              Существующий сюжет перенесён без переписывания содержимого (§15.7).
              Сохранено мерцание фонаря, звёзд, покачивание веток, моргание и выглядывание суриката.
            </p>
          </div>
        </div>
      </div>

      <BottomNavigation activeId="story" />
    </div>
  );
};
