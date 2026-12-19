const tau = 2 * Math.PI;
const clamp = (n: number) => Math.min(1, Math.max(0, n));

// The same burrow appears in the collection, the exercises and the completion scene.
export function paintLand(
  c: CanvasRenderingContext2D,
  count: number,
  t: number,
  night = false,
) {
  const wet = Math.sqrt(count / 168);
  function stripe(y: number, h: number, ...colors: string[]) {
    const g = c.createLinearGradient(0, y, 0, y + h);
    colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v));
    return g;
  }
  function path(
    d: string,
    fill: string | CanvasGradient | null,
    line: string | CanvasGradient | null = null,
    width = 1,
  ) {
    const shape = new Path2D(d);
    if (fill) {
      c.fillStyle = fill;
      c.fill(shape);
    }
    if (line) {
      c.lineWidth = width;
      c.strokeStyle = line;
      c.stroke(shape);
    }
  }
  function oval(
    x: number,
    y: number,
    w: number,
    h: number,
    fill: string | CanvasGradient,
  ) {
    c.fillStyle = fill;
    c.beginPath();
    c.ellipse(x, y, w, h, 0, 0, tau);
    c.fill();
  }
  function plant(x: number, y: number, size: number, palm: boolean) {
    if (size <= 0) return;
    c.save();
    c.translate(x, y);
    c.scale(size, size);
    if (palm) {
      path("M-6 0Q-16 -23 2 -53L6 -52Q-4 -28 6 0Z", "#834032", "#4b2838", 2);
      path("M-5 -3Q-12 -22 3 -51", null, "#f99e48", 3);
      c.translate(4, -49);
    }
    const sway = 0.08 * Math.sin(t * 1.6 + x);
    for (let i = -3; i <= 3; i++) {
      c.save();
      c.rotate(i * 0.54 + sway);
      path(
        "M0 0Q-24 -20 2 -40Q-1 -29 5 -19L2 -20Q9 -9 0 0",
        stripe(-40, 40, "#e2fe69", "#43c67b", "#087461"),
        "#09525b",
        1.3,
      );
      path("M0 -3Q-8 -18 1 -36", null, "#f5ef808a");
      c.restore();
    }
    if (!palm) {
      for (let i = 0; i < 5; i++) {
        c.rotate(tau / 5);
        oval(0, -8, 6, 9, "#ff6e7c");
      }
      oval(0, 0, 6, 6, "#fff291");
    } else {
      oval(0, 2, 6, 5, "#773738");
      oval(-6, 1, 5, 5, "#ed923c");
    }
    c.restore();
  }
  c.save();
  c.fillStyle = night
    ? stripe(0, 76, "#141747", "#854597", "#f8b575")
    : stripe(0, 76, "#1462ac", "#64d5e0", "#ffe798", "#f98e4c");
  c.fillRect(0, 0, 420, 112);
  const glow = c.createRadialGradient(278, 41, 12, 278, 41, 68);
  glow.addColorStop(0, "#fff8b6");
  glow.addColorStop(1, "#fff5b000");
  c.fillStyle = glow;
  c.fillRect(209, 0, 140, 110);
  const scale = c.getTransform();
  oval(278, 41, 19, (19 * scale.a) / scale.d, "#ffffd6");
  for (let i = 0; i < 7; i++) {
    const x = ((t * 4 + 77 * i) % 505) - 45,
      y = ((i * 19) % 39) + 5;
    oval(x, y, 31, 1.6, "#fff2dc73");
    oval(x - 8, y - 2, 14, 2, "#fff2dc75");
  }
  path(
    "M0 22L37 40 95 19 131 43 159 32 220 54 253 42 310 51 363 16 420 41V90H0Z",
    "#876099",
  );
  path(
    "M0 48Q40 16 120 51T261 53T420 40V112H0",
    stripe(40, 70, "#ffca73", "#e3754d", "#783d58"),
    "#ffe5ab",
  );
  path(
    "M0 77Q93 51 180 72T420 58V112H0",
    stripe(55, 64, "#ffe996", "#eea65a", "#bd5f44"),
    "#ffebad",
  );
  for (let i = 0; i < 49; i++)
    oval((i * 97) % 420, 80 + ((i * i) % 31), (i % 4) + 0.4, 0.68, "#ffd589");
  // A stone arch catches the light from the cave.
  path(
    "M36 81L54 50 77 41 110 42 135 57 152 81Z",
    stripe(40, 41, "#f3a55d", "#974034"),
    "#733845",
    2,
  );
  path(
    "M64 81Q66 51 88 51Q111 46 121 81Z",
    stripe(57, 24, "#301c3a", "#632f42", "#fc9451"),
    "#663546",
    3,
  );
  for (let i = -3; i <= 3; i++) {
    c.save();
    c.translate(92, 81);
    c.rotate(0.44 * i);
    path(
      "M-6 -30L-8 -43 4 -46 10 -41 7 -30Z",
      stripe(-45, 16, "#ffde88", "#db7954", "#9c4246"),
      "#814035",
      1.5,
    );
    c.restore();
  }
  oval(90, 82, 27, 3, "#64313488");
  oval(75, 70, 2, 4 + Math.sin(7 * t), "#ffda57");
  if (count > 0) {
    c.save();
    c.translate(240, 83);
    c.scale(0.16 + 0.84 * wet, 0.27 + 0.73 * wet);
    path(
      "M-182 2Q-148 -24 -34 -13C24 -21 102 -4 150 -21Q209 -17 156 9Q56 28 -90 21Z",
      "#38835d",
      "#e5ed84",
      4,
    );
    path(
      "M-165 3Q-139 -18 -33 -10C34 -17 115 -3 159 -17Q206 -11 145 6Q60 26 -90 18Z",
      stripe(-13, 33, "#038594", "#23cdd1", "#92f4d0"),
      "#ffedaa",
      2,
    );
    for (let i = 0; i < 28; i++) {
      const x = -126 + ((i * 61) % 259) + 6 * Math.cos(t * 1.7 + i);
      oval(
        x,
        -6 + ((i * 23) % 20),
        3 + 3 * Math.sin(t * 3 + i),
        0.8,
        "#fffee3c9",
      );
    }
    c.restore();
  }
  for (const [x, y, n, s] of [
    [145, 80, 5, 0.65],
    [389, 75, 15, 0.8],
    [39, 86, 33, 0.93],
    [345, 78, 59, 0.65],
    [9, 95, 85, 0.78],
    [413, 88, 108, 0.96],
    [173, 76, 143, 0.47],
  ]) {
    plant(x, y, s * clamp((count - n) / 17), true);
  }
  for (let i = 0; i < 32; i++) {
    const x = i % 2 ? 7 + ((i * 19) % 143) : 326 + ((i * 29) % 97);
    plant(
      x,
      82 + ((i * 13) % 31),
      (0.21 + (i % 4) * 0.079) * clamp((count - i * 5) / 5),
      false,
    );
  }
  if (night) {
    c.fillStyle = stripe(0, 112, "#2b126b22", "#29075188");
    c.fillRect(0, 0, 420, 112);
    for (let i = 0; i < 36; i++)
      oval(
        (i * 69 + 5) % 420,
        (i * i * 31) % 35,
        1,
        0.6 + 0.5 * Math.sin(t + i),
        "#fff5b4",
      );
  }
  for (let i = 0; i < count / 6; i++) {
    const x = 35 + ((i * 107) % 350) + 6 * Math.cos(t + i),
      y = 51 + 19 * Math.sin(1.4 * t + i * 0.83);
    oval(x, y, 2, 2, "#ffea7475");
    oval(x, y, 1, 1, "#fffed4");
  }
  c.restore();
}

