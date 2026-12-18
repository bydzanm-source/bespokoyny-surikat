// CaveScene — сцена пещеры с адаптером рендеринга (§17.1, §15.6)
// Сурикат замечает установленный предмет, взаимодействие с предметами

import { Link } from 'react-router-dom';
import React, { useEffect, useRef } from 'react';
import { MeerkatSceneAdapter } from '@rendering/bridge';
import { useGameStore, selectOutfit, selectPetName } from '@game/state';
import { CurrencyCounter } from '@shared/ui/CurrencyCounter';
import { BottomNavigation } from '@shared/ui/BottomNavigation';

export const CaveScene: React.FC = () => {
  const outfit = useGameStore(selectOutfit);
  const petName = useGameStore(selectPetName);
  const containerRef = useRef<HTMLDivElement>(null);
  const adapterRef = useRef<MeerkatSceneAdapter | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;
    adapterRef.current = new MeerkatSceneAdapter(containerRef);
    adapterRef.current.mount();

    return () => {
      adapterRef.current?.destroy();
      adapterRef.current = null;
    };
  }, []);

  useEffect(() => {
    // Реакция суриката на изменение одежды
    adapterRef.current?.playAction('hop', 760);
  }, [outfit]);

  return (
    <div className="flex flex-col h-screen relative">
      <div className="flex-1 overflow-y-auto pb-20">
        <div className="flex justify-between items-start px-4 py-4">
          <CurrencyCounter />
          <div className="text-sm font-medium text-purple-700">{petName || 'Сурикат'}</div>
        </div>

        <div className="relative h-[600px] mx-4 rounded-2xl overflow-hidden bg-gradient-to-b from-purple-200 to-purple-400 border-2 border-purple-300">
          <div ref={containerRef} className="w-full h-full" />
        </div>

        <div className="p-4 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Link to="/missions" className="bg-white border border-purple-200 rounded-xl p-4 text-left">
              <h3 className="font-semibold text-purple-800">Хотелки дня</h3>
              <p className="text-sm text-purple-600">Выполните ежедневные задания</p>
            </Link>
            <Link to="/expeditions" className="bg-white border border-purple-200 rounded-xl p-4 text-left">
              <h3 className="font-semibold text-purple-800">Раскопки</h3>
              <p className="text-sm text-purple-600">Поиск сокровищ</p>
            </Link>
          </div>
        </div>
      </div>

      <BottomNavigation activeId="cave" />
    </div>
  );
};
