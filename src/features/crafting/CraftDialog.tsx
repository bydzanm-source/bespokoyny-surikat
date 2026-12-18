// CraftDialog — диалог крафта трёх предметов (§15.6)

import React, { useState } from 'react';
import { useGameStore } from '@game/state';
import { itemCatalog } from '@content/items/catalog';
import { canCraftItem } from '@game/rules';
import { Dialog } from '@shared/ui/Dialog';

export const CraftDialog: React.FC = () => {
  const inventory = useGameStore((state) => state.profile.inventory);
  const [selected, setSelected] = useState<string[]>([]);
  const [result, setResult] = useState<{ label: string; tier: number } | null>(null);

  const items = Array.from(itemCatalog.values()).filter((i) => i.price > 0);

  const handleToggle = (id: string) => {
    if (selected.includes(id)) {
      setSelected(selected.filter((x) => x !== id));
    } else if (selected.length < 3) {
      setSelected([...selected, id]);
    }
  };

  const handleCraft = () => {
    if (selected.length !== 3) return;
    const check = canCraftItem(
      { ...useGameStore.getState().profile, inventory },
      selected,
      itemCatalog
    );
    if (check.can && check.resultItem) {
      setResult(check.resultItem);
      setSelected([]);
    }
  };

  return (
    <Dialog
      open={true}
      onClose={() => {}}
      title="Крафт трёх предметов"
      confirmLabel="Создать"
      onConfirm={handleCraft}
      cancelLabel="Закрыть"
    >
      <div className="p-4 space-y-4">
        <div className="grid grid-cols-3 gap-2">
          {items.map((item) => {
            const has = (inventory[item.id] || 0) > 0;
            const isSelected = selected.includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleToggle(item.id)}
                disabled={!has}
                className={`p-2 rounded border ${
                  isSelected
                    ? 'border-purple-400 bg-purple-100'
                    : has
                      ? 'border-purple-200 bg-white hover:border-purple-400'
                      : 'border-gray-200 bg-gray-50 text-gray-400'
                }`}
              >
                <div className="text-2xl">{item.label.charAt(0)}</div>
                <div className="text-xs">{item.label}</div>
              </button>
            );
          })}
        </div>

        <p className="text-sm text-purple-600">
          Выбрано: {selected.length}/3
        </p>

        {result && (
          <div className="p-3 rounded bg-green-50 border border-green-200">
            <h4 className="font-semibold text-green-800">Результат: {result.label}</h4>
            <p className="text-xs text-green-600">Тир {result.tier}</p>
          </div>
        )}
      </div>
    </Dialog>
  );
};
