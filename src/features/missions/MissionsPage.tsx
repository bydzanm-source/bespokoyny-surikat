import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useGameStore } from '@game/state';
import { dailyActions, digProgress, type Action } from '@game/legacyAdventure';
import { CurrencyCounter } from '@shared/ui/CurrencyCounter';
import { BottomNavigation } from '@shared/ui/BottomNavigation';
import { GameButton } from '@shared/ui/GameButton';

export const MissionsPage: React.FC = () => {
  const profile = useGameStore(state => state.profile);
  const adventure = useGameStore(state => state.adventure);
  const { wishes, lesson, affirmation, day } = dailyActions(profile);
  const mask = profile.days[day] ?? 0;
  const [answers, setAnswers] = useState<Record<number,number>>({});
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  async function act(action: Action) {
    if (busy) return;
    setBusy(true);
    try { setMessage(await adventure(action)); }
    catch (error) { setMessage(error instanceof Error ? error.message : 'Не удалось сохранить задание'); }
    finally { setBusy(false); }
  }
  return <div className="min-h-screen">
    <main className="mx-auto max-w-xl p-4 pb-24 space-y-4">
      <CurrencyCounter />
      <h2 className="text-2xl font-bold">ХОТЕЛКИ</h2>
      <p>Для раскопок: {digProgress(profile)}/5</p>
      <Link to="/shop">Лавка: подарок и предмет дня</Link>
      {wishes.map(wish => <section key={wish.id} className="bg-white rounded-xl border p-4 space-y-2">
        <h3 className="font-semibold">{wish.title}</h3>
        <p>{wish.hint}</p>
        {mask & wish.bit ? <p>Выполнено</p> :
          wish.id === 'lesson' ? <>
            <h4>{lesson.title}</h4>
            <p>{lesson.intro}</p>
            <details><summary>Читать урок</summary>
              {lesson.sections.map(([title,text]) => <section key={title}><h5>{title}</h5><p>{text}</p></section>)}
            </details>
            {lesson.questions.map((question,index) => <fieldset key={question.prompt}>
              <legend>{question.prompt}</legend>
              {question.choices.map((choice,answer) => <label key={choice} className="block">
                <input type="radio" name={`lesson-${index}`} value={answer} checked={answers[index]===answer}
                  onChange={() => setAnswers(current => ({...current,[index]:answer}))}/> {choice}
              </label>)}
            </fieldset>)}
            <GameButton disabled={busy || lesson.questions.some((_,i) => answers[i] == null)}
              onClick={() => void act({kind:'wish',id:'lesson',lessonId:lesson.id,answers:lesson.questions.map((_,i)=>answers[i])})}>
              Проверить ответы
            </GameButton>
          </> : <>
            {wish.id === 'affirmation' && <blockquote>{affirmation}</blockquote>}
            {(wish.id === 'postcard' || wish.bit === 2) &&
              <img src={`${import.meta.env.BASE_URL}assets/${wish.image}`} alt="" loading="lazy" className="max-w-40 rounded-lg"/>}
            <GameButton disabled={busy} onClick={() => void act({kind:'wish',id:wish.id})}>Выполнить</GameButton>
          </>}
      </section>)}
      <p role="status">{message}</p>
      <Link to="/expeditions">К раскопкам</Link>
    </main>
    <BottomNavigation activeId="cave"/>
  </div>;
};
