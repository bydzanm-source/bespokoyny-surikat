import { renderMarkup } from "../../shared/ui/markup";
import type { CardDefinition } from "../../game/types";
import { duration, practiceText } from "../collection/cards";
import { momentImage } from "./moments";
// Look for a repeatable optical signal in both halves of the recording.
export function estimate(samples: [number, number][]) {
  function frequency(data: [number, number][]) {
    const mean = data.reduce((sum, pair) => sum + pair[1], 0) / data.length;
    const values = data.map(([t, value]) => [t, value - mean]);
    const power = values.reduce((sum, [, v]) => sum + v * v, 0);
    if (power < 0.003 * data.length) return null;
    let best = 0.32,
      result = null;
    for (let bpm = 45; bpm <= 180; bpm++) {
      let x = 0,
        y = 0;
      for (const [t, v] of values) {
        const angle = (t * bpm * Math.PI) / 30000;
        x += v * Math.cos(angle);
        y += v * Math.sin(angle);
      }
      const score = (2 * (x * x + y * y)) / (power * data.length);
      if (score > best) {
        best = score;
        result = bpm;
      }
    }
    return result;
  }
  if (samples.length < 160) return null;
  const halfway = Math.floor(samples.length / 2);
  const first = frequency(samples.slice(0, halfway));
  const second = frequency(samples.slice(halfway));
  return first && second && Math.abs(first - second) <= 6
    ? frequency(samples)
    : null;
}
export function practice(
  screen: HTMLElement,
  card: CardDefinition,
  level: number,
  _day: number,
  onComplete: () => void,
) {
  const { id } = card;
  const pulse = id === "pulse",
    erase = id === "erase";
  const timed = ["eyes", "breath", "pause"].includes(id);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const task = practiceText(card, level);
  const guidance =
    id === "kind"
      ? task
      : id === "eyes" && reduced.matches
        ? "Переводи взгляд между двумя огоньками в удобном темпе."
        : card.description;
  renderMarkup(
    screen,
    `<section class="page courses deck detail practice-live" data-task="${id}" data-rarity="${card.theme}">
    <header><button class="deck-back" data-go="card">‹ К карте</button><strong>Ур. ${level}</strong></header>
    <h1>${card.title}</h1>
    <div class="exercise">${momentImage(card, level)}
      ${erase ? '<canvas class="mist" width="360" height="280" aria-label="Сотри штрихи пальцем или кнопкой ниже"></canvas>' : ""}
      ${pulse ? "<video playsinline muted hidden></video>" : ""}
      ${timed ? '<i class="practice-guide" aria-hidden="true"></i>' : ""}</div>
    <div class="moment-panel">
      <p class="practice-hint">${guidance}</p>
      <strong role="status"></strong>
      <progress aria-label="Прохождение" max="1" value="0"></progress>
      <button class="primary wide" data-begin>${pulse ? "Включить камеру" : erase ? "Стереть полосу" : "Начать"}</button>
      ${pulse ? '<button class="secondary wide" data-tap-mode>Ритм без камеры</button>' : ""}
    </div>
  </section>`,
  );
  const el = <T extends HTMLElement>(selector: string) =>
    screen.querySelector<T>(selector)!;
  const box = el<HTMLElement>(".exercise"),
    hint = el<HTMLElement>(".practice-hint"),
    label = el<HTMLElement>("[role=status]");
  const progress = el<HTMLProgressElement>(".practice-live progress"),
    button = el<HTMLButtonElement>("[data-begin]");
  let stopped = false,
    suspend = () => {},
    release = () => {};
  function finish() {
    if (stopped) return;
    stopped = true;
    release();
    button.disabled = true;
    progress.value = 1;
    onComplete();
  }
  function choose(prompt: string, options: string[]) {
    button.remove();
    label.textContent = prompt;
    const panel = el<HTMLElement>(".practice-live .moment-panel");
    for (const option of options) {
      const choice = document.createElement("button");
      choice.className = "secondary wide";
      choice.textContent = option;
      choice.onclick = finish;
      panel.append(choice);
    }
  }
  if (timed) {
    const seconds = duration(card, level);
    const guide = el<HTMLElement>(".practice-guide");
    const cues = [
      "Заметь опору",
      "Прислушайся к звукам",
      "Отпусти плечи",
      "Заметь дыхание",
      "Найди мягкий свет",
      "Прислушайся к тишине",
      "Побудь в этом моменте",
    ];
    let elapsed = 0,
      start = 0,
      frame = 0;
    label.textContent = seconds + " с";
    function tick() {
      const t = elapsed + (performance.now() - start) / 1000;
      if (t >= seconds) return finish();
      const left = Math.ceil(seconds - t);
      const phase = (t / 3) * Math.PI;
      progress.value = t / seconds;
      const cue =
        id === "breath"
          ? t % 6 < 3
            ? "Вдох"
            : "Выдох"
          : id === "pause"
            ? cues[Math.floor(t / 9) % Math.min(7, level + 2)]
            : "За светлячком";
      const text = cue + " · " + left + " с";
      if (label.textContent !== text) label.textContent = text;
      if (!reduced.matches && id === "eyes") {
        guide.style.left = 50 - 39 * Math.cos(phase) + "%";
        guide.style.top =
          50 +
          Math.min(25, (level - 1) * 5) *
            Math.sin(phase * (level >= 5 ? 2 : 1)) +
          "%";
      }
      if (!reduced.matches && id === "breath")
        guide.style.transform =
          "scale(" + (1.54 - 0.64 * Math.cos(phase)) + ")";
      frame = requestAnimationFrame(tick);
    }
    release = () => {
      cancelAnimationFrame(frame);
      frame = 0;
    };
    suspend = () => {
      if (!frame) return;
      elapsed += (performance.now() - start) / 1000;
      release();
      button.textContent = "Продолжить";
      box.classList.remove("guiding");
    };
    button.onclick = () => {
      if (frame) return suspend();
      start = performance.now();
      box.classList.add("guiding");
      button.textContent = "Пауза";
      tick();
    };
  } else if (erase) {
    const canvas = el<HTMLCanvasElement>(".mist");
    const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
    const { width: w, height: h } = canvas;
    const goal = 0.5 + 0.03 * (level - 1);
    ctx.fillStyle = "#28203cf6";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#c8ade080";
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let i = 0; i < 38 + level * 5; i++)
      ctx.lineTo(16 + Math.random() * (w - 32), 16 + Math.random() * (h - 32));
    ctx.stroke();
    ctx.globalCompositeOperation = "destination-out";
    ctx.lineCap = "round";
    ctx.lineWidth = 62;
    label.textContent = "Расчисти туман · 0%";
    let strip = 0;
    function inspect() {
      const data = ctx.getImageData(0, 0, w, h).data;
      let empty = 0;
      for (let i = 3; i < data.length; i += 4) if (!data[i]) empty++;
      progress.value = empty / (w * h * goal);
      label.textContent =
        "Расчисти туман · " + Math.floor(progress.value * 100) + "%";
      if (progress.value < 1) return;
      canvas.remove();
      hint.textContent = task;
      choose("Как ты хочешь поступить?", [
        "Взять паузу",
        "Рассказать о своих чувствах",
        "Спокойно попросить о помощи",
      ]);
    }
    function eraseAt(event: PointerEvent, first: boolean) {
      const x = (event.offsetX * w) / canvas.clientWidth,
        y = (event.offsetY * h) / canvas.clientHeight;
      if (first) ctx.moveTo(x, y);
      ctx.lineTo(x, y);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x, y);
    }
    canvas.onpointerdown = (event) => {
      canvas.setPointerCapture(event.pointerId);
      ctx.beginPath();
      eraseAt(event, true);
    };
    canvas.onpointermove = (event) => {
      if (canvas.hasPointerCapture(event.pointerId)) eraseAt(event, false);
    };
    canvas.onlostpointercapture = inspect;
    button.onclick = () => {
      const size = Math.ceil(h / (5 + level));
      ctx.clearRect(0, size * strip++, w, size);
      inspect();
    };
  } else if (pulse) {
    const video = el<HTMLVideoElement>("video"),
      tapMode = el<HTMLButtonElement>("[data-tap-mode]");
    let stream: MediaStream | null = null;
    let interval: ReturnType<typeof setInterval> | undefined;
    let pending = false;
    release = () => {
      clearInterval(interval);
      stream?.getTracks().forEach((track) => track.stop());
      video.srcObject = null;
      stream = null;
      box.classList.remove("guiding");
    };
    function reset(message: string) {
      release();
      label.textContent = message;
      button.textContent = "Включить камеру";
      progress.value = 0;
    }
    suspend = () => {
      if (stream || pending) {
        pending = false;
        reset("Измерение остановлено.");
      }
    };
    label.textContent = "18 с · Только с твоего разрешения";
    button.onclick = async () => {
      if (stream) return suspend();
      if (!navigator.mediaDevices?.getUserMedia) {
        label.textContent = "Камера недоступна. Попробуй ритм без камеры.";
        return;
      }
      button.disabled = tapMode.disabled = pending = true;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: "environment" } },
          audio: false,
        });
        if (stopped || !pending) return release();
        video.srcObject = stream;
        await video.play();
        if (stopped || !pending) return release();
        const canvas = document.createElement("canvas");
        canvas.width = canvas.height = 8;
        const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
        const start = performance.now(),
          samples: [number, number][] = [];
        button.textContent = "Остановить";
        box.classList.add("guiding");
        interval = setInterval(() => {
          const t = performance.now() - start;
          ctx.drawImage(video, 0, 0, 8, 8);
          const data = ctx.getImageData(0, 0, 8, 8).data;
          let red = 0,
            green = 0;
          for (let i = 0; i < data.length; i += 4) {
            red += data[i] / 64;
            green += data[i + 1] / 64;
          }
          if (t > 2000 && red > green * 1.18 && green > 3 && green < 245)
            samples.push([t, green]);
          progress.value = t / 18000;
          label.textContent =
            "Держи палец на камере · " +
            Math.max(0, Math.ceil(18 - t / 1000)) +
            " с";
          if (t >= 18000) {
            const bpm = estimate(samples);
            if (!bpm)
              return reset(
                "Нет устойчивого сигнала. Попробуй ещё раз при хорошем освещении.",
              );
            release();
            tapMode.remove();
            label.textContent = "Ориентировочная оценка · " + bpm + " уд/мин";
            button.textContent = "Завершить";
            button.onclick = finish;
          }
        }, 55);
      } catch {
        if (!stopped)
          reset("Камера недоступна. Проверь разрешение в браузере.");
      } finally {
        pending = button.disabled = tapMode.disabled = false;
      }
    };
    tapMode.onclick = () => {
      release();
      tapMode.remove();
      const total = 5 + level;
      let taps = 0,
        last = -Infinity;
      hint.textContent =
        "Отстучи ровный ритм. Нажимай раз в секунду. В этом режиме пульс не измеряется.";
      label.textContent = "0 / " + total;
      button.textContent = "Стук";
      progress.value = 0;
      button.onclick = () => {
        const now = performance.now();
        const dt = now - last;
        if (dt < 450) return;
        taps = dt > 1700 ? 1 : taps + 1;
        last = now;
        progress.value = taps / total;
        label.textContent = taps + " / " + total;
        if (!reduced.matches)
          box.animate(
            [{ transform: "scale(.96)" }, { transform: "scale(1)" }],
            { duration: 280 },
          );
        if (taps === total) finish();
      };
    };
  } else {
    label.textContent = "Выдели время для себя";
    button.onclick = () => {
      progress.value = 0.5;
      label.textContent = "Вернись, когда закончишь";
      button.textContent = "Задание выполнено";
      button.onclick = () => {
        progress.value = 0.85;
        choose("Что ты замечаешь после практики?", [
          "Стало спокойнее",
          "Появилась энергия",
          "Пока без перемен",
        ]);
      };
    };
  }
  const hide = () => {
    if (document.hidden) suspend();
  };
  document.addEventListener("visibilitychange", hide);
  window.addEventListener("pagehide", suspend);
  return () => {
    stopped = true;
    release();
    document.removeEventListener("visibilitychange", hide);
    window.removeEventListener("pagehide", suspend);
  };
}
