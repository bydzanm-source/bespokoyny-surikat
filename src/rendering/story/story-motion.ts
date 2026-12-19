const width = 657;
const height = 740;
const head = new Path2D(
  "M433 402 Q421 397 410 398 Q400 391 390 394 Q377 396 369 406 Q359 415 356 431 Q350 435 355 445 Q357 452 366 454 Q374 464 396 463 Q410 469 433 459 Z",
);
const boughs = [
  [60, 166, 141, 94, 83, 27, 73, 9],
  [90, 242, 110, 65, 57, 20, 80, 5],
  [114, 316, 106, 65, 51, 13, 72, 16],
  [548, 146, 91, 67, 48, 17, 50, 21],
  [622, 181, 70, 55, 36, 14, 39, 14],
];
const stars = [
  [463, 40, 9],
  [595, 38, 7],
  [446, 21, 3],
  [573, 102, 4],
  [277, 99, 4],
  [257, 56, 3],
  [342, 46, 3],
  [416, 65, 3],
  [306, 90, 3],
  [630, 43, 3],
  [397, 12, 3],
  [173, 65, 3],
];

export function storyLayers() {
  return `<canvas class="story-art-layer story-movement" width="${width}" height="${height}" aria-hidden="true"></canvas>
    <div class="story-art-layer story-sky" aria-hidden="true">${stars
      .map(
        ([x, y, size], i) =>
          `<i style="left:${(100 * x) / width}%;top:${(100 * y) / height}%;--size:${size}px;--cycle:${2.7 + (i % 5) * 0.53}s;--phase:-${i * 0.73}s"></i>`,
      )
      .join("")}</div>`;
}

function layer(w: number, h: number) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  return canvas.getContext("2d")!;
}

function closedEye(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  amount: number,
  angle: number,
  size: number,
) {
  if (amount < 0.02) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  const lid = ctx.createLinearGradient(0, -size, 0, size);
  lid.addColorStop(0, "#a87249");
  lid.addColorStop(0.63, "#e4b678");
  lid.addColorStop(1, "#eaca95");
  ctx.beginPath();
  ctx.ellipse(0, 0, size, size * 1.04, 0, 0, Math.PI * 2);
  ctx.clip();
  const base = -size + 2 * size * amount;
  ctx.fillStyle = lid;
  ctx.beginPath();
  ctx.moveTo(-size, -size - 2);
  ctx.lineTo(size, -size - 2);
  ctx.lineTo(size, base - 3);
  ctx.quadraticCurveTo(0, base + 3, -size, base - 3);
  ctx.fill();
  ctx.strokeStyle = "#473124";
  ctx.lineWidth = 1.65;
  ctx.beginPath();
  ctx.moveTo(-size + 1, base - 3);
  ctx.quadraticCurveTo(0, base + 3, size - 1, base - 3);
  ctx.stroke();
  ctx.restore();
}

