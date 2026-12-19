// Each path starts at the actual chest seam. Offsets after launch are in card widths.
const drops: Record<
  string,
  { time: number; notes: number[]; path: number[][]; turn?: number }
> = {
  common: { time: 620, notes: [660, 988], path: [[0.63, 0, -0.08, 1.05, 4]] },
  rare: {
    time: 810,
    notes: [523, 784, 1047],
    path: [
      [0.34, -0.42, 0.58, 0.57, -24],
      [0.72, 0.05, -0.06, 1.04, 7],
    ],
  },
  epic: {
    time: 1050,
    notes: [392, 587, 784, 1175],
    path: [
      [0.38, 0.06, 0.42, 0.76, 12, 215],
      [0.77, 0, -0.06, 1.07, -4, 365],
    ],
    turn: 360,
  },
  legendary: {
    time: 1620,
    notes: [262, 392, 523, 659, 784, 1047, 1319],
    path: [
      [0.21, 0, 1, 0.04, 0, 85],
      [0.52, 0, 0.03, 0.87, 0, 82],
      [0.64, 0, 0, 0.91, 0, 72],
      [0.79, 0, -0.02, 1.13, 0, -6],
    ],
  },
};
const tau = Math.PI * 2;
const clamp = (x: number) => Math.min(1, Math.max(0, x));

