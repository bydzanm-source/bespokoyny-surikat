// App — корневой компонент (§13 — при запуске загрузить и проверить снимок)

import React, { useEffect, useState } from 'react';
import { useGameStore } from '@game/state';
import { Providers } from '@app/providers';
import { Router } from '@app/router';

export const App: React.FC = () => {
  const [isReady, setIsReady] = useState(false);
  const { load } = useGameStore((state) => ({
    load: state.load,
  }));

  useEffect(() => {
    load().then(() => setIsReady(true));
  }, [load]);

  if (!isReady) {
    return (
      <div className="flex items-center justify-center h-screen bg-purple-50">
        <div className="flex flex-col items-center gap-4">
          <div className="text-4xl">🦫</div>
          <p className="text-purple-600">Загрузка пещеры…</p>
        </div>
      </div>
    );
  }

  return (
    <Providers>
      <Router />
    </Providers>
  );
};
