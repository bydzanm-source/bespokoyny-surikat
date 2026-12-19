type Paint = string | CanvasGradient | CanvasPattern;
const colors: Record<string, string[]> = {
  courses: ["#180e36", "#aa3f32", "#ffb035", "#fff49e", "#ff5841"],
  training: ["#270b44", "#971438", "#ff5726", "#ffdb76", "#71ecff"],
  positive: ["#011d39", "#004b6d", "#0de6c8", "#bcff96", "#fa75e4"],
  quiet: ["#0c0b35", "#472781", "#8e76ff", "#aff9ff", "#ff9fee"],
};
const tau = 2 * Math.PI,
  gold = "#ffcf60",
  ivory = "#fffdda",
  shadow = "#240f35";
const clamp = (n: number) => Math.min(1, Math.max(0, n));
const shapes = new Map<string, Path2D>();

export function paintJoker(
  canvas: HTMLCanvasElement,
  id: string,
  level: number,
  time = 0,
  upgrade = 0,
) {
  const c = canvas.getContext("2d")!;
  c.setTransform(canvas.width / 360, 0, 0, canvas.height / 280, 0, 0);
  c.lineJoin = c.lineCap = "round";
  const [ink, shade, light, shine, gem] = colors[id];
  const wave = (rate: number, i = 0) => Math.sin(time * rate + i);
  const phase = (n: number) => clamp(level + 1 - n);
  const pulse = Math.sin(Math.PI * upgrade);
  const cycle = (n: number) => n - Math.floor(n);
  function at(x: number, y: number, s: number, a: number, paint: () => void) {
    if (s <= 0) return;
    c.save();
    c.translate(x, y);
    c.rotate(a);
    c.scale(s, s);
    paint();
    c.restore();
  }
  function mirror(paint: (direction: number) => void) {
    c.save();
    paint(1);
    c.scale(-1, 1);
    paint(-1);
    c.restore();
  }
  function band(y: number, h: number, ...palette: string[]) {
    const g = c.createLinearGradient(0, y, 0, y + h);
    palette.forEach((v: string, i: number) =>
      g.addColorStop(i / (palette.length - 1), v),
    );
    return g;
  }
  function path(
    d: string,
    fill: Paint | null = null,
    edge: Paint | null = null,
    width = 2,
  ) {
    if (!shapes.has(d)) shapes.set(d, new Path2D(d));
    const p = shapes.get(d)!;
    if (fill) {
      c.fillStyle = fill;
      c.fill(p);
    }
    if (edge) {
      c.strokeStyle = edge;
      c.lineWidth = width;
      c.stroke(p);
    }
  }
  function oval(
    x: number,
    y: number,
    w: number,
    h: number,
    fill: Paint | null = null,
    edge: Paint | null = null,
    width = 1,
  ) {
    c.beginPath();
    c.ellipse(x, y, w, h, 0, 0, tau);
    if (fill) {
      c.fillStyle = fill;
      c.fill();
    }
    if (edge) {
      c.strokeStyle = edge;
      c.lineWidth = width;
      c.stroke();
    }
  }
  function halo(x: number, y: number, r: number, hue: string) {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, hue);
    g.addColorStop(1, hue.slice(0, 7) + "00");
    oval(x, y, r, r, g);
  }
  function metal(y: number, h: number) {
    return band(y, h, ivory, gold, "#d77929", "#ffed9a", "#bd5126");
  }
  function star(x: number, y: number, r: number, a = 0) {
    at(x, y, r, a, () =>
      path(
        "M0 -1.6Q.12 -.1 1 0Q.12 .1 0 1.6Q-.12 .1 -1 0Q-.12 -.1 0 -1.6",
        ivory,
      ),
    );
  }
  function jewel(x: number, y: number, s: number, hue = gem) {
    at(x, y, s, 0, () => {
      path("M0 -16L11 0 0 16 -11 0Z", band(-16, 32, ivory, hue, ink), ivory, 2);
      path("M0 -15L-3 0 0 15 5 0Z", "#ffffff83");
      star(-4, -5, 2 + wave(2, y));
    });
  }
  function bell(x: number, y: number, s: number, a: number) {
    at(x, y, s, a, () => {
      path("M0 0V12", null, gold, 2.4);
      oval(0, 16, 10, 10, metal(6, 20), shadow, 2);
      path("M-8 15Q0 21 8 15M0 19L0 24", null, "#88442e", 2);
      oval(-3, 12, 3, 2, ivory);
    });
  }

  // Layers of a miniature theatre, with a rotating halo behind the mask.
  c.fillStyle = band(0, 280, ink, shade, ink);
  c.fillRect(0, 0, 360, 280);
  halo(180, 126, 180, light + "a6");
  c.save();
  c.translate(180, 145);
  at(0, 0, 1, time * 0.07 + (upgrade * tau) / 8, () => {
    c.globalAlpha = 0.075 + 0.13 * pulse;
    for (let i = 0; i < 16; i++) {
      c.rotate(tau / 16);
      path("M0 0L-19 -250H19Z", shine);
    }
  });
  const wheel = 95 + 3 * level + 8 * pulse;
  oval(0, 0, wheel, wheel, null, shine + "81", 1.3);
  oval(0, 0, wheel + 5, wheel + 5, null, shine + "59", 0.8);
  at(0, 0, 1, -time * 0.17, () => {
    for (let j = 0; j < 24; j++) {
      c.rotate(tau / 24);
      oval(0, -wheel, j % 3 === 0 ? 2.8 : 1.2, j % 3 === 0 ? 4.5 : 1.2, shine);
    }
  });
  for (let i = 0; i < 35; i++) {
    const x = ((i * 163) % 350) - 174,
      y = 145 - 295 * cycle(time * (0.035 + (i % 6) * 0.004) + i * 0.381);
    if (i % 4 === 0) star(x, y, 3.8 + wave(3, i) * 2, 0.25 * wave(1, i));
    else oval(x, y, 1, 1, shine + "bc");
  }
  mirror(() => {
    path(
      "M-182 -150H-110Q-159 -97 -153 -8Q-165 99 -128 145H-182",
      band(-145, 290, shade, ink, shade),
      gold + "64",
      1.5,
    );
    path("M-180 -151H-143Q-176 -83 -156 36L-180 126", ink + "a3");
    path("M-164 -145V-51", null, gold, 1);
    jewel(-164, -43, 0.67, light);
    path("M-173 130L-132 130Q-167 116 -173 71Z", gold + "80");
  });
  c.translate(0, 5 + 5 * wave(1.7) + 10 * (1 - phase(2)));
  c.rotate(0.032 * wave(1.2) + pulse * 0.05);
  const rhythm = (
    { courses: 1.45, training: 1.63, positive: 1.24, quiet: 1.16 } as Record<
      string,
      number
    >
  )[id];
  const blink = 1 - 0.97 * Math.pow(Math.max(0, wave(rhythm, -0.75)), 200);
  const gaze = 2.1 * wave(0.84);
  function eyes(size: number, slope: number, hue: string) {
    mirror((dir: number) => {
      at(-32, 0, size, slope, () => {
        path("M-30 -15Q-22 19 1 17Q21 17 21 -4Q5 -25 -30 -15", shadow, gold, 2);
        c.scale(1, blink);
        const socket = "M-25 -12Q-15 17 7 12Q18 10 18 -3Q8 -19 -25 -12";
        path(socket, band(-15, 30, "#70476e", ivory, ivory));
        c.clip(shapes.get(socket)!);
        const x = 2 + dir * gaze;
        oval(x, -2, 11, 14, band(-10, 22, ink, hue), shadow, 1.8);
        oval(x, -3, 5.6, 10, ink);
        oval(x - 4 * dir, -7, 3.8, 3.6, "#fff");
        oval(x + 3 * dir, 3, 1.5, 1.5, ivory);
      });
    });
  }
  function crown(y: number) {
    at(0, y, phase(4), 0, () => {
      path(
        "M-30 4L-37 -29 -14 -12 0 -41 14 -12 37 -29 30 4Z",
        metal(-41, 45),
        "#843823",
        3,
      );
      path("M-29 1L0 -29 29 1Z", shade, gold);
      jewel(0, -11, 1);
      mirror(() => {
        oval(-36, -29, 4, 4, ivory, gold);
        jewel(-23, -5, 0.43, shine);
      });
      star(0, -39, 5 + wave(3) * 2);
    });
  }
  function lion() {
    const flare = pulse * Math.sin(tau * upgrade);
    at(0, 0, 1 + flare * 0.12, (upgrade * tau) / 4, () => {
      for (let j = 0; j < 16; j++) {
        c.rotate(tau / 16);
        const n = 1 + (j % 2 ? 1 : 0);
        const length =
          1 + 0.1 * phase(3) + 0.09 * phase(5) + 0.055 * wave(2.6, j * 2.7);
        at(0, 0, phase(n) * length, 0, () => {
          path(
            "M-29 -53Q-20 -85 0 -104Q19 -88 30 -53L0 -25Z",
            band(-102, 68, shine, "#ff8d15", "#a82123", shadow),
            "#782126",
            2.5,
          );
          path("M0 -102L-12 -67 0 -50 11 -67Z", metal(-103, 56));
          if (phase(6)) jewel(0, -80, 0.6 * phase(6));
        });
      }
    });
    mirror(() => {
      oval(-55, -39, 25, 25, metal(-65, 48), shadow, 3.5);
      oval(-55, -37, 15, 15, shade, gold, 2);
    });
    path(
      "M0 -70Q-31 -66 -63 -43L-74 7 -55 54 -31 62 0 81 31 62 55 54 74 7 63 -43Q31 -66 0 -70",
      band(-72, 154, "#ffec93", "#f2a42b", "#fb7333", "#82334b"),
      shadow,
      4,
    );
    mirror(() => {
      path(
        "M0 -67L-13 -21 -65 -41Q-51 -19 -70 9Q-19 18 -12 35L0 22Z",
        "#bd371e",
        gold,
        2.4,
      );
      path("M-67 -12Q-58 14 -28 24L-27 53 -51 50Z", metal(-15, 69), shade, 2);
      path("M-55 -31L-8 -15 0 22 -21 -9Z", ivory);
      at(-49, 39, phase(3), 0, () => jewel(0, 0, 0.7));
    });
    eyes(0.95, 0.11, "#55fff0");
    oval(0, 49, 26, 21, shadow, gold, 3);
    path("M-17 52L-11 60 -6 52M17 52L11 60 6 52", ivory);
    oval(0, 62, 7, 3, "#fa7f71");
    mirror(() => {
      path(
        "M0 27Q-36 13 -34 39Q-26 64 0 43",
        band(21, 36, ivory, "#ffbf6d"),
        "#99392a",
        2,
      );
      for (let i = 0; i < 3; i++)
        oval(-12 - i * 5, 37 + (i % 2) * 5, 1.5, 1.4, shade);
    });
    path("M0 39Q-29 16 0 20Q29 16 0 39", shadow, gold);
    oval(-3, 24, 7, 2, "#b58fa9");
    jewel(0, -38, 0.8 + 0.36 * phase(2), gem);
    crown(-55);
    mirror((dir: number) => {
      bell(-68, 21, phase(5), 0.2 + 0.22 * wave(3, dir));
      at(-83, 33, phase(7), 0.12, () => {
        path(
          "M0 0Q-39 -25 -55 -78Q-28 -49 -2 -57L21 -22Z",
          metal(-78, 72),
          shadow,
          2.3,
        );
        path("M-35 -49L-8 -11 -7 -41Z", shade, ivory);
        jewel(-15, -35, 0.75);
      });
    });
    star(0, -43, 3 + 3 * wave(3));
  }
  function fox() {
    for (let j = 0; j < 3; j++) {
      mirror((dir: number) => {
        at(
          -36 - j * 8,
          26 - j * 16,
          phase([1, 3, 5][j]),
          0.2 * wave(2.1, j * 2 + dir * 0.4) + j * 0.34 - 0.4 - 0.62 * pulse,
          () => {
            path(
              "M0 25C-85 28 -90 -30 -74 -75Q-71 -37 -46 -44Q-9 -44 0 25",
              band(-66, 93, ivory, light, "#ae0838"),
              shadow,
              3,
            );
            path("M-71 -56Q-63 7 0 16Q-65 -14 -71 -56", shine);
            if (j === 2) jewel(-57, -29, 0.9, gem);
          },
        );
      });
    }
    mirror((dir: number) => {
      at(-27, -41, 1, 0.07 * wave(2.2, dir) + 0.23 * pulse, () => {
        path(
          "M-6 10C-38 -19 -24 -81 -113 -29Q-81 -45 -68 6L-24 34Z",
          band(-50, 63, light, "#9f0037", shadow),
          gold,
          2.5,
        );
        path("M-89 -38L-54 -30 -48 -45 -33 -10 -72 -17Z", metal(-44, 53));
        bell(-113, -29, 1, 0.31 * wave(3, dir));
      });
      path(
        "M-24 -47Q-55 -90 -88 -96L-71 -14Z",
        band(-101, 79, gold, light, shade),
        shadow,
        4,
      );
      path("M-47 -40L-78 -85 -63 -17Z", shadow, gold);
      path(
        "M-78 -12L-14 -26 -51 61Q-74 34 -98 17L-76 21 -93 -7Z",
        band(-7, 60, ivory, "#ffd09d", "#ff6239"),
        shadow,
        3,
      );
      path("M-85 7L-46 32 -64 25", shade);
      jewel(-65, -60, 0.82 * phase(2));
    });
    path(
      "M0 -64Q-55 -61 -79 -12L0 69 79 -12Q55 -61 0 -64",
      band(-61, 123, "#ff923f", "#ed2735", "#7b1640"),
      shadow,
      3,
    );
    mirror(() => {
      path("M-75 -25Q-33 -35 -10 -9L-8 53Q-29 25 -55 26Z", ivory, gold, 3);
      path("M-77 -25Q-27 -20 -10 -5L-9 13Q-68 48 -77 -25Z", ink);
      path("M-9 -22Q-27 -47 -63 -41L-23 -22", metal(-44, 28));
      jewel(-58, 24, 0.82 * phase(4));
      bell(-45, 51, phase(6), 0.2 * wave(3));
    });
    eyes(0.99, 0.16, "#59ebfc");
    path("M0 63L-17 46Q0 38 17 46Z", ink, gold);
    oval(-5, 47, 5, 1.7, ivory);
    jewel(0, -33, 0.83 + 0.4 * phase(3));
    at(0, -55, phase(4), wave(2) * 0.13, () => {
      path("M-17 2Q-8 -31 0 -49Q8 -31 17 2Z", metal(-47, 51), shadow, 2);
      jewel(0, -15, 0.79);
      oval(0, -50, 8, 8, metal(-59, 18), shadow, 2);
    });
    mirror((dir: number) => {
      at(-80, 6, phase(7), 0.12 * wave(2, dir), () => {
        path(
          "M7 25Q-53 45 -68 -5Q-36 20 -29 -6Q-3 -21 7 25",
          metal(-21, 51),
          shadow,
        );
        jewel(-17, 11, 0.83);
      });
    });
    star(-4, -39, 4 + 3 * wave(3));
  }
  function peacock() {
    at(0, 37, 1, 0, () => {
      for (let j = 7; j >= 0; j--) {
        const feather = (dir: number) => {
          const angle =
            -j * (0.272 + 0.053 * pulse) + 0.037 * wave(2, j * 0.84);
          at(0, 0, phase(Math.max(1, j - 1)), angle, () => {
            const tip = -142 + 6 * j;
            path(
              "M0 0L-17 -86Q0 -127 16 -86Z",
              band(-109, 106, "#007c76", shade),
              gold,
              1.3,
            );
            at(0, tip, 1 + 0.03 * wave(2, dir + j), 0, () => {
              path(
                "M0 -21C-43 1 -11 48 0 56C19 39 38 1 0 -21",
                band(-22, 76, shine, light, "#107c7d", ink),
                shadow,
                2.4,
              );
              path("M0 -19L-5 36 0 55 5 31Z", gold);
              oval(0, 8, 15, 20, metal(-11, 42), ivory);
              oval(
                0,
                7,
                11,
                14,
                band(-9, 33, "#481863", "#2b3ab3", light),
                shadow,
                1,
              );
              oval(0, 9, 6.6, 8, ink);
              oval(-3, 4, 3.8, 3.8, ivory);
              star(4, -9, 3 + wave(4, j) * 2);
            });
          });
        };
        if (j) mirror(feather);
        else feather(0);
      }
    });
    path(
      "M0 -64Q-74 -68 -76 3L-51 49 0 83 51 49 76 3Q74 -68 0 -64",
      band(-70, 154, "#18edca", "#007694", "#2c2360", ink),
      shadow,
      4,
    );
    mirror((dir: number) => {
      path(
        "M-12 -7Q-29 -48 -95 -52Q-79 -37 -86 -17Q-50 37 -6 22Z",
        metal(-54, 69),
        shadow,
        2,
      );
      path("M-13 11L-13 -6Q-25 -37 -78 -40Q-63 7 -13 11", ink);
      path("M-25 -23Q-45 -65 -86 -49Q-58 -47 -25 -23", light);
      path(
        "M-3 31Q-43 42 -87 1Q-66 53 -19 61L-3 80Z",
        band(0, 83, shine, light, "#0a6d83", shade),
        gold,
      );
      path("M-60 31Q-28 54 -11 46", null, ivory, 2);
      jewel(-41, 38, 0.68);
      jewel(-55, -26, 0.65 * phase(2), shine);
      bell(-66, 35, phase(4), 0.15 + 0.21 * wave(2, dir));
      at(-24, 56, phase(7), 0.12 * wave(2, dir), () => {
        path("M-35 22Q-23 -4 0 -10Q-9 24 -35 22", metal(-12, 33), shadow);
        jewel(-16, 9, 0.81);
      });
    });
    eyes(1.07, 0.08, light);
    path("M0 64L-18 17 0 -7 18 17Z", metal(-10, 76), shadow);
    path("M0 60V-4L-13 15Z", ivory);
    path("M0 -4L-24 -44 0 -81 24 -44Z", metal(-80, 76), shadow);
    jewel(0, -44, 1.43);
    jewel(0, -73, 0.68 * phase(3), shine);
    star(-4, -50, 5 + wave(3) * 4);
    if (phase(7)) {
      mirror(() =>
        at(-21, -47, phase(7), -0.64, () => {
          path("M0 24C-21 -12 -9 -27 0 -32C15 -11 20 2 0 24", light, gold);
          jewel(0, -7, 0.67);
        }),
      );
    }
  }
  function owl() {
    at(0, 1, 1, 0.08 * wave(1) + upgrade * tau, () => {
      path(
        "M-107 -14C-121 -150 121 -150 107 -14C81 -102 -81 -102 -107 -14",
        metal(-116, 102),
        ivory,
      );
      for (let i = 0; i < 7; i++) {
        at(0, 0, phase(i + 1), (i - 3) * 0.255, () => {
          jewel(0, -95, 0.64, light);
          star(-2, -100, 4 + wave(2, i) * 2);
        });
      }
    });
    mirror((dir: number) => {
      for (let j = 0; j < 3; j++) {
        at(
          -36,
          29 - j * 14,
          phase(2 * j + 2),
          -0.68 + j * 0.52 + 0.09 * wave(1.75, dir + j) + pulse * 0.8,
          () => {
            path(
              "M-110 -13Q-68 5 -19 -20L2 1 -22 27Q-92 32 -110 -13",
              band(-19, 46, shine, light, "#382276"),
              shadow,
              3,
            );
            path("M-103 -8Q-57 18 -18 3Q-64 29 -103 -8", ivory);
            jewel(-55, 15, 0.53);
          },
        );
      }
    });
    path(
      "M0 -69Q-68 -72 -72 5Q-78 62 0 85Q78 62 72 5Q68 -72 0 -69",
      band(-77, 160, "#a86aff", shade, ink),
      shadow,
      4,
    );
    for (let i = 0; i < 3; i++) {
      at(0, 45 + i * 11, 1 - i * 0.15, 0, () => {
        path(
          "M-30 -9L0 15 30 -9Q8 -16 0 -21Q-8 -16 -30 -9",
          band(-25, 40, shade, light, ink),
          gold,
        );
      });
    }
    mirror((dir: number) => {
      oval(-37, 1, 39, 43, metal(-42, 88), shadow, 3);
      oval(-37, 1, 33, 37, band(-36, 76, ink, shade, light), ivory, 2);
      path(
        "M-6 -9Q-32 -28 -60 -22Q-75 -29 -87 -73Q-71 -51 -43 -56Q-15 -51 -6 -9",
        band(-75, 61, shine, light, "#472781"),
        shadow,
        3,
      );
      path(
        "M-80 -60Q-62 -40 -31 -43Q-11 -26 -8 -9Q-17 -23 -42 -30Q-73 -32 -80 -60",
        metal(-58, 48),
      );
      at(-37, 6, 1, 0, () => {
        path("M-30 4Q-7 45 26 12Q18 36 -7 34Q-24 32 -30 4", shine);
      });
      bell(-69, 27, phase(3), 0.2 * wave(3, dir));
      jewel(-39, 38, 0.61 * phase(5));
      at(-84, -55, phase(7), -0.16 * wave(2, dir), () => {
        path(
          "M9 29Q-42 26 -41 -23Q-29 -5 -16 -7Q6 -8 9 29",
          metal(-25, 61),
          shadow,
          2,
        );
        jewel(-14, 6, 0.86, light);
      });
    });
    at(0, 3, 1, 0, () => {
      c.scale(1.12, 1.32);
      eyes(1.0, 0.07, shine);
    });
    path("M0 54L-15 17 0 -6 15 17Z", metal(-6, 60), shadow, 2);
    path("M0 52V-4L-13 17Z", ivory);
    path(
      "M0 -11Q-14 -34 -27 -36L0 -71 27 -36Q14 -34 0 -11",
      band(-71, 60, shine, light, ink),
      gold,
    );
    jewel(0, -39, 1.15);
    star(-4, -44, 4 + wave(3) * 3);
  }
  if (id === "courses") lion();
  else if (id === "training") fox();
  else if (id === "positive") peacock();
  else owl();
  if (pulse > 0.001) {
    const spin =
      id === "courses"
        ? 2
        : id === "positive"
          ? -1.6
          : id === "quiet"
            ? -3
            : 1.9;
    c.globalAlpha = pulse;
    for (let i = 0; i < 24; i++) {
      const a = (i * tau) / 24 + upgrade * spin;
      const r = 29 + 118 * upgrade + 16 * wave(3, i * 2.7);
      const x = r * Math.cos(a),
        y = r * 0.85 * Math.sin(a);
      halo(x, y, 15, shine + "a5");
      star(x, y, 3 + (i % 6), a);
    }
    halo(0, 0, 130, light + "36");
  }
  c.restore();
}
