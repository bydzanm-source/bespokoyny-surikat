// CollectionGrid — сетка карт коллекции (§15.2)
// 8 элементов: инфо + уровни 1–7

import React from 'react';
import { cardCatalog } from '@content/cards/catalog';
import { RarityFrame } from '@shared/ui/RarityFrame';

interface CollectionGridProps {
  onCardSelect: (cardId: string) => void;
}

export const CollectionGrid: React.FC<CollectionGridProps> = ({ onCardSelect }) => {
  const cards = Array.from(cardCatalog.values());

  return (
    <div className="p-4 space-y-4">
      {cards.map((card) => (
        <RarityFrame key={card.id} rarity={card.rarity} className="p-4 cursor-pointer hover:border-purple-400 transition-colors">
          <div className="flex items-center gap-4" onClick={() => onCardSelect(card.id)}>
            <div className="w-16 h-16 rounded-xl bg-purple-100 flex items-center justify-center">
              <span className="text-3xl">🃏</span>
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-purple-800">{card.label}</h3>
              <p className="text-xs text-purple-600">{card.theme}</p>
            </div>
          </div>
        </RarityFrame>
      ))}
    </div>
  );
};
