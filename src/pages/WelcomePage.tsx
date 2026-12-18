// WelcomePage — экран приветствия

import React from 'react';
import { useGameStore } from '@game/state';
import { useNavigate } from 'react-router-dom';
import { GameButton } from '@shared/ui/GameButton';

export const WelcomePage: React.FC = () => {
  const { save } = useGameStore((state) => ({
    save: state.save,
  }));
  const navigate = useNavigate();

  const handleEnter = async () => {
    await save();
    navigate('/cave');
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-b from-purple-50 to-purple-100 p-6">
      <div className="text-center max-w-md">
        <h1 className="text-4xl font-serif font-bold text-purple-800 mb-2">Беспокойный Сурикат</h1>
        <p className="text-purple-600 mb-8">Ваш сурикат ждёт в пещере.</p>

        <GameButton onClick={handleEnter} className="w-full">
          Зайти в пещеру
        </GameButton>
      </div>
    </div>
  );
};
