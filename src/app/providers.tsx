// Providers — Zustand хранилище и аудио (§13, §17.3)

import React, { useEffect } from 'react';
import { audio } from '@infrastructure/audio';

interface ProvidersProps {
  children: React.ReactNode;
}

export const Providers: React.FC<ProvidersProps> = ({ children }) => {
  useEffect(() => {
    audio.init();
    audio.resume();
  }, []);

  return <>{children}</>;
};
