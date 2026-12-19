type Paint = string | CanvasGradient | CanvasPattern;
import { paintWater } from "./oasis-art";
import { paintTrainer } from "./trainer-art";

const skies: Record<string, string[]> = {
  glint: ["#152f60", "#fd8a69", "#ffdf97", "#642f59", "#9cfcff"],
  warmth: ["#501e61", "#e14d64", "#ffbe66", "#541938", "#ffbd45"],
  radiance: ["#240f4b", "#8343b6", "#ff9385", "#301445", "#ff93f6"],
  zenith: ["#132256", "#3fa6c3", "#ffe897", "#232550", "#ffcd38"],
};
const tau = Math.PI * 2;
const clamp = (t: number) => Math.max(0, Math.min(1, t));
const ease = (t: number) => clamp(t) ** 2 * (3 - 2 * clamp(t));
const cycle = (t: number) => t - Math.floor(t);

export function paintTraining(
  canvas: HTMLCanvasElement,
  id: string,
  level: number,
  time = 0,
  upgrade = 0,
) {
  if (["drop", "stream", "spring", "oasis"].includes(id))
    return paintWater(canvas, id, level, time, upgrade);
  if (!skies[id]) return paintTrainer(canvas, id, level, time, upgrade);
  const c = canvas.getContext("2d")!;
  c.setTransform(canvas.width / 360, 0, 0, canvas.height / 280, 0, 0);
  c.lineCap = c.lineJoin = "round";
  const [ink, sky, dawn, ridge, tint] = skies[id];
  const wave = (rate: number, delay = 0) => Math.sin(time * rate + delay);
  const pulse = Math.sin(Math.PI * upgrade);
  const stage = (n: number) => ease(level + 1 - n);
  const gold = "#ffda77",
    lit = "#fffad5";
  function at(x: number, y: number, s: number, a: number, fn: () => void) {
    if (s <= 0) return;
    c.save();
    c.translate(x, y);
    c.rotate(a);
    c.scale(s, s);
    fn();
    c.restore();
  }
  function grad(y: number, h: number, ...colors: string[]) {
    const g = c.createLinearGradient(0, y, 0, y + h);
    colors.forEach((v: string, i: number) =>
      g.addColorStop(i / (colors.length - 1), v),
    );
    return g;
  }
  function path(
    d: string,
    color: Paint | null,
    edge: Paint | null = null,
    w = 2,
  ) {
    const p = new Path2D(d);
    if (color) {
      c.fillStyle = color!;
      c.fill(p);
    }
    if (edge) {
      c.strokeStyle = edge;
      c.lineWidth = w;
      c.stroke(p);
    }
  }
  function oval(
    x: number,
    y: number,
    w: number,
    h: number,
    color: Paint | null,
    edge: Paint | null = null,
    width = 1,
  ) {
    c.beginPath();
    c.ellipse(x, y, w, h, 0, 0, tau);
    if (color) {
      c.fillStyle = color!;
      c.fill();
    }
    if (edge) {
      c.strokeStyle = edge;
      c.lineWidth = width;
      c.stroke();
    }
  }
  function glow(x: number, y: number, r: number, color: string) {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, color.slice(0, 7) + "00");
    oval(x, y, r, r, g);
  }
  function star(x: number, y: number, r: number, a = 0) {
    at(x, y, r, a, () =>
      path(
        "M0 -1.55Q.14 -.1 1 0Q.1 .1 0 1.55Q-.1 .1 -1 0Q-.16 -.12 0 -1.55",
        lit,
      ),
    );
  }
  function bloom(x: number, y: number, s: number, a: number) {
    at(x, y, s, a, () => {
      for (let j = 0; j < 6; j++)
        at(0, 0, 1, (j * tau) / 6, () =>
          path(
            "M0 0Q-18 -9 0 -25Q18 -9 0 0",
            grad(-25, 25, lit, "#fc6b91", "#ae2c62"),
            "#ffe0aa",
            1,
          ),
        );
      oval(0, 0, 5, 5, gold);
    });
  }
  c.fillStyle = grad(0, 208, ink, sky, dawn);
  c.fillRect(0, 0, 360, 280);
  for (let i = 0; i < 45; i++) {
    const x = (i * 113) % 360,
      y = (i * i * 41) % 127;
    if (i % 7) oval(x, y, 1, 1, "#fffadbab");
    else star(x, y, 2.4 + 1.6 * wave(1.4, i));
  }
  if (id !== "zenith") {
    const sy = 96 - level * 4 + wave(0.52) * 3;
    glow(261, sy, 97, "#ffed82c7");
    oval(
      261,
      sy,
      25 + level,
      25 + level,
      grad(sy - 30, 65, lit, "#ffd96c", "#ff8156"),
    );
  }
  for (let i = 0; i < 7; i++) {
    const x = cycle(i * 0.38 + time * 0.012) * 520 - 80,
      y = 55 + i * 15;
    oval(x, y, 41, 3, "#fff8df48");
    oval(x + 21, y - 4, 17, 4, "#fff8df36");
  }
  for (let i = 0; i < 3; i++) {
    c.globalAlpha = 0.38 + i * 0.26;
    let d = "M-20 290";
    for (let j = 0; j < 12; j++)
      d += `L${j * 37 - 20} ${151 + 26 * i + Math.sin(j * 4.4 + i * 8) * 26 - Math.abs(j - 5) * 7}`;
    path(d + "V290Z", ridge);
  }
  c.globalAlpha = 1;
  path(
    "M0 166C109 189 213 149 360 174V280H0Z",
    grad(154, 125, "#ffc567", "#c96652", ridge),
    dawn,
  );
  path(
    "M-8 193Q65 229 178 199T370 186V282H-8",
    grad(179, 110, "#ffbe77", "#a05753", ink),
    dawn,
  );
  if (id === "glint") {
    at(
      180,
      129 + wave(1.6) * 7,
      0.72 + level * 0.052,
      wave(0.82) * 0.15 + upgrade * tau,
      () => {
        glow(0, 0, 123, "#fff5a8bf");
        for (let i = 0; i < 7; i++)
          at(0, 0, stage(i + 1), (i * tau) / 7, () => {
            path(
              "M0 0L-14 -73 0 -116 15 -76Z",
              grad(-116, 116, lit, "#ffae65", "#ee5b69"),
              gold,
            );
            star(0, -98, 6);
          });
        path(
          "M-50 0L0 -66 50 0 0 66Z",
          grad(-66, 132, lit, tint, "#5989d9", "#cb79f5"),
          lit,
          4,
        );
        path("M0 -66L-12 0 0 66 16 0Z", "#ffffff9d");
        star(-9, -12, 16 + wave(2) * 6);
      },
    );
  } else if (id === "warmth") {
    for (let i = 0; i < 7; i++) {
      const t = cycle(time * 0.084 + i * 0.347);
      at(
        180 + (i % 2 ? 1 : -1) * (114 - i * 5) + wave(1, i) * 15,
        240 - t * 225,
        stage(i + 1) * Math.sin(t * Math.PI) * 0.29,
        0,
        lantern,
      );
    }
    at(
      180,
      144 - pulse * 29 + wave(1.8) * 6,
      0.74 + 0.04 * level,
      wave(0.97) * 0.1,
      lantern,
    );
  } else if (id === "radiance") {
    at(180, 133 + wave(1.48) * 8 - pulse * 29, 0.82 + 0.04 * level, 0, () => {
      glow(0, 8, 128, "#ffb65cba");
      for (let i = 0; i < 7; i++)
        at(
          0,
          0,
          stage(i + 1),
          Math.ceil(i / 2) * (i % 2 ? 1 : -1) * 0.26 + 0.1 * wave(2, i),
          () => {
            path(
              "M0 6Q-33 38 0 112Q22 45 0 6",
              grad(6, 106, "#ffdd8a", "#ff738f", "#8844fa"),
              gold,
              1.3,
            );
            star(0, 77, 5);
          },
        );
      for (const s of [-1, 1]) {
        c.save();
        c.scale(s, 1);
        for (let k = 0; k < 6; k++)
          at(
            0,
            14,
            1 - k * 0.06,
            1.06 + k * 0.21 + 0.21 * wave(2.8, k * 0.16) - pulse * 0.7,
            () => {
              path(
                "M0 0Q-56 -43 0 -134Q20 -43 0 0",
                grad(-134, 135, "#ffe7a4", "#ff705c", "#a73592"),
                gold,
                2,
              );
              path("M-2 -3Q-24 -44 -4 -106", null, "#ffefb8", 1.6);
            },
          );
        c.restore();
      }
      path(
        "M-21 -10Q-9 -72 22 -59L42 -50 19 -44Q30 -6 0 36Z",
        grad(-62, 96, lit, "#ff8b38", "#c72965"),
        gold,
      );
      oval(12, -52, 3, 3, ink);
    });
  } else {
    at(180, 125, 0.79 + level * 0.045, time * 0.16 + tau * upgrade, () => {
      glow(0, 0, 135, "#fff392da");
      for (let i = 0; i < 16; i++)
        at(0, 0, 1, (i * tau) / 16, () => {
          path(
            `M-10 -52L0 ${-89 - 6 * wave(2, i) - pulse * 21} 10 -52Z`,
            i % 2 ? gold : lit,
            "#ffb341",
          );
        });
      oval(0, 0, 58, 58, grad(-58, 116, lit, gold, "#fe6c41"), lit, 4);
      oval(0, 0, 48, 48, null, "#b94642", 2);
      star(0, 0, 26 + wave(1.5) * 4);
      for (let k = 0; k < 7; k++)
        at(0, 0, stage(k + 1), (tau * k) / 7, () => {
          oval(0, -108, 10, 10, tint, lit, 2);
          star(0, -108, 6);
        });
    });
  }
  function lantern() {
    glow(0, 0, 104 + pulse * 42, "#ff9900b8");
    oval(0, -75, 13, 16, null, gold, 4);
    path(
      "M-41 -52H41L32 46H-32Z",
      grad(-48, 95, "#f3853a", lit, "#ff922f"),
      ridge,
      6,
    );
    path(
      "M-50 -54L0 -77 50 -54V-45H-50ZM-38 45H38V56H-38Z",
      grad(-78, 146, gold, "#a53537", "#65213c"),
      gold,
      3,
    );
    path("M-21 -44L-15 44M21 -44L15 44M0 56V89", null, ridge, 4);
    star(0, 0, 11 + wave(3) * 4);
    oval(wave(2) * 3, 82, 6, 12, gold, ridge, 2);
  }
  for (let i = 0; i < 7; i++) {
    const s = i % 2 ? 1 : -1;
    const x = 180 + s * (145 - i * 15),
      y = 242 - 19 * Math.cos(i * 2.6);
    at(x, y, stage(i + 1), 0.15 * wave(1.6, i), () => {
      path(
        "M0 0Q-31 6 -32 -24Q-12 -27 0 0Q9 -28 30 -22Q24 6 0 0",
        id === "warmth" ? "#4ba178" : "#ba515c",
        ridge,
      );
      bloom(0, -12, 0.51 + 0.06 * (i % 3), wave(1, i) * 0.32);
    });
  }
  for (let k = 0; k < 9 + level; k++) {
    const x = 182 + 159 * Math.sin(2.37 * k + 0.16 * time);
    const y = 215 - 125 * cycle(k * 0.618 + time * 0.16);
    star(x, y, 2.6 + 2.2 * wave(2.14, k));
  }
  if (upgrade > 0 && upgrade < 1) {
    const t = ease(upgrade);
    for (let j = 0; j < 29; j++) {
      const a = j * 2.4 + t * 4,
        r = t * (112 + 13 * (j % 8));
      const x = 180 + r * Math.cos(a);
      let y = 143 + r * Math.sin(a) * 0.69;
      if (id === "warmth") y = 148 - t * (88 + j * 5);
      if (id === "radiance") {
        at(x, 143 - 116 * t * Math.cos(a) - t * 79, pulse, a, () =>
          path(
            "M0 0Q-16 -23 2 -38Q12 -21 0 0",
            grad(-38, 38, lit, tint, "#ea5875"),
            gold,
            1,
          ),
        );
      } else if (id === "warmth") bloom(x, y, pulse * 0.48, a);
      else star(x, y, pulse * (4 + (j % 6)), a);
    }
    glow(180, 149, 141 * pulse, lit + "83");
  }
}

export function celebrateTraining(
  canvas: HTMLCanvasElement,
  id: string,
  level: number,
) {
  const started = performance.now(),
    reduced = matchMedia("(prefers-reduced-motion: reduce)");
  function frame(now: number) {
    if (!canvas.isConnected) return;
    const t = reduced.matches ? 1 : clamp((now - started) / 2350);
    paintTraining(canvas, id, level - 1 + ease((t - 0.1) / 0.74), t * 3, t);
    if (t < 1) requestAnimationFrame(frame);
  }
  frame(started);
}
