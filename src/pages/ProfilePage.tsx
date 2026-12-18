// ProfilePage — профиль, настройки, экспорт/импорт прогресса (§13, §7)

import { Link } from 'react-router-dom';
import React, { useState } from 'react';
import { useGameStore, selectLevel, selectHappiness, selectVitality, selectPetName, selectOutfit } from '@game/state';
import { CurrencyCounter } from '@shared/ui/CurrencyCounter';
import { BottomNavigation } from '@shared/ui/BottomNavigation';
import { GameButton } from '@shared/ui/GameButton';

export const ProfilePage: React.FC = () => {
  const level = useGameStore(selectLevel);
  const happiness = useGameStore(selectHappiness);
  const vitality = useGameStore(selectVitality);
  const petName = useGameStore(selectPetName);
  const outfit = useGameStore(selectOutfit);
  const [exportJson, setExportJson] = useState<string>('');

  const handleExport = () => {
    // Экспорт прогресса в JSON (§13)
    setExportJson(JSON.stringify({ version: 1, exportedAt: Date.now() }, null, 2));
  };

  return (
    <div className="flex flex-col h-screen relative">
      <div className="flex-1 overflow-y-auto pb-20">
        <div className="px-4 py-4">
          <CurrencyCounter />
          <h2 className="text-2xl font-serif font-bold text-purple-800 mt-2">Профиль</h2>
        </div>

        <div className="p-4 space-y-6">
          <div className="bg-white rounded-2xl p-6 border border-purple-100">
            <div className="flex items-center gap-4">
              <div className="w-24 h-24 rounded-full bg-purple-100 flex items-center justify-center text-4xl">
                🦫
              </div>
              <div>
                <h3 className="font-semibold text-purple-800">{petName || 'Сурикат'}</h3>
                <p className="text-sm text-purple-600">Облик: {outfit}</p>
              </div>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-4">
              <div className="p-3 rounded-xl bg-purple-50">
                <div className="text-xs text-purple-500">Уровень</div>
                <div className="text-lg font-bold text-purple-800">{level}</div>
              </div>
              <div className="p-3 rounded-xl bg-green-50">
                <div className="text-xs text-green-600">Счастье</div>
                <div className="text-lg font-bold text-green-800">{happiness}%</div>
              </div>
              <div className="p-3 rounded-xl bg-blue-50">
                <div className="text-xs text-blue-600">Сила</div>
                <div className="text-lg font-bold text-blue-800">{vitality}%</div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-purple-100">
            <h4 className="font-semibold text-purple-800 mb-4">Быстрые действия</h4>
            <Link to="/chat">Чат с сурикатом</Link>
            <div className="grid grid-cols-2 gap-3">
              <GameButton onClick={() => {}} variant="secondary">Крафт</GameButton>
              <GameButton onClick={() => {}} variant="secondary">Сундуки</GameButton>
              <GameButton onClick={() => {}} variant="secondary">Инвентарь</GameButton>
              <GameButton onClick={() => {}} variant="secondary">Гардероб</GameButton>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-purple-100">
            <h4 className="font-semibold text-purple-800 mb-4">Экспорт прогресса</h4>
            <p className="text-sm text-purple-600 mb-4">
              Сохраните код прогресса, чтобы перенести его на другое устройство.
            </p>
            <GameButton onClick={handleExport}>Скопировать код сохранения</GameButton>
            {exportJson && (
              <div className="mt-4">
                <textarea
                  value={exportJson}
                  readOnly
                  className="w-full h-32 p-3 rounded-lg border border-purple-200 text-sm font-mono"
                />
              </div>
            )}
          </div>
        </div>
      </div>

      <BottomNavigation activeId="profile" />
    </div>
  );
};
