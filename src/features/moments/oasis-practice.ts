import { renderMarkup } from "../../shared/ui/markup";
import type { CardDefinition } from "../../game/types";
import { mountNote } from "../notes/trainer-note";
import { clockText } from "../quiet/quiet";
// Optional timer, in seconds. "Отдых для глаз" has two consecutive phases.
const timers: Record<string, Record<number, number>> = {
  drop: { 4: 60, 6: 60, 9: 120, 17: 120, 26: 30, 28: 25, 40: 120 },
  stream: {
    4: 60,
    7: 300,
    8: 120,
    10: 900,
    11: 180,
    12: 1200,
    19: 30,
    26: 300,
    27: 300,
    31: 600,
    37: 1800,
    41: 20,
  },
  spring: { 3: 600, 14: 600, 32: 900 },
  oasis: { 3: 1200, 10: 1200, 22: 1200, 26: 900, 28: 300, 32: 900, 40: 600 },
};
export function mountExercise(
  host: HTMLElement,
  card: CardDefinition,
  index: number,
  done: boolean | undefined,
  finish: () => void,
) {
  const duration = timers[card.id][index];
  const writing =
    /запиши|опиши|выпиши|напиши|перечисли|составь|письмо|на бумаге|список/i.test(
      card.tasks![index][2],
    );
  renderMarkup(
    host,
    `
    ${duration ? `<button class="oasis-timer secondary wide"><span>Таймер</span> <b>${clockText(duration)}</b></button>` : ""}
    ${
      writing
        ? `<details class="oasis-journal"><summary>Личная запись</summary>
      <p>Можно записать мысли здесь или на бумаге. Сохранение завершит упражнение.</p><div></div></details>`
        : ""
    }
    <button class="primary wide" data-practice-done>${done ? "Завершить повтор" : "Упражнение выполнено"}</button>
    ${done ? '<p class="moment-note">Капля за это упражнение уже в оазисе.</p>' : ""}`,
  );
  const button = host.querySelector<HTMLButtonElement>("[data-practice-done]")!;
  button.onclick = () => finish();
  const journal = host.querySelector<HTMLElement>(".oasis-journal div");
  const dispose = journal && mountNote(journal, card.id + "-" + index, finish);
  const timer = host.querySelector<HTMLButtonElement>(".oasis-timer");
  let tick: ReturnType<typeof setInterval> | undefined;
  let remaining = duration * 1000;
  if (timer) {
    const label = timer.querySelector("span")!;
    const time = timer.querySelector("b")!;
    let end = 0;
    timer.onclick = () => {
      if (tick) {
        clearInterval(tick);
        tick = undefined;
        remaining = Math.max(0, end - Date.now());
        label.textContent = "Продолжить";
        return;
      }
      end = Date.now() + (remaining || duration * 1000);
      function update() {
        remaining = Math.max(0, end - Date.now());
        time.textContent = clockText(Math.ceil(remaining / 1000));
        label.textContent =
          duration === 25
            ? remaining > 10000
              ? "Моргай · Пауза"
              : "Закрой глаза · Пауза"
            : "Пауза";
        if (!remaining) {
          clearInterval(tick);
          tick = undefined;
          label.textContent = "Время вышло · Повторить";
        }
      }
      tick = setInterval(update, 200);
      update();
    };
  }
  return () => {
    clearInterval(tick);
    if (dispose) dispose();
  };
}
