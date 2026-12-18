import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useGameStore } from '@game/state';
import { digCost, digSize, digLayers, digTaskGoal } from '@game/legacy/adventure';
import { digProgress, type Action } from '@game/legacyAdventure';
import { CurrencyCounter } from '@shared/ui/CurrencyCounter';
import { BottomNavigation } from '@shared/ui/BottomNavigation';
import { GameButton } from '@shared/ui/GameButton';

export const ExpeditionsPage: React.FC = () => {
  const profile = useGameStore(state => state.profile);
  const adventure = useGameStore(state => state.adventure);
  const run = profile.expedition;
  const progress = digProgress(profile);
  const lock = useRef(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  async function act(action: Action) {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    try { setMessage(await adventure(action)); }
    catch (error) { setMessage(error instanceof Error ? error.message : 'Не удалось сохранить результат'); }
    finally { lock.current = false; setBusy(false); }
  }
  const canRepair = run && !run.swings && !run.repaired && !(run.find && run.depth === digLayers.length - 1);
  return <div className="flex flex-col min-h-screen">
    <main className="p-4 pb-24 space-y-4 max-w-xl w-full mx-auto">
      <CurrencyCounter />
      <h2 className="text-2xl font-bold text-purple-800">Раскопки</h2>
      {!run ? <>
        <p>Дневные задания: {progress}/{digTaskGoal}. Вход стоит {digCost} сил.</p>
        <Link to="/missions">Открыть задания дня</Link>
        <div><GameButton disabled={busy || progress < digTaskGoal || profile.vitality < digCost}
          onClick={() => void act({ kind: 'startDig' })}>Начать раскопки</GameButton></div>
      </> : <>
        <h3>{digLayers[run.depth]}</h3>
        <p>Удары: {run.swings}</p>
        <div className="grid gap-1" style={{gridTemplateColumns: `repeat(${digSize}, minmax(0, 1fr))`}}>
          {Array.from({ length: digSize ** 2 }, (_, index) =>
            <button key={index} type="button" className="rounded border border-purple-300 min-h-10"
              aria-label={`Ячейка ${index + 1}`}
              disabled={busy || !run.swings || Boolean(run.find) || Boolean(run.marks[index])}
              onClick={() => void act({kind:'digCell', index})}>
              {run.marks[index] === 'found' ? '◆' : run.marks[index] === 'empty' ? '·' : '?'}
            </button>)}
        </div>
        <div className="flex flex-wrap gap-2">
          {run.find && run.swings > 0 && run.depth < digLayers.length - 1 &&
            <GameButton disabled={busy} onClick={() => void act({kind:'descendDig'})}>Глубже</GameButton>}
          {canRepair && <>
            <GameButton disabled={busy || profile.wallet.stars < 500} onClick={() => void act({kind:'repairDig',currency:'stars'})}>Починить · 500 ★</GameButton>
            <GameButton disabled={busy || profile.wallet.crystals < 5} onClick={() => void act({kind:'repairDig',currency:'crystals'})}>Починить · 5 ◆</GameButton>
          </>}
          {(run.find || !run.swings) && <GameButton disabled={busy} onClick={() => void act({kind:'finishDig'})}>Завершить и забрать награду</GameButton>}
        </div>
      </>}
      <p role="status">{message}</p>
    </main>
    <BottomNavigation activeId="cave"/>
  </div>;
};
