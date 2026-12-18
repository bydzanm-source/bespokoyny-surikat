// ChatPage — чат с сурикатом (§15.3)

import React from 'react';
import { useGameStore, selectMessages, selectPetName } from '@game/state';
import { CurrencyCounter } from '@shared/ui/CurrencyCounter';
import { BottomNavigation } from '@shared/ui/BottomNavigation';

export const ChatPage: React.FC = () => {
  const messages = useGameStore(selectMessages);
  const petName = useGameStore(selectPetName);
  return (
    <div className="flex flex-col h-screen relative">
      <div className="flex-1 overflow-y-auto pb-20">
        <div className="px-4 py-4">
          <CurrencyCounter />
          <h2 className="text-2xl font-serif font-bold text-purple-800 mt-2">Чат с сурикатом</h2>
        </div>

        <div className="p-4 space-y-4">
          <div className="bg-white rounded-2xl p-6 border border-purple-100 h-64 overflow-y-auto">
            <div className="space-y-3">
              {messages.length === 0 ? (
                <p className="text-purple-600 text-center">
                  {petName || 'Сурикат'}: Привет! Если хочешь, расскажи мне про свой день.
                </p>
              ) : (
                messages.map((m, i) => (
                  <div key={i} className={`p-3 rounded-xl ${m.role === 'user' ? 'bg-purple-100 text-right ml-auto max-w-[80%]' : 'bg-purple-50 text-left max-w-[80%]'}`}>
                    <p className="text-sm text-purple-800">{m.content}</p>
                  </div>
                ))
              )}
            </div>
          </div>

          <p role="status" className="text-purple-600">Чат пока недоступен. Старые сообщения сохранены.</p>
        </div>
      </div>

      <BottomNavigation activeId="profile" />
    </div>
  );
};
