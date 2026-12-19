type CanvasPaint = string | CanvasGradient | CanvasPattern | false | null;
// Actions follow the exercise order for Родник and Оазис.
export function paintGarden(
  c: CanvasRenderingContext2D,
  id: string,
  index: number,
  t: number,
  p: number,
) {
  const ink = "#432440",
    cream = "#fff7cd",
    gold = "#ffba38",
    mint = "#5be196",
    sea = "#33dcea",
    red = "#fd5267",
    wood = "#b96739";
  const tau = Math.PI * 2,
    sin = Math.sin,
    cos = Math.cos;
  const u = p * p * (3 - 2 * p),
    wait = 1 - u,
    bob = sin(t * 2) * 3,
    beat = 1 + 0.06 * sin(t * 4);
  const ramp = (i: number, n: number) => Math.max(0, Math.min(1, p * n - i));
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
    colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v));
    return g;
  }
  function shape(
    d: Path2D,
    fill?: CanvasPaint,
    line: CanvasPaint = ink,
    w = 2,
  ) {
    if (fill) {
      c.fillStyle = fill;
      c.fill(d);
    }
    if (line) {
      c.lineWidth = w;
      c.strokeStyle = line;
      c.stroke(d);
    }
  }
  const path = (
    d: string,
    ...style: [fill?: CanvasPaint, line?: CanvasPaint, width?: number]
  ) => shape(new Path2D(d), ...style);
  const line = (d: string, stroke: CanvasPaint, w: number) =>
    path(d, null, stroke, w);
  function oval(
    x: number,
    y: number,
    w: number,
    h: number,
    ...style: [fill?: CanvasPaint, line?: CanvasPaint, width?: number]
  ) {
    const d = new Path2D();
    d.ellipse(x, y, w, h, 0, 0, tau);
    shape(d, ...style);
  }
  function glow(x: number, y: number, r: number, color = "#ffdb57") {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, color + "00");
    oval(x, y, r, r, g, null);
  }
  function spark(x: number, y: number, r: number) {
    at(x, y, r / 12, 0.15 * sin(t), () => {
      glow(0, 0, 24);
      path("M0 -16Q1 -1 12 0Q1 1 0 16Q-1 1 -12 0Q-1 -1 0 -16", cream, null);
    });
  }
  function glitter() {
    for (let i = 0; i < 9; i++) {
      const a = (i * 0.382 + 0.26 * t) % 1;
      spark(
        72 * sin(i * 7) + 4 * sin(t + i),
        50 - 130 * a,
        8 * sin(a * Math.PI) * u,
      );
    }
  }
  function heart(x: number, y: number, s: number) {
    at(x, y, s * beat, 0, () => {
      glow(0, 0, 48, "#ff9755");
      path(
        "M0 27C-67 -15 -15 -44 0 -15C16 -44 65 -15 0 27Z",
        grad(-22, 49, "#ffda88", red, "#af2452"),
        cream,
      );
      oval(-15, -13, 6, 3, cream, null);
    });
  }
  function leaf(x: number, y: number, s: number, a: number, color = mint) {
    at(x, y, s, a + 0.07 * sin(2 * t + a), () => {
      path(
        "M0 0Q-25 -18 1 -43Q27 -17 0 0Z",
        grad(-43, 44, "#ffffae", color, "#187371"),
        "#144964",
      );
      line("M0 0V-31M0 -10L8 -19M0 -18L-6 -25", cream, 1);
    });
  }
  function bloom(x: number, y: number, s: number, color = red) {
    at(x, y, s, 0.15 * sin(t + x), () => {
      const g = grad(-30, 30, cream, color, "#af2378");
      for (let j = 0; j < 7; j++)
        at(0, 0, 1, (j * tau) / 7, () =>
          path("M0 0C-34 -40 34 -40 0 0Z", g, "#812b59", 1.4),
        );
      oval(0, 0, 9, 9, gold);
      spark(0, 0, 6);
    });
  }
  function fruit(x: number, y: number, s: number) {
    at(x, y, s, 0, () => {
      oval(0, 1, 17, 20, grad(-18, 37, "#ffe977", red, "#ba2359"));
      leaf(0, -16, 0.46, 1.2);
      oval(-7, -8, 4, 3, cream, null);
    });
  }
  function pool(y = 38) {
    oval(0, y, 78, 19, grad(y - 19, 38, "#bbffdc", sea, "#2865b0"), cream);
    for (let j = 0; j < 6; j++)
      oval(
        41 * sin(j * 9) + 7 * sin(t * 2 + j),
        y + 4 * j - 10,
        15,
        1,
        cream,
        null,
      );
  }
  function water(x: number, y: number, s: number) {
    at(x, y, s, 0, () => {
      path(
        "M0 -30C-5 -19 -20 -6 -20 7A20 20 0 0 0 20 7C20 -6 5 -19 0 -30Z",
        grad(-29, 55, cream, sea, "#3151ae"),
        cream,
      );
      oval(-8, 0, 4, 7, cream, null);
    });
  }
  function rain() {
    for (let j = 0; j < 11; j++)
      water(65 * sin(j * 9), -83 + 123 * ((0.55 * t + j * 0.21) % 1), 0.23 * u);
  }
  function rock(x: number, y: number, s: number) {
    at(x, y, s, 0, () => {
      path(
        "M-35 3L-25 -25 -6 -35 24 -28 35 0Q18 11 -35 3Z",
        grad(-33, 40, "#ffd478", "#bd6553", "#723456"),
      );
      path("M-25 -25L-6 -35 24 -28 9 -15Z", "#ffe2a1", null);
    });
  }
  function burrow() {
    rock(0, 42, 2.3);
    path(
      "M-39 49V12A39 39 0 0 1 39 12V49Z",
      grad(-27, 76, "#150f38", "#5e2c47"),
      ink,
      4,
    );
  }
  function palm(x: number, y: number, s: number) {
    at(x, y, s, 0.04 * sin(t), () => {
      path(
        "M-13 0Q6 -29 -14 -76H-6Q16 -33 10 0Z",
        grad(-75, 75, gold, wood, ink),
      );
      for (let i = -3; i <= 3; i++)
        leaf(-10, -72, 1.26, i * 0.71, i % 2 ? "#a8dc32" : mint);
      oval(-7, -69, 8, 9, wood);
      oval(-20, -67, 7, 8, wood);
    });
  }
  function friend(x: number, y: number, s: number) {
    at(x, y + bob * s, s, 0.06 * sin(2 * t + x), () => {
      const fur = grad(-64, 67, "#ffbd6c", "#b2512b");
      oval(0, -22, 19, 24, fur);
      oval(0, -18, 12, 16, cream, null);
      for (const j of [-1, 1]) oval(j * 23, -56, 7, 9, wood);
      oval(0, -49, 26, 23, fur);
      for (const j of [-1, 1]) {
        oval(j * 11, -50, 10, 11, ink, null);
        oval(j * 11, -50, 6, 8, cream, null);
        oval(j * 11 - 1, -50, 4, 6, ink, null);
        oval(j * 11 - 3, -53, 2, 2, cream, null);
      }
      oval(0, -37, 14, 9, cream, null);
      oval(0, -41, 6, 4, ink, null);
      line("M-6 -36Q0 -30 6 -36", ink, 1.5);
    });
  }
  function family() {
    for (let j = -1; j <= 1; j++)
      friend(j * (47 + 27 * wait), 22 + 10 * Math.abs(j), j ? 0.92 : 1.13);
  }
  function sun(x: number, y: number, s: number) {
    at(x, y, s, t * 0.27, () => {
      glow(0, 0, 68);
      for (let j = 0; j < 12; j++)
        at(0, 0, 1, (j * tau) / 12, () => line("M0 -29V-41", cream, 4));
      oval(0, 0, 24, 24, grad(-24, 48, cream, gold, red), cream);
    });
  }
  function moon(x: number, y: number, s: number) {
    at(x, y + bob, s, -0.25, () => {
      glow(0, 0, 60, "#ecc4ff");
      path(
        "M0 -35A35 35 0 1 0 35 4Q-9 12 0 -35Z",
        grad(-35, 70, cream, gold),
        cream,
      );
      spark(20, -19, 8);
    });
  }
  function fire(x: number, y: number, s: number) {
    at(x, y, s, 0, () => {
      glow(0, -28, 73, "#ff9625");
      for (let i = 0; i < 5; i++) {
        const h = 57 - 12 * Math.abs(i - 2) + 10 * sin(t * 6 + i);
        at(10 * i - 20, 0, 1, 0.15 * sin(t * 8 + i), () =>
          path(
            `M-8 0 Q-20 -20 6 ${-h} Q18 -14 8 0Z`,
            grad(-h, h, red, gold, cream),
            null,
          ),
        );
      }
      line("M-31 6L31 -4M-31 -4L31 6", ink, 11);
      line("M-31 6L31 -4M-31 -4L31 6", wood, 6);
    });
  }
  function paw(x: number, y: number, s: number) {
    at(x, y, s, 0.15 * sin(t), () => {
      for (let j = -1; j <= 1; j++)
        oval(j * 23, -25 + Math.abs(j) * 8, 12, 17, "#e78648");
      oval(0, 11, 33, 27, "#ef9e55");
      oval(0, 12, 21, 17, "#ffba98");
    });
  }
  function notes() {
    for (let j = 0; j < 5; j++) {
      const a = (t * 0.35 + j * 0.21) % 1;
      at(
        -56 + j * 27 + 6 * sin(3 * t),
        17 - 89 * a,
        sin(a * Math.PI) * u,
        0.23,
        () => {
          oval(0, 0, 8, 6, gold);
          line("M6 0V-28L17 -21", cream, 4);
        },
      );
    }
  }
  function cactus() {
    line("M0 53V-33 M-36 -10V5Q-36 19 0 19 M32 -23V-7Q32 6 0 6", ink, 25);
    line("M0 53V-33 M-36 -10V5Q-36 19 0 19 M32 -23V-7Q32 6 0 6", mint, 20);
    line("M-4 49V-33 M-40 -9V6 M28 -22V-5", cream, 4);
    bloom(0, -41, 0.7 * u);
  }
  function honey(x: number, y: number, s: number) {
    at(x, y, s, 0.07 * sin(2 * t), () => {
      path(
        "M-27 -25Q-57 2 -30 35Q0 41 30 35Q57 2 27 -25Z",
        grad(-25, 62, "#ffdf55", "#f78d11", "#a0452b"),
      );
      oval(0, -26, 34, 11, gold);
      line("M-26 -21V-9M-14 -20V7M-2 -18V-6", gold, 9);
      oval(21, 8, 6, 12, cream, null);
    });
  }
  function bee(x: number, y: number) {
    at(x, y, 1, 0.23 * sin(t * 4), () => {
      for (const j of [-1, 1])
        oval(j * 6, -9, 6, 9 + 4 * sin(19 * t), "#cffffe");
      oval(0, 0, 14, 10, gold);
      line("M-4 -8V8 M4 -8V8", ink, 4);
      oval(-9, -2, 2, 2, ink, null);
    });
  }
  function bridge() {
    for (const j of [-1, 1]) line(`M${j * 70} -34V35`, wood, 11);
    line("M-70 -26Q0 21 70 -26M-70 -3Q0 54 70 -3", ink, 5);
    for (let j = -4; j <= 4; j++)
      at(j * 16, 27 - j * j * 1.6, ramp(j + 4, 9), -j * 0.2, () =>
        path("M-7 -5H7V14H-7Z", gold),
      );
  }
  function walk() {
    for (let j = 0; j < 10; j++)
      paw(
        -61 + j * 14,
        28 - 39 * sin(j * 0.35) + 4 * (-1) ** j,
        0.21 * ramp(j, 10),
      );
  }
  function quilt() {
    path(
      "M-69 -20Q0 5 69 -20L64 42Q0 66 -64 42Z",
      grad(-20, 75, "#bd88ff", "#5434a5"),
      cream,
    );
    for (let j = -2; j <= 2; j++) spark(j * 24, 21 + 6 * sin(t + j), 8);
  }
  function spring() {
    switch (index) {
      case 0:
        at(48 * u, -42 + bob, 0.85 - 0.5 * u, -0.24, () =>
          path("M0 0Q-32 -36 -69 -26L-8 7 0 18 9 7 69 -26Q34 -36 0 0", ink),
        );
        at(-15, 13 + bob, 0.7 + u * 0.3, 0.1 * wait, () => {
          path("M-54 -34H54V34H-54Z", cream);
          line("M-54 -34L0 10 54 -34", ink, 3);
          heart(0, 4, 0.72);
        });
        break;
      case 1:
        burrow();
        line("M-70 29H70M-70 48H70", wood, 9);
        for (let j = -3; j <= 3; j++)
          at(21 * j, 55, ramp(j + 3, 7), 0.12 * sin(j), () =>
            path("M-6 0V-50L0 -61 6 -50V0Z", grad(-60, 60, gold, wood)),
          );
        leaf(-61, 15, 0.8, -0.52);
        break;
      case 2:
        fruit(-46 * u, 8 + bob, 2.25);
        glitter();
        break;
      case 3:
        moon(42, -51, 0.64);
        fire(-7, 42, 1.6 * u);
        break;
      case 4:
        pool();
        path(
          "M-12 -51Q44 -17 -14 -4Q-35 10 0 37L40 40Q-11 13 20 -4Q59 -29 -12 -51",
          grad(-50, 90, cream, sea, "#319bbb"),
          cream,
        );
        for (const j of [-1, 1]) rock(j * (18 + 43 * u), 32, 0.94);
        break;
      case 5:
        for (let i = -2; i <= 2; i++) leaf(i * 21, 8, 1.3, i * 0.32);
        path("M-69 0Q-67 62 0 58Q67 62 69 0Z", grad(0, 62, cream, "#ce89cf"));
        at(0, 0, 0.84, 0, () => pool(0));
        for (let j = 0; j < 6; j++)
          oval(
            52 * sin(j * 7),
            10 - ((t * 0.29 + j * 0.18) % 1) * 70,
            8 * u,
            8 * u,
            "#c0faff90",
            cream,
          );
        break;
      case 6:
        pool();
        leaf(-65 + 96 * u, 39 + bob, 1.12, 1.35 + u * 0.36, gold);
        break;
      case 7:
        path(
          "M-65 -28Q0 -46 65 -28Q43 4 65 43Q0 58 -65 43Q-44 5 -65 -28",
          grad(-35, 84, cream, "#c2bbf8", "#8e5aba"),
        );
        for (let j = -1; j <= 1; j++)
          leaf(
            j * 39,
            -14 + 22 * u + 7 * sin(t + j),
            1.25,
            j * 0.86,
            "#fffde6",
          );
        break;
      case 8:
        burrow();
        glow(0, 34, 34);
        for (let j = 0; j < 14; j++)
          oval(
            -94 + 183 * ((t * 0.43 + j * 0.236) % 1),
            sin(4 * j) * 61,
            21 - 13 * u,
            1.2,
            gold,
            null,
          );
        break;
      case 9:
        burrow();
        at(-12, 10 + 19 * wait, 1, 0.21 * sin(t * 3), () => {
          glow(0, 0, 72);
          path("M-13 -21H13V21H-13Z", cream, ink, 3);
          line("M-18 20H18 M-17 -21H17M-9 -21V-32H9V-21", ink, 5);
          fire(0, 13, 0.4);
        });
        break;
      case 10:
        for (let i = 0; i < 8; i++)
          leaf(
            -55 + 15 * i + 11 * sin(t + i),
            48 - 91 * u * sin(i * 0.36) + bob,
            0.96,
            0.89 * sin(t + i),
            "#f9b561",
          );
        break;
      case 11:
        at(-32, 21, 0.63, 0, burrow);
        at(38, 3, 0.6 + 0.4 * u, 0, cactus);
        break;
      case 12:
        pool();
        rock(0, 38, 1.5);
        for (let i = 0; i < 11; i++) {
          const a = (i / 11 + t * 0.54) % 1;
          water((i % 2 ? 1 : -1) * 60 * a, 7 - 81 * sin(a * Math.PI) * u, 0.34);
        }
        break;
      case 13:
        for (let j = -1; j <= 1; j++) {
          const y = j * 18,
            h = (54 + 8 * sin(t + j)) * wait + 8;
          const d = `M-64 ${y}C0 ${y - h * 3} 0 ${y + h * 3} 64 ${y}`;
          line(d, ink, 13);
          line(d, wood, 9);
          leaf(56, y, 0.62, 1.3 + j * 0.5);
        }
        break;
      case 14:
        burrow();
        water(0, -10 + 35 * ((t * 0.45) % 1), 0.47);
        at(0, 44, u * 0.54, 0, () => pool(0));
        break;
      case 15:
        burrow();
        line("M46 -5L58 7 46 16 61 39", ink, 6);
        at(53, 16, u, 0.21, () => {
          oval(0, 0, 15, 29, "#ffda97");
          heart(0, 1, 0.37);
        });
        break;
      case 16:
        cactus();
        bloom(0, -42, 1.2 * u, "#dd8cff");
        water(19, -26 + 55 * u + 0.8 * bob, 0.5);
        break;
      case 17:
        rock(0, 42, 2.6);
        line("M0 -42V-87", ink, 5);
        path(`M0 -86L${39 + bob} -78 32 -55 0 -62Z`, red);
        walk();
        break;
      case 18:
        moon(0, -20, 1.36);
        quilt();
        notes();
        break;
      case 19:
        for (const j of [-1, 1])
          at(j * (22 + 22 * u), 0, 1, j * 0.22, () => {
            leaf(0, -25, 1, j * 0.6);
            path(
              "M-25 -25Q-23 26 0 53Q22 26 25 -25Z",
              j < 0 ? "#fa8b30" : "#a060a3",
            );
            line("M-22 -8H-3M4 10H15", ink, 3);
          });
        break;
      case 20:
        paw(-34, 19, 1);
        paw(34, 19, 1);
        heart(0, -21, 1.37 * u);
        break;
      case 21:
        path("M-66 -62H66V60H-66Z", "#e0aa68");
        line(
          "M-65 -30H24V9H-10V-2 M-39 -30V33H60 M-11 33V59 M44 -63V-12H66",
          ink,
          8,
        );
        for (let j = 0; j < 7; j++)
          spark(-52 + j * 17, -47, 6 * ramp(j, 7) * beat);
        break;
      case 22:
        burrow();
        for (let j = -1; j <= 1; j++)
          rock(j * (24 + 42 * u), 46, 0.66 - j * 0.08);
        spark(0, 11, 17 * beat * u);
        break;
      case 23:
        line("M-55 -70L0 -10 55 -70", ink, 6);
        path(
          "M0 -30L34 -7 25 36 0 56 -32 31 -38 -5Z",
          grad(-30, 86, cream, gold, "#d44c27"),
          gold,
          4,
        );
        sun(-3, 10, 0.64 * u);
        glitter();
        break;
      case 24:
        oval(0, 0, 59, 59, grad(-59, 118, "#0e4584", "#2fabb4"), gold, 7);
        for (let j = 0; j < 16; j++)
          at(0, 0, 1, (j * tau) / 16, () => line("M0 -42V-51", cream, 3));
        at(0, 0, 1, wait * tau + 0.37 + 0.07 * sin(t * 3), () => {
          path("M-9 0L0 -47 9 0Z", red, cream);
          path("M-9 0L0 47 9 0Z", cream);
          oval(0, 0, 6, 6, gold);
        });
        break;
      case 25:
        sun(22, -35, 1.02);
        line("M-69 -34Q0 110 69 -34", ink, 8);
        line("M-69 -34Q0 110 69 -34", cream, 4);
        heart(0, 8 + bob, 0.94 * u);
        break;
      case 26:
        paw(-21, 6, 1.49);
        line(`M${6 + 54 * u} ${24 - 53 * u}l20 -19`, ink, 5);
        heart(17, 21, 0.6 * u);
        break;
      case 27:
        pool();
        friend(0, 31, 1.23);
        at(0, 40, 0.44, 0, () => {
          c.globalAlpha = 0.6 * u;
          c.scale(1, -0.5);
          friend(0, 0, 1);
        });
        break;
      case 28:
        burrow();
        for (const j of [-1, 1]) line(`M${j * 43} 48V-12L0 -37`, wood, 13);
        leaf(0, -37, u, 0.71);
        break;
      case 29:
        for (let j = 0; j < 8; j++) {
          const a = (t * 0.38 + j * 0.37) % 1,
            x = 77 - 132 * a + sin(j) * 33,
            y = -76 + 121 * a;
          line(`M${x} ${y}l34 -33`, cream, 1.6);
          spark(x, y, 12 * sin(a * Math.PI) * u);
        }
        break;
      case 30:
        rock(0, 44, 2.05);
        for (let j = -1; j <= 1; j++)
          fruit(32 * j, 32 - 78 * u + bob - 7 * cos(j), 1.2);
        break;
      case 31:
        friend(23, 50, 1.48);
        heart(-40 * u, -18 + bob, 1);
        break;
      case 32:
        fire(0, 39, 0.33 + u);
        glitter();
        break;
      case 33:
        paw(0, 14, 1.4);
        pool();
        rain();
        break;
      case 34:
        burrow();
        sun(0, 21, 0.62);
        rock(-58 * wait, 53, 1.8 * u);
        glitter();
        break;
      case 35:
        path("M-59 -51Q0 -74 59 -51V17L-8 20 -43 45 -37 20 -59 17Z", cream);
        heart(0, -18, u);
        break;
      case 36:
        at(6 * sin(2 * t), 23 - 61 * u, 1, 0.12 * sin(t), () => {
          line("M0 23Q-16 46 0 67T-4 98", ink, 2);
          oval(0, 0, 34, 40, grad(-40, 80, "#ffef9f", red, "#a42356"));
          spark(-12, -19, 10);
        });
        break;
      case 37:
        burrow();
        for (let i = -3; i <= 3; i++)
          leaf(i * 17, -29 + 3 * i * i, 0.86 * ramp(i + 3, 7), i * 0.5);
        break;
      case 38:
        path(
          "M-70 -49L-22 -58 23 -43 70 -53V46L23 55 -22 44 -70 55Z",
          "#ffe6aa",
        );
        line("M-22 -57V44M23 -42V54", wood, 2);
        walk();
        spark(53, -18, 12 * beat);
        break;
      case 39:
        honey(-8, 11, 1.27);
        bee(52 * sin(t * 3) * u, -57 + 6 * cos(t * 4));
        break;
      case 40:
        bridge();
        friend(-63 + 119 * u, 5 - 16 * cos(u * tau), 0.95);
        break;
      case 41:
        moon(-9, -14, 1.5);
        glitter();
        break;
    }
  }
  function oasis() {
    switch (index) {
      case 0:
        family();
        line("M-82 -75Q0 -37 82 -75", ink, 3);
        for (let j = -3; j <= 3; j++)
          at(j * 22, -56 - j * j * 1.35, 1, 0.13 * sin(t + j), () =>
            path("M-9 0H9L0 22Z", j % 2 ? gold : red),
          );
        break;
      case 1:
        friend(44, 42, 1.28);
        fruit(-68 + 61 * u, 11, 1.46);
        break;
      case 2:
        sun(4, 26 - 64 * u, 1.35);
        path(
          "M-87 39Q-8 -52 88 39Q0 77 -87 39",
          grad(-8, 66, "#ffec93", gold, "#ae4840"),
          cream,
        );
        break;
      case 3:
        pool();
        palm(3, 43, 0.26 + 0.85 * u);
        break;
      case 4:
        palm(-31, 44, 0.95);
        palm(56, 44, 0.86);
        friend(1, 51, u);
        break;
      case 5:
        for (const j of [-1, 1])
          at(j * 31, 0, 1, j * 0.22 * u, () => {
            path("M-38 -52H38V52H-38Z", cream);
            path("M-32 -46H32V30H-32Z", grad(-46, 76, "#419bcf", "#ffdb76"));
            if (j < 0) friend(0, 27, 0.84);
            else palm(6, 23, 0.5);
          });
        break;
      case 6:
        for (const j of [-1, 1]) friend(j * (31 + 35 * wait), 49, 1.12);
        heart(0, -50, u);
        break;
      case 7:
        palm(-32, 51, 1);
        moon(46, -43, 0.79);
        quilt();
        notes();
        break;
      case 8:
        pool();
        at(-49 + 92 * u, 26 + bob, 1, 0.08 * sin(t), () => {
          leaf(-40, 11, 1.84, 1.51);
          path("M-19 -25H19V3H-19Z", cream);
          line("M-19 -25L0 -8 19 -25", wood, 2);
        });
        break;
      case 9:
        line(
          "M-45 54L-32 -12 35 -12 44 54 M-41 22H40 M-30 -6L40 53 M32 -8L-43 52",
          wood,
          8,
        );
        path("M-65 -20H65V-9H-65Z", gold);
        friend(0, -21, 0.83 * u);
        break;
      case 10:
        pool();
        leaf(-1, 37, 1.38, -1.2);
        leaf(0, 37, 1.38, 1.2);
        water(0, -14 + bob, 1.5 * u);
        glitter();
        break;
      case 11:
        leaf(-52, 42, 2.4, 1.26);
        leaf(5, 35, 1.5, 0.9);
        at(-48 + 79 * u, 7 + bob, 1, -0.27, () => {
          oval(0, -16, 11, 12, ink);
          oval(0, 0, 18, 19, red);
          line("M0 -18V18", ink, 2);
          for (const j of [-1, 1]) oval(j * 9, 2, 4, 5, ink);
        });
        break;
      case 12:
        family();
        fire(0, 53, 0.26 + 0.78 * u);
        glitter();
        break;
      case 13:
        pool();
        leaf(-10, 43, 1.28, -1.56);
        leaf(7, 44, 1.49, 1.54);
        at(0, 31 + bob, 1, 0, () => {
          for (let j = -3; j <= 3; j++)
            at(0, 0, 1.39, j * (0.14 + 0.29 * u), () =>
              path(
                "M0 0Q-32 -18 0 -62Q32 -18 0 0",
                grad(-62, 62, cream, "#ff89b0", "#b02070"),
                "#aa3570",
                1.3,
              ),
            );
          spark(0, -21, 14 * beat);
        });
        break;
      case 14:
        oval(0, 0, 52, 52, null, "#208568", 11);
        for (let j = 0; j < 10; j++)
          bloom(
            52 * sin((j * tau) / 10),
            52 * cos((j * tau) / 10),
            0.69 * ramp(j, 10),
            j % 2 ? red : gold,
          );
        break;
      case 15:
        pool();
        friend(-40, 28, 0.85);
        friend(40, 28, 0.85);
        water(0, -22 + bob, 1.04 * u);
        break;
      case 16:
        pool();
        glow(0, -28, 67);
        oval(0, -28, 35, 35, "#fff4c2", cream, 5);
        oval(
          -61 * wait,
          -28 + bob,
          34,
          34,
          grad(-62, 68, "#201139", "#9b2758"),
          null,
        );
        break;
      case 17:
        path("M-54 7H54V47Q0 65 -54 47Z", grad(5, 53, "#fece8f", wood, ink));
        oval(0, 7, 54, 16, sea);
        line("M-48 5V-54H48V5M0 -54V-28", wood, 8);
        water(0, 9 - 32 * u + bob, 0.86);
        glitter();
        break;
      case 18:
        rain();
        notes();
        glitter();
        break;
      case 19:
        for (const j of [-1, 1]) rock(j * (39 + 24 * wait), 43, 1.31);
        fire(0, 46, 1.1 * u + 0.27);
        moon(-54, -52, 0.68);
        break;
      case 20:
        for (let j = -2; j <= 2; j++)
          at(
            -32 + 64 * u + j * 25,
            -53 * u + 18 * Math.abs(j),
            0.73,
            0.12 * sin(t + j),
            () => {
              const h = 14 * sin(t * 4 + j);
              path(
                `M0 0Q-12 ${h - 19} -30 ${h}Q-11 ${h - 4} 0 10Q11 ${h - 4} 30 ${h}Q12 ${h - 19} 0 0`,
                cream,
              );
            },
          );
        break;
      case 21:
        pool();
        for (let i = 0; i < 4; i++)
          oval(
            5 * sin(i),
            35 - i * 22 - 60 * (1 - ramp(i, 4)),
            43 - i * 8,
            12,
            grad(21 - i * 22, 26, "#ffdcac", "#747296", ink),
          );
        bloom(0, -49, 0.58 * u);
        break;
      case 22:
        sun(0, 28 - 58 * u, 1.43);
        pool();
        leaf(47, 45, 0.93, 0.87);
        break;
      case 23:
        palm(8, 51, 1.02);
        for (let j = 0; j < 11; j++)
          spark(
            65 * sin(j + t * 0.34),
            40 * cos(j * 7 + t) - 24,
            (7 + 4 * sin(4 * t + j)) * u,
          );
        break;
      case 24:
        family();
        for (let i = -1; i <= 1; i++) fruit(32 * i, 43, 1.11 * u);
        break;
      case 25:
        pool();
        rock(35, 22, 0.86);
        bloom(34, -14, 0.89);
        friend(-59 + 63 * u, 36, 0.57);
        break;
      case 26:
        for (let j = 0; j < 3; j++) {
          const a = (t * 0.48 + j / 3) % 1;
          oval(
            0,
            -5 - 51 * a,
            60 + 20 * a,
            14,
            null,
            "#fffcc9",
            0.5 + 3 * (1 - a),
          );
        }
        path(
          "M-60 -7Q-57 43 0 43Q57 43 60 -7Z",
          grad(-8, 53, cream, gold, wood),
        );
        oval(0, -7, 60, 11, wood, gold, 3);
        line(`M0 -9L${51 - 33 * u + bob} -61`, ink, 8);
        break;
      case 27:
        rock(0, 44, 2.43);
        paw(2, 8, 0.93 * u);
        glitter();
        break;
      case 28:
        path(
          `M-12 -56Q-24 0 -76 42Q-3 ${73 + bob} 72 26Q19 -1 13 -56Z`,
          grad(-56, 108, "#6e35cd", "#2c196f", ink),
          gold,
          4,
        );
        for (let i = 0; i < 15; i++)
          spark(
            ((i % 5) - 2) * (7 + Math.floor(i / 5) * 7),
            -20 + 27 * Math.floor(i / 5),
            4 + 3 * sin(i + t * 2),
          );
        heart(0, -49, 0.55 * u);
        break;
      case 29:
        for (let i = -1; i <= 1; i++)
          bloom(i * 47, -33 + 17 * i * i, 0.98, i === 0 ? red : gold);
        for (let i = 0; i < 9; i++)
          oval(
            55 * sin(11 * i),
            22 + ((i * 19 + t * 15) % 28),
            5 * u,
            8 * u,
            gold,
          );
        break;
      case 30:
        friend(3, 49, 1.19);
        heart(-47 * u, -33, 0.67);
        heart(44 * u, -46, 0.89);
        break;
      case 31:
        for (let j = -1; j <= 1; j++)
          at(j * 49, 34 - 13 * Math.abs(sin(t * 4 + j)), 1, 0, () => {
            line("M-13 9L-17 16M5 6L20 -12 25 15M-8 -11L-21 -23", ink, 3);
            oval(0, 0, 20, 10, mint);
            oval(-11, -9, 9, 10, mint);
            oval(-15, -11, 3, 3, ink);
          });
        notes();
        break;
      case 32:
        pool(4);
        walk();
        for (let i = -1; i <= 1; i++) heart(i * 43, -49 + 16 * i * i, 0.54 * u);
        break;
      case 33:
        rock(0, 48, 1.8);
        path("M-25 3L-14 -53H14L26 3Z", cream);
        path("M-23 -4L18 -35 15 -47 -20 -17Z", red, null);
        path("M-22 -51H22V-72L0 -85 -22 -72Z", wood);
        at(0, -60, u, 0.28 * sin(t * 2), () =>
          path("M0 0L91 -21V21Z", "#fff9b799", null),
        );
        spark(0, -61, 18 * u);
        break;
      case 34:
        moon(0, -41, 0.78);
        friend(0, 26, 1);
        for (let i = -2; i <= 2; i++)
          oval(
            i * 29,
            39 - 5 * i * i + sin(i + t * 2) * 4,
            24,
            21,
            grad(7, 54, cream, "#c0abf7"),
            cream,
          );
        glitter();
        break;
      case 35:
        for (let i = -1; i <= 1; i++) bloom(i * 49, -22 + 21 * i * i, 0.96);
        honey(0, 29, 0.82 * u);
        bee(59 * sin(2 * t), -49 + 8 * cos(3 * t));
        break;
      case 36:
        at(42 * wait, 7 + bob, 1, 0.06 * sin(t), () => {
          for (const j of [-1, 1]) oval(j * 31, 24, 12, 20, mint);
          oval(-53, -1, 22, 18, mint);
          oval(-60, -5, 4, 5, ink);
          line("M-70 4Q-63 13 -55 6", ink, 2);
          path(
            "M-47 20Q-48 -54 8 -47Q49 -43 54 20Z",
            grad(-47, 65, "#beff73", "#55b772", "#145d62"),
          );
          line(
            "M-44 10H51 M-16 10L-27 -12 -15 -33 17 -33 30 -11 18 10",
            ink,
            3,
          );
        });
        break;
      case 37:
        bridge();
        for (const j of [-1, 1]) friend(j * (38 + 29 * wait), 2, 0.84);
        heart(0, -41, 0.61 * u);
        break;
      case 38:
        rain();
        pool();
        for (let j = -2; j <= 2; j++)
          bloom(j * 31, 27 + 6 * sin(3 * t + j), 0.68 * ramp(j + 2, 5));
        glitter();
        break;
      case 39:
        family();
        at(0, 12, 1, 0.04 * sin(t), quilt);
        break;
      case 40:
        pool();
        moon(4, -39, 0.9);
        for (const j of [-1, 1]) leaf(0, 39, 1.48, j * 1.1);
        heart(0, 6, 0.86 * u);
        break;
      case 41:
        for (let i = 0; i < 12; i++) {
          const a = (i * tau) / 12 + t * 0.28;
          water(57 * sin(a), 57 * cos(a), 0.48 * ramp(i, 12));
        }
        heart(0, 0, 1.3 * beat);
        glitter();
        break;
    }
  }
  c.save();
  c.lineCap = c.lineJoin = "round";
  at(244, 128, 0.87 + 0.13 * u, 0, id === "spring" ? spring : oasis);
  c.restore();
}
