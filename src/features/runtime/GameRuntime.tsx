import { useState } from 'react';
import './runtime.css';

// Keep the complete game isolated until each replacement feature has parity.
// Unmounting the frame releases the game's timers, audio and WebGL contexts.
export function GameRuntime() {
  const [failed, setFailed] = useState(false);

  return (
    <main className="game-runtime">
      <iframe
        className="game-runtime-frame"
        title="Беспокойный Сурикат"
        src="./classic.html"
        allow="autoplay; microphone; accelerometer; gyroscope"
        onLoad={(event) => {
          const game = event.currentTarget.contentDocument;
          setFailed(!game?.querySelector('#screen')?.childElementCount);
        }}
      />
      {failed && (
        <div className="game-runtime-error" role="alert">
          <p>Не удалось загрузить игру. Проверьте соединение и попробуйте ещё раз.</p>
          <button type="button" onClick={() => window.location.reload()}>
            Попробовать снова
          </button>
        </div>
      )}
    </main>
  );
}
