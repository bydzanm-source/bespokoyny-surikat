type Paint = string | CanvasGradient | CanvasPattern;
const palettes: Record<string, string[]> = {
  lake: ["#074485", "#29bad9", "#ffda79", "#c36344", "#783342", "#ffe9a7"],
  forest: ["#142e60", "#258f96", "#ffde91", "#14656c", "#08394c", "#acffe5"],
  peace: ["#401e68", "#c960a3", "#ffc792", "#824578", "#392454", "#ffc7e7"],
  serenity: ["#100d45", "#3639a6", "#e783ae", "#423689", "#190f55", "#ffc574"],
  dusk: ["#382260", "#e96660", "#ffc471", "#a04c54", "#542137", "#ffe097"],
  stars: ["#070e41", "#234ba7", "#58d5e0", "#285597", "#121c52", "#fff3b7"],
  moon: ["#1a1244", "#8343a4", "#ffad9e", "#633780", "#301a53", "#ffe4a0"],
  dream: ["#101339", "#194175", "#60e7cf", "#465db0", "#202051", "#ffe09f"],
};
const tau = Math.PI * 2;
const clamp = (t: number) => Math.max(0, Math.min(1, t));
const ease = (t: number) => clamp(t) ** 2 * (3 - 2 * clamp(t));
const cycle = (t: number) => t - Math.floor(t);

