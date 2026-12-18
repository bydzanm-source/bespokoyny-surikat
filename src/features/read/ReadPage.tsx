// ReadPage — чтение карт, инфо (§15.2)

import React from 'react';
import { CurrencyCounter } from '@shared/ui/CurrencyCounter';
import { BottomNavigation } from '@shared/ui/BottomNavigation';

export const ReadPage: React.FC = () => {
  return (
    <div className="flex flex-col h-screen relative">
      <div className="flex-1 overflow-y-auto pb-20">
        <div className="px-4 py-4">
          <CurrencyCounter />
          <h2 className="text-2xl font-serif font-bold text-purple-800 mt-2">Чтение</h2>
        </div>

        <div className="p-4 space-y-4">
          <div className="bg-white rounded-2xl p-6 border border-purple-100">
            <h3 className="font-semibold text-purple-800 mb-4">Карты и инфо</h3>
            <p className="text-purple-600">
              На каждой карте виден уровень. Все предусмотренные карты имеют семь уровней
              с соответствующими обликами и живыми деталями.
            </p>
          </div>
        </div>
      </div>

      <BottomNavigation activeId="collection" />
    </div>
  );
};
