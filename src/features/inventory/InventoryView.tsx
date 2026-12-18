// InventoryView — инвентарь предметов (§15.6)

import React from 'react';
import { useGameStore, selectInventory } from '@game/state';
import { ITEMS } from '@content/items/catalog';
import { RarityFrame } from '@shared/ui/RarityFrame';

export const InventoryView: React.FC = () => {
  const inventory = useGameStore(selectInventory);

  const items = Object.entries(inventory)
    .map(([id, quantity]) => {
      const item = ITEMS.find((i) => i.id === id);
      return { item, quantity };
    })
    .filter((entry) => entry.item);

  return (
    <div className="p-4 space-y-4">
      <h2 className="text-xl font-serif font-bold text-purple-800">Инвентарь</h2>
      {items.length === 0 ? (
        <p className="text-purple-600 text-center">Инвентарь пуст</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {items.map(({ item, quantity }) => {
            if (!item) return null;
            return (
              <RarityFrame key={item.id} rarity={item.rarity} className="p-3">
                <h3 className="font-semibold text-purple-800">{item.label}</h3>
                <p className="text-xs text-purple-600">{item.description}</p>
                <div className="mt-2 flex items-center gap-1">
                  <span className="text-sm text-purple-800">×{quantity}</span>
                </div>
              </RarityFrame>
            );
          })}
        </div>
      )}
    </div>
  );
};
