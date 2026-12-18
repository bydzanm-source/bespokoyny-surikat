// CaveScene — сцена пещеры с адаптером рендеринга (§17.1, §15.6)
// Сурикат замечает установленный предмет, взаимодействие с предметами

import './cave-world.css';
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
    <main className="cave-world" aria-label="Пещера суриката">
      <div className="cave-world__backdrop" aria-hidden="true" />
      <header className="cave-world__hud">
        <p className="cave-world__name">{petName || 'Сурикат'}</p>
        <CurrencyCounter />
      </header>
      <div className="cave-world__stage" data-testid="game-stage">
        <div ref={containerRef} className="cave-world__actor" />
      </div>
      <aside className="cave-world__actions" aria-label="Действия в пещере">
        <Link to="/missions">
          <span aria-hidden="true">✦</span><strong>Хотелки дня</strong>
        </Link>
        <Link to="/expeditions">
          <span aria-hidden="true">◇</span><strong>Раскопки</strong>
        </Link>
      </aside>
      <BottomNavigation activeId="cave" />
    </main>
  );
};
