// ChestOpenDialog — открытие сундука с анимацией (§15.5)

import React, { useState } from 'react';
import { useGameStore } from '@game/state';
import { chestCatalog } from '@content/chests/catalog';
import { Dialog } from '@shared/ui/Dialog';
import { GameButton } from '@shared/ui/GameButton';

export const ChestOpenDialog: React.FC = () => {
  const crystals = useGameStore((state) => state.profile.wallet.crystals);
  const [selectedChest, setSelectedChest] = useState<string | null>(null);
  const [opening, setOpening] = useState(false);

  const chests = Array.from(chestCatalog.values());

  const handleOpen = (chestId: string) => {
    const chest = chestCatalog.get(chestId);
    if (!chest) return;
    if (crystals < chest.price.amount) return;
    setSelectedChest(chestId);
    setOpening(true);
  };

  return (
    <Dialog
      open={true}
      onClose={() => {}}
      title="Сундуки"
      confirmLabel="Закрыть"
    >
      <div className="p-4 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {chests.map((chest) => {
            const affordable = crystals >= chest.price.amount;
            return (
              <div
                key={chest.id}
                className={`p-4 rounded-xl border-2 ${
                  affordable ? 'border-purple-200 bg-white' : 'border-gray-200 bg-gray-50'
                }`}
              >
                <h3 className="font-semibold text-purple-800">{chest.title}</h3>
                <p className="text-sm text-purple-600">{chest.rarity}</p>
                <div className="mt-2 flex items-center gap-1">
                  ◆ <span className="text-sm font-medium">{chest.price.amount}</span>
                </div>
                <GameButton
                  onClick={() => handleOpen(chest.id)}
                  disabled={!affordable || opening}
                  variant={affordable ? 'primary' : 'secondary'}
                >
                  Открыть
                </GameButton>
              </div>
            );
          })}
        </div>

        {selectedChest && opening && (
          <div className="text-center py-4">
            <p className="text-purple-600 font-medium">Открытие сундука…</p>
            <div className="text-4xl mt-2">🎁</div>
          </div>
        )}
      </div>
    </Dialog>
  );
};
