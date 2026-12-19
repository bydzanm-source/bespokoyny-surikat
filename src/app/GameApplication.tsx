import { useEffect, useRef, useState, type CSSProperties } from "react";
import { GameSession } from "./session/GameSession";
import { restoreLastSavedProfile, syncProfile } from "../game/player";
import {
  profileStorageKey,
  runExclusiveProfileAction,
} from "../game/profile-store";

const mutationButtons = [
  "[data-confirm-purchase]",
  "[data-daily-gift]",
  "[data-reveal-chest]",
  "[data-open-count]",
  "[data-claim-rewards]",
  "[data-claim-level]",
  "[data-craft-submit]",
  "[data-upgrade]",
  "[data-upgrade-mask]",
  "[data-confirm-wild]",
  "[data-exercise]",
  "[data-finish]",
  "[data-sun-task]",
  "[data-claim-practice-medal]",
  "[data-dig-start]",
  "[data-dig-finish]",
  "[data-dig-down]",
  "[data-dig-repair]",
  "[data-equip]",
  "[data-equip-bundle]",
  "[data-use-item]",
  "[data-top-up]",
  "[data-equip-product]",
  "[data-clear-item]",
  "[data-memory-picture]",
  "[data-place-practice-trophy]",
].join(",");
const stars = [
  [9, 16, 14],
  [90, 12, 10],
  [79, 22, 7],
  [19, 32, 9],
  [93, 38, 15],
  [38, 45, 6],
  [8, 57, 13],
  [85, 62, 11],
  [57, 70, 8],
  [17, 79, 12],
  [94, 88, 14],
  [34, 92, 8],
];

export function GameApplication() {
  const sessionRef = useRef<GameSession | null>(null);
  const [failure, setFailure] = useState("");
  const [fullscreen, setFullscreen] = useState(false);

  function toggleFullscreen() {
    const el = document.getElementById("app");
    if (!el) return;
    if (!document.fullscreenElement) {
      void el.requestFullscreen?.().catch(() => {});
    } else {
      void document.exitFullscreen?.().catch(() => {});
    }
  }

  useEffect(() => {
    function onChange() {
      const isFullscreen = !!document.fullscreenElement;
      setFullscreen(isFullscreen);
      const app = document.getElementById("app");
      if (app) app.classList.toggle("fullscreen-mode", isFullscreen);
    }
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  useEffect(() => {
    let disposed = false;
    queueMicrotask(async () => {
      if (disposed) return;
      try {
        const session = new GameSession();
        sessionRef.current = session;
        await runExclusiveProfileAction(
          () => syncProfile(session.profile),
          () => {
            if (!disposed) session.start();
          },
        );
      } catch (error) {
        if (disposed) return;
        sessionRef.current?.destroy();
        sessionRef.current = null;
        setFailure(
          error instanceof Error
            ? error.message
            : "Не удалось открыть сохранение.",
        );
      }
    });
    return () => {
      disposed = true;
      sessionRef.current?.destroy();
      sessionRef.current = null;
    };
  }, []);

  function dispatch(event: MouseEvent, area: "app" | "dialog") {
    const session = sessionRef.current;
    if (!session) return;
    const handler =
      area === "app" ? session.handleAppClick : session.handleDialogClick;
    const button =
      event.target instanceof Element ? event.target.closest("button") : null;
    if (!button?.matches(mutationButtons)) {
      handler.call(session, event);
      return;
    }
    event.preventDefault();
    void runExclusiveProfileAction(
      () => syncProfile(session.profile),
      () => handler.call(session, event),
    ).catch((error: unknown) => {
      try {
        restoreLastSavedProfile(session.profile);
        session.render(true);
        session.showDialog(
          "Изменения не сохранены",
          "<p>Попробуйте ещё раз. Предыдущий прогресс сохранён.</p>",
        );
      } catch {
        setFailure(
          error instanceof Error
            ? error.message
            : "Не удалось сохранить изменения.",
        );
      }
    });
  }

  function resetProfile() {
    try {
      localStorage.removeItem(profileStorageKey);
      location.reload();
    } catch {
      setFailure(
        "Разрешите сохранение данных в браузере и попробуйте ещё раз.",
      );
    }
  }

  return (
    <>
      <div id="app" onClick={(event) => dispatch(event.nativeEvent, "app")}>
        <div className="starfield" aria-hidden="true">
          {stars.map(([x, y, size], index) => (
            <i
              key={index}
              style={
                {
                  "--x": `${x}%`,
                  "--y": `${y}%`,
                  "--s": `${size}px`,
                } as CSSProperties
              }
            />
          ))}
        </div>
        <header id="player-bar" aria-label="Уровень и баланс">
          <button
            type="button"
            className="fullscreen-btn"
            aria-label={fullscreen ? "Выйти из полноэкранного режима" : "Войти в полноэкранный режим"}
            onClick={toggleFullscreen}
            aria-pressed={fullscreen}
          >
            {fullscreen ? "⛶" : "⛶"}
          </button>
        </header>
        <main
          id="screen"
          tabIndex={0}
          aria-label="Игровой экран"
          onKeyDown={(event) =>
            sessionRef.current?.handleScreenKeydown(event.nativeEvent)
          }
        />
        <footer id="cave-return" hidden>
          <button type="button" data-go="home">
            <img src="./assets/icons/home.svg" alt="" />
            Назад в пещеру
          </button>
        </footer>
        <nav id="tabs" aria-label="Разделы" />
      </div>
      <dialog
        id="dialog"
        aria-labelledby="dialog-title"
        onClick={(event) => dispatch(event.nativeEvent, "dialog")}
      />
      {failure && (
        <div className="storage-failure" role="alert">
          <h1>Не удалось открыть игру</h1>
          <p>{failure}</p>
          <button
            type="button"
            className="primary wide"
            onClick={() => location.reload()}
          >
            Попробовать снова
          </button>
          <button
            type="button"
            className="secondary wide"
            onClick={resetProfile}
          >
            Удалить локальное сохранение и начать заново
          </button>
        </div>
      )}
    </>
  );
}
