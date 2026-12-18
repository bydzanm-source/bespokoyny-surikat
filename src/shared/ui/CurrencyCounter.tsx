// CurrencyCounter — счётчик валют на каждой странице (§15.1)

import React from 'react';
import { useGameStore, selectWallet } from '@game/state';

export const CurrencyCounter: React.FC = () => {
  const wallet = useGameStore(selectWallet);

  return (
    <div className="flex items-center gap-3">
      <div className="flex items-center gap-1 px-2 py-1 rounded-full bg-white/80 backdrop-blur border border-purple-200">
        {starsIcon()}
        <span className="text-sm font-semibold text-purple-800">{wallet.stars}</span>
      </div>
      <div className="flex items-center gap-1 px-2 py-1 rounded-full bg-white/80 backdrop-blur border border-purple-200">
        {crystalsIcon()}
        <span className="text-sm font-semibold text-purple-800">{wallet.crystals}</span>
      </div>
    </div>
  );
};

function starsIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 14 17.77 11.25 21.02 12.45 14.14 7.45 9.27 14 8.26 12 2" />
    </svg>
  );
}

function crystalsIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="m12 2 4 6 6 1.33-4.67 5.33 1.33 6-6-1.33-4.67 5.33-1.33-6L8 9.33 12 2z" />
    </svg>
  );
}
