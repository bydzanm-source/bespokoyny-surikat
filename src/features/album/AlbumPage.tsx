// AlbumPage — альбом воспоминаний, открытия, медали, кубок (§15.3)

import React from 'react';
import { useGameStore, selectMemoryKeys, selectDiscoveries } from '@game/state';
import { CurrencyCounter } from '@shared/ui/CurrencyCounter';
import { BottomNavigation } from '@shared/ui/BottomNavigation';

export const AlbumPage: React.FC = () => {
  const memoryKeys = useGameStore(selectMemoryKeys);
  const discoveries = useGameStore(selectDiscoveries);

  return (
    <div className="flex flex-col h-screen relative">
      <div className="flex-1 overflow-y-auto pb-20">
        <div className="px-4 py-4">
          <CurrencyCounter />
          <h2 className="text-2xl font-serif font-bold text-purple-800 mt-2">Альбом пещеры</h2>
        </div>

        <div className="p-4 space-y-4">
          <div className="bg-white rounded-2xl p-6 border border-purple-100">
            <h3 className="font-semibold text-purple-800 mb-4">Воспоминания</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {[
                { id: 'paw', title: 'Первый шаг', icon: '🐾' },
                { id: 'stars', title: 'Четыре хотелки', icon: '⭐' },
                { id: 'home', title: 'Дом по-нашему', icon: '🏠' },
                { id: 'letter', title: 'Письмо у окна', icon: '📬' },
                { id: 'lantern', title: 'Первый огонёк', icon: '🏮' },
                { id: 'moon', title: 'Три тихих вечера', icon: '🌙' },
              ].map((memory) => {
                const earned = memoryKeys.includes(memory.id);
                return (
                  <div key={memory.id} className={`p-4 rounded-xl border border-purple-200 ${earned ? 'bg-purple-50' : 'bg-gray-50'}`}>
                    <div className="text-3xl mb-2">{memory.icon}</div>
                    <h4 className="font-semibold text-purple-800">{memory.title}</h4>
                    <p className="text-xs text-purple-600">{earned ? 'Получено' : 'Закрыто'}</p>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-purple-100">
            <h3 className="font-semibold text-purple-800 mb-4">Открытия</h3>
            <p className="text-sm text-purple-600">Всего открытий: {Object.keys(discoveries).length}</p>
          </div>
        </div>
      </div>

      <BottomNavigation activeId="collection" />
    </div>
  );
};
