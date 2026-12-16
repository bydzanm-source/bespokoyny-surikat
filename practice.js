import { duration, practiceText } from "./cards.js?v=1";

// Look for a repeatable optical signal in both halves of the recording.
export function estimate(samples) {
  function frequency(data) {
    const mean = data.reduce((sum, pair) => sum + pair[1], 0) / data.length;
    const values = data.map(([t, value]) => [t, value - mean]);
    const power = values.reduce((sum, [, v]) => sum + v * v, 0);
    if (power < .003 * data.length) return null;
    let best = .32, result = null;
    for (let bpm = 45; bpm <= 180; bpm++) {
      let x = 0, y = 0;
      for (const [t, v] of values) {
        const angle = t * bpm * Math.PI / 30000;
        x += v * Math.cos(angle);
        y += v * Math.sin(angle);
      }
      const score = 2 * (x*x + y*y) / (power * data.length);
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
  return first && second && Math.abs(first - second) <= 6 ? frequency(samples) : null;
}

export function practice(screen, card, level, day) {
  const seconds = duration(card, level);
  const timed = ["eyes","breath","pause","forest","lake"].includes(card.id);
  const pulse = card.id === "pulse";
  const erase = card.id === "erase";
  screen.innerHTML = `<section class="page courses deck detail">
    <button class="deck-back" data-go="card">‹ К карте</button>
    <h1>${card.title}</h1><p>${card.description}</p>
    <div class="exercise"><img src="${card.art}" alt="">
      ${erase ? '<canvas width="320" height="240" aria-label="Сотри штрихи"></canvas>' : ""}
      ${pulse ? '<video playsinline muted hidden></video>' : ""}
      ${timed ? '<i class="guide"></i>' : ""}</div>
    <p role="status">${practiceText(card, level, day)}</p>
    <button class="primary wide" data-begin>${pulse ? "Включить камеру" : timed ? "Начать" : erase ? "Стереть штрихи" : "Готово"}</button>
    </section>`;
  const box = screen.querySelector(".exercise");
  const label = screen.querySelector("[role=status]");
  const button = screen.querySelector("[data-begin]");
  let stream, interval, stopped = false;
  function release() {
    clearInterval(interval);
    stream?.getTracks().forEach(track => track.stop());
  }
  function finish(message) {
    release();
    box.className = "exercise";
    label.textContent = message;
    button.textContent = "К карте";
    button.dataset.go = "card";
    button.onclick = null;
  }
  if (erase) {
    const canvas = box.querySelector("canvas");
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    ctx.fillStyle = "#312337ed";
    ctx.fillRect(0,0,320,240);
    ctx.strokeStyle = "#bb93b5";
    ctx.lineWidth = 4;
    ctx.beginPath();
    for (let i = 0; i < 55; i++) ctx.lineTo(20 + Math.random()*280, 20 + Math.random()*200);
    ctx.stroke();
    ctx.globalCompositeOperation = "destination-out";
    const clear = () => {
      canvas.remove();
      finish(practiceText(card, level, day));
    };
    canvas.onpointerdown = event => {
      canvas.setPointerCapture(event.pointerId);
      ctx.beginPath();
      ctx.moveTo(event.offsetX * 320 / canvas.clientWidth, event.offsetY * 240 / canvas.clientHeight);
    };
    canvas.onpointermove = event => {
      if (!canvas.hasPointerCapture(event.pointerId)) return;
      ctx.lineWidth = 58;
      ctx.lineCap = "round";
      ctx.lineTo(event.offsetX * 320 / canvas.clientWidth, event.offsetY * 240 / canvas.clientHeight);
      ctx.stroke();
    };
    canvas.onpointerup = () => {
      const data = ctx.getImageData(0,0,320,240).data;
      let empty = 0;
      for (let i = 3; i < data.length; i += 4) if (!data[i]) empty++;
      if (empty > 320 * 240 * .65) clear();
    };
    button.onclick = clear;
  } else if (pulse) {
    button.onclick = async () => {
      if (stream) return finish("Измерение остановлено.");
      if (!navigator.mediaDevices?.getUserMedia) {
        label.textContent = "Для камеры открой игру по HTTPS в браузере телефона.";
        return;
      }
      button.disabled = true;
      try {
        stream = await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:"environment"}},audio:false});
        if (stopped) return release();
        const video = box.querySelector("video");
        video.srcObject = stream;
        await video.play();
        if (stopped) return release();
        const canvas = document.createElement("canvas");
        canvas.width = canvas.height = 8;
        const ctx = canvas.getContext("2d", {willReadFrequently:true});
        const start = performance.now();
        const samples = [];
        button.textContent = "Остановить";
        interval = setInterval(() => {
          const t = performance.now() - start;
          ctx.drawImage(video,0,0,8,8);
          const data = ctx.getImageData(0,0,8,8).data;
          let red = 0, green = 0;
          for (let i = 0; i < data.length; i += 4) {
            red += data[i]/64;
            green += data[i+1]/64;
          }
          if (t > 2000 && red > green * 1.18 && green > 3 && green < 245) samples.push([t, green]);
          label.textContent = "Держи палец на камере · " + Math.max(0, Math.ceil(18 - t/1000)) + " с";
          if (t >= 18000) {
            const bpm = estimate(samples);
            finish(bpm ? "Примерно " + bpm + " уд/мин · Ориентировочная оценка" : "Нет устойчивого сигнала. Попробуй ещё раз при хорошем освещении.");
          }
        }, 55);
      } catch {
        release();
        stream = null;
        label.textContent = "Камера недоступна. Проверь разрешение в браузере.";
      } finally { button.disabled = false; }
    };
  } else if (timed) {
    button.onclick = () => {
      if (interval) return finish("Практика остановлена.");
      const start = performance.now();
      button.textContent = "Остановить";
      box.classList.add(card.id);
      interval = setInterval(() => {
        const elapsed = (performance.now() - start) / 1000;
        const cue = card.id === "breath" ? (elapsed % 6 < 3 ? "Вдох · " : "Выдох · ") : "";
        label.textContent = cue + Math.ceil(seconds - elapsed) + " с";
        if (elapsed >= seconds) finish("Практика завершена");
      }, 100);
    };
  } else button.dataset.go = "card";
  function stop() { stopped = true; release(); }
  window.addEventListener("pagehide", stop);
  return () => {
    stop();
    window.removeEventListener("pagehide", stop);
  };
}