export function launchDrop(
  stage: HTMLElement,
  art: HTMLElement,
  sparks: HTMLElement,
  rarity: string,
  chime: (frequency: number) => void,
) {
  const { time, path, notes, turn = 0 } = drops[rarity];
  const style = getComputedStyle(stage);
  const color = style.getPropertyValue("--aura").trim();
  const duration = time / Number(style.getPropertyValue("--card-speed"));
  const gold = rarity === "legendary";
  const canvas = document.createElement("canvas");
  canvas.className = "drop-effects";
  canvas.setAttribute("aria-hidden", "true");
  stage.append(canvas);
  const bounds = canvas.getBoundingClientRect();
  const mouth = sparks.getBoundingClientRect();
  const target = art.getBoundingClientRect();
  const size = target.width;
  const x = target.x + size / 2,
    y = target.y + target.height / 2;
  const dx = mouth.x - x,
    dy = mouth.y - y;
  const dpr = Math.min(2, devicePixelRatio);
  canvas.width = bounds.width * dpr;
  canvas.height = bounds.height * dpr;
  const ctx = canvas.getContext("2d")!;
  ctx.scale(dpr, dpr);
  ctx.translate(x - bounds.x, y - bounds.y);

  art.parentElement!.style.setProperty(
    "--reveal-at",
    duration * (gold ? 0.8 : 0.68) + "ms",
  );
  art.classList.add("chest-in-flight");
  const frames = [
    [0, 0, 1, 0.04, -14, gold ? 85 : 15],
    ...path,
    [1, 0, 0, 1, 0, turn],
  ];
  const flight = art.animate(
    frames.map(([offset, u, v, scale, tilt, angle = 0]) => ({
      offset,
      opacity: offset === 0 || (gold && offset <= 0.21) ? 0 : 1,
      transform: `perspective(680px) translate(${dx * clamp(v) + u * size}px,${v * dy}px) rotate(${tilt}deg) rotateY(${angle}deg) scale(${scale})`,
      easing: offset === 0 && !gold ? "ease-out" : "ease-in-out",
    })),
    { duration, endDelay: gold ? duration * 0.32 : 0 },
  );

  let frameId = 0,
    nextNote = 0;
  function stop() {
    cancelAnimationFrame(frameId);
    flight.cancel();
    art.classList.remove("chest-in-flight");
    canvas.remove();
  }
  function frame() {
    const t = Number(flight.currentTime) / duration;
    if (
      flight.playState === "finished" ||
      !art.isConnected ||
      !art.closest("dialog[open]")
    )
      return stop();
    // The wings fade after landing without holding up the next tap.
    if (t >= 1) art.classList.remove("chest-in-flight");
    const beat = Math.floor((t * (notes.length - 1)) / 0.77);
    if (beat >= nextNote && beat < notes.length) {
      chime(notes[beat]);
      nextNote = beat + 1;
    }
    ctx.clearRect(
      -bounds.width,
      -bounds.height,
      bounds.width * 2,
      bounds.height * 2,
    );
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    const burst = gold ? clamp((t - 0.65) / 0.67) : clamp((t - 0.43) / 0.57);
    const wave = Math.sin(Math.PI * burst);
    const lift = clamp((t - (gold ? 0.21 : 0)) / 0.53);
    const glow = (cx: number, cy: number, r: number, alpha: number) => {
      const light = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
      light.addColorStop(0, "#fffde1");
      light.addColorStop(0.24, color);
      light.addColorStop(1, color + "00");
      ctx.fillStyle = light;
      ctx.globalAlpha = alpha;
      ctx.fillRect(cx - r, cy - r, 2 * r, 2 * r);
    };
    glow(dx, dy, size * (0.2 + 0.65 * t), Math.sin(Math.PI * clamp(t / 0.75)));
    glow(0, 0, size * 0.94, wave * 0.85);
    if (gold) {
      const beam = ctx.createLinearGradient(0, dy, 0, -size);
      beam.addColorStop(0, "#fffbd0");
      beam.addColorStop(0.4, "#ffbf35");
      beam.addColorStop(1, "#ffb40000");
      ctx.fillStyle = beam;
      ctx.globalAlpha = 0.68 * Math.sin(Math.PI * clamp((t - 0.12) / 0.77));
      for (const width of [0.06, 0.21, 0.53]) {
        const w = size * width * lift;
        ctx.beginPath();
        ctx.moveTo(dx, dy);
        ctx.lineTo(-w, -size);
        ctx.lineTo(w, -size);
        ctx.fill();
      }
      solarWings(ctx, size, burst);
    } else {
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.globalAlpha = wave;
      for (const tilt of rarity === "epic" ? [-0.65, 0.65] : [0]) {
        ctx.beginPath();
        ctx.ellipse(
          0,
          0,
          size * (0.42 + 0.41 * burst),
          size * (tilt ? 0.17 : 0.32 + 0.33 * burst),
          tilt,
          0,
          tau,
        );
        ctx.stroke();
      }
    }
    const leaves = rarity === "rare";
    const count = gold ? 54 : leaves ? 14 : 22;
    for (let i = 0; i < count; i++) {
      const p = clamp(
        (t - (i % 6) * 0.035 - (gold ? 0.18 : 0)) / (gold ? 0.64 : 0.82),
      );
      const a = i * 2.4 + (leaves ? p * 4 : p * 0.45);
      const r = size * (0.58 + (i % 7) * 0.066) * Math.sqrt(p);
      const h = (1 - p) ** 3;
      ctx.save();
      if (gold && i % 2) {
        const radius = size * (0.43 + 0.58 * burst);
        ctx.translate(Math.cos(a) * radius, Math.sin(a) * radius * 0.84);
      } else {
        ctx.translate(
          dx * h + Math.cos(a) * r,
          dy * h + Math.sin(a) * r * 0.9 + size * p * (p - 0.71),
        );
      }
      ctx.rotate(a + p * 3);
      ctx.globalAlpha = gold && i % 2 ? wave : Math.sin(Math.PI * p);
      ctx.fillStyle = i % 3 ? color : "#fffbd5";
      const s = ((leaves ? 9 : 2 + (i % 5)) * size) / 210;
      ctx.beginPath();
      ctx.moveTo(0, -s);
      if (leaves) {
        ctx.quadraticCurveTo(s, s * 0.2, 0, s);
        ctx.quadraticCurveTo(-s, 0, 0, -s);
      } else {
        ctx.lineTo(s * 0.35, 0);
        ctx.lineTo(0, s);
        ctx.lineTo(-s * 0.35, 0);
      }
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
    frameId = requestAnimationFrame(frame);
  }
  frameId = requestAnimationFrame(frame);
  return stop;
}

function solarWings(ctx: CanvasRenderingContext2D, size: number, p: number) {
  const spread = 1 - (1 - p) ** 4;
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.scale(side * size, size);
    ctx.globalAlpha = Math.sin(Math.PI * p) ** 0.6;
    ctx.fillStyle = "#ffb72b";
    ctx.strokeStyle = "#fffabb";
    ctx.lineWidth = 0.009;
    for (let i = 0; i < 5; i++) {
      const x = 0.4 + spread * (0.48 - i * 0.058),
        y = -0.61 + i * 0.205;
      ctx.beginPath();
      ctx.moveTo(0.39, 0.14);
      ctx.quadraticCurveTo(x - 0.1, y + 0.21, x, y);
      ctx.quadraticCurveTo(x - 0.025, y + 0.29, 0.39, 0.25);
      ctx.fill();
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(0.46, -0.38);
    for (let i = 1; i < 9; i++) {
      const fork = i % 2 ? 0.18 : 0.04;
      ctx.lineTo(
        0.49 + spread * (fork + 0.06 * Math.sin(i * 7 + p * 6)),
        i * 0.108 - 0.46,
      );
    }
    ctx.stroke();
    ctx.restore();
  }
}
