type CanvasPaint = string | CanvasGradient | CanvasPattern | false | null;
const skies: Record<string, string[]> = {
  erase: ["#321762", "#a859c3", "#ffba93", "#392044"],
  eyes: ["#0b1744", "#125772", "#7dedd1", "#061e3b"],
  pause: ["#171846", "#484bba", "#f7a195", "#241c54"],
  breath: ["#143479", "#3bbbd2", "#ffe191", "#0c4c62"],
  hike: ["#39186e", "#d34a74", "#ffd77a", "#351946"],
  pulse: ["#240e51", "#a22459", "#ff7970", "#3d102f"],
  treat: ["#174d76", "#6db551", "#ffdf85", "#143937"],
  wash: ["#15215c", "#347ad3", "#85f2fb", "#152757"],
  kind: ["#532468", "#e06882", "#ffd68d", "#45203e"],
};
const tau = Math.PI * 2;
const cycle = (t: number) => t - Math.floor(t);
const clamp = (t: number) => Math.max(0, Math.min(1, t));

export function paintTrainer(
  canvas: HTMLCanvasElement,
  id: string,
  level: number,
  time = 0,
  upgrade = 0,
) {
  const context = canvas.getContext("2d");
  if (!context) return;
  const c = context;
  c.setTransform(canvas.width / 360, 0, 0, canvas.height / 280, 0, 0);
  c.lineCap = c.lineJoin = "round";
  const [ink, sky, light, shade] = skies[id];
  const gold = "#ffcf63",
    ivory = "#fffbd5",
    rim = "#361b3a";
  const wave = (rate: number, phase = 0) => Math.sin(time * rate + phase);
  const flash = upgrade === 1 ? 0 : Math.sin(upgrade * Math.PI);
  const grow = (n: number) => clamp(level + 1 - n);
  const lift = wave(1.7) * 4;
  function paint(
    p: Path2D,
    fill?: CanvasPaint,
    border?: CanvasPaint,
    width = 2,
  ) {
    if (fill) {
      c.fillStyle = fill;
      c.fill(p);
    }
    if (border) {
      c.strokeStyle = border;
      c.lineWidth = width;
      c.stroke(p);
    }
  }
  function path(
    d: string,
    fill?: CanvasPaint,
    border?: CanvasPaint,
    width = 2,
  ) {
    paint(new Path2D(d), fill, border, width);
  }
  function oval(
    x: number,
    y: number,
    w: number,
    h: number,
    fill?: CanvasPaint,
    border?: CanvasPaint,
    width = 2,
  ) {
    const p = new Path2D();
    p.ellipse(x, y, w, h, 0, 0, tau);
    paint(p, fill, border, width);
  }
  function grad(y: number, end: number, ...colors: string[]) {
    const g = c.createLinearGradient(0, y, 0, end);
    colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v));
    return g;
  }
  function glow(x: number, y: number, r: number, col: string) {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, col);
    g.addColorStop(1, col.slice(0, 7) + "00");
    oval(x, y, r, r, g);
  }
  function at(
    x: number,
    y: number,
    size: number,
    angle: number,
    fn: () => void,
  ) {
    if (size <= 0) return;
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    c.scale(size, size);
    fn();
    c.restore();
  }
  function star(x: number, y: number, r: number, a = 0) {
    at(x, y, r, a, () =>
      path(
        "M0 -1.6 Q.12 -.1 1 0 Q.1 .12 0 1.6 Q-.1 .1 -1 0 Q-.12 -.1 0 -1.6",
        ivory,
      ),
    );
  }
  function leaf(x: number, y: number, s: number, a: number, col = "#79cf69") {
    at(x, y, s, a, () => {
      path(
        "M0 0Q-26 -21 0 -52Q27 -19 0 0",
        grad(-52, 0, ivory, col, shade),
        shade,
        1.5,
      );
      path("M0 0L0 -41", null, "#fffeccaf");
    });
  }
  function flower(x: number, y: number, s: number, a: number) {
    at(x, y, s, a, () => {
      for (let j = 0; j < 5; j++)
        at(0, 0, 1, (j * tau) / 5, () =>
          oval(0, -10, 8, 12, grad(-22, 0, "#fff4d2", "#ff909c", "#db3879")),
        );
      oval(0, 0, 6, 6, gold, rim, 1);
      star(-2, -2, 3);
    });
  }
  function bubble(x: number, y: number, r: number) {
    at(x, y, r / 22, 0, () => {
      oval(
        0,
        0,
        22,
        22,
        grad(-22, 22, "#ccfbffca", "#7ceeff33", "#b382fd77", "#ffb5dfcd"),
        "#cdffff",
      );
      path("M-15 -4Q-13 -13 -6 -15M8 16L13 12", null, "#ffffff", 3.5);
      oval(1, -15, 2, 2, ivory);
    });
  }
  const brass = (y: number, h: number) =>
    grad(y, h, "#fffce2", gold, "#ae562b", "#ffc24a", "#fff8b6");
  c.fillStyle = grad(0, 248, ink, sky, light);
  c.fillRect(0, 0, 360, 280);
  glow(176, 122, 160, light + "8e");
  for (let i = 0; i < 36; i++) {
    const x = (i * 173.7) % 360,
      y = (i * i * 31.7) % 149;
    const r = 1 + 0.8 * wave(1.7, i * 4);
    if (i % 5 === 0) star(x, y, r * 2.7);
    else oval(x, y, r, r, "#fffad8ca");
  }
  if (["breath", "eyes", "hike"].includes(id)) {
    const x = id === "eyes" ? 74 : 284;
    const r = 21 + level * 2;
    glow(x, 76, r * 2.6, "#ffeda1c1");
    oval(x, 76, r, r, grad(49, 109, ivory, light));
    if (id === "eyes") {
      c.save();
      c.beginPath();
      c.arc(x, 76, r, 0, tau);
      c.clip();
      oval(x + 10, 65, r, r, "#144a68");
      c.restore();
    }
    for (let j = 0; j < 3; j++) {
      let d = "M-5 280";
      for (let i = 0; i <= 12; i++) {
        const py =
          123 + j * 36 + (i % 2 ? -1 : 1) * (18 + 14 * Math.sin(i * 12 + j));
        d += `L${i * 31 - 5} ${py}`;
      }
      c.globalAlpha = 0.42 + j * 0.23;
      path(d + "V280Z", shade);
    }
    c.globalAlpha = 1;
  }
  if (id === "eyes" || id === "wash") {
    c.fillStyle = grad(183, 283, sky, shade);
    c.fillRect(0, 182, 360, 98);
    for (let i = 0; i < 41; i++)
      oval(
        ((i * 97) % 360) + wave(1.2, i) * 7,
        186 + ((i * 7) % 89),
        5 + (i % 13),
        1,
        "#b7fff982",
      );
  } else {
    path("M0 202Q102 177 175 194T360 196V280H0Z", grad(190, 273, sky, shade));
    path("M0 237Q166 205 360 232V280H0Z", shade);
  }
  oval(180, 234, 100, 14, "#170e344d");
  for (const s of [-1, 1]) {
    const x = s === 1 ? 4 : 356;
    for (let j = 0; j < 5; j++)
      leaf(
        x + s * j * 9,
        256 + j * 4,
        1.75 - j * 0.18,
        s * (j * 0.31 - 0.13 + 0.07 * wave(1.8, j)),
        sky,
      );
  }

  function letter() {
    at(174, 184, 0.91 + 0.025 * level, -0.08, () => {
      path("M-98 -51H98V48H-98Z", grad(-51, 48, ivory, "#f1ae69"), rim, 4);
      path("M-98 -51L0 21 98 -51Z", "#ffdfa1", rim);
      path("M-98 48L-25 2M98 48L25 2", null, "#b9694c");
      oval(0, 13, 19, 19, grad(-6, 32, "#ff9755", "#ab2156"), rim);
      star(0, 12, 11);
    });
    for (let i = 0; i < 7; i++) {
      const n = i + 1;
      const x = 38 + 41 * i + 8 * wave(1.5, i),
        y = 99 - 40 * Math.sin(i * 0.52) + 9 * wave(2.4, i);
      if (level < n)
        at(x, y, 1 - grow(n), 0, () => {
          oval(0, 0, 11, 8, shade + "bb");
          for (let j = 0; j < 3; j++)
            oval(9 * j - 9, -10 - (j % 2) * 4, 3.8, 4.5, shade + "bb");
        });
      at(x, y - 25 * flash, grow(n), 0.35 * wave(1.5, i), () => {
        for (const s of [-1, 1])
          at(0, 0, 0.8 + 0.22 * wave(6, i), s * 0.9, () => {
            oval(
              0,
              -12,
              9,
              15,
              grad(-27, 0, ivory, i % 2 ? "#ff8ece" : "#7cfbff", "#755aff"),
              shade,
              1.4,
            );
            oval(0, -19, 3, 4, ivory);
          });
        oval(0, 0, 3, 10, rim);
      });
    }
    at(
      205 - 128 * flash + lift,
      160 - 30 * flash,
      1,
      0.54 - 0.7 * flash + 0.07 * wave(2),
      () => {
        path(
          "M0 0Q-43 -39 -23 -85L-14 -73 -20 -99Q-14 -120 9 -139Q37 -98 20 -65L9 -57 21 -58Q21 -23 0 0",
          grad(-139, 0, ivory, "#fbaf43", "#d34273", "#811b74"),
          rim,
        );
        for (let i = 0; i < 6; i++)
          path(
            `M0 ${-17 - i * 14}l13 -14M0 ${-19 - i * 14}l-14 -17`,
            null,
            "#fff7c292",
          );
        path("M7 -126L0 14", null, ivory, 3);
        glow(0, 11, 26 + 42 * flash, "#fff384dd");
        star(0, 11, 7);
      },
    );
  }

  function fireflies() {
    for (let i = 0; i < level; i++) {
      const a = i * 2.4 + time * 0.49 + tau * upgrade;
      const x =
        i === 0
          ? 180 + wave(0.85) * 38
          : 180 + (118 + 17 * flash) * Math.cos(a);
      const y =
        i === 0 ? 123 + wave(1.77) * 16 - 54 * flash : 122 + 76 * Math.sin(a);
      const size = i === 0 ? 1 + 0.04 * level : 0.36 * grow(i + 1);
      oval(x, 222 + 7 * wave(1.7, i), 41 * size, 9 * size, null, "#bdfecda1");
      glow(x, 221, 41 * size, "#fcff7088");
      at(x, y, size, 0.18 * wave(2, i), () => {
        glow(0, 16, 92 + wave(2) * 13, "#fff659d9");
        for (const s of [-1, 1])
          at(s * 8, 0, 1, s * (0.98 + 0.27 * wave(11, i)), () => {
            path(
              "M0 0C-31 -26 -16 -68 1 -72C30 -73 21 -30 0 0",
              grad(-71, 0, "#fffde6", "#70fcffb3", "#7249c6"),
              ivory,
            );
            path("M0 0Q-3 -38 5 -59", null, ivory);
          });
        oval(0, 21, 24, 32, grad(-9, 55, ink, gold, "#ffffa6"), shade, 3);
        oval(0, -10, 27, 22, grad(-32, 8, "#586495", "#14213e"), rim, 3);
        for (const s of [-1, 1]) {
          path(`M${s * 10} -29q${s * 3} -21 ${s * 15} -17`, null, shade, 3);
          oval(s * 25, -46, 4, 4, gold);
          oval(s * 11, -11, 5, 7, ivory);
        }
        path("M-6 -2Q0 3 6 -2", null, ivory);
        star(-7, 26, 10);
      });
    }
  }

  function hourglass() {
    at(
      180,
      137 + lift,
      0.85 + level * 0.026,
      wave(0.95) * 0.055 + tau * upgrade,
      () => {
        for (const s of [-1, 1]) {
          path(`M${s * 65} -80V80`, null, rim, 12);
          path(`M${s * 65} -80V80`, null, gold, 6);
          at(0, s * 81, 1, s === 1 ? Math.PI : 0, () => {
            path(
              "M-78 -9H78L70 8H-70Z",
              grad(-10, 10, ivory, gold, "#a14926"),
              rim,
              3,
            );
            path("M-31 -10L0 -26 31 -10", brass(-28, -8), rim);
            star(0, -12, 6);
          });
        }
        path(
          "M-55 -72H55Q54 -24 7 0Q55 26 55 72H-55Q-55 27 -7 0Q-55 -24 -55 -72Z",
          grad(-73, 72, "#c4f6ff99", "#59ccff44", "#fff8c455"),
          ivory,
          3,
        );
        const sand = grad(-62, 73, ivory, gold, "#ff8134", gold);
        const h = 35 + level * 3 + wave(0.7) * 3;
        path(
          `M${-h * 0.87} ${-h}H${h * 0.87}Q27 -17 0 -2Q-25 -16 ${-h * 0.87} ${-h}`,
          sand,
        );
        path(`M-50 69Q0 ${44 - level * 5 + wave(1.8) * 3} 50 69Z`, sand);
        for (let i = 0; i < 8; i++)
          oval(
            wave(2, i) * 1.5,
            cycle(time * 0.85 + i / 8) * 42,
            1.8,
            2.4,
            ivory,
          );
        path("M-45 -63Q-45 -48 -37 -40M41 47L45 56", null, ivory, 4);
      },
    );
    for (let i = 0; i < level; i++) {
      const a = (i - 3) * 0.65 + time * 0.31 + upgrade * Math.PI;
      at(
        180 + 123 * Math.sin(a),
        137 - 113 * Math.cos(a),
        grow(i + 1),
        a,
        () => {
          glow(0, 0, 30, "#ffc9409e");
          oval(0, 0, 12, 12, ink, gold);
          star(0, 0, 8);
        },
      );
    }
  }

  function breeze() {
    const inhale = (1 - Math.cos((time * Math.PI) / 3)) / 2;
    path("M158 285Q136 216 181 129", null, "#163f4b", 12);
    path("M158 285Q136 216 181 129", null, "#93df56", 6);
    for (const s of [-1, 1])
      leaf(154, 246, 1.54, s * 1.14 + 0.09 * wave(1.8, s));
    at(
      180 + wave(1.2) * 4,
      125,
      0.78 + 0.19 * inhale + 0.023 * level,
      time * 0.08,
      () => {
        glow(0, 0, 109, "#fffde6bd");
        const count = 10 + level * 5;
        for (let i = 0; i < count; i++) {
          const a = (i * tau) / count;
          const h = 66 + 20 * wave(1.1, i) + level * 3;
          at(0, 0, clamp(count - i), a, () => {
            path(`M0 0L0 ${-h}`, null, "#fffedaaf", 1.7);
            at(
              0,
              -h - flash * (60 + (i % 6) * 28),
              1 + flash * 0.3,
              0.1 * wave(1.2, i),
              () => {
                for (let k = -2; k <= 2; k++)
                  path(
                    `M0 0q${k * 3} -8 ${k * 8} ${-17 + Math.abs(k) * 4}`,
                    null,
                    ivory,
                    1.6,
                  );
                oval(0, 0, 3, 4, gold);
              },
            );
          });
        }
        oval(0, 0, 20, 20, grad(-20, 20, ivory, gold, "#c16b25"));
        star(0, 0, 13);
      },
    );
  }

  function compass() {
    at(168, 155 + lift, 0.82 + level * 0.033, 0, () => {
      oval(0, -89, 19, 20, null, rim, 12);
      oval(0, -89, 19, 20, null, gold, 6);
      oval(0, 0, 86, 86, brass(-86, 86), rim, 4);
      oval(
        0,
        0,
        74,
        74,
        grad(-74, 74, "#244263", "#183348", "#092339"),
        rim,
        3,
      );
      oval(0, 0, 56, 56, null, "#e3ce83");
      for (let j = 0; j < 32; j++)
        at(0, 0, 1, (j * tau) / 32, () => {
          path(`M0 -68V${j % 4 ? -62 : -54}`, null, ivory, j % 4 ? 1.5 : 3);
        });
      at(0, 0, 1, 0.52 + wave(1.53) * 0.19 + tau * upgrade, () => {
        path("M0 -67L14 0 0 67 -14 0Z", ivory, rim, 3);
        path("M0 -67L14 0H-14Z", "#f63f43");
        path("M0 -67L14 0 0 67Z", "#47264160");
        oval(0, 0, 11, 11, gold, rim);
        star(-3, -3, 5);
      });
      path("M-68 -26Q-49 -68 0 -70", null, "#fff6b67d", 5);
    });
    for (let i = 0; i < level; i++) {
      const x = 168 - 131 * Math.cos(i * 0.51),
        y = 159 - 119 * Math.sin(i * 0.51);
      if (i)
        path(
          `M${x} ${y} L${168 - 131 * Math.cos((i - 1) * 0.51)} ${159 - 119 * Math.sin((i - 1) * 0.51)}`,
          null,
          "#ffeda882",
          2,
        );
      at(x, y, grow(i + 1), 0, () => {
        glow(0, 0, 22, "#fff7af99");
        path("M0 6V-21", null, shade, 4);
        path(
          `M0 -21l${23 + wave(3, i) * 4} 7L0 -6Z`,
          i % 2 ? "#fb5960" : gold,
          ivory,
          1.5,
        );
      });
    }
  }
  function heartbeat() {
    const t = cycle(time * 0.88);
    const beat =
      Math.exp(-((t - 0.18) ** 2) * 175) +
      0.54 * Math.exp(-((t - 0.41) ** 2) * 193);
    for (let i = 0; i < 3; i++) {
      const radius = 66 + cycle(t + i / 3) * 85 + flash * 60;
      oval(180, 139, radius, radius, null, "#ffcca752", 2);
    }
    for (const s of [-1, 1]) {
      c.save();
      c.translate(180, 142);
      c.scale(s, 1);
      for (let j = 0; j < level; j++)
        at(
          55,
          20,
          grow(j + 1),
          0.43 - j * 0.206 - flash * 0.39 + 0.06 * wave(2, j),
          () => {
            path(
              "M0 0Q52 0 96 -29Q88 16 31 16Z",
              grad(-28, 17, ivory, gold, "#ff6542"),
              rim,
              2.4,
            );
            path("M17 7Q56 7 80 -13", null, ivory, 1.8);
          },
        );
      c.restore();
    }
    at(180, 139, 0.86 + 0.13 * beat + level * 0.019 + flash * 0.18, 0, () => {
      glow(0, 0, 119, "#ff5344b0");
      path(
        "M0 78C-24 57 -113 -10 -67 -57Q-34 -87 0 -49Q39 -88 67 -57C111 -11 36 45 0 78Z",
        grad(-69, 80, "#ffafa3", "#f72752", "#932052", "#ff7064"),
        gold,
        5,
      );
      path("M-68 -19L-36 -53 -6 -37 36 -52 69 -18 0 66Z", "#ff538d76");
      path("M-69 -20L-35 -52 0 66 39 -51 67 -20", null, "#ffbfd38c");
      path("M-59 -32Q-50 -54 -31 -52", null, ivory, 6);
      star(-49, -45, 10 + beat * 6);
    });
    path(
      "M0 144H80L98 133 119 144H149L168 94 185 178 203 134 214 144H241L255 129 267 144H360",
      null,
      "#fff4c9c4",
      3,
    );
    const x = cycle(time * 0.52) * 360;
    glow(x, 144, 31, "#fff587df");
  }

  function fruits() {
    at(180, 185, 1, 0, () => {
      oval(0, 0, 101, 28, ink, rim, 4);
      const fruit = [
        [0, -34, 1],
        [-51, -12, 0.74],
        [52, -17, 0.75],
        [-33, -78, 0.71],
        [41, -80, 0.78],
        [0, -110, 0.63],
        [0, -16, 0.84],
      ];
      const colors = [
        "#e33c32",
        "#ed9233",
        "#6cbe38",
        "#9a44c7",
        "#ec395c",
        "#ff8244",
        "#ffcb41",
      ];
      for (let i = 0; i < level; i++) {
        const [x, y, size] = fruit[i];
        at(
          x,
          y + 3 * wave(1.7, i) - flash * (15 + 6 * i),
          size * grow(i + 1),
          wave(1.7, i) * 0.09 + 0.13 * wave(0, i * 4),
          () => {
            path("M0 -24Q-2 -39 7 -53", null, rim, 5);
            leaf(0, -34, 0.76, i % 2 ? 1.13 : -1.13);
            path(
              "M0 -29C-47 -54 -54 8 -24 32Q0 41 24 32C57 4 41 -58 0 -29",
              grad(-31, 38, "#ffdfa1", colors[i], colors[i], rim),
              rim,
              3,
            );
            oval(-19, -11, 6, 9, ivory);
            star(-15, -19, 7);
          },
        );
      }
      path(
        "M-101 0Q-75 87 0 66Q85 81 101 0Q0 36 -101 0Z",
        grad(0, 71, "#fff9a3", "#27c9be", "#24608e", "#201d58"),
        rim,
        4,
      );
      path("M-96 12Q0 49 96 12", null, gold, 6);
      oval(0, 64, 53, 9, brass(55, 73), rim);
      for (let j = -2; j <= 2; j++)
        at(j * 27, 45 - j * j * 3, 1, 0, () =>
          path("M0 -9L7 0 0 9 -7 0Z", gold, shade),
        );
    });
  }

  function bath() {
    for (let i = 0; i < level; i++) {
      const t = cycle(i * 0.618 + time * 0.09);
      const x = 44 + ((i * 109) % 267) + wave(1.6, i) * 9;
      const y = 159 - 154 * t;
      bubble(x, y, (16 + i * 2) * grow(i + 1) * (1 - 0.52 * flash));
    }
    at(
      183,
      141 + lift - 41 * flash,
      1 + level * 0.028,
      0.085 * wave(1.8) + 0.31 * flash,
      () => {
        path(
          "M-50 24Q-74 23 -73 -7Q-57 14 -14 -5Q66 -36 66 23Q66 60 -11 51Q-49 57 -50 24",
          grad(-8, 53, "#fffb9a", "#ffbd22", "#e57e17"),
          rim,
          3,
        );
        oval(
          30,
          -23,
          34,
          32,
          grad(-56, 10, "#fffca4", "#ffd334", "#fc9a16"),
          rim,
          3,
        );
        path("M53 -23Q77 -12 83 -18Q80 2 54 -4Z", "#f57a28", rim);
        oval(36, -27, 6, 8, rim);
        oval(34, -30, 2, 3, ivory);
        oval(26, -15, 8, 4, "#ff9663");
        at(-2, 17, 1, wave(2) * 0.07 + flash * 0.57, () => {
          path(
            "M11 -4Q-4 -21 -45 -5Q-32 19 -3 13Q14 11 11 -4",
            grad(-13, 15, ivory, "#ffbe2f"),
            "#d88917",
          );
        });
      },
    );
    path(
      "M63 188Q79 258 180 250Q286 257 298 187Z",
      grad(184, 250, ivory, "#acebfc", "#5884d5"),
      ink,
      4,
    );
    for (let i = 0; i < 19; i++)
      oval(
        71 + i * 12,
        181 + 5 * wave(1.3, i),
        16,
        15 + (i % 3) * 3,
        grad(161, 197, ivory, "#cef7ff", "#8deeff"),
      );
    path("M62 192Q180 208 298 192", null, shade, 21);
    path("M62 192Q180 208 298 192", null, ivory, 15);
    for (let i = 0; i < level; i++) {
      const x = 180 + (i - (level - 1) / 2) * 23;
      bubble(x, 225 + wave(1.6, i) * 3, 10 * grow(i + 1));
    }
  }

  function tea() {
    for (const s of [-1, 1]) {
      path(`M180 217Q${180 + s * 178} 179 ${180 + s * 126} 50`, null, shade, 6);
      leaf(180 + s * 126, 50, 0.51, s * 0.46 + 0.22 * wave(1.3, s));
      for (let j = 0; j < level; j++) {
        const x = 180 + s * (107 + 29 * Math.sin(j * 0.47)),
          y = 196 - j * 24;
        leaf(x, y, 0.73 * grow(j + 1), s * (1.17 + 0.19 * wave(1.2, j)));
        flower(
          x,
          y,
          grow(j + 1) * (0.87 + 0.16 * wave(1.8, j)),
          j + wave(1.2, j) * 0.4 + upgrade * tau,
        );
      }
    }
    oval(175, 223, 105, 19, brass(204, 242), rim, 3);
    at(169, 158 + lift * 0.48 - flash * 13, 1, -0.027 * wave(1.7), () => {
      path("M51 -20C136 -69 125 23 48 32", null, rim, 23);
      path("M51 -20C136 -69 125 23 48 32", null, gold, 15);
      path(
        "M-71 -33Q-68 60 0 61Q65 58 71 -33Z",
        grad(-33, 59, ivory, "#ffbec4", "#c24e76", "#8a2c63"),
        rim,
        4,
      );
      oval(0, -31, 71, 20, "#ffecb6", rim, 3);
      oval(0, -28, 59, 13, grad(-41, -15, "#5c172a", "#d45828", "#ffae54"));
      path("M-58 -29Q0 -7 58 -29", null, "#ffe7ba82", 3);
      flower(0, 17, 1.25, 0);
      for (let j = 0; j < 3; j++) {
        const dx = wave(1.72, j) * 25;
        path(`M${j * 22 - 24} -34q${dx} -23 0 -43t0 -35`, null, "#fff5dbc4", 4);
      }
    });
  }

  const scenes: Record<string, () => void> = {
    erase: letter,
    eyes: fireflies,
    pause: hourglass,
    breath: breeze,
    hike: compass,
    pulse: heartbeat,
    treat: fruits,
    wash: bath,
    kind: tea,
  };
  scenes[id]();
  for (let i = 0; i < 9; i++) {
    const t = cycle(time * 0.17 + i * 0.381);
    star(
      180 + 146 * wave(0.36, i * 2.35),
      218 - t * 148,
      5 * Math.sin(t * Math.PI),
    );
  }
  if (flash > 0) {
    for (let i = 0; i < 23; i++) {
      const a = i * 2.4 + upgrade * 3;
      const r = upgrade * (110 + (i % 7) * 17);
      const x = 180 + r * Math.cos(a);
      let y = 148 + r * 0.69 * Math.sin(a);
      if (id === "wash" || id === "pause" || id === "kind")
        y = 203 - upgrade * (180 + 6 * i);
      if (id === "wash") bubble(x, y, flash * (8 + (i % 6) * 3));
      else if (id === "kind") flower(x, y, flash * 0.55, a);
      else if (id === "treat" || id === "hike") leaf(x, y, 0.51 * flash, a);
      else star(x, y, flash * (4 + (i % 5)), a);
    }
  }
}