export function animateOasis(
  canvas: HTMLCanvasElement,
  count: number,
  reveal = false,
) {
  const c = canvas.getContext("2d")!;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const start = performance.now();
  let frame = 0,
    last = -100;
  function draw(now: number) {
    if (now - last > 40 || reduced.matches) {
      last = now;
      const t = (now - start) / 1000;
      const splash = reveal && !reduced.matches && t < 1.6;
      c.setTransform(2, 0, 0, 2, 0, 0);
      paintLand(c, splash ? count - 1 + clamp((t - 0.35) * 2) : count, t);
      if (splash) {
        c.save();
        c.translate(240, 82);
        if (t < 0.42) {
          c.translate(0, 480 * t * t - 82);
          c.fillStyle = "#29cffa";
          c.strokeStyle = "#fff";
          c.lineWidth = 2;
          const bead = new Path2D("M0 -19Q-20 7 0 10Q20 7 0 -19");
          c.fill(bead);
          c.stroke(bead);
        } else {
          const a = (t - 0.42) / 1.18;
          c.globalAlpha = 1 - a;
          for (let j = 0; j < 21; j++) {
            c.fillStyle = j % 2 ? "#fffac5" : "#87fcff";
            c.beginPath();
            c.arc(
              (j - 10) * 17 * a,
              (-58 - 19 * (j % 4)) * 4 * a * (1 - a) * 0.64,
              3,
              0,
              tau,
            );
            c.fill();
          }
          c.strokeStyle = "#fffcbd";
          c.lineWidth = 3;
          c.beginPath();
          c.ellipse(0, 0, 164 * a, 27 * a, 0, 0, tau);
          c.stroke();
        }
        c.restore();
      }
    }
    if (!reduced.matches) frame = requestAnimationFrame(draw);
  }
  function restart() {
    cancelAnimationFrame(frame);
    last = -100;
    draw(performance.now());
  }
  reduced.addEventListener("change", restart);
  restart();
  return () => {
    cancelAnimationFrame(frame);
    reduced.removeEventListener("change", restart);
  };
}