export function animateStory(canvas: HTMLCanvasElement, src: string) {
  const ctx = canvas.getContext("2d")!;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const art = new Image();
  let frame = 0,
    last = 0,
    start: number | undefined;
  let setup:
    | {
        portrait: CanvasRenderingContext2D;
        wall: CanvasRenderingContext2D;
        branches: {
          x: number;
          y: number;
          cx: number;
          cy: number;
          texture: HTMLCanvasElement;
        }[];
      }
    | undefined;
  art.src = src;

  art
    .decode()
    .then(() => {
      if (!canvas.isConnected) return;
      const portrait = layer(91, 81);
      portrait.translate(-343, -389);
      portrait.clip(head);
      portrait.drawImage(art, 0, 0);
      // Keep a narrow strip of wall behind the moving head. The paw and jamb stay painted in place.
      const wall = layer(width, height);
      for (let y = 388; y < 470; y++) {
        const row = 365 + Math.round((y - 388) * 0.31);
        wall.filter = `brightness(${1 - (y - 388) * 0.0015})`;
        wall.drawImage(art, 349, row, 84, 1, 349, y, 84, 1);
      }
      const edge = layer(width, height);
      edge.filter = "blur(1.7px)";
      edge.lineWidth = 6;
      edge.fill(head);
      edge.stroke(head);
      wall.filter = "none";
      wall.globalCompositeOperation = "destination-in";
      wall.drawImage(edge.canvas, 0, 0);
      const branches = boughs.map(([x, y, w, h, rx, ry, cx, cy]) => {
        const side = layer(w, h);
        side.drawImage(art, x, y, w, h, 0, 0, w, h);
        side.globalCompositeOperation = "destination-in";
        side.save();
        side.translate(cx, cy);
        side.scale(rx, ry);
        const veil = side.createRadialGradient(0, 0, 0.37, 0, 0, 1.14);
        veil.addColorStop(0, "#fff");
        veil.addColorStop(1, "#fff0");
        side.fillStyle = veil;
        side.fillRect(-2, -2, 4, 4);
        side.restore();
        return { x, y, cx, cy, texture: side.canvas };
      });
      setup = { portrait, wall, branches };
      restart();
    })
    .catch(() => {
      /* The original scene stays visible if decoding fails. */
    });

  const smooth = (t: number) => {
    const n = Math.max(0, Math.min(1, t));
    return n * n * (3 - 2 * n);
  };
  function draw(now: number) {
    if (!setup) return;
    if (now - last >= 30) {
      last = now;
      start ??= now;
      const t = (now - start) / 1000;
      const { portrait, wall, branches } = setup;
      ctx.clearRect(0, 0, width, height);
      branches.forEach(({ x, y, cx, cy, texture }, i) => {
        const bend =
          Math.sin(t * (0.89 + i * 0.11) + i * 1.6) * 0.022 +
          Math.sin(t * 1.91 + i) * 0.009;
        ctx.save();
        ctx.translate(x + cx * 0.25, y + cy);
        ctx.rotate(bend);
        ctx.drawImage(texture, -cx * 0.25, -cy);
        ctx.restore();
      });
      const cycle = t % 11.8;
      const hiding =
        smooth((cycle - 3) / 0.95) * (1 - smooth((cycle - 6.1) / 1.1));
      const peeking =
        smooth((cycle - 6.9) / 0.75) * (1 - smooth((cycle - 9.25) / 1.45));
      const shift = 13 * hiding - 6 * peeking + Math.sin(t * 1.45) * 0.55;
      const angle = -0.045 * hiding + 0.075 * peeking;
      const blink = (time: number) => Math.max(0, 1 - Math.abs(time) / 0.106);
      const eyelids =
        Math.max(
          blink(cycle - 1.6),
          blink(cycle - 6.94),
          blink(cycle - 9.44),
          blink(cycle - 9.74),
        ) ** 0.61;
      ctx.drawImage(wall.canvas, 0, 0);
      ctx.save();
      ctx.beginPath();
      ctx.rect(345, 389, 87, 84);
      ctx.clip();
      ctx.translate(428 + shift, 454 + 2.5 * hiding - 1.5 * peeking);
      ctx.rotate(angle);
      ctx.translate(-428, -454);
      ctx.drawImage(portrait.canvas, 343, 389);
      closedEye(ctx, 383, 433, eyelids, -0.18, 7.3);
      closedEye(ctx, 413, 420, eyelids, -0.26, 7.3);
      ctx.restore();
    }
    frame = requestAnimationFrame(draw);
  }

  function restart() {
    cancelAnimationFrame(frame);
    if (!setup || !canvas.isConnected) return;
    if (motion.matches || document.hidden) ctx.clearRect(0, 0, width, height);
    else frame = requestAnimationFrame(draw);
  }
  motion.addEventListener("change", restart);
  document.addEventListener("visibilitychange", restart);
  return () => {
    cancelAnimationFrame(frame);
    motion.removeEventListener("change", restart);
    document.removeEventListener("visibilitychange", restart);
  };
}
