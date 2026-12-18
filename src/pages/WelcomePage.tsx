// WelcomePage — экран приветствия

import React, { useState } from 'react';
import { useGameStore } from '@game/state';
import { useNavigate } from 'react-router-dom';
import { GameButton } from '@shared/ui/GameButton';

export const WelcomePage: React.FC = () => {
  const { petName, setPetName, save } = useGameStore(
    (state) => ({
      petName: state.profile.petName,
      setPetName: state.setPetName,
      save: state.save,
    })
  );
  const navigate = useNavigate();
  const [name, setName] = useState(petName || 'Сурикат');

  const handleEnter = async () => {
    if (name) {
      setPetName(name);
      await save();
      navigate('/cave');
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-b from-purple-50 to-purple-100 p-6">
      <div className="text-center max-w-md">
        <h1 className="text-4xl font-serif font-bold text-purple-800 mb-2">Беспокойный Сурикат</h1>
        <p className="text-purple-600 mb-8">Ваш сурикат ждёт в пещере.</p>

        <div className="mb-8">
          <label className="block text-sm font-medium text-purple-700 mb-2">
            Как назовём суриката?
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-purple-200 bg-white text-purple-800 focus:ring-2 focus:ring-purple-400 outline-none"
            placeholder="Сурикат"
          />
        </div>

        <GameButton onClick={handleEnter} className="w-full">
          Зайти в пещеру
        </GameButton>
        <p className="mt-4"><a className="underline" href="./classic.html">Классическая версия</a> (отдельный прогресс)</p>
      </div>
    </div>
  );
};
