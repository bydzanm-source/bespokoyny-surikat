type Paint = string | CanvasGradient | CanvasPattern;
const skies: Record<string, string[]> = {
  drop: ["#082951", "#116883", "#85ffd6", "#337985", "#125775"],
  stream: ["#106588", "#44bacc", "#ffed9d", "#c87456", "#aa434d"],
  spring: ["#190f49", "#644fb9", "#ff96be", "#583c83", "#342063"],
  oasis: ["#6d2265", "#ff8053", "#ffef76", "#b34041", "#682945"],
};
const tau = Math.PI * 2;
const cycle = (n: number) => n - Math.floor(n);
const clamp = (n: number) => Math.min(1, Math.max(0, n));
const gold = "#ffda71",
  cream = "#ffffd3",
  foam = "#bcffff",
  teal = "#083351";

export function paintWater(
  canvas: HTMLCanvasElement,
  id: string,
  level: number,
  time = 0,
  upgrade = 0,
) {
  const c = canvas.getContext("2d")!;
  c.setTransform(canvas.width / 360, 0, 0, canvas.height / 280, 0, 0);
  c.lineJoin = c.lineCap = "round";
  const [ink, sky, light, ridge, rock] = skies[id];
  const wave = (rate: number, i = 0) => Math.sin(time * rate + i);
  const stage = (n: number) => clamp(level - n + 1);
  const pulse = Math.sin(Math.PI * upgrade);

  function at(x: number, y: number, s: number, a: number, paint: () => void) {
    if (s <= 0) return;
    c.save();
    c.translate(x, y);
    c.rotate(a);
    c.scale(s, s);
    paint();
    c.restore();
  }
  function grad(y: number, end: number, ...cols: string[]) {
    const g = c.createLinearGradient(0, y, 0, end);
    cols.forEach((v: string, i: number) =>
      g.addColorStop(i / (cols.length - 1), v),
    );
    return g;
  }
  function path(
    d: string,
    fill: Paint | null = null,
    edge: Paint | null = null,
    w = 2,
  ) {
    const p = new Path2D(d);
    if (fill) {
      c.fillStyle = fill;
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
  function glow(x: number, y: number, r: number, color: string) {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, color.slice(0, 7) + "00");
    oval(x, y, r, r, g);
  }
  function sparkle(x: number, y: number, r: number) {
    at(x, y, r, 0, () =>
      path(
        "M0 -1.65Q.07 -.13 1 0Q.07 .12 0 1.65Q-.08 .12 -1 0Q-.08 -.13 0 -1.65",
        cream,
      ),
    );
  }
  function ripples(x: number, y: number, r: number) {
    for (let i = 0; i < 3; i++) {
      const u = cycle(time * 0.47 + i / 3);
      c.save();
      c.globalAlpha = 1 - u;
      oval(x, y, (0.2 + u) * r, (0.2 + u) * r * 0.18, null, foam, 2.1 - u);
      c.restore();
    }
  }
  function leaf(x: number, y: number, s: number, a: number) {
    at(x, y, s, a + 0.04 * wave(1.7, x), () => {
      path(
        "M0 0Q-38 -19 0 -68Q37 -27 0 0",
        grad(-68, 0, "#c0f678", "#14b58d", "#055477"),
        teal,
        2.8,
      );
      path("M0 0Q-38 -19 0 -68Q-10 -25 0 0", "#94ea6366");
      path(
        "M0 -56Q-6 -23 0 0M-3 -23L-14 -36M-4 -29L9 -44",
        null,
        "#f2ff978e",
        1.9,
      );
      oval(-10, -29, 3.8, 5, "#79ffed", cream, 1);
    });
  }
  function lotus(x: number, y: number, s: number) {
    at(x, y + 1.6 * wave(2, x), s, 0.032 * wave(2, y), () => {
      oval(0, 2, 38, 7, "#1043509c");
      oval(0, 0, 36, 6, "#35b572", "#adfa89", 1.5);
      const petal = grad(-36, 1, "#fff9c8", "#ff82a4", "#b52677");
      for (let j = 0; j < 5; j++)
        at(0, 0, 1, 1.14 - j * 0.57 + 0.12 * wave(1.6, j), () => {
          path("M0 0Q-17 -12 0 -37Q17 -12 0 0", petal, "#601657", 1.8);
          path("M0 -4L0 -31", null, "#fff6b8a1", 1.5);
        });
      oval(0, -4, 9, 5, gold, cream, 1);
      sparkle(1, -8, 3 + wave(2.2, x) * 2);
    });
  }
  function palm(x: number, y: number, s: number, dir: number) {
    at(x, y, s, 0, () => {
      c.scale(dir, 1);
      path(
        "M-12 0Q-11 -54 23 -113L29 -110Q5 -56 10 0Z",
        grad(-120, 0, "#702741", "#cf6037", "#57233b"),
        "#3d2140",
        3,
      );
      path(
        "M8 -61L-3 -68M14 -81L5 -88M6 -36L-7 -45M8 -15L-10 -24",
        null,
        "#ffca6682",
        4,
      );
      at(25, -111, 1, wave(1.3, x) * 0.04, () => {
        for (let i = 0; i < 7; i++) {
          at(
            0,
            0,
            i % 2 ? 0.83 : 1,
            (i - 3) * 0.65 + wave(1.35, i + x) * 0.06,
            () => {
              path(
                "M0 0Q3 -57 66 -55L44 -45L33 -30L34 -40L24 -23L22 -31L15 -13L13 -20Z",
                grad(-55, 0, "#b7ee65", "#16a06a", "#094857"),
                "#173451",
                2.5,
              );
              path("M0 0Q9 -37 59 -53", null, "#fff388a1", 1.7);
            },
          );
        }
        for (const dx of [-8, 5]) oval(dx, 6, 7, 9, "#a1412a", "#4a1f2c", 2);
      });
    });
  }
  function pool(y: number) {
    c.fillStyle = grad(y, 280, "#a4fff2", "#1fcaca", "#06679b", "#0a285e");
    c.fillRect(0, y, 360, 281 - y);
    for (let i = 0; i < 41; i++) {
      const u = cycle(i * 0.618 + time * 0.042);
      oval(
        ((i * 73) % 360) + 8 * wave(2, i),
        y + u * u * (280 - y),
        3 + (i % 6) * 3,
        1 + u * 0.44,
        i % 2 ? "#a5fff963" : "#0d579a4e",
      );
    }
  }
  function spray(x: number, y: number, s: number, n: number) {
    for (let i = 0; i < n; i++) {
      const u = cycle(time * (0.61 + (i % 5) * 0.1) + i * 0.381),
        r = (1 - u) * 3 + 0.6;
      const dx = (i % 2 ? 1 : -1) * s * u * (21 + (i % 7) * 7);
      oval(x + dx, y - u * (1 - u) * s * (47 + i * 9), r, r * 1.35, foam);
    }
  }
  c.fillStyle = grad(0, 155, ink, sky, light);
  c.fillRect(0, 0, 360, 280);
  for (let i = 0; i < 28; i++) {
    const x = (i * 43 + 58) % 360,
      y = (i * i * 41) % 111;
    if (i % 5) oval(x, y, 1, 1, "#ffffed8f");
    else sparkle(x, y, 2 + 1.8 * wave(2.3, i));
  }
  const sunX = (
    { drop: 180, stream: 107, spring: 245, oasis: 181 } as Record<
      string,
      number
    >
  )[id];
  const sunY =
    (
      { drop: 105, stream: 74, spring: 57, oasis: 119 } as Record<
        string,
        number
      >
    )[id] -
    level * 3;
  const sunSize = id === "oasis" ? 49 + level * 3 : 23 + level;
  glow(sunX, sunY, 105 + 5 * wave(1), light);
  if (id !== "drop")
    oval(
      sunX,
      sunY,
      sunSize,
      sunSize,
      grad(
        sunY - sunSize,
        sunY + sunSize,
        cream,
        id === "spring" ? "#dcbfff" : gold,
      ),
    );
  for (let i = 0; i < 5; i++) {
    const x = cycle(i * 0.618 + time * 0.01) * 520 - 80,
      y = 41 + i * 18;
    path(`M${x - 70} ${y}q30 -2 41 -4q12 -10 32 -3t64 7Z`, "#ffffdd54");
  }
  for (const s of [-1, 1]) {
    c.save();
    c.translate(180, 0);
    c.scale(s, 1);
    c.translate(0, s * 7);
    path(
      "M-28 163L26 129L33 131L53 106L70 106L80 130L109 113L136 73L165 75L185 114V190H-32Z",
      ridge,
    );
    path(
      "M33 131L53 106L56 129L79 139L40 156L0 155ZM109 113L136 73L165 75L137 79L135 113L100 128Z",
      "#ffecad46",
    );
    path("M-15 162Q77 148 185 115V235H-16Z", rock);
    c.restore();
  }
  if (id === "drop") drop();
  if (id === "stream") stream();
  if (id === "spring") spring();
  if (id === "oasis") oasis();
  for (let i = 0; i < 9 + level; i++) {
    const u = cycle(time * 0.091 + i * 0.58),
      x = ((i * 139) % 328) + 18 + 9 * wave(1, i),
      y = 242 - u * 174;
    const r = Math.sin(u * Math.PI) * (2.1 + wave(3, i));
    glow(x, y, r * 3, "#fffcae8c");
    sparkle(x, y, r);
  }

  function drop() {
    pool(174);
    ripples(180, 213, 122 + 36 * pulse);
    for (const dir of [-1, 1]) {
      const x = 180 + dir * 134;
      leaf(x, 210, 0.73, dir * 0.41);
      leaf(x, 210, 0.62, -dir * 0.62);
      leaf(x, 213, stage(2) * 1.45, dir * -0.43);
      leaf(x, 209, stage(2) * 1.36, dir * 0.17);
      lotus(x + dir * 5, 218, 0.88 * stage(3));
      lotus(x - dir * 56, 236, 0.56 * stage(6));
    }
    oval(180, 214, 44, 5, "#092a6766");
    const y = 115 + wave(1.71) * 5 - 10 * pulse;
    glow(180, y, 124, "#adffffc4");
    if (stage(5)) {
      for (let i = 0; i < 2; i++)
        at(180, y, stage(5), i ? 0.6 : -0.6, () =>
          oval(0, 0, 120, 49, null, "#ffff9ea6", 1.8),
        );
    }
    at(
      180,
      y,
      0.78 + 0.038 * level + 0.054 * pulse,
      wave(1) * 0.056 + tau * upgrade,
      () => {
        const shape =
          "M0 -89C-14 -46 -64 -10 -60 24C-54 96 53 96 60 24C64 -10 14 -46 0 -89Z";
        glow(0, 0, 99, "#d4ffffce");
        path(
          shape,
          grad(-86, 79, cream, "#4cfff7", "#108cdf", "#21258e", "#4fffee"),
          teal,
          8,
        );
        path(
          "M0 -82L-41 4L-21 49L-8 -14L29 12L0 68L51 25L31 -20L-8 -14Z",
          "#80fffc8e",
        );
        path("M-41 4L-8 -14L-21 49L0 68L-52 31Z", "#2347b55c");
        path("M0 -82L29 12L31 -20Z", "#ffffff96");
        path(shape, null, foam, 3.6);
        path("M-45 21Q-51 8 -23 -25Q-34 -11 -37 15Q-40 29 -45 21", cream);
        oval(-38, 32, 4, 5, cream);
        at(0, 12, stage(4), 0, () => {
          glow(0, 0, 53, "#feffe1cb");
          path(
            "M0 -36L22 0L0 32L-22 0Z",
            grad(-36, 30, cream, gold, "#fe5c46"),
            cream,
            2.5,
          );
          path("M0 -36V32L-22 0Z", "#ffffff85");
        });
        sparkle(31, -19 + 9 * wave(2), 7 + 4 * wave(2.2));
        at(0, -52, stage(7), 0, () => {
          path(
            "M-30 6L-44 -27L-15 -11L0 -42L15 -11L44 -27L30 6Q0 -4 -30 6",
            grad(-43, 6, cream, gold, "#eb792c"),
            "#643045",
            3,
          );
          path("M0 -27L9 -14L0 -4L-9 -14Z", "#fe4166", cream, 2);
        });
      },
    );
    for (let i = 0; i < 6; i++) {
      const a = (i * tau) / 6 + time * 0.66;
      const x = Math.cos(a) * 105,
        dy = Math.sin(a) * 65;
      at(180 + x, y + dy, stage(5), 0, () => {
        glow(0, 0, 18, "#ffff8acc");
        oval(0, 0, 5, 6, gold, cream, 1.7);
      });
    }
    if (pulse > 0.001) spray(180, 211, pulse * 3, 26);
  }

  function stream() {
    path(
      "M0 128Q83 143 185 144T360 127V280H0Z",
      grad(131, 280, "#ffd785", "#f68d48", "#9b3c4d"),
    );
    const river =
      "M175 142C366 147 187 165 147 174C52 195 278 208 360 229V280H32C-48 200 112 176 163 166Q289 144 175 147Z";
    path(
      river,
      grad(140, 268, "#eaffde", "#13ced3", "#0082b7", "#184987"),
      "#fff2ac",
      5,
    );
    c.save();
    c.clip(new Path2D(river));
    for (let i = 0; i < 34; i++) {
      const u = cycle(time * 0.28 + i * 0.38);
      oval(
        184 + wave(0.02, i) * 139 + 50 * Math.cos(u * 6.28),
        149 + u * 137,
        7 + (i % 6) * 4,
        1.7,
        i % 3 ? "#baffefb3" : "#114e839f",
      );
    }
    c.restore();
    for (const dir of [-1, 1]) {
      const x = 180 + dir * 141;
      leaf(x, 234, 0.86, -dir * 0.48);
      leaf(x, 234, 0.73, dir * 0.14);
      palm(x, 181, 0.79 * stage(4), -dir);
      lotus(180 + dir * 102, 240, 0.85 * stage(6));
    }
    at(186, 142, stage(3), 0, () => {
      path("M-50 17Q0 -18 50 17V26Q0 -5 -50 26Z", "#792f40", "#552040", 2.5);
      path("M-53 16Q0 -20 53 16", null, "#ffbb59", 6);
      for (let i = -2; i <= 2; i++)
        path(`M${i * 24} ${i * i * 3}v-18`, null, "#733338", 5);
      path("M-49 -7Q0 -30 49 -7", null, "#ffe589", 3);
    });
    if (stage(7)) {
      c.save();
      c.globalAlpha = 0.68 * stage(7);
      c.translate(185, 177);
      ["#fc6e75", "#ffda6f", "#eaff7b", "#59ffc9", "#8cd7ff"].forEach(
        (col: string, i: number) => {
          c.beginPath();
          c.arc(0, 0, 158 - 6 * i, 0.99 * Math.PI, 2 * Math.PI);
          c.strokeStyle = col;
          c.lineWidth = 6;
          c.stroke();
        },
      );
      c.restore();
    }
    function koi(
      x: number,
      y: number,
      size: number,
      red: boolean,
      phase: number,
    ) {
      at(x, y, size, 0.24 * wave(2, phase) - 0.64, () => {
        at(-36, 10, 1, wave(4, phase) * 0.36, () => {
          path(
            "M4 -2Q-8 -27 -36 -31Q-42 -9 -20 0Q-45 5 -34 26Q-11 24 4 -2",
            red ? "#ff6428" : "#ffd459",
            "#6a2c39",
            3,
          );
          path("M-5 -2L-30 -22M-6 2L-28 17", null, "#ffed94", 2);
        });
        path("M-14 -14Q-9 -44 22 -33L18 -13Z", "#e84938", "#783047", 3);
        path(
          "M-42 12C-18 -38 28 -35 53 -5Q27 31 -14 11Q-29 5 -42 12Z",
          grad(
            -28,
            18,
            "#ffffd4",
            red ? "#ff9b22" : "#ffdc59",
            red ? "#da3343" : "#f57e37",
          ),
          "#693148",
          3,
        );
        path("M-40 10Q-3 -9 14 9L46 0Q31 27 -12 11Z", "#ffffc3");
        path("M-17 -13Q-7 -26 11 -23L-6 -5Z", red ? "#fe4633" : "#fa7221");
        path("M18 -17Q6 0 24 9", null, "#9d362c", 2);
        at(9, 0, 1, 0.23 * wave(4, phase), () =>
          path("M0 0Q-18 2 -25 24Q4 21 0 0", "#ff8c35", "#882e38", 2),
        );
        oval(30, -8, 6, 6, "#381737", cream, 1.8);
        oval(32, -10, 2, 2, cream);
      });
    }
    const leap = Math.pow(0.5 + 0.5 * wave(2.1), 2);
    glow(175, 119, 122, "#fff4a790");
    ripples(159, 222, 72);
    spray(147, 218, 1.6 + pulse, 17);
    koi(
      173 + wave(2.1, 0.8) * 11,
      134 - leap * 29 - pulse * 36,
      0.83 + 0.06 * level,
      true,
      0,
    );
    koi(264, 175 - 21 * wave(2.3) - 35 * pulse, 0.63 * stage(2), false, 2);
    koi(84, 156 - 29 * wave(2.1, 2) - 30 * pulse, 0.56 * stage(5), true, 1);
    if (pulse > 0.001) {
      for (let i = 0; i < 17; i++) {
        const a = (i * tau) / 17,
          r = upgrade * 178;
        sparkle(174 + Math.cos(a) * r, 117 + Math.sin(a) * r, pulse * 8);
      }
    }
  }

  function spring() {
    pool(182);
    const top = 109 - level * 7;
    for (const dir of [-1, 1]) {
      const x = 180 + dir * 103;
      at(x, 198, stage(3), dir * 0.39, () => {
        path(
          "M0 0L-29 -59L-13 -103L13 -69L17 -10Z",
          grad(-106, 0, "#ffe6ff", "#ab59ff", "#4230bb"),
          teal,
          3,
        );
        path("M-13 -103L-11 -64L3 -12L13 -69Z", "#facdff90");
        path("M-13 -103L-11 -64L-29 -59Z", foam);
        sparkle(-13, -102, 6 + 3 * wave(2, dir));
      });
    }
    function basin(x: number, y: number, s: number) {
      at(x, y, s, 0, () => {
        path(
          "M-99 1L-85 -28L-71 -26L-56 -61L-17 -78L18 -69L52 -64L65 -37L80 -35L101 6L34 16L-40 17Z",
          grad(-78, 14, "#a187ec", "#523583", "#2a1e5d"),
          "#221942",
          4,
        );
        path(
          "M-99 0L-71 -26L-85 -28L-55 -29L-56 -61L-17 -78L-38 -54L-30 -29L-50 10Z",
          "#9778c9",
        );
        path("M46 -27L52 -64L65 -37L80 -35L67 6L40 11Z", "#7154ac");
        path("M-72 -25L-49 -25L-39 -46L-40 -28L-61 -14L-71 4Z", "#3f2a74");
        path(
          "M-98 -2L-83 -28L-70 -25L-55 -61L-30 -69M52 -63L65 -37L79 -35L90 -14",
          null,
          "#e2b0fe",
          2,
        );
        for (let i = -1; i <= 1; i++)
          oval(i * 38, -5 + i * 2, 36, 8, "#198c8b");
      });
    }
    function falls(x: number, y: number, w: number, h: number, phase: number) {
      if (w <= 0) return;
      at(x, y, 1, 0, () => {
        c.scale(w / 50, h / 100);
        path(
          "M-24 0Q0 -7 24 0Q16 52 38 100H-38Q-17 63 -24 0",
          grad(0, 100, cream, "#4ffffd", "#078adc", foam),
          foam,
          2,
        );
        for (let i = -3; i <= 3; i++) {
          const u = cycle(time * (0.86 + (i + 3) * 0.06) + i * 0.38 + phase);
          const dx = i * (6 + 4 * u * u);
          oval(dx, 6 + u * 89, 2, 4 + 10 * Math.sin(u * Math.PI), "#dbffffb8");
        }
      });
      for (let i = -3; i <= 3; i++)
        oval(
          x + i * w * 0.22,
          y + h,
          w * 0.23,
          5 + 2 * wave(5, i),
          i % 2 ? foam : cream,
        );
      spray(x, y + h, 0.66, 9);
    }
    basin(180, 198, 1.19);
    basin(180, top + 57, 0.75);
    for (const dir of [-1, 1]) {
      const x = 180 + dir * 93;
      falls(x, 151, 27 * stage(4), 55, dir);
      leaf(x + dir * 49, 222, 0.83, dir * 0.23);
      leaf(x + dir * 46, 218, stage(5) * 1.14, -dir * 0.32);
      lotus(x + dir * 11, 229, 0.91 * stage(5));
    }
    const split = stage(2);
    falls(180, top, 43 + 15 * pulse, 206 - top - 66 * split, 0);
    if (split > 0) {
      const y = 206 - 66 * split;
      oval(180, y, 71 * split, 10, "#32dfea", cream, 2);
      for (let i = -1; i <= 1; i++)
        falls(180 + i * 42, y, (i ? 22 : 34) * split, 66 * split, i * 0.2);
    }
    ripples(180, 210, 103);
    if (stage(6)) {
      for (const dir of [-1, 1]) {
        for (let i = 0; i < 14; i++) {
          const u = cycle(i / 14 + time * 0.65);
          oval(
            180 + dir * u * 85,
            top + (182 - top) * u * u - 26 * u,
            2.4 * stage(6),
            3.8 * stage(6),
            foam,
          );
        }
      }
    }
    const y = top - 16 + 3 * wave(2) - 7 * pulse;
    glow(180, y, 66 + 50 * pulse, "#acffffed");
    at(180, y, 0.66 + 0.05 * level, tau * upgrade, () => {
      for (let i = 0; i < 6; i++)
        at(0, 0, stage(7), (tau * i) / 6 + time * 0.52, () => {
          path("M0 -12L-7 -23L0 -37L7 -23Z", gold, cream, 2);
        });
      path(
        "M0 -27L20 -3L0 21L-20 -3Z",
        grad(-27, 21, cream, "#44ebfc", "#3f4adc"),
        cream,
        2.7,
      );
      path("M0 -26L-19 -3H0Z", cream);
    });
    if (pulse > 0.001) spray(180, top, pulse * 1.63, 23);
  }

  function oasis() {
    pool(156);
    glow(180, 146, 91, "#fffd9866");
    for (let i = 0; i < 19; i++) {
      const u = cycle(i * 0.618 + time * 0.1);
      oval(
        182 + 13 * wave(2, i * 11),
        156 + 120 * u,
        48 * (1 - u) + 2,
        2.2,
        i % 2 ? "#fff99cb0" : "#ffb964a6",
      );
    }
    for (const dir of [-1, 1]) {
      c.save();
      c.translate(180, 0);
      c.scale(dir, 1);
      path(
        "M189 143C133 132 144 161 80 159Q20 161 57 170C111 182 154 173 189 200Z",
        grad(144, 198, "#b16738", "#ffcf6d", "#de6545"),
        "#762636",
        2.2,
      );
      path(
        "M188 144Q133 126 116 153Q67 144 51 164Q90 155 116 165Q150 156 188 171Z",
        "#1a8061",
      );
      palm(123, 158, dir < 0 ? 0.79 : 0.69 * stage(2), -1);
      palm(76, 166, 0.48 * stage(4), -1);
      palm(156, 174, 0.75 * stage(6), 1);
      c.restore();
    }
    at(181, 168, stage(5), 0, () => {
      oval(0, 4, 50, 5, "#5e3a58");
      for (const x of [-32, -13, 13, 32])
        path(`M${x} 0v-47`, null, "#793636", 6);
      path(
        "M-44 -42Q-36 -61 -20 -60Q-4 -64 0 -81Q6 -65 20 -60Q37 -59 44 -42Z",
        grad(-82, -42, "#fffca4", "#feae31", "#ec5043"),
        "#70204c",
        3,
      );
      path("M-47 -40H47M-45 0H45", null, gold, 5);
      path(
        "M0 -90V-76M-25 -45Q-17 -54 -14 -55M21 -45L14 -55",
        null,
        cream,
        2.6,
      );
      glow(0, -17, 30, "#fff885");
      sparkle(0, -17, 7 + wave(2) * 3);
    });
    for (const dir of [-1, 1]) {
      const x = 180 + dir * 148;
      leaf(x, 240, 1, dir * 0.26);
      leaf(x, 235, 0.81, -dir * 0.54);
      lotus(x, 233, 1.1);
      lotus(x - dir * 61, 213, 0.75 * stage(3));
    }
    if (stage(6)) {
      for (let i = 0; i < 13; i++) {
        const u = cycle(time * 0.115 + i * 0.67);
        at(
          40 + i * 23 + 22 * wave(1, i),
          44 + 179 * u,
          stage(6) * Math.sin(Math.PI * u),
          i + u * 5,
          () => {
            path("M0 -7Q9 0 0 7Q-8 -3 0 -7", "#ff6586", cream, 1);
          },
        );
      }
    }
    ripples(180, 239, 64);
    lotus(180, 237, 1.14 * stage(7));
    for (let i = 0; i < 4; i++) {
      const x = cycle(i * 0.08 + time * 0.052) * 530 - 80;
      at(x, 53 + 14 * wave(1, i) + i * 7, 0.58 + 0.12 * i, -0.12, () => {
        for (const dir of [-1, 1]) {
          c.save();
          c.scale(dir, 1);
          path(
            `M0 2Q7 ${-5 + wave(5, i) * 8} 17 ${-5 + wave(5, i) * 13}Q6 ${wave(5, i) * 7} 0 6Z`,
            "#51254b",
          );
          c.restore();
        }
      });
    }
    if (pulse > 0.001) {
      glow(180, 110, 152 * pulse, "#fffe9bea");
      for (let i = 0; i < 19; i++)
        at(180, 110, pulse, tau * (i / 19 + upgrade * 0.18), () => {
          path("M-3 -37L0 -176L3 -37Z", "#fff7b4af");
          sparkle(0, -94 - (i % 4) * 11, 5);
        });
    }
  }
}
