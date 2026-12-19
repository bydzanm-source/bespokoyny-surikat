type CanvasPaint = string | CanvasGradient | CanvasPattern | false | null;
// Scene numbers follow the activity order in training-data.js, first Сияние, then Зенит.
export function paintGreat(
  c: CanvasRenderingContext2D,
  id: string,
  index: number,
  t: number,
  p: number,
) {
  const n = index + (id === "zenith" ? 42 : 0);
  const tau = Math.PI * 2,
    sin = Math.sin,
    cos = Math.cos;
  const gold = "#ffcc55",
    light = "#fffbd0",
    dark = "#552642",
    green = "#43c98d",
    blue = "#60e1eb",
    rose = "#ff5676";
  const lift = 1 - (1 - p) ** 3,
    bob = sin(2 * t) * 3;
  const step = (i: number) => Math.max(0, Math.min(1, 5 * p - i));
  function at(x: number, y: number, s: number, a: number, paint: () => void) {
    if (s <= 0) return;
    c.save();
    c.translate(x, y);
    c.rotate(a);
    c.scale(s, s);
    paint();
    c.restore();
  }
  function grad(y: number, h: number, ...colors: string[]) {
    const g = c.createLinearGradient(0, y, 0, y + h);
    colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v));
    return g;
  }
  function draw(d: Path2D, fill?: CanvasPaint, edge?: CanvasPaint, w = 2) {
    if (fill) {
      c.fillStyle = fill;
      c.fill(d);
    }
    if (edge) {
      c.strokeStyle = edge;
      c.lineWidth = w;
      c.stroke(d);
    }
  }
  const path = (
    d: string,
    ...args: [fill?: CanvasPaint, line?: CanvasPaint, width?: number]
  ) => draw(new Path2D(d), ...args);
  function dot(
    x: number,
    y: number,
    r: number,
    h: number,
    ...args: [fill?: CanvasPaint, line?: CanvasPaint, width?: number]
  ) {
    const d = new Path2D();
    d.ellipse(x, y, r, h, 0, 0, tau);
    draw(d, ...args);
  }
  function glow(x: number, y: number, r: number, color = "#fff799") {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, color + "00");
    dot(x, y, r, r, g);
  }
  function star(x: number, y: number, r: number, a = 0) {
    at(x, y, r / 16, a, () => {
      glow(0, 0, 28);
      path("M0 -21 Q2 -2 17 0 Q2 2 0 21 Q-2 2 -17 0 Q-2 -2 0 -21", light);
    });
  }
  function sparks(count = 8) {
    for (let i = 0; i < count; i++) {
      const r = (t * 0.24 + i * 0.618) % 1;
      star(
        67 * sin(i * 7) + 8 * sin(t + i),
        50 - r * 134,
        7 * sin(r * Math.PI) * lift,
      );
    }
  }
  function heart(x: number, y: number, s: number) {
    at(x, y, s * (1 + 0.06 * sin(t * 4)), 0, () => {
      glow(0, 0, 51, "#ff9473");
      path(
        "M0 29C-63 -15 -19 -44 0 -17C19 -44 63 -15 0 29",
        grad(-27, 56, "#ffd098", rose, "#ac2452"),
        light,
      );
      dot(-16, -15, 6, 3, light);
    });
  }
  function sun(x: number, y: number, r: number) {
    at(x, y, r / 22, t * 0.21, () => {
      glow(0, 0, 59);
      for (let j = 0; j < 12; j++)
        at(0, 0, 1, (j * tau) / 12, () => path("M0 -27V-37", null, light, 3));
      dot(0, 0, 22, 22, grad(-22, 44, light, gold, "#ff924b"), light);
    });
  }
  function flame(x: number, y: number, s: number) {
    at(x, y, s, 0, () => {
      glow(0, -17, 60, "#ff972a");
      for (let i = 0; i < 5; i++) {
        const h = 46 - 10 * Math.abs(i - 2) + 10 * sin(6 * t + i);
        at(8 * i - 16, 0, 1, sin(5 * t + i) * 0.15, () =>
          path(`M-8 0 Q-17 -17 3 ${-h} Q18 -9 8 0Z`, i % 2 ? light : "#ff931c"),
        );
      }
      path("M-26 4L25 -3M-22 -4L24 6", null, dark, 7);
    });
  }
  function leaf(x: number, y: number, s: number, a: number, color = green) {
    at(x, y, s, a + 0.06 * sin(t * 2 + a), () => {
      path("M0 0Q-25 -18 0 -42Q27 -17 0 0", color, "#155268", 1.5);
      path("M0 0L0 -33", null, "#ffffba99");
    });
  }
  function flower(x: number, y: number, s: number) {
    at(x, y, s, t * 0.21, () => {
      for (let i = 0; i < 10; i++)
        at(0, 0, 1, (i * tau) / 10, () =>
          path(
            "M0 0Q-20 -17 0 -36Q20 -17 0 0",
            grad(-36, 36, light, rose, "#a53072"),
            "#ffd495",
            1,
          ),
        );
      dot(0, 0, 10, 10, gold, dark);
      star(0, 0, 8);
    });
  }
  function tree(x: number, y: number, s: number) {
    at(x, y, s, 0, () => {
      path(
        "M-11 0Q9 -37 -17 -70L-7 -74Q20 -48 9 0",
        grad(-75, 75, gold, "#924930"),
        dark,
        3,
      );
      for (let j = -3; j <= 3; j++)
        leaf(-11, -70, 1.12, j * 0.64, j % 2 ? "#9dd959" : "#328c69");
      dot(-10, -67, 7, 9, "#a45829", dark);
    });
  }
  function fruit(x: number, y: number, s: number) {
    at(x, y, s, 0, () => {
      dot(0, 0, 16, 16, grad(-16, 32, "#ffdf67", rose, "#8e2348"), dark);
      leaf(0, -14, 0.45, 0.82);
      dot(-6, -7, 4, 3, light);
    });
  }
  function friend(x: number, y: number, s: number, grey = false) {
    at(x, y + bob * s, s, 0, () => {
      const fur = grey ? "#bcbccc" : "#df8345";
      dot(0, -23, 18, 26, fur, dark);
      dot(0, -21, 11, 19, cream);
      for (const side of [-1, 1]) dot(side * 20, -61, 7, 9, fur, dark);
      dot(0, -53, 24, 23, fur, dark);
      for (const side of [-1, 1]) {
        dot(side * 10, -54, 9, 11, dark);
        dot(side * 10, -55, 5, 7, light);
        dot(side * 10 - 1, -54, 3, 5, dark);
      }
      dot(0, -42, 12, 8, cream);
      dot(0, -45, 5, 3, dark);
      path("M-6 -40Q0 -35 6 -40", null, dark, 1.5);
    });
  }
  function family() {
    for (let j = -1; j < 2; j++)
      friend(
        j * (86 - 38 * lift),
        18 + 15 * Math.abs(j),
        j === 0 ? 1.12 : 0.9,
        j === 1,
      );
  }
  function rock(x: number, y: number, s: number) {
    at(x, y, s, 0, () => {
      path(
        "M-31 0L-22 -26 0 -36 24 -26 32 -1Q6 10 -31 0",
        grad(-36, 42, "#ffcd85", "#bc6251", "#66304b"),
        dark,
      );
      path("M-22 -26L0 -36 24 -26 2 -17Z", "#ffdfa4");
    });
  }
  function cliff(x = 0, s = 1) {
    at(x, 60, s, 0, () => {
      path(
        "M-78 0L-48 -57 -24 -60 -19 -86 27 -92 40 -54 58 -43 78 1Z",
        grad(-95, 100, "#fdb872", "#b5524d", "#662e4d"),
        dark,
        3,
      );
      path(
        "M-17 -83L26 -91 16 -45 39 -42 10 0 -23 0 -4 -28 -34 -44 -12 -52Z",
        "#ffcf874f",
      );
      path("M-23 -86L26 -92 29 -85 -21 -78Z", cream);
    });
  }
  function cave() {
    rock(0, 50, 2.52);
    path(
      "M-39 51V17A39 39 0 0 1 39 17V51Z",
      grad(-21, 72, "#140e34", "#522141"),
      dark,
      4,
    );
  }
  function home(open = 0) {
    cave();
    glow(0, 15, 37);
    at(-38, 16, 1, 0, () => {
      c.scale(1 - open * 0.94, 1);
      path(
        "M0 34V2A38 38 0 0 1 76 2V34Z",
        grad(-37, 72, "#7abfaf", "#17465a"),
        gold,
        4,
      );
      path("M20 -28V30 M38 -34V30 M56 -28V30", null, dark);
      dot(60, 7, 5, 5, gold, dark);
    });
  }
  function lake(y = 37) {
    dot(0, y, 78, 20, grad(y - 20, 40, "#9dffe5", "#269ad2", "#274797"), cream);
    for (let i = 0; i < 6; i++)
      dot(
        sin(i * 11) * 46 + 4 * sin(2 * t + i),
        y - 11 + 4 * i,
        15,
        1,
        "#fffadaaa",
      );
  }
  function bird(x: number, y: number, s: number) {
    at(x, y, s, 0.08 * sin(t * 3), () => {
      const a = sin(3 * t) * 15;
      path(
        `M0 0Q-22 ${a - 39} -59 ${a - 19}L-30 ${a - 13} -41 ${a - 7} -7 11 0 22 7 11 41 ${a - 7} 30 ${a - 13} 59 ${a - 19}Q22 ${a - 39} 0 0`,
        grad(-27, 49, cream, "#965043", dark),
        dark,
      );
      dot(0, -3, 8, 9, cream, dark);
      path("M-5 0H5L0 8Z", gold, dark, 1);
    });
  }
  function notes() {
    for (let j = 0; j < 5; j++) {
      const a = (t * 0.26 + j * 0.2) % 1;
      at(
        -49 + 22 * j + 8 * sin(t + j),
        31 - 106 * a,
        lift * sin(a * Math.PI),
        0.18,
        () => {
          dot(0, 0, 7, 5, light);
          path("M5 0V-22L15 -16", null, light, 4);
        },
      );
    }
  }
  function road(side: number) {
    for (let i = 0; i < 12; i++) {
      const a = i / 12;
      at(
        side * 58 * sin(a * 5) + 6 * (-1) ** i,
        52 - i * 10,
        (1 - a * 0.47) * step(a * 4),
        side * cos(a * 5),
        () => {
          dot(0, 0, 5, 4, dark);
          for (let j = -1; j <= 1; j++)
            dot(4 * j, -6 + Math.abs(j), 1.6, 2, gold, dark, 0.8);
        },
      );
    }
  }
  function wind() {
    for (let j = 0; j < 8; j++) {
      const x = 75 - 170 * ((t * 0.38 + j * 0.37) % 1);
      at(x, j * 16 - 68, 0.8, 0.06, () =>
        path("M-46 0H21C55 0 38 -27 27 -14", null, "#fffcddc0", 3),
      );
    }
  }
  function canyon() {
    for (const side of [-1, 1])
      at(side * 59, 0, 1, 0, () => {
        c.scale(side, 1);
        path(
          "M-39 -72L30 -58V60H-2L-30 15 -13 8 -32 -26Z",
          grad(-72, 132, gold, "#c14d3a", "#743057", dark),
          dark,
        );
        path("M-31 -28L22 -15M-17 1L21 8M-16 31L23 38", null, "#ffc27388", 5);
      });
  }
  const cream = "#ffe6aa";
  c.save();
  c.lineCap = c.lineJoin = "round";
  c.translate(247, 141);
  c.globalAlpha *= 0.28 + 0.72 * lift;
  dot(0, 57, 70, 7, "#68203935");
  switch (n) {
    case 0:
      cliff();
      star(3, 14 - 69 * lift, 17 + bob);
      break;
    case 1:
      wind();
      for (let j = 0; j < 5; j++)
        leaf(
          74 - 145 * ((t * 0.65 + j * 0.37) % 1),
          j * 27 - 57,
          0.42,
          t * 4 + j,
        );
      break;
    case 2:
      sun(0, -26, 35);
      heart(0, 32 + bob, 0.6 * lift);
      break;
    case 3:
      family();
      flame(0, 53, lift);
      break;
    case 4:
      cave();
      for (const x of [-9, 9]) dot(x, 5, 4, 2 + 1.6 * sin(3 * t), gold);
      break;
    case 5:
      lake();
      friend(0, 24, 1);
      at(0, 26, 1, 0, () => {
        c.scale(1, -0.38);
        c.globalAlpha *= 0.5;
        friend(0, 0, 1);
      });
      break;
    case 6:
      sun(0, -18, 28);
      notes();
      break;
    case 7:
      friend(32, 48, 1.26);
      fruit(-68 + 81 * lift, 27 + bob, 1.28);
      break;
    case 8:
      home();
      for (let i = 0; i < 7; i++)
        at(i * 22 - 66, 58, step(i * 0.56), 0, () =>
          path(
            "M-8 0V-42L0 -52 8 -42V0Z",
            grad(-52, 52, cream, "#a65232"),
            dark,
          ),
        );
      path("M-72 34H72", null, "#bb6a38", 7);
      break;
    case 9:
      for (let j = -1; j < 2; j++) rock(j * 42, 52, 1);
      flower(0, -2, lift);
      break;
    case 10:
      for (let j = 0; j < 27; j++)
        at(-75 + j * 6, 140 * ((t * 0.92 + j * 0.37) % 1) - 98, 1, 0.21, () =>
          path("M0 0V14", null, "#abefff", 3),
        );
      at(0, 0, lift, 0.05 * sin(t), () =>
        path(
          "M-18 -26Q-1 -81 18 -26L64 46Q22 63 -53 37Z",
          grad(-52, 110, rose, "#87254c"),
          gold,
          4,
        ),
      );
      break;
    case 11:
      for (let j = 0; j < 24; j++)
        at(
          12 * Math.sqrt(j) * cos(j * 2.39),
          12 * Math.sqrt(j) * sin(j * 2.39) - 70 * (1 - step(j / 6)),
          step(j / 6),
          j * 2.39,
          () => dot(0, 0, 10, 8, [gold, blue, rose, green][j % 4], dark),
        );
      break;
    case 12:
      for (let i = 0; i < 3; i++)
        dot(0, 24, 27 + i * 21 + 4 * sin(t), 4 + i * 4, null, cream);
      star(0, -18 + bob, 9);
      break;
    case 13:
      friend(0, 55, 1.6);
      heart(0, 21, 0.5 * lift);
      break;
    case 14:
      cliff(0, 0.71);
      path("M0 -3V-51", null, dark, 9);
      flame(0, -47, 0.81 * lift);
      break;
    case 15:
      sun(0, 35 - 70 * lift, 31);
      rock(-32, 50, 1.2);
      rock(28, 55, 1.55);
      break;
    case 16:
      at(9 * sin(t), 36 - 112 * lift + bob, 1, 0.1 * sin(t), () => {
        path("M0 21Q-13 39 3 58T-6 101", null, light);
        dot(0, 0, 24, 29, grad(-29, 58, "#ffae79", rose, "#ab244e"), dark);
        dot(-8, -11, 6, 8, light);
      });
      break;
    case 17:
      road(1);
      break;
    case 18:
      for (let j = 0; j < 12; j++)
        flower(
          cos((j * tau) / 12) * 43,
          sin((j * tau) / 12) * 43,
          0.44 * step(j / 3),
        );
      break;
    case 19:
      cliff(-22, 1);
      path("M-46 -29H64L-18 -9Z", cream, dark);
      star(50, -49 + bob, 10);
      break;
    case 20:
      at(16, 54, 1.15 * lift, -0.31, () => tree(0, 0, 1));
      break;
    case 21:
      for (let j = -2; j <= 2; j++)
        at(j * 31, 45, 1.3 - 0.22 * Math.abs(j), 0, () => {
          c.globalAlpha *= 0.7 + 0.23 * sin(2 * t + j);
          path(
            "M-14 0V-68L0 -98 14 -68V0Z",
            grad(-90, 90, cream, "#b4597e"),
            gold,
          );
          dot(0, -50, 5, 10, light);
        });
      break;
    case 22:
      friend(0, 47, 1.5, true);
      path("M41 49V-18Q57 -30 51 -8", null, dark, 6);
      star(-40, -63 + bob, 8);
      break;
    case 23:
      road(-1);
      flower(59, -52, 0.5 * step(3));
      break;
    case 24:
      bird(-39 + 66 * lift, -29 + bob, 1.06);
      break;
    case 25:
      home();
      flower(-51, 16, 0.68 * lift);
      flower(47, 20, 0.48 * step(2));
      break;
    case 26:
      for (const side of [-1, 1])
        at(side * 14, 25, 0.89, side * 0.26, () => {
          c.scale(side, 1);
          path(
            "M0 27L-6 8 5 0 -7 -12 1 -40Q42 -47 51 -18L14 27Z",
            grad(-40, 66, light, "#ee798b"),
            dark,
          );
          path("M12 16L21 -29M14 21L37 -21", null, cream, 3);
        });
      heart(0, -49 + bob, 0.59 * lift);
      break;
    case 27:
      flame(0, 46, 1.51);
      sparks(17);
      break;
    case 28:
      road(1);
      road(-1);
      star(54, -57, 12);
      break;
    case 29:
    case 33:
      for (let i = 0; i < 6; i++)
        fruit(
          (i % 3) * 32 - 34,
          14 - 29 * Math.floor(i / 3) - 56 * (1 - step(i * 0.66)),
          step(i * 0.66),
        );
      path("M-62 9H62L49 54H-47Z", grad(9, 45, gold, "#a54b23"), dark, 3);
      path("M-53 24H54M-49 39H50", null, cream, 3);
      if (n === 33) sparks(15);
      break;
    case 30:
      leaf(-47, 51, 0.9, -0.35);
      bird(3, 24, 0.76);
      heart(33, -26 + bob, 0.51 * lift);
      break;
    case 31:
      for (let i = -1; i <= 1; i++) rock(i * 45, 52, 0.68);
      sparks(21);
      break;
    case 32:
      for (let j = -2; j <= 2; j++)
        leaf(j * 16, 22, 1.42 * lift, j * 0.45, j % 2 ? green : gold);
      path("M-46 26H46", null, gold, 9);
      break;
    case 34:
      rock(0, 47, 2.26);
      star(0, 4, 16 + bob);
      break;
    case 35:
      sun(0, -58 + 93 * lift, 30);
      lake(47);
      break;
    case 36:
      family();
      notes();
      sparks();
      break;
    case 37:
      home(lift);
      sun(0, 11, 17 * lift);
      break;
    case 38:
      friend(0, 50 + 5 * (1 - lift) * sin(21 * t), 1.31);
      heart(31, -46 + bob, 0.55 * lift);
      break;
    case 39:
      rock(0, 49, 2.38);
      flower(0, 10, 0.79 * lift);
      break;
    case 40:
      cliff(-32, 0.61);
      cliff(33, 0.55);
      bird(-34 + 54 * lift, -37 + bob, 0.64);
      break;
    case 41:
      sun(0, -15, 37);
      sparks(21);
      break;
    case 42:
      cliff();
      sun(0, -68, 22 * lift);
      break;
    case 43:
      cliff(-38, 0.62);
      cliff(35, 0.7);
      lake(47);
      bird(0, -31 + bob, 0.86);
      break;
    case 44:
      family();
      heart(0, 20, lift);
      sun(0, -86, 14);
      break;
    case 45:
      cave();
      at(0, 24 - lift * 19 + bob, lift, 0, () => {
        glow(0, 0, 57);
        path(
          "M0 -46L24 -10 12 28 -12 28 -24 -10Z",
          grad(-42, 70, light, gold, "#fe7537"),
          cream,
        );
        path("M0 -46L-9 -10 0 28 9 -10Z", light);
        star(12, -25, 9);
      });
      break;
    case 46:
      lake();
      tree(-47, 30, 0.87);
      tree(47, 30, 0.74);
      sun(-8, -51, 23);
      break;
    case 47:
      cliff();
      path("M-18 -26V-109", null, dark, 5);
      at(-18, -45 - 57 * lift, 1, 0, () => {
        const h = 7 * sin(t * 4);
        path(
          `M0 0Q15 ${h} 31 0T76 ${h}L60 16L73 ${34 + h}Q35 28 0 34Z`,
          rose,
          gold,
        );
        star(24, 16, 9);
      });
      break;
    case 48:
      sun(0, -6, 44);
      for (let i = 0; i < 6; i++) star(60 * cos(i + t), 60 * sin(i + t), 7);
      break;
    case 49:
      glow(0, 0, 98);
      sparks(33);
      break;
    case 50:
      dot(0, -10, 52, 52, grad(-62, 104, "#542d66", dark), gold, 5);
      for (let j = 0; j < 12; j++)
        dot(
          43 * sin((j * tau) / 12),
          -10 + 43 * cos((j * tau) / 12),
          3,
          3,
          cream,
        );
      at(0, -10, 1, tau * lift, () => path("M0 -37V0L24 0", null, light, 4));
      star(0, -10, 7);
      break;
    case 51:
      for (let j = -1; j < 2; j++)
        bird(j * 47, j * 16 - 14 - 44 * lift + bob, 0.42);
      break;
    case 52:
      at(0, -11 + bob, lift, t * 0.24, () => {
        star(0, 0, 49);
        star(0, 0, 33, 0.79);
      });
      break;
    case 53:
      path("M-56 -2H56V46H-56Z", grad(0, 50, "#d77933", dark), gold, 4);
      at(-56, -4, 1, -lift * 0.57, () =>
        path(
          "M0 0Q5 -30 20 -30H90Q112 -30 112 0Z",
          grad(-30, 30, gold, "#8c3730"),
          dark,
          4,
        ),
      );
      for (let j = 0; j < 9; j++)
        dot(j * 12 - 49, 1 - (10 + 8 * sin(j)) * lift, 9, 6, gold, cream);
      path("M-9 5H9V21L0 29 -9 21Z", gold, dark);
      sparks(15);
      break;
    case 54:
      canyon();
      path(
        "M-16 60L0 -107 24 -107 17 60Z",
        grad(-107, 167, cream, "#ffd17733"),
      );
      star(0, 40, 17 + bob);
      break;
    case 55:
      wind();
      tree(23, 54, 0.96 + 0.06 * sin(t));
      break;
    case 56:
      for (let i = 0; i < 5; i++)
        tree(i * 32 - 57, 26 + (i % 2) * 28, (i % 2 ? 0.69 : 1.04) * step(i));
      break;
    case 57:
      for (let i = 0; i < 35; i++)
        star(
          sin(i * 11) * 74,
          162 * ((t * 0.49 + i * 0.618) % 1) - 107,
          4 + (i % 4),
        );
      break;
    case 58:
      path(
        "M-65 -74L-17 -86 24 -69 73 -83V46L22 56 -18 41 -65 52Z",
        grad(-83, 148, light, "#dc9449"),
        dark,
        4,
      );
      path("M-17 -86V41M24 -69V56", null, "#9742386f");
      road(1);
      star(-57, -58, 11);
      break;
    case 59:
      road(-1);
      glow(29, -57, 59);
      star(29, -57, 17 + bob);
      break;
    case 60:
      canyon();
      wind();
      notes();
      break;
    case 61:
      sun(0, -40, 28);
      for (let j = -1; j <= 1; j++)
        star(j * 21, 51 - 50 * lift + 4 * sin(t + j), 9);
      break;
    case 62:
      cliff();
      flame(0, -33, lift);
      sparks();
      break;
    case 63:
      for (let i = 0; i < 6; i++) {
        rock(0, 56 - i * 13, 0.93 - i * 0.09);
        star(13 * sin(i), 45 - i * 13, 5 + 2 * sin(t + i));
      }
      break;
    case 64:
      home(0.51 * lift);
      road(1);
      heart(0, -59 + bob, 0.55);
      break;
    case 65:
    case 71:
      path("M-32 -68H33L49 37H-56Z", grad(-71, 112, cream, blue, "#2ab1e3"));
      for (let j = 0; j < 23; j++)
        dot(
          37 * sin(j * 9),
          103 * ((j * 0.62 + t * 0.77) % 1) - 65,
          2,
          7,
          light,
        );
      lake(42);
      tree(-55, 39, 0.63);
      if (n === 65)
        [rose, gold, green, blue, "#9347a7"].forEach((color, j) => {
          const arc = new Path2D();
          arc.arc(1, 20, 73 - j * 6, Math.PI, Math.PI * (1 + lift));
          draw(arc, null, color, 6);
        });
      else flower(16, 35, 0.6 + 0.05 * sin(t));
      break;
    case 66:
      canyon();
      bird(0, -5 + bob, 0.56);
      break;
    case 67:
      flame(0, 45, 1.3);
      heart(0, -46 + bob, 0.77);
      break;
    case 68:
      lake(42);
      sun(33, -61, 18);
      tree(-25, 30, 1);
      flower(22, 40, 0.44);
      break;
    case 69:
      at(31 - 52 * lift, -48 + bob, 1, 0.15 * sin(t), () => {
        path("M-73 5L0 -35 74 5 0 -7Z", rose, cream, 3);
        path("M-48 0L0 42 48 0M0 -30V39", null, dark, 3);
        friend(0, 43, 0.41);
      });
      break;
    case 70:
      cave();
      path("M-49 -99L48 26 -6 -3", null, light, 6);
      dot(49, 25, 11, 19, blue, cream, 4);
      star(0, -2, 15 + bob);
      break;
    case 72:
      tree(2, 54, 1.34 * lift);
      heart(4, 4, 0.63 * lift);
      break;
    case 73:
      for (let j = 0; j < 4; j++)
        at(-74, -27 + j * 23, 1, 0, () =>
          path(
            `M0 0q20 ${sin(t * 2 + j) * 19} 39 0t39 0t39 0t39 0V27H0Z`,
            grad(-9, 33, blue, "#256fb4"),
            light,
            2,
          ),
        );
      bird(-4, -63 + bob, 0.4);
      break;
    case 74:
      for (const j of [-1, 1]) leaf(0, 48, 1.29, j);
      glow(0, -4, 64);
      flower(0, -8, lift * 1.35);
      break;
    case 75:
      cliff(0, 0.61);
      notes();
      for (let j = 0; j < 3; j++)
        dot(
          0,
          -20,
          22 + j * 17 + 2 * bob,
          21 + j * 16 + 2 * bob,
          null,
          "#ffeaaa88",
        );
      break;
    case 76:
      sun(0, -17, 41);
      glow(0, 1, 104);
      break;
    case 77:
      for (let j = 0; j < 10; j++) {
        const a = (t * 0.45 + j * 0.38) % 1;
        at(67 - a * 139, -99 + 125 * a + 23 * sin(j * 7), 1, 0, () => {
          path("M0 0L27 -23", null, cream);
          star(0, 0, 7);
        });
      }
      break;
    case 78:
      dot(0, -48, 32, 32, light);
      dot(-11, -57, 31, 31, "#925596");
      sparks(11);
      leaf(0, 53, 1.5, 1.35);
      leaf(0, 53, 1.5, -1.35);
      break;
    case 79:
      path("M-37 -72H37L4 -9 37 52H-37L-4 -9Z", "#aef6ff69", cream, 4);
      path(
        `M${-17 * (1 - p)} ${-9 - 33 * (1 - p)}h${34 * (1 - p)}L0 -9Z`,
        gold,
      );
      path(`M-28 47L0 ${47 - 31 * lift} 28 47Z`, gold);
      path("M-46 -74H46M-46 54H46", null, dark, 8);
      for (let j = 0; j < 6; j++)
        dot(0, -7 + 29 * ((j * 0.23 + t * 0.84) % 1), 1.6, 2, gold);
      star(22, -48, 6 + bob);
      break;
    case 80:
      lake();
      tree(-56, 24, 0.81);
      tree(51, 24, 0.96);
      path("M-82 -90Q0 -21 83 -90", null, dark);
      for (let j = -4; j <= 4; j++) {
        const x = j * 17,
          y = -51 - 26 * (j / 4) ** 2;
        glow(x, y, 21 + 4 * sin(j + t * 4));
        dot(x, y, 5, 8, [rose, gold, blue][(j + 4) % 3], light);
      }
      notes();
      sparks();
      break;
    case 81:
      leaf(0, 53, 1.51, -1.03);
      leaf(0, 53, 1.51, 1.03);
      flower(0, -18, 1.62 * lift);
      star(0, -18, 10 + bob);
      sparks();
      break;
    case 82:
      heart(0, -7, 1.64 * lift);
      sparks(14);
      break;
    case 83:
      glow(0, -9, 115);
      sun(0, -9, 50 * lift);
      heart(0, -9, 0.72);
      sparks(18);
      break;
  }
  if ([8, 11, 17, 28, 50, 58].includes(n)) {
    const sweep = t * 0.68;
    star(
      44 * sin(sweep),
      n === 8 ? 34 : 28 * cos(sweep),
      lift * (5 + 2 * sin(3 * t)),
    );
  }
  c.restore();
}
