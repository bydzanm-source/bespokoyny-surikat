// PracticeView — просмотр практики с 7 уровнями (§15.3)

import React from 'react';
import { useGameStore, selectPlayerPractices } from '@game/state';
import { practiceCatalog } from '@content/practices/catalog';
import { ProgressBar } from '@shared/ui/ProgressBar';

export const PracticeView: React.FC = () => {
  const playerPractices = useGameStore(selectPlayerPractices);
  const practices = Array.from(practiceCatalog.values());

  const practiceItems = practices.map((practice) => {
    const playerPractice = playerPractices.find((p) => p.practiceId === practice.id);
    const level = playerPractice?.level || 1;
    const completed = playerPractice?.passed || false;
    return (
      <div key={practice.id} className="p-4 rounded-xl border border-purple-200 bg-white">
        <div className="flex justify-between items-start">
          <div>
            <h3 className="font-semibold text-purple-800">{practice.title}</h3>
            <p className="text-sm text-purple-600">Уровень: {level} / 7</p>
          </div>
          {completed && <span className="text-green-600 font-medium">✓ Завершено</span>}
        </div>
        <ProgressBar value={level} max={7} color="#ba6b31" />
      </div>
    );
  });

  return (
    <div className="p-4 space-y-4">
      <h2 className="text-xl font-serif font-bold text-purple-800">Тренажёры</h2>
      <div className="space-y-3">{practiceItems}</div>
    </div>
  );
};
