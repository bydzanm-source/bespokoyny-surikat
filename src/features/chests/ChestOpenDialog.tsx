import React, { useRef, useState } from 'react';
import { useGameStore } from '@game/state';
import { chestTypes, type ChestKey } from '@game/legacy/adventure';
import { Dialog } from '@shared/ui/Dialog';

export const ChestOpenDialog: React.FC<{onClose: () => void}> = ({ onClose }) => {
  const { crystals } = useGameStore(state => state.profile.wallet);
  const counts = useGameStore(state => state.profile.chestCounts);
  const adventure = useGameStore(state => state.adventure);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);

  async function act(key: ChestKey, kind: 'buyChest' | 'openChest') {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    try { setMessage(await adventure({ kind, key })); }
    catch (error) { setMessage(error instanceof Error ? error.message : 'Не удалось сохранить результат'); }
    finally { lock.current = false; setBusy(false); }
  }
  return <Dialog open onClose={() => { if (!lock.current) onClose(); }} title="Сундуки"
    confirmLabel="Закрыть" onConfirm={() => { if (!lock.current) onClose(); }}>
    <div className="space-y-3">
      {(Object.entries(chestTypes) as [ChestKey, (typeof chestTypes)[ChestKey]][]).map(([key, chest]) =>
        <section key={key} className="p-3 rounded-xl border border-purple-200">
          <h3 className="font-semibold">{chest.title}</h3>
          <p>В запасе: {counts[key] ?? 0}</p>
          <div className="flex gap-4">
            <button type="button" disabled={busy || crystals < chest.price} onClick={() => void act(key, 'buyChest')}>Купить · {chest.price} ◆</button>
            <button type="button" disabled={busy || !counts[key]} onClick={() => void act(key, 'openChest')}>Открыть</button>
          </div>
        </section>)}
      <p role="status">{message}</p>
    </div>
  </Dialog>;
};