export function paintQuiet(
  canvas: HTMLCanvasElement,
  id: string,
  level: number,
  time = 0,
  upgrade = 0,
) {
  const c = canvas.getContext("2d")!;
  c.setTransform(canvas.width / 360, 0, 0, canvas.height / 240, 0, 0);
  c.lineCap = c.lineJoin = "round";
  const [zenith, sky, horizon, far, near, gold] = palettes[id];
  const wave = (rate: number, delay = 0) => Math.sin(time * rate + delay);
  const flash = upgrade === 1 ? 0 : Math.sin(upgrade * Math.PI);
  const stage = (n: number) => ease(level - n + 1);
  const night = ["stars", "moon", "dream", "serenity"].includes(id);
  function gradient(
    x: number,
    y: number,
    u: number,
    v: number,
    ...colors: string[]
  ) {
    const paint = c.createLinearGradient(x, y, u, v);
    colors.forEach((color: string, i: number) =>
      paint.addColorStop(i / (colors.length - 1), color),
    );
    return paint;
  }
  function path(
    d: string,
    fill: Paint | null = null,
    edge: Paint | null = null,
    width = 1,
  ) {
    const p = new Path2D(d);
    if (fill) {
      c.fillStyle = fill!;
      c.fill(p);
    }
    if (edge) {
      c.lineWidth = width;
      c.strokeStyle = edge;
      c.stroke(p);
    }
  }
  function ellipse(
    x: number,
    y: number,
    w: number,
    h: number,
    fill: Paint | null = null,
  ) {
    c.fillStyle = fill!;
    c.beginPath();
    c.ellipse(x, y, w, h, 0, 0, tau);
    c.fill();
  }
  function light(x: number, y: number, r: number, color: string) {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, color.slice(0, 7) + "00");
    ellipse(x, y, r, r, g);
  }
  function star(x: number, y: number, r: number, color = gold) {
    light(x, y, r * 3.1, color + "8e");
    c.save();
    c.translate(x, y);
    c.scale(r, r);
    path(
      "M0 -1.6 Q.12 -.1 1 0 Q.1 .12 0 1.6 Q-.1 .1 -1 0 Q-.12 -.1 0 -1.6",
      "#fffde4",
    );
    c.restore();
  }
  function at(x: number, y: number, size: number, draw: () => void, angle = 0) {
    if (size <= 0) return;
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    c.scale(size, size);
    draw();
    c.restore();
  }
  function pine(x: number, y: number, h: number, color: string) {
    at(x, y, h / 100, () =>
      path(
        "M-3 0V-22L-25 -14L-13 -33L-20 -29L-9 -51L-16 -47L-5 -73L-10 -69L0 -100L11 -66L6 -70L17 -47L10 -51L21 -29L12 -34L25 -14L3 -22V0Z",
        color,
      ),
    );
  }
  function ripples(x: number, y: number, r: number) {
    for (let i = 0; i < 3; i++) {
      const t = cycle(time * 0.29 + i / 3);
      c.save();
      c.globalAlpha = 0.85 * Math.sin(t * Math.PI);
      c.beginPath();
      c.ellipse(x, y, (r + flash * 66) * t, r * t * 0.15, 0, 0, tau);
      c.strokeStyle = gold;
      c.lineWidth = 1.6;
      c.stroke();
      c.restore();
    }
  }

  const sunX = id === "forest" ? 188 : id === "dusk" ? 232 : 265 - 6 * level;
  const sunY = (night ? 67 : 94) - 3 * level + 3 * wave(0.21);
  const radius = (id === "moon" ? 35 : 18) + level * 2;
  c.fillStyle = gradient(0, 0, 0, 151, zenith, sky, horizon);
  c.fillRect(0, 0, 360, 240);
  if (id === "dream" || id === "serenity" || (night && level > 4)) {
    c.save();
    c.globalCompositeOperation = "screen";
    for (let i = 0; i < 90; i++) {
      const x = i * 4;
      const y = 49 + wave(0.48, i * 0.061) * 18 + wave(0.85, i * 0.12) * 7;
      const h = 30 + 17 * wave(0.72, i * 0.21) + 4 * level;
      const tint = id === "dream" ? "#3fffd4" : "#b491ff";
      c.fillStyle = gradient(
        0,
        y - h,
        0,
        y + 13,
        tint + "00",
        tint + "22",
        tint + "77",
        tint + "00",
      );
      c.fillRect(x, y - h, 4, h + 13);
    }
    c.restore();
  }
  for (let i = 0; i < (night ? 54 : 8) + level * 3; i++) {
    const x = (i * 173.8) % 360,
      y = (i * i * 31.7) % 114;
    const r = 0.8 + 0.6 * wave(1.3, i * 4.2);
    if (i % 8 === 0) star(x, y, 2.4 * r);
    else ellipse(x, y, r, r, "#fff9e6d6");
  }
  light(sunX, sunY, radius * 3.2, "#ffdf95ba");
  ellipse(
    sunX,
    sunY,
    radius,
    radius,
    gradient(
      0,
      sunY - radius,
      0,
      sunY + radius,
      "#fffff1",
      "#ffeba3",
      night ? "#ffc3ba" : "#ff9859",
    ),
  );
  if (night) {
    for (let i = 0; i < 6; i++)
      ellipse(
        sunX + radius * 0.65 * Math.cos(i * 2),
        sunY + radius * 0.6 * Math.sin(i * 2),
        3 + (i % 3),
        3 + (i % 3),
        "#db909042",
      );
  }
  for (let i = 0; i < 10; i++) {
    const x = cycle(i * 0.371 + time * 0.009) * 550 - 90;
    const y = 40 + i * 10 + wave(0.4, i) * 4;
    ellipse(x, y, 30 + i * 3, 2 + (i % 4), "#fff3d330");
  }
  // Three planes of ridges, their silhouettes cut by the waterline.
  for (let j = 0; j < 3; j++) {
    const h = 146 + j * 12;
    let ridge = "M-5 245";
    for (let i = 0; i <= 18; i++) {
      const x = i * 21 - 5;
      const y =
        h -
        (19 + Math.abs(x - 174) * 0.28) *
          (1 + 0.4 * Math.sin(i * 2.7 + j * 3) + 0.21 * Math.sin(i + j * 8));
      ridge += ` L${x} ${y}`;
    }
    c.globalAlpha = 0.42 + 0.24 * j;
    path(ridge + " V245Z", j === 2 ? near : far);
    c.globalAlpha = 1;
  }
  if (id !== "lake" && id !== "dusk" && id !== "moon") {
    c.fillStyle = gradient(0, 140, 0, 240, sky, near, "#101435");
    c.fillRect(0, 140, 360, 100);
    for (let i = 0; i < 75; i++) {
      const x = ((i * 83) % 360) + wave(1, i) * 6,
        y = 142 + ((i * 13) % 91);
      ellipse(x, y, 4 + (i % 12), 0.8, "#bcfcff47");
      if (i < 36)
        ellipse(
          sunX + wave(1.2, i * 10) * (i * 0.8 + 3),
          142 + 2.6 * i,
          5 + (i % 13),
          1.3,
          gold + "93",
        );
    }
  }

  function whisper() {
    for (let i = 0; i < 4; i++) {
      const y = 131 + i * 24;
      const peak = 82 + 75 * i + wave(0.4, i) * 4;
      path(
        `M-8 ${y} Q${peak} ${y + 26} ${peak + 27} ${y - 15} Q${peak + 74} ${y + 3} 368 ${y - 4} V245H-8Z`,
        gradient(
          0,
          y - 18,
          0,
          y + 50,
          i < 2 ? "#ffd384" : "#db7946",
          far,
          i < 2 ? "#bb5445" : "#662a43",
        ),
        "#ffca7c",
        2,
      );
    }
    for (let i = 0; i < level; i++) {
      const x = i % 2 ? 323 - i * 7 : 20 + i * 10;
      at(x, 190 + (i % 3) * 12, (0.95 - i * 0.075) * stage(i + 1), () => {
        path("M0 0Q-16 -36 2 -78 Q-7 -32 8 0Z", "#41203c");
        for (let j = -3; j <= 3; j++)
          at(
            0,
            -75,
            1,
            () =>
              path("M0 0 Q-17 -32 6 -51 Q0 -42 3 -34 L-1 -37 Q3 -22 0 0", near),
            j * 0.64 + 0.07 * wave(1.5, j),
          );
      });
    }
    function feather() {
      path(
        "M-2 42Q-44 14 -33 -28L-20 -17L-34 -40Q-31 -66 1 -89 Q35 -48 25 -17 L15 -11 24 -12 Q25 15 0 43",
        gradient(-27, -72, 20, 34, "#fff7c0", "#ffb33f", "#c35224", "#ffdf78"),
        "#882e26",
        2,
      );
      path("M-2 39Q-8 -15 1 -88Q-30 -55 -2 39", "#fff4a8");
      for (let j = 0; j < 9; j++)
        path(
          `M-2 ${31 - j * 10} l16 -19 M-4 ${28 - j * 10} l-18 -14`,
          null,
          "#ffed97aa",
          1.3,
        );
      path("M2 -84 Q-12 3 2 63", null, "#fff5b4", 4);
      star(-2, -18 + wave(1.3) * 38, 5);
    }
    for (let i = 0; i < level; i++) {
      const a = time * 0.59 + i * 1.8;
      path(
        `M0 ${118 + 41 * Math.sin(a)} Q120 ${75 + 50 * Math.cos(a)} 180 ${130 + 28 * Math.sin(a)} T360 ${122 + 35 * Math.cos(a)}`,
        null,
        "#fff2bf82",
        1.6,
      );
    }
    const y = 115 + wave(1.7) * 8 - flash * 29;
    light(178, y, 87, "#fff4959f");
    at(
      177 + wave(0.91) * 16,
      y,
      0.67 + 0.064 * level,
      feather,
      0.35 + 0.23 * wave(1.24) + flash * 0.66,
    );
    if (level > 4)
      at(
        242 + wave(1.1) * 12,
        127 + wave(1.45) * 9,
        0.38 * stage(5),
        feather,
        0.9 + wave(1) * 0.25,
      );
    if (level > 5)
      at(
        112 + wave(0.9) * 14,
        101 + wave(0.92) * 10,
        0.34 * stage(6),
        feather,
        -0.32 + wave(1.2) * 0.24,
      );
  }

  function echo() {
    for (const sign of [-1, 1]) {
      c.save();
      if (sign === -1) {
        c.translate(360, 0);
        c.scale(-1, 1);
      }
      path(
        "M0 158V83L44 91 61 78 87 98 137 105 145 158Z",
        gradient(0, 70, 0, 162, "#2b9282", near, "#112e45"),
      );
      for (let i = 0; i < 13; i++)
        pine(i * 9, 108 - (i % 4) * 4, 32 + ((i * 3) % 47), near);
      for (let i = 0; i < 3; i++) {
        const amount = stage(1 + 2 * i + (sign === 1 ? 0 : 1));
        if (!amount) continue;
        const x = 105 - i * 33;
        const h = 102 - i * 8;
        const w = (13 + level) * amount;
        path(
          `M${x} ${h} h${w} q-2 30 7 ${58 + i * 8} h${-w - 11}Z`,
          gradient(x, h, x, 164, "#efffd9", "#79dfdd", "#ddfff7"),
        );
        for (let j = 0; j < 8; j++) {
          const y = h + cycle(time * 0.77 + j * 0.39) * (52 + i * 8);
          ellipse(x + w * cycle(j * 0.38), y, 1, 6, "#fffeeccf");
          ellipse(
            x + w / 2 + wave(1.2, j) * w,
            159 + wave(2, j) * 3,
            7,
            5,
            "#dbffff94",
          );
        }
      }
      pine(8, 212, 172, "#06253c");
      pine(31, 204, 82, "#092c3d");
      c.restore();
    }
    if (level > 3) {
      c.globalAlpha = stage(4);
      path(
        "M66 141 Q180 69 294 141 L290 151 Q180 91 70 151Z",
        "#562b30",
        "#e89d53",
        3,
      );
      for (let i = 0; i <= 14; i++) {
        const x = 68 + i * 16,
          y = 141 - 36 * Math.sin((i * Math.PI) / 14);
        path(`M${x} ${y} v-13`, null, "#713537", 4);
        if (level > 5 && i % 3 === 1) {
          light(x, y - 12, 16, "#ffb32cf0");
          star(x, y - 12, 4);
        }
      }
      path("M68 128 Q180 56 292 128", null, "#ffe4a5", 3);
      c.globalAlpha = 1;
    }
    ripples(180, 184, 78);
    const dropY = 145 + wave(1.6) * 8 + flash * 25;
    at(180, dropY, 0.62 + 0.048 * level, () => {
      light(0, -10, 62, "#84ffc6cf");
      path(
        "M0 -65 C-7 -36 -35 -21 -27 4 A28 28 0 0 0 27 4 C34 -19 6 -39 0 -65",
        gradient(-22, -45, 15, 23, "#dfffe8", "#40edc3", "#007388", "#59ffff"),
        "#cbffff",
        2,
      );
      ellipse(-13, -7, 4, 10, "#efffff");
      star(-10, -19, 5 + wave(1.7) * 2);
    });
  }

  function peace() {
    ripples(183, 194, 105);
    const stones = [
      [112, 28],
      [89, 25],
      [69, 22],
      [51, 19],
      [38, 16],
      [26, 13],
      [15, 11],
    ];
    let y = 179;
    stones.forEach(([w, h], i: number) => {
      const weight = stage(i + 1);
      const x = 180 + (i % 2 ? 7 : -5) + wave(1.5, i) * i * 0.68;
      const top = y + wave(1.1, i) * 1.6 - flash * (11 + i * 3);
      at(x, top, weight, () => {
        ellipse(
          0,
          0,
          w * 0.71,
          h * 0.75,
          gradient(
            0,
            -h * 0.75,
            0,
            h * 0.72,
            "#f7b7dc",
            "#91568b",
            "#33214d",
            "#1d1531",
          ),
        );
        ellipse(-w * 0.1, -h * 0.51, w * 0.39, h * 0.12, "#ffd9cf88");
        path(
          `M${-w * 0.45} 0 q${w * 0.22} ${-h * 0.21} ${w * 0.47} ${h * 0.19}`,
          null,
          "#efab8f91",
          1.4,
        );
      });
      y -= h * 1.35;
    });
    for (let i = 0; i < 2; i++) {
      c.save();
      if (i) {
        c.translate(360, 0);
        c.scale(-1, 1);
      }
      path("M-8 177Q41 108 26 67L36 89 68 61 111 53 73 66 40 104 7 181Z", near);
      for (let k = 0; k < 15; k++) {
        const x = k * 6,
          y = 100 - x * 0.55 + Math.sin(k * 8 + i * 3) * 11 + wave(1, k) * 2;
        path(`M${x} ${y}l-9 ${99 - x * 0.55 - y}`, null, near, 2);
        at(
          x,
          y,
          0.58 + 0.28 * Math.sin(k * 4 + i),
          () => {
            for (let petal = 0; petal < 5; petal++)
              at(
                0,
                0,
                1,
                () => ellipse(0, -8, 6, 9, petal % 2 ? "#ec74a0" : "#ffc0bf"),
                (petal * tau) / 5,
              );
            ellipse(0, 0, 4, 4, "#fffbb0");
          },
          wave(0.84, k) * 0.27 + k,
        );
      }
      c.restore();
    }
    for (let i = 0; i < 12 + level * 3; i++) {
      const t = cycle(time * 0.09 + i * 0.381);
      at(
        ((i * 97) % 340) + 22 * wave(1.2, i),
        t * 240,
        1,
        () => ellipse(0, 0, 5, 2, "#ffd8cc"),
        i + t * 7,
      );
    }
  }

  function lotus() {
    ripples(180, 192, 116);
    for (let i = 0; i < level * 2; i++) {
      const x = 180 + Math.cos(i * 2.4) * 131;
      const y = 128 - 106 * cycle(time * 0.052 + i * 0.328);
      light(x, y, 15, "#ffb3499e");
      path(`M${x - 4} ${y - 5} h8 l-1 10 h-6Z`, "#ffb04e", "#ffed9f");
    }
    at(180, 163 + wave(1.2) * 4, 0.65 + 0.067 * level, () => {
      light(0, -43, 126, "#ffb359ce");
      for (let i = -1; i <= 1; i++)
        ellipse(
          i * 54,
          21 + wave(0.9, i) * 2,
          61,
          11,
          gradient(0, 7, 0, 32, "#57cbba", "#223466"),
        );
      for (let row = 0; row < 3; row++) {
        const count = 2 + row;
        for (let i = -count; i <= count; i++) {
          const angle =
            (i / count) *
            (1.15 + row * 0.25 + 0.075 * wave(1.8, i + row) + flash * 0.38);
          at(
            0,
            0,
            1.1 - row * 0.23,
            () => {
              path(
                "M0 4 Q-58 -27 0 -105 Q58 -26 0 4",
                gradient(
                  0,
                  -105,
                  0,
                  4,
                  "#fffee4",
                  "#ffbb78",
                  row === 1 ? "#ea5272" : "#dd416d",
                  "#7c2467",
                ),
                "#ffdf8c",
                2,
              );
              path("M0 0Q-21 -31 0 -100 Q-12 -44 0 0", "#fff5bcaa");
            },
            angle,
          );
        }
      }
      for (let i = 0; i < level; i++) {
        const a = (i - (level - 1) / 2) * 0.22;
        const y = -94 - 18 * Math.cos(a) + wave(1.4, i) * 4;
        star(Math.sin(a) * 100, y, (5 + wave(2, i) * 2) * stage(i + 1));
      }
    });
  }

  function burrow() {
    path(
      "M0 128 Q83 96 190 139 T360 97 V240 H0Z",
      gradient(0, 115, 0, 240, far, near),
    );
    path(
      "M-12 218 Q5 105 93 98 Q115 37 210 74 Q301 82 326 172 L369 201 V240H0Z",
      gradient(0, 70, 0, 212, "#f7aa53", "#bd5738", "#5a2635"),
      "#ffce77",
      3,
    );
    path(
      "M180 150 Q170 193 122 210 L86 240 H275 Q194 211 192 147",
      gradient(0, 145, 0, 240, "#fff491", "#cd633e", "#6c2f38"),
    );
    for (let i = 0; i < level; i++) {
      const x = [0, 214, 78, 246, 48, 276, 24][i];
      const y = [0, 117, 131, 111, 146, 130, 173][i];
      if (i)
        at(x, y, stage(i + 1), () => {
          light(0, 0, 30 + flash * 25 + wave(1.7, i) * 7, "#ffb32dae");
          ellipse(0, 0, 13, 13, "#481c30");
          ellipse(0, 0, 10, 10, "#ffd773");
          path("M-10 0H10 M0 -10V10", null, near, 3);
        });
    }
    for (let i = 0; i < 60; i++) {
      const x = (i * 93.7) % 360,
        y = 125 + ((i * 71) % 116);
      if (
        ((x < 50 || x > 275) && y < 167) ||
        (Math.abs(x - 170) < 55 && y > 183)
      )
        continue;
      ellipse(x, y, 1 + (i % 5), 1.3, i % 2 ? "#ffc17c63" : "#7f353c77");
    }
    for (let i = 0; i < 6; i++) {
      const y = 207 + i * 6;
      ellipse(
        151 + i * 5 + Math.sin(i * 1.6) * 11,
        y,
        16 + i * 3,
        3 + i * 0.3,
        "#ffcd834f",
      );
    }
    for (let i = 0; i < 21; i++) {
      const x = i % 2 ? 6 + i * 4 : 358 - i * 5;
      const y = 232 + Math.sin(i * 3) * 11;
      for (let j = -1; j < 2; j++)
        at(
          x,
          y,
          0.54 + 0.4 * Math.sin(i * 4),
          () => {
            path(
              "M0 4 Q-14 -12 -3 -48 Q8 -18 0 4",
              gradient(0, -48, 0, 0, "#98a35c", "#254352", "#271f38"),
            );
          },
          j * 0.58 + wave(1.3, i) * 0.09,
        );
    }
    at(156, 149, 1, () => {
      ellipse(0, 0, 54, 54, "#5a2937");
      ellipse(
        0,
        0,
        47,
        47,
        gradient(-30, -45, 12, 32, "#ffefa1", "#f49737", "#753032"),
      );
      ellipse(
        0,
        0,
        40,
        40,
        gradient(-30, -35, 24, 35, "#639f86", "#184457", "#11263f"),
      );
      for (let i = -2; i <= 2; i++)
        path(
          `M${i * 13} ${-Math.sqrt(40 ** 2 - (i * 13) ** 2)}V${Math.sqrt(40 ** 2 - (i * 13) ** 2)}`,
          null,
          "#163347",
          2,
        );
      light(0, -12, 39 + wave(2) * 5, "#ffc441bb");
      ellipse(0, -11, 15, 15, "#ffda67");
      path("M-16 -11H16M0 -26V4", null, "#743f28", 3);
      ellipse(24, 7, 5, 5, "#ffa52c");
      ellipse(23, 5, 2, 2, "#ffffd3");
    });
    if (level > 2) {
      c.globalAlpha = stage(3);
      path("M12 47 Q149 111 345 31", null, "#482538", 2);
      for (let i = 0; i < 5 + level; i++) {
        const f = (i + 0.5) / (5 + level);
        const x = 12 + 274 * f + 59 * f * f,
          y = 47 + 128 * f - 144 * f * f + 4;
        light(x, y, 16 + wave(2, i) * 6, "#ffb328e8");
        ellipse(x, y, 3, 5, "#fff7b2");
      }
      c.globalAlpha = 1;
    }
    at(270, 187, 0.65 + 0.05 * level, () => {
      light(0, -16, 48 + 11 * wave(4), "#ff9b24c2");
      for (let j = 0; j < 5; j++) {
        const x = j * 7 - 14;
        path(
          `M${x - 6} 0 q-6 -15 ${9 * wave(5, j) + 8} ${-31 + wave(6, j) * 11 - flash * 29} Q${x + 16} -6 ${x + 6} 0`,
          j % 2 ? "#fff6a2" : "#ff8b1c",
        );
      }
      path("M-26 4L24 -3M-23 -4L24 6", null, "#401e25", 7);
    });
  }

  function sails() {
    for (let j = 0; j < level; j++) {
      const t = cycle(time * 0.115 + j * 0.143);
      const x = 360 - 376 * t,
        y = 8 + 80 * t + ((j * 19) % 72);
      c.globalAlpha = stage(j + 1) * Math.sin(t * Math.PI);
      path(
        `M${x} ${y}l58 -13`,
        null,
        gradient(x, y, x + 58, y - 13, "#fff6c1", "#7fdffe00"),
        2.5,
      );
      star(x, y, 5);
    }
    c.globalAlpha = 1;
    for (let i = 0; i < level; i++) {
      const main = i === 0;
      const x = main
        ? 175 + 12 * wave(0.63) + flash * 42
        : [0, 25, 335, 81, 279, 37, 319][i] + 5 * wave(0.4, i);
      const y = main ? 175 + wave(2) * 4 : 143 + i * 12 + wave(1.3, i) * 2;
      at(
        x,
        y,
        main ? 0.72 + level * 0.045 : stage(i + 1) * (0.18 + 0.023 * i),
        () => {
          ellipse(0, 10, 69, 6, "#76fcfc80");
          path(
            "M-70 -12 L75 -12 54 8 H-44Z",
            gradient(0, -12, 0, 9, "#d98a42", "#661e39", "#211440"),
            "#ffdb72",
            2,
          );
          path("M-9 -9V-125", null, "#512937", 5);
          path("M-8 -123 L24 -114 -8 -106Z", "#fa5448");
          const puff = 7 * wave(1.33, i);
          path(
            `M-4 -105 Q${48 + puff} -85 61 -21 Q32 -33 -4 -21Z`,
            gradient(-6, -85, 63, -29, "#fffcca", "#ffc761", "#df6d41"),
            "#fff4a8",
            2,
          );
          path("M-16 -96 L-61 -24 Q-30 -30 -16 -22Z", "#fff7c0", "#ffce61", 2);
          path("M-2 -99 Q29 -66 37 -28 M-42 -26 L-17 -88", null, "#ee8742", 2);
          light(-7, -16, 34, "#ffb647ee");
          star(-7, -16, 6 + wave(2));
        },
        wave(1.3, i) * 0.065,
      );
    }
  }

  function balloons() {
    for (let i = 0; i < 26; i++) {
      const x = i * 15 - 9,
        y = 130 + Math.sin(i * 37) * 19 + Math.sin(i * 0.72) * 12;
      path(`M${x} 240V${y}l11 -16 11 16V240Z`, i % 2 ? far : near, zenith);
      for (let j = 0; j < 6; j++) {
        if ((i + j) % 3 !== 0)
          ellipse(
            x + 6 + 9 * (j % 2),
            y + 9 + Math.floor(j / 2) * 14,
            2,
            4,
            "#ffe4a1",
          );
      }
    }
    for (let i = 0; i < level; i++) {
      const main = i === 0;
      const x = main
        ? 158 + 14 * wave(0.64)
        : [0, 40, 320, 86, 268, 33, 326][i];
      const y = main
        ? 99 - 17 * flash + 9 * wave(0.9)
        : 25 + 7 * wave(0.71, i) + i * 23;
      at(
        x,
        y,
        main ? 0.77 + level * 0.036 : stage(i + 1) * (0.19 + i * 0.024),
        () => {
          path("M-21 45L-12 87H12L21 45", null, "#f6b765", 2.5);
          path(
            "M-16 80H16L12 100H-12Z",
            gradient(0, 80, 0, 99, "#e7923d", "#672438"),
            "#401330",
            3,
          );
          light(0, 68, 31 + wave(3) * 6, "#ffad2ddc");
          ellipse(0, 70, 5, 9, "#ffffb3");
          path(
            "M-20 58C-27 35 -66 14 -58 -31C-45 -96 45 -96 58 -31C66 14 27 35 20 58Z",
            gradient(
              -55,
              -53,
              47,
              34,
              "#ffbf6a",
              "#dc474e",
              "#7d2151",
              "#330f44",
            ),
            "#371639",
            3,
          );
          for (const side of [-1, 1]) {
            c.save();
            c.scale(side, 1);
            path(
              "M0 -76C29 -72 48 -34 39 1 Q27 30 14 54L9 54C23 10 38 -51 0 -76",
              gradient(0, -75, 0, 55, "#fffdd1", "#ffc65d", "#dd7733"),
            );
            c.restore();
          }
          path(
            "M0 -76Q-22 -35 0 57Q22 -35 0 -76",
            gradient(0, -76, 0, 51, "#ffe6a4", "#fff9c6", "#f39133"),
          );
          path("M-57 -8Q-28 39 0 0Q28 39 57 -8 M-20 54H20", null, "#ffe29a", 4);
          star(0, 0, 9 + wave(2) * 2);
        },
        0.055 * wave(0.84, i),
      );
    }
  }

  function beacon() {
    for (let i = 0; i < level; i++) {
      const x = i % 2 ? 354 - i * 16 : 9 + i * 14;
      at(x, 173 + wave(1, i) * 5, stage(i + 1), () => {
        path("M-31 16L-12 -23 0 -26 22 -6 33 11Z", far, "#7da8db");
        pine(-9, -15, 49 + i * 4, near);
      });
    }
    for (let j = 0; j < level; j++) {
      const t = cycle(time * 0.062 + j * 0.47);
      const x = 385 - t * 421,
        y = 33 + j * 14 + wave(0.85, j) * 5,
        w = 6 + (j % 3);
      const tip = 5 * wave(4, j);
      c.globalAlpha = stage(j + 1);
      path(
        `M${x - w} ${y + tip}q4 -3 ${w} ${2 - tip}q4 -4 ${w} ${tip - 2}`,
        null,
        "#ecfbff",
        1.4,
      );
    }
    c.globalAlpha = 1;
    const height = 54 + level * 7;
    const top = 151 - height;
    path(
      "M57 189L91 154 126 148 179 132 246 152 283 186 216 181 160 193Z",
      near,
      "#719bab",
      2,
    );
    path("M88 157L161 140 244 155 190 152 124 163Z", "#7ed4b2");
    at(181, top, 1, () => {
      const reach = 205 + flash * 77;
      const angle = Math.cos(0.76 * time + flash * 2.7);
      path(
        `M0 0L${reach * angle} ${-64 + 19 * angle}v105Z`,
        gradient(0, 0, reach * angle, 0, "#ffffabe5", "#fff5b900"),
      );
      path(
        `M-14 8H14L26 ${height}H-26Z`,
        gradient(-22, 0, 24, 0, "#efab80", "#fff9d1", "#9476bb", "#3a307c"),
        "#21194a",
        2,
      );
      for (let i = 0; i < 3; i++) {
        const y = 10 + i * height * 0.3;
        const w = 14 + (y / height) * 11;
        path(`M${-w} ${y}h${w * 2}l2 13h${-w * 2 - 4}Z`, "#cf434d");
      }
      path(
        "M-24 10H24L19 17H-19Z M-24 -12L0 -29 24 -12Z",
        "#ea6940",
        "#3e2142",
        2,
      );
      path("M-14 9V-12H14V9Z", "#fff89a", "#482334", 3);
      light(0, 0, 50 + 13 * wave(2) + flash * 54, "#ffe97efa");
      star(0, 0, 12 + wave(2) * 4);
    });
    for (let j = 0; j < 12; j++) {
      const x = ((j * 31 + 12 * time) % 420) - 30;
      ellipse(x, 203 + 7 * wave(0.75, j), 55, 9 + (j % 3) * 7, "#c0dfff47");
    }
  }

  (
    ({
      lake: whisper,
      forest: echo,
      peace,
      serenity: lotus,
      dusk: burrow,
      stars: sails,
      moon: balloons,
      dream: beacon,
    }) as Record<string, () => void>
  )[id]();
  for (let i = 0; i < 4 + level * 2; i++) {
    const x = 180 + 142 * Math.sin(1.84 * i + 0.22 * time);
    const y = 176 - 65 * cycle(i * 0.618 + time * 0.12) + 8 * wave(1, i);
    star(x, y, 1.8 + 1.5 * wave(2.2, i * 4));
  }
  if (flash > 0) {
    const origins: Record<string, number[]> = {
      lake: [180, 120],
      forest: [180, 154],
      peace: [180, 175],
      serenity: [180, 139],
      dusk: [268, 174],
      stars: [180, 153],
      moon: [157, 145],
      dream: [181, 56],
    };
    const [x, y] = origins[id];
    for (let i = 0; i < 34; i++) {
      const a = i * 2.4 + upgrade * (id === "lake" ? 5 : 1);
      const r = upgrade * (103 + (i % 6) * 20);
      const dx = r * Math.cos(a);
      let dy = r * Math.sin(a) * 0.67;
      if (id === "forest") dy *= 0.35;
      if (id === "moon" || id === "dusk") dy = -upgrade * (133 + i * 3);
      if (id === "stars")
        dy = -120 + upgrade * (61 + (i % 5) * 11) + Math.sin(a) * 9;
      if (id === "peace") dy += 55 * upgrade;
      star(x + dx, y + dy, flash * (3 + (i % 5)));
    }
    light(x, y, 113 * flash, gold + "8f");
  }
}

export function animateQuietUpgrade(
  canvas: HTMLCanvasElement,
  card: { id: string },
  level: number,
) {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const start = performance.now();
  function draw(now: number) {
    if (!canvas.isConnected) return;
    const t = reduced.matches ? 1 : clamp((now - start) / 2300);
    paintQuiet(canvas, card.id, level - 1 + ease((t - 0.1) / 0.75), t * 3, t);
    if (t < 1) requestAnimationFrame(draw);
  }
  draw(start);
}
