// CraftingPage — крафт трёх предметов в один höheren уровня (§15.6)

import React from 'react';
import { useGameStore } from '@game/state';
import { itemCatalog } from '@content/items/catalog';
import { canCraftItem } from '@game/rules';
import { CurrencyCounter } from '@shared/ui/CurrencyCounter';
import { BottomNavigation } from '@shared/ui/BottomNavigation';
import { GameButton } from '@shared/ui/GameButton';

export const CraftingPage: React.FC = () => {
  const inventory = useGameStore((state) => state.profile.inventory);
  const [selected, setSelected] = React.useState<string[]>([]);
  const [result, setResult] = React.useState<{ label: string; tier: number } | null>(null);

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
    <div className="flex flex-col h-screen relative">
      <div className="flex-1 overflow-y-auto pb-20">
        <div className="px-4 py-4">
          <CurrencyCounter />
          <h2 className="text-2xl font-serif font-bold text-purple-800 mt-2">Крафт</h2>
        </div>

        <div className="p-4 space-y-4">
          <div className="bg-white rounded-2xl p-6 border border-purple-100">
            <h3 className="font-semibold text-purple-800 mb-4">Соберите три предмета одного типа и уровня</h3>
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
            <p className="text-sm text-purple-600">Выбрано: {selected.length}/3</p>
            <GameButton onClick={handleCraft} disabled={selected.length !== 3} className="w-full">
              Создать
            </GameButton>
          </div>

          {result && (
            <div className="bg-green-50 rounded-2xl p-6 border border-green-200">
              <h4 className="font-semibold text-green-800 mb-2">Результат: {result.label}</h4>
              <p className="text-sm text-green-600">Тир {result.tier} добавлен в инвентарь</p>
            </div>
          )}
        </div>
      </div>

      <BottomNavigation activeId="collection" />
    </div>
  );
};
