// BottomNavigation — пять нижних разделов (§15.1)
// Название вкладки видно только у активного раздела

import React from 'react';
import { useNavigate } from 'react-router-dom';

const NAV_ITEMS = [
  { id: 'shop', label: 'Лавка', icon: '🏪', path: '/shop' },
  { id: 'collection', label: 'Коллекция', icon: '🃏', path: '/collection' },
  { id: 'cave', label: 'Пещерка', icon: '🏠', path: '/cave' },
  { id: 'story', label: 'Сюжет', icon: '📖', path: '/story' },
  { id: 'profile', label: 'Профиль', icon: '👤', path: '/profile' },
];

interface BottomNavigationProps {
  activeId: string;
}

export const BottomNavigation: React.FC<BottomNavigationProps> = ({ activeId }) => {
  const navigate = useNavigate();

  return (
    <nav className="fixed bottom-0 left-0 right-0 h-16 border-t border-purple-200 bg-white/90 backdrop-blur z-50">
      <div className="flex items-center justify-around h-full px-2">
        {NAV_ITEMS.map((item) => {
          const isActive = activeId === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => navigate(item.path)}
              className={`flex flex-col items-center justify-center gap-1 px-3 py-1 rounded-t-xl transition-colors ${
                isActive
                  ? 'bg-purple-100 text-purple-700 font-semibold'
                  : 'text-purple-400 hover:text-purple-700 hover:bg-purple-50'
              }`}
              aria-pressed={isActive}
            >
              <span className="text-xl">{item.icon}</span>
              {isActive && <span className="text-xs font-medium">{item.label}</span>}
            </button>
          );
        })}
      </div>
    </nav>
  );
};
