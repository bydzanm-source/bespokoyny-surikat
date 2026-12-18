// CollectionPage — страница коллекции с карточками и улучшением (§15.2)

import React, { useState } from 'react';
import { useGameStore } from '@game/state';
import { CurrencyCounter } from '@shared/ui/CurrencyCounter';
import { BottomNavigation } from '@shared/ui/BottomNavigation';
import { CollectionGrid } from '@features/collection/CollectionGrid';
import { cardCatalog } from '@content/cards/catalog';
import { Dialog } from '@shared/ui/Dialog';

interface CardDetailsProps {
  cardId: string;
  open: boolean;
  onClose: () => void;
}

const CardDetails: React.FC<CardDetailsProps> = ({ cardId, open, onClose }) => {
  const card = cardCatalog.get(cardId);
  const playerCards = useGameStore((state) => state.profile.playerCards);
  const playerCard = playerCards.find((c) => c.cardId === cardId);
  const currentLevel = playerCard?.level || 1;
  const copies = useGameStore((state) => state.profile.cardPieces[cardId] || 0);
  const stars = useGameStore((state) => state.profile.wallet.stars);

  const canUpgrade =
    currentLevel < 7 &&
    copies >= 3 &&
    stars >= 100 * currentLevel;

  const handleUpgrade = () => {
    // Вызов команды улучшения через прикладной слой
    onClose();
  };

  if (!card || !open) return null;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={card.label}
      confirmLabel={canUpgrade ? 'Улучшить' : 'Закрыть'}
      onConfirm={handleUpgrade}
      cancelLabel="Закрыть"
    >
      <div className="space-y-4">
        <div className="flex items-center gap-4">
          <div className="w-24 h-24 rounded-xl bg-purple-100 flex items-center justify-center">
            <span className="text-4xl">🃏</span>
          </div>
          <div>
            <p className="text-sm text-purple-600">Уровень: {currentLevel} / 7</p>
            <p className="text-sm text-purple-600">Копии: {copies}</p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {card.levels.slice(0, 7).map((level) => (
            <div
              key={level.level}
              className={`p-2 rounded text-center text-xs font-medium ${
                level.level <= currentLevel
                  ? 'bg-purple-100 text-purple-800 border border-purple-200'
                  : 'bg-gray-100 text-gray-400 border border-gray-200'
              }`}
            >
              Ур. {level.level}
            </div>
          ))}
        </div>
        <p className="text-sm text-purple-700">
          Для улучшения нужно: 3 копии и {100 * currentLevel} звёзд
        </p>
      </div>
    </Dialog>
  );
};

export const CollectionPageFull: React.FC = () => {
  const [selectedCardId, setSelectedCardId] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  return (
    <div className="flex flex-col h-screen relative">
      <div className="flex-1 overflow-y-auto pb-20">
        <div className="px-4 py-4">
          <CurrencyCounter />
          <h2 className="text-2xl font-serif font-bold text-purple-800 mt-2">Коллекция карт</h2>
        </div>

        <CollectionGrid onCardSelect={(id) => {
          setSelectedCardId(id);
          setDialogOpen(true);
        }} />
      </div>

      <CardDetails
        cardId={selectedCardId || ''}
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
      />

      <BottomNavigation activeId="collection" />
    </div>
  );
};
