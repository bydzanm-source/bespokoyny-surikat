// QuietPage — звуки и покой, сказки на ночь (§15.4)

import React from 'react';
import { CurrencyCounter } from '@shared/ui/CurrencyCounter';
import { BottomNavigation } from '@shared/ui/BottomNavigation';
import { QUIET_SCENES } from '@content/quiet/catalog';

export const QuietPage: React.FC = () => {
  return (
    <div className="flex flex-col h-screen relative">
      <div className="flex-1 overflow-y-auto pb-20">
        <div className="px-4 py-4">
          <CurrencyCounter />
          <h2 className="text-2xl font-serif font-bold text-purple-800 mt-2">Тишина</h2>
        </div>

        <div className="p-4 space-y-4">
          <div className="bg-white rounded-2xl p-6 border border-purple-100">
            <h3 className="font-semibold text-purple-800 mb-4">Звуки и покой</h3>
            <p className="text-purple-600 mb-4">
              Объединённая последовательность звуков и покоя, затем сказки на ночь.
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {QUIET_SCENES.map((scene) => (
                <div key={scene.id} className="p-3 rounded-xl border border-purple-200 bg-white text-center">
                  <div className="text-2xl mb-1">🌙</div>
                  <p className="text-xs font-medium text-purple-700">{scene.title}</p>
                  <p className="text-[10px] text-purple-500">{scene.fragments} фрагментов</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <BottomNavigation activeId="profile" />
    </div>
  );
};
