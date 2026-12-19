type CanvasPaint = string | CanvasGradient | CanvasPattern | false | null;
const tau = Math.PI * 2;
const cycle = (t: number) => t - Math.floor(t);
const clamp = (t: number) => Math.max(0, Math.min(1, t));
const ease = (t: number) => clamp(t) ** 2 * (3 - 2 * clamp(t));

export function meadowTools(c: CanvasRenderingContext2D, t: number, p: number) {
  const ink = "#43233b",
    cream = "#fff2b0",
    gold = "#ffbc36",
    red = "#f45851";
  const lift = Math.sin(t * 2) * 3,
    travel = 1 - ease(p * 1.35),
    hop = Math.sin(p * Math.PI);
  const wave = (rate: number, i = 0) => Math.sin(t * rate + i);
  function at(x: number, y: number, s: number, a: number, fn: () => void) {
    if (s <= 0) return;
    c.save();
    c.translate(x, y);
    c.rotate(a);
    c.scale(s, s);
    fn();
    c.restore();
  }
  function grad(y: number, end: number, ...colors: string[]) {
    const g = c.createLinearGradient(0, y, 0, end);
    colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v));
    return g;
  }
  function paint(
    shape: Path2D,
    fill?: CanvasPaint,
    line?: CanvasPaint,
    width = 2.5,
  ) {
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
  function path(
    d: string,
    fill?: CanvasPaint,
    line?: CanvasPaint,
    width = 2.5,
  ) {
    paint(new Path2D(d), fill, line, width);
  }
  function oval(
    x: number,
    y: number,
    w: number,
    h: number,
    fill?: CanvasPaint,
    line?: CanvasPaint,
    width = 2.5,
  ) {
    const q = new Path2D();
    q.ellipse(x, y, w, h, 0, 0, tau);
    paint(q, fill, line, width);
  }
  function glow(x: number, y: number, r: number, col = "#ffeb62df") {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, col);
    g.addColorStop(1, col.slice(0, 7) + "00");
    oval(x, y, r, r, g);
  }
  function star(x: number, y: number, r: number, a = 0) {
    at(x, y, r, a, () =>
      path(
        "M0 -1.6 Q.12 -.1 1 0 Q.1 .12 0 1.6 Q-.1 .1 -1 0 Q-.12 -.1 0 -1.6",
        cream,
        ink,
        0.065,
      ),
    );
  }
  function magic(x = 0, y = -22) {
    glow(x, y, 57 + 16 * hop);
    star(x, y, 16 + lift, t * 0.22);
    for (let i = 0; i < 6; i++) {
      const a = (i * tau) / 6 + t * 0.36;
      const r = 28 + 19 * hop + wave(1.7, i) * 7;
      star(x + r * Math.cos(a), y + r * Math.sin(a), 4 + wave(2, i) * 2, a);
    }
  }
  function heart(x: number, y: number, s = 1) {
    at(x, y + lift, s * (1 + 0.07 * wave(4, x)), 0.1 * wave(2, y), () => {
      glow(0, 0, 42, "#ff7562cd");
      path(
        "M0 -10C23 -44 50 0 0 29C-47 1 -24 -42 0 -10",
        grad(-22, 30, "#ffc39b", "#ff3d61", "#b11b56"),
        ink,
      );
      oval(-13, -10, 5, 4, cream);
      star(16, -11, 4);
    });
  }
  function leaf(x: number, y: number, s: number, a: number, color = "#7ec94a") {
    at(x, y, s, a, () => {
      path(
        "M0 0Q-26 -21 0 -52Q27 -19 0 0",
        grad(-52, 0, cream, color, "#235546"),
        ink,
        1.8,
      );
      path("M0 0L0 -41M0 -18L7 -29M0 -26L-8 -36", null, "#ffffc18c", 1.6);
    });
  }
  function flower(x: number, y: number, s = 1, a = 0) {
    at(x, y, s, a, () => {
      for (let j = 0; j < 6; j++)
        at(0, 0, 1, (j * tau) / 6, () =>
          oval(
            0,
            -11,
            8,
            12,
            grad(-23, 1, "#fff9d6", "#ff8592", "#b52c78"),
            ink,
            1.2,
          ),
        );
      oval(0, 0, 7, 7, gold, ink, 1.7);
      star(-3, -2, 3);
    });
  }
  function grass() {
    for (let i = 0; i < 14; i++) {
      const x = ((i * 41) % 122) - 61;
      leaf(
        x,
        64 + 4 * wave(0, i),
        (0.6 + 0.31 * wave(0, i * 3)) * (1 - travel * 0.6),
        0.33 * wave(1.9, i) + x * 0.009,
      );
    }
  }
  function steam(x: number, y: number) {
    for (let i = 0; i < 3; i++) {
      const dx = wave(2, i) * 12;
      path(
        `M${x + i * 16 - 15} ${y}q${dx} -11 0 -23t0 -20`,
        null,
        "#fff9ecbd",
        3,
      );
    }
  }
  function cup(herbal: boolean) {
    at(-6 - 54 * hop, 22 - 14 * hop, 1 - 0.08 * hop, -0.08 * hop, () => {
      oval(0, 37, 62, 10, cream, ink);
      path("M30 -13C88 -46 79 25 31 16", null, ink, 17);
      path("M30 -13C88 -46 79 25 31 16", null, cream, 10);
      path(
        "M-43 -22Q-42 38 0 37Q41 38 43 -22Z",
        grad(
          -23,
          37,
          cream,
          herbal ? "#68dac6" : "#ed7149",
          herbal ? "#235886" : "#b0234a",
        ),
        ink,
        3,
      );
      oval(0, -22, 43, 13, cream, ink);
      oval(0, -21, 35, 8, "#843123");
      if (herbal) {
        leaf(0, -20, 0.73, -1.2);
        leaf(0, -20, 0.85, 0.85);
        flower(-2, 10, 0.56);
      } else heart(0, 8, 0.5);
      steam(0, -29);
    });
  }
  function fruit(x: number, y: number, s: number, col: string, nut = false) {
    at(x, y, s, 0.08 * wave(1.7, x), () => {
      path("M0 -15L6 -34", null, ink, 4);
      if (!nut) leaf(2, -23, 0.61, 0.94);
      oval(0, 0, 23, 26, grad(-26, 26, "#ffeab2", col, "#8a3234"), ink, 3);
      if (nut) {
        oval(0, -17, 26, 12, "#8c4533", ink);
        path("M-12 -20L-5 -14 2 -20 9 -14 16 -20", null, "#cb854d");
      }
      oval(-10, 1, 4, 7, cream);
    });
  }
  function water(x: number, y: number, s: number) {
    at(x, y, s, 0, () => {
      path(
        "M0 -23Q32 17 0 19Q-32 17 0 -23",
        grad(-23, 20, "#c5ffff", "#23e5ff", "#235aa1"),
        "#185377",
      );
      oval(-6, 4, 3, 5, cream);
    });
  }
  function paw(x: number, y: number, s: number, a: number, col = "#ba6e3a") {
    at(x, y, s, a, () => {
      oval(0, 4, 13, 10, col, ink, 1.6);
      for (let i = -1; i <= 1; i++)
        oval(i * 11, -10 - 5 * (1 - Math.abs(i)), 4.8, 6.6, col, ink, 1.5);
    });
  }
  function notes(x: number, y: number) {
    for (let i = 0; i < 3; i++) {
      const a = (t * 0.33 + i / 3) % 1;
      at(
        x + i * 34,
        y - 52 * a,
        0.6 + 0.49 * Math.sin(a * Math.PI),
        wave(1.8, i) * 0.32,
        () => {
          path("M0 0V-30L16 -24V-13L4 -20V2Z", cream, ink);
          oval(-6, 0, 9, 7, [gold, red, "#65e4ff"][i], ink);
        },
      );
    }
  }
  function rock(x = 0, y = 42, s = 1) {
    at(x, y, s, 0, () => {
      path(
        "M-61 14Q-57 -12 -30 -25Q-1 -31 36 -20L59 5 53 18Q-1 26 -61 14Z",
        grad(-26, 20, "#ffca85", "#b86b4a", "#633542"),
        ink,
        3,
      );
      path("M-39 -13Q-15 -28 30 -14L8 -8Z", "#ffda9f");
    });
  }
  function hill(x = 0, y = 62, s = 1) {
    at(x, y, s, 0, () =>
      path(
        "M-90 4Q-4 -87 90 4Q31 -9 -90 4",
        grad(-39, 4, "#ffe995", "#c26840"),
        "#914336",
        2,
      ),
    );
  }
  function flag(x: number, y: number, s: number) {
    at(x, y, s, 0, () => {
      path("M0 4V-64", null, ink, 6);
      path(`M0 -64q24 ${-5 + lift} 44 14Q19 -44 0 -33Z`, red, ink);
      star(14, -49, 7);
    });
  }
  function home() {
    path(
      "M-87 61Q-74 -44 -12 -48Q60 -49 85 61Z",
      grad(-47, 60, "#ffd872", "#ca7841", "#754144"),
      ink,
      3,
    );
    path(
      "M-42 61Q-48 -20 -6 -20Q43 -22 42 61Z",
      grad(-20, 62, "#211430", "#643338"),
      "#efab65",
      5,
    );
    oval(-3, 61, 51, 6, "#995236");
  }
  function wind() {
    for (let i = 0; i < 3; i++)
      at(
        20 + wave(1.8, i) * 12 - 48 * hop,
        -53 + i * 29,
        0.85,
        i * 0.05,
        () => {
          path(
            "M76 -6Q41 2 -28 -6C-84 -12 -71 28 -50 16Q-42 9 -49 6",
            null,
            "#fffddfcf",
            4,
          );
          leaf(-16, 0, 0.46, 1.28 + wave(3, i));
        },
      );
  }
  function face(x: number, y: number, s: number, wink = false) {
    at(x, y, s, 0.11 * wave(2), () => {
      oval(
        0,
        0,
        40,
        40,
        grad(-40, 40, "#fff599", "#ffbf30", "#f58b26"),
        ink,
        3,
      );
      oval(-15, -8, 4, 8, ink);
      if (wink) path("M9 -14L19 -8 9 -4", null, ink, 4);
      else oval(15, -9, 6, 9, ink);
      path("M-18 7Q0 14 19 5Q2 41 -18 7", ink);
      oval(2, 17, 9, 5, "#f46b70");
      if (!wink) oval(5, 21, 8, 10, "#f46b70");
    });
  }
  function mouse(x: number, y: number, s: number, bunny = false) {
    at(x, y, s, 0.06 * wave(2), () => {
      path("M15 27Q52 44 39 15", null, ink, 4);
      oval(0, 17, 19, 24, "#b87852", ink);
      oval(0, 20, 11, 16, "#ffe2a1");
      for (const side of [-1, 1]) {
        oval(side * 17, -28, 11, bunny ? 24 : 11, "#e49765", ink);
        oval(side * 17, -28, 6, bunny ? 18 : 6, "#ed6f79");
      }
      oval(0, -10, 26, 24, grad(-35, 14, "#ffc276", "#b57544"), ink);
      oval(0, -2, 16, 11, cream);
      for (const side of [-1, 1]) oval(side * 10, -12, 3, 5, ink);
      oval(0, -5, 4, 3, ink);
      path("M-6 2Q0 8 6 2", null, ink, 2);
    });
  }
  function bird(x: number, y: number, s: number) {
    at(x, y, s, 0.09 * wave(2), () => {
      path("M12 0L51 -14 38 7 51 18 2 17", skyBlue(), ink);
      oval(0, 0, 32, 22, skyBlue(), ink);
      oval(-12, 6, 19, 13, cream);
      oval(-17, -9, 4, 5, ink);
      path("M-29 -6L-46 0 -31 5Z", gold, ink);
      at(4, -3, 1, wave(8) * 0.6, () =>
        path("M0 8Q-15 -25 31 -43Q39 -7 0 8", skyBlue(), ink),
      );
    });
  }
  function skyBlue() {
    return grad(-25, 22, "#ceffff", "#3abce4", "#4243a0");
  }
  function feather(x: number, y: number, a: number) {
    at(x, y, 1, a, () => {
      path(
        "M0 0Q-40 -29 -17 -70L-7 -61 -14 -78 6 -104Q31 -76 24 -53L13 -47 23 -47Q20 -18 0 0",
        grad(-105, 0, cream, red, "#8f58f2", "#42e1e4"),
        ink,
      );
      path("M5 -95L0 22", null, cream, 3);
    });
  }
  function pillow() {
    at(0, 28 - 23 * hop, 1, 0.11 * wave(1.7), () => {
      path(
        "M-63 -32Q-55 2 -64 30Q-18 22 63 32Q53 5 62 -31Q-2 -20 -63 -32",
        grad(-31, 32, "#fff9c9", "#b1a1fb", "#7e4da3"),
        ink,
        3,
      );
      path("M-55 19Q0 16 53 22", null, cream);
      star(0, -3, 10);
    });
  }
  function night() {
    glow(0, -17, 92, "#433186e0");
    path(
      "M8 -72C-69 -52 -55 46 27 25Q55 13 54 -11C-6 17 -16 -49 8 -72",
      grad(-71, 28, cream, gold),
      ink,
    );
    for (let j = 0; j < 7; j++)
      star(30 + 38 * Math.cos(j), -25 + 44 * Math.sin(j), 4 + wave(2, j) * 3);
  }
  function pond() {
    oval(0, 45, 82, 20, grad(25, 65, "#41dacc", "#148aa7"), "#ffea88");
    for (let j = 0; j < 3; j++) {
      const r = (t * 0.41 + j / 3) % 1;
      oval(0, 43, 65 * r, 16 * r, null, "#ffffee99", 2);
    }
  }
  function sand() {
    for (let j = 0; j < 20; j++) {
      const u = (t * 0.49 + j * 0.13) % 1;
      oval(
        (j % 2 ? 1 : -1) * 77 * u,
        54 - 4 * u * (1 - u) * (33 + (j % 5) * 11),
        2 + (j % 3),
        2 + (j % 2),
        gold,
        ink,
        1,
      );
    }
  }
  function bug(x: number, y: number, s: number) {
    at(x, y, s, 0.12 * wave(3), () => {
      path(
        "M-14 -7L-29 -25M-12 -9L-8 -30M-3 -3L-9 12M4 -2L19 13",
        null,
        ink,
        3,
      );
      oval(0, 0, 20, 12, "#88d933", ink);
      oval(-13, -6, 9, 9, "#d1fc58", ink);
      oval(-16, -8, 3, 4, ink);
      path("M5 8L12 -14 29 11", null, ink, 3);
    });
  }
  function sun() {
    glow(0, -32, 73);
    oval(0, -32, 27, 27, grad(-60, -3, cream, gold), cream);
    for (let j = 0; j < 11; j++)
      at(0, -32, 1, t * 0.29 + (j * tau) / 11, () =>
        path("M0 -37V-51", null, cream, 4),
      );
  }
  function trail() {
    hill(11, 44, 0.94);
    path(
      "M-52 67C-27 21 86 55 18 7Q101 43 12 41 -5 68",
      grad(9, 65, cream, "#ee9146"),
      "#984734",
    );
  }
  function rings(x: number, y: number) {
    for (let j = 0; j < 3; j++) {
      const r = 31 + 11 * wave(1.15, j * 0.34) + 9 * j;
      oval(x, y, r, r, null, "#fffabcab", 3);
    }
  }
  return {
    at,
    grad,
    path,
    oval,
    glow,
    star,
    magic,
    heart,
    leaf,
    flower,
    grass,
    steam,
    cup,
    fruit,
    water,
    paw,
    notes,
    rock,
    hill,
    flag,
    home,
    wind,
    face,
    mouse,
    bird,
    skyBlue,
    feather,
    pillow,
    night,
    pond,
    sand,
    bug,
    sun,
    trail,
    rings,
    lift,
    travel,
    hop,
    wave,
    ink,
    cream,
    gold,
    red,
  };
}

export function paintSmall(
  c: CanvasRenderingContext2D,
  id: string,
  index: number,
  t: number,
  p: number,
) {
  const {
    at,
    grad,
    path,
    oval,
    glow,
    star,
    magic,
    heart,
    leaf,
    flower,
    grass,
    steam,
    cup,
    fruit,
    water,
    paw,
    notes,
    rock,
    hill,
    flag,
    home,
    wind,
    face,
    mouse,
    bird,
    skyBlue,
    feather,
    pillow,
    night,
    pond,
    sand,
    bug,
    sun,
    trail,
    rings,
    lift,
    travel,
    hop,
    wave,
    ink,
    cream,
    gold,
    red,
  } = meadowTools(c, t, p);
  function glint() {
    switch (index) {
      case 0:
        path(
          "M53 -90L82 -89 -28 42 -87 35Z",
          grad(-90, 38, "#ffffff00", "#fff2bda6"),
        );
        magic(-29 + 89 * travel - 72 * hop, 8 + lift - 57 * travel + 21 * hop);
        break;
      case 1:
        cup(false);
        break;
      case 2:
        path(
          "M-73 58V-45Q-73 -81 0 -81Q73 -81 73 -45V58Z",
          grad(-81, 59, "#266ab8", "#fbecaf"),
          ink,
          9,
        );
        oval(27, -35, 16, 16, gold);
        path("M-73 39L-25 -29 23 24 48 -8 73 37V55H-73Z", "#438877");
        path("M-46 0L-25 -29 -4 -6 -21 -12 -32 -6Z", cream);
        path("M0 -79V55M-74 -9H74M-80 55H80", null, "#7f3b2e", 8);
        for (const s of [-1, 1])
          at(s * 63, -14, 1, s * 0.29 * travel, () =>
            path("M-14 -56H14L3 15 13 61H-14L-5 15Z", red, ink),
          );
        break;
      case 3:
        notes(-45, -8);
        path("M-54 21Q-18 -9 12 23T80 21", null, cream, 4);
        break;
      case 4:
        grass();
        at(0, 59, 1 - 0.42 * travel, -0.18 * hop + wave(1.22) * 0.08, () => {
          path("M0 0Q-16 -44 0 -85", null, "#387341", 7);
          leaf(-6, -19, 0.9, -1.2);
          leaf(-2, -30, 0.97, 0.85);
          flower(0, -89, 1.66, t * 0.29);
        });
        break;
      case 5:
        paw(-36 + 42 * wave(2.5), 12 + lift, 2.1, -0.38, cream);
        heart(30, -43, 0.79);
        break;
      case 6:
        sun();
        magic(wave(2.5) * 60, 36 + lift);
        break;
      case 7:
        rock();
        steam(0, 5);
        break;
      case 8:
        mouse(55 - 94 * ease(p) + lift, 11 - 7 * Math.abs(wave(5)), 1.18, true);
        paw(49, -27, 1, wave(6) * 0.6);
        break;
      case 9:
        hill();
        flag(-8, 26 - travel * 52, 1.24);
        star(28, -62, 5 + lift);
        break;
      case 10:
        home();
        wind();
        break;
      case 11:
        feather(-53 + 13 * wave(5), 25, 0.9 + 0.2 * wave(5));
        for (let j = 0; j < 3; j++)
          star(18 + j * 22, -59 + lift + j * 8, 6 + wave(4, j) * 3);
        break;
      case 12:
        fruit(-12 - 23 * hop, 6 - 30 * hop, 1.37, "#f42056");
        fruit(38, 33, 0.98, "#ab42a9");
        break;
      case 13:
        hill(0, 63, 0.86);
        grass();
        flower(-24, 17, 1, lift * 0.05);
        flower(30, 28, 0.8);
        break;
      case 14:
        hill();
        at(0, 14 + travel * 26, 1, -0.11 + lift * 0.02, () => {
          for (let j = -3; j <= 3; j++)
            at(0, 13, 1, j * 0.35, () =>
              oval(
                0,
                -32,
                13,
                38,
                grad(-70, 4, cream, "#f98987", "#763056"),
                ink,
                1.5,
              ),
            );
          oval(0, 11, 45, 11, "#ef6c79", ink);
          oval(0, 5, 21, 21, grad(-16, 25, cream, "#e3cefa", "#a576ad"), ink);
          star(-7, -3, 6 + lift);
        });
        break;
      case 15:
        grass();
        bug(0, 15 - 11 * Math.abs(wave(4)), 1.64);
        notes(-41, -29);
        break;
      case 16:
        leaf(-10, 52, 1.6, 0.59 + wave(1.4) * 0.1);
        for (let j = 0; j < 3; j++)
          water(-44 + 33 * j, -67 + 97 * cycle(t * 0.54 + j * 0.38), 0.9);
        break;
      case 17:
        bird(4 + 65 * travel, -38 + lift, 0.98);
        at(-36 + 65 * travel, 7 + lift, 1, 0.14 * wave(2), () => {
          path("M-36 -23H36V23H-36Z", cream, ink);
          path("M-36 -23L0 6 36 -23", null, ink);
          heart(0, 1, 0.32);
        });
        break;
      case 18:
        at(41 * travel, -8 + lift * 3, 1, 0.21 * wave(1.3), () => {
          for (const s of [-1, 1]) {
            c.save();
            c.scale(s * (0.75 + 0.23 * wave(5)), 1);
            path(
              "M0 9C33 93 98 32 56 4C117 -50 53 -103 0 -7",
              grad(-65, 58, "#52fffc", "#7867ff", "#ff4588", gold),
              ink,
              5,
            );
            oval(46, -26, 20, 20, ink, gold);
            oval(46, -26, 9, 9, "#57efee");
            oval(41, 25, 11, 11, cream, ink);
            path("M0 -19L19 -40", null, ink, 3);
            c.restore();
          }
          oval(0, 0, 6, 30, ink);
        });
        break;
      case 19:
        sun();
        grass();
        star(-45, -13, 7 + lift);
        break;
      case 20:
        for (let j = 0; j < 7; j++) {
          const a = (j * tau) / 7 + 0.22 * t;
          water(
            Math.cos(a) * (48 + 26 * hop),
            -8 + Math.sin(a) * (44 + 17 * hop),
            0.78,
          );
        }
        paw(0, 0, 1.35, 0.2, gold);
        break;
      case 21:
        sun();
        pillow();
        break;
      case 22:
        path("M-44 4L-37 46Q0 68 37 46L44 4", red, ink, 4);
        path("M-40 9L-23 45 0 16 24 45 41 8", null, gold, 5);
        oval(0, 2, 46, 16, cream, ink, 4);
        for (const s of [-1, 1])
          at(s * 11, -10 - Math.abs(wave(5, s)) * 22, 1, s * 0.84, () => {
            path("M0 0V-52", null, ink, 6);
            oval(0, 0, 8, 8, gold, ink);
          });
        break;
      case 23:
        home();
        at(22 + 37 * wave(3), 9, 1, wave(3) * 0.51, () => {
          path("M0 0V-68", null, "#8d4a2d", 8);
          path("M-13 0H13L32 46H-32Z", gold, ink);
          path("M-15 39L-8 22M0 42V20M14 39L7 22", null, "#ac4f2c");
        });
        star(-43, 41, 9 + lift);
        break;
      case 24:
        home();
        at(37, -34 + lift, 1 + hop * 0.24, 0.34 * wave(2), () => {
          oval(0, 0, 27, 27, "#bcf5fbad", ink, 7);
          oval(0, 0, 26, 26, null, gold, 4);
          path("M18 21L42 52", null, ink, 10);
          star(-8, -9, 10);
        });
        break;
      case 25:
        for (const s of [-1, 1])
          paw(s * (31 + 28 * travel), 10 + lift, 1.57, -s * 0.44, "#ffc673");
        heart(0, -40, 0.95);
        break;
      case 26:
        paw(0, 38, 1.5, -0.35);
        leaf(
          -6 + wave(1.7) * 11,
          13 - travel * 64 + lift,
          1.27,
          hop * 2 + 0.48,
          gold,
        );
        break;
      case 27:
        night();
        hill();
        break;
      case 28:
        face(0, lift, 1.24);
        break;
      case 29:
        fruit(0, 17 - 49 * travel, 1.11, gold, true);
        hill();
        break;
      case 30:
        oval(0, 53, 58, 8, "#a14b3677");
        paw(0, 19 - Math.abs(wave(3)) * 67, 1.75, 0.22, cream);
        sand();
        break;
      case 31:
        at(22 * wave(0.63), -26 + lift, 1, 0, () => {
          for (const [x, y, r] of [
            [-38, 5, 24],
            [0, 0, 34],
            [32, 3, 23],
            [19, -22, 27],
            [9, -52, 12],
            [30, -55, 13],
          ])
            oval(x, y, r, r, "#fff8df");
          for (const s of [-1, 1]) oval(19 + s * 10, -27, 3, 4, ink);
          oval(19, -17, 5, 4, ink);
        });
        break;
      case 32:
        paw(-29, -25 + lift * 3 + 12 * hop, 1.65, -0.53, cream);
        heart(30, 15, 1);
        break;
      case 33:
        feather(-26, 30 + lift, 0.46 + 0.11 * wave(2));
        magic(39, -38);
        break;
      case 34:
        oval(0, 11, 60, 15, ink);
        for (let j = 0; j < 3; j++)
          fruit((j - 1) * 32, j % 2 ? -18 : 0, 0.74, [red, gold, "#8bd341"][j]);
        path("M-61 7Q0 34 61 7Q54 54 0 56Q-54 56 -61 7", skyBlue(), ink, 4);
        paw(0, 36, 0.72, 0, cream);
        break;
      case 35:
        hill(-37, 66, 0.66);
        hill(23, 39, 0.82);
        flag(28, 6, 0.83);
        paw(5 - 60 * travel, 26 - 43 * hop, 0.7, 0.81);
        break;
      case 36:
        home();
        at(0, 4, 0.85, 0.18 * wave(2.3), () => {
          path("M0 -57V-90", null, ink, 4);
          path(
            "M-27 -30H27L20 26H-20Z",
            grad(-30, 26, "#ff7b32", cream, gold),
            ink,
            4,
          );
          path("M-32 -30L0 -61 32 -30ZM-24 26H24L31 35H-31Z", red, ink);
          glow(0, -1, 18 + 57 * ease(p) + lift);
          star(0, 0, 13 + lift);
        });
        break;
      case 37:
        for (let j = 0; j < 6; j++) {
          const a = t + (j * tau) / 6;
          paw(Math.cos(a) * 62, 17 + 33 * Math.sin(a), 0.73, a + 1.6);
        }
        sand();
        break;
      case 38:
        rings(0, -11);
        leaf(-19, 18, 1.42, 0.51 + 0.09 * wave(1));
        break;
      case 39:
        magic(0, -25);
        paw(0, 31, 1.44, 0.09 * wave(2), gold);
        break;
      case 40:
        grass();
        pillow();
        leaf(0, 25, 0.75, 0.73);
        break;
      case 41:
        night();
        face(-12, 23, 0.81, true);
        break;
    }
  }
  function warmth() {
    switch (index) {
      case 0:
        home();
        at(0, -38 + lift, 1 + 0.07 * hop, 0, () => {
          path(
            "M-52 -7Q-52 -35 -3 -35Q51 -35 51 -6Q51 19 -3 19L-39 34 -30 16Q-52 10 -52 -7",
            cream,
            ink,
          );
          for (let j = 0; j < 3; j++)
            oval(-21 + j * 21, -7 + wave(5, j) * 4, 6, 6, ink);
        });
        break;
      case 1:
        hill();
        at(0, -15 + lift, 1, -0.12 + wave(1) * 0.12, () => {
          path(
            "M-39 -22L-16 -5 0 -35 17 -4 39 -22 27 23H-27Z",
            grad(-36, 23, cream, gold, "#d0781b"),
            ink,
            3,
          );
          oval(0, 7, 9, 10, red, ink);
          star(-3, 4, 4);
          for (const s of [-1, 1]) oval(s * 37, -22, 5, 5, cream, ink);
          star(0, -35, 9);
        });
        break;
      case 2:
        paw(-15, 47, 1.32, -0.1);
        fruit(-17, 5 - 45 * travel, 1.5, red);
        star(29, -55, 8 + lift);
        break;
      case 3:
        oval(0, 50, 53, 13, ink);
        at(3, 14 + lift * 3, 1, 0.42 + wave(3) * 0.51, () => {
          path("M0 10V-60", null, ink, 8);
          path("M-17 -75H17Q21 -51 0 -51Q-20 -51 -17 -75Z", null, red, 6);
          path("M-20 1H20L31 36Q0 49 -31 36Z", skyBlue(), ink, 3);
        });
        sand();
        break;
      case 4:
        oval(-5, 57, 79, 10, "#63273c77");
        at(11, 54, 1, 0.11 + 0.05 * wave(1.7), () => {
          path("M0 0V-101", null, ink, 7);
          path(
            "M-73 -55Q0 -148 73 -55Q41 -64 25 -50Q0 -67 -26 -51Q-50 -65 -73 -55",
            red,
            ink,
            3,
          );
          path("M-26 -51Q-24 -77 0 -101Q25 -78 25 -50Q0 -65 -26 -51", cream);
        });
        grass();
        break;
      case 5:
        rock();
        rock(-5, 4, 0.74);
        rock(-2, -24, 0.49);
        flag(-7, -36, 0.61);
        break;
      case 6:
        mouse(-28, 12 + lift, 1.14);
        heart(27, -37, 0.8);
        break;
      case 7:
        trail();
        at(-36, 17, 1, 0.06 * wave(1), () => {
          path("M0 30V-77", null, ink, 7);
          path("M-16 -71H51L72 -56 51 -41H-16Z", gold, ink);
          path("M-39 -32H31V-5H-39L-55 -17Z", red, ink);
          star(36, -57, 8);
        });
        break;
      case 8:
        home();
        grass();
        for (let i = 0; i < 7; i++) {
          const a = (i / 6) * Math.PI;
          flower(
            -53 * Math.cos(a),
            30 - 63 * Math.sin(a),
            0.8 * ease(p * 3 - i * 0.24),
            a + t * 0.25,
          );
        }
        break;
      case 9:
        hill();
        for (let j = 0; j < 4; j++)
          at(
            -63 + j * 37 + 12 * wave(0.84),
            17 - 24 * Math.sin(j) + wave(7, j),
            0.78,
            0.13 * wave(3, j),
            () => {
              for (let i = -1; i <= 1; i++) {
                path(`M${i * 7} 0l${4 * wave(8, i)} 10`, null, ink, 2.4);
                oval(i * 9, 0, i === 1 ? 8 : 6, 7, ink);
              }
              path("M-9 -4L-15 -13M-10 -4L-7 -16", null, ink, 2);
              oval(-12, -1, 1.8, 2, cream);
              if (j === 2) leaf(0, -1, 0.77, 0.41);
            },
          );
        break;
      case 10:
        pond();
        at(0, 43, 0.77, 0, () => {
          c.scale(1, -0.41);
          face(0, 1, 1);
        });
        star(-47, 30, 6 + lift);
        break;
      case 11:
        sun();
        pillow();
        for (let i = 0; i < 3; i++)
          at(42 + i * 9, -11 - i * 26 + lift, 1 - 0.13 * i, 0.11, () =>
            path("M-9 -8H9L-9 10H9", null, ink, 4),
          );
        break;
      case 12:
        at(0, 14 - 43 * hop, 1, -0.32 + lift * 0.02, () => {
          path(
            "M-74 0L-13 9 23 0 74 9M-2 4L-25 -22  -47 -25M31 0L46 -22",
            null,
            ink,
            11,
          );
          path(
            "M-74 0L-13 9 23 0 74 9M-2 4L-25 -22  -47 -25M31 0L46 -22",
            null,
            "#bd7138",
            6,
          );
          leaf(44, -19, 0.7, 0.64);
          leaf(-43, -26, 0.6, -1.15);
        });
        paw(34, 32 - 43 * hop, 1, 0.34);
        break;
      case 13:
        oval(0, 29, 81, 33, "#fdc270", "#be7537");
        c.beginPath();
        for (let i = 0; i < 114 * p; i++) {
          const a = i * 0.14;
          c.lineTo(i * 0.59 * Math.cos(a), 28 + i * 0.23 * Math.sin(a));
        }
        c.strokeStyle = "#ac5630";
        c.lineWidth = 4;
        c.stroke();
        feather(
          67 * p * Math.cos(16 * p),
          25 + 26 * p * Math.sin(16 * p),
          0.52 + 0.08 * wave(2),
        );
        break;
      case 14:
        for (let j = 0; j < 3; j++)
          at(
            53 - j * 55 + 14 * wave(1.9, j),
            j * 27 - 44 + wave(6, j) * 4,
            0.65 + 0.12 * j,
            0,
            () => {
              for (const s of [-1, 1]) {
                at(s * 18, 10, 1, 0.61 * wave(9, j + s), () =>
                  path("M0 0L4 22 -6 33", null, ink, 4),
                );
              }
              oval(0, 4, 26, 13, "#d8863b", ink);
              oval(2, 10, 19, 6, cream);
              path("M-17 2L-30 -22", null, "#a3552a", 11);
              oval(-32, -22, 13, 8, "#db9037", ink);
              path(
                "M-30 -26Q-11 -41 -22 -55M-38 -26Q-23 -37 -30 -54",
                null,
                ink,
                3,
              );
              oval(-35, -24, 2.2, 2.5, ink);
            },
          );
        break;
      case 15:
        flag(47, 44, 1.17);
        mouse(-38 + 51 * ease(p), 19 - Math.abs(wave(5)) * 26, 0.86, true);
        sand();
        break;
      case 16:
        trail();
        hill(43 + 38 * ease(p), 69, 0.91);
        magic(16, 0);
        break;
      case 17:
        for (const s of [-1, 1])
          fruit(s * (28 + 19 * hop), 7 + lift, 0.98, gold, true);
        heart(0, -47, 0.63);
        break;
      case 18:
        cup(true);
        break;
      case 19:
        rock();
        rings(-1, -30);
        leaf(0, -12, 0.87, 0.53);
        break;
      case 20:
        paw(-19, -8 + wave(6) * 13, 1.76, -0.28, cream);
        for (let i = 0; i < 3; i++)
          at(14, 3, 1, 0.42 + i, () => path("M0 -21V-43", null, cream, 5));
        break;
      case 21:
        sun();
        hill();
        for (let i = 0; i < 7; i++)
          oval(
            (i % 2 ? 1 : -1) * (12 + 58 * ease(p)) + wave(1, i) * 7,
            21 - i * 13,
            37,
            8,
            `rgba(255,251,238,${0.23 + 0.6 * travel})`,
          );
        break;
      case 22:
        for (let j = 0; j < 5; j++)
          star(-57 + 28 * j, -16 + 31 * wave(3, j), 9 + 2 * wave(3, j), t + j);
        face(0, 15 - 27 * Math.abs(wave(4)), 0.84);
        break;
      case 23:
        home();
        at(36, 20, 1, 0, () => {
          c.scale(Math.max(0.02, ease(p * 1.6)), 1);
          path(
            "M-75 41V-8Q-76 -43 -38 -43Q-1 -43 0 -8V41Z",
            grad(-38, 42, "#c9693a", "#6d2d30"),
            ink,
          );
          path("M-51 -31V37M-26 -31V37", null, ink, 2);
          oval(-58, 7, 6, 6, gold, ink);
        });
        bug(-9 - 53 * ease(p), 49 + lift, 0.74);
        break;
      case 24:
        bird(8, -5 + lift * 3, 1.09);
        notes(-53, -32);
        break;
      case 25:
        home();
        for (let j = 0; j < 2; j++) {
          const y = 55 - j * 42;
          path(`M-62 ${y}h124`, null, ink, 8);
          for (let i = -1; i <= 1; i++)
            fruit(
              i * 35 + 17 * travel * wave(0, i + j),
              y - 17,
              0.58,
              [red, gold, "#89c747"][j + i + 1] || "#bf5aca",
              j === 1,
            );
        }
        break;
      case 26:
        fruit(0, 9, 1.59, "#de398b");
        for (let i = -2; i <= 2; i++)
          leaf(i * 4, -23, 0.68, i * 0.52 + wave(2) * 0.07);
        for (let i = 0; i < 6; i++)
          oval(-20 + (i % 3) * 20, 3 + Math.floor(i / 3) * 18, 3, 4, cream);
        break;
      case 27:
        night();
        pillow();
        grass();
        break;
      case 28:
        at(0, 14 + 18 * travel, 0.96, -0.24 + 0.09 * wave(2), () => {
          for (const s of [-1, 1]) {
            oval(24 * s, -45, 15, 15, "#c17940", ink);
            oval(s * 22, 29, 16, 14, "#d99252", ink);
          }
          oval(0, 7, 27, 34, "#c17940", ink);
          oval(0, -23, 34, 29, grad(-51, 4, "#ffe29e", "#b96739"), ink);
          oval(0, -14, 14, 10, cream);
          oval(0, -17, 6, 4, ink);
          for (const s of [-1, 1]) oval(13 * s, -29, 4, 5, ink);
          heart(0, 18, 0.54);
        });
        star(38, -42, 7 + lift);
        break;
      case 29:
        mouse(-41 + 61 * travel, 13, 1.12, true);
        heart(25, -39, 0.83);
        flower(25, 34, 0.97, t * 0.34);
        break;
      case 30:
        hill();
        at(1, 37, 0.54 + 0.66 * ease(p), wave(1.4) * 0.11, () => {
          path("M0 0V-29", null, "#297534", 6);
          leaf(0, -24, 0.8, -0.81);
          leaf(0, -25, 0.92, 0.78);
        });
        water(22, -82 + 48 * cycle(t * 0.74), 0.68);
        break;
      case 31:
        hill();
        sun();
        steam(-1, 23);
        break;
      case 32:
        home();
        path("M0 -42V-11", null, ink, 3);
        leaf(0, -12, 1.27, Math.PI + 0.21 * wave(2), gold);
        star(6, 15, 7 + lift);
        break;
      case 33:
        mouse(42 * wave(1.65), 15 + 14 * wave(3.3), 0.97, true);
        wind();
        break;
      case 34:
        home();
        at(0, 17, 0.88, 0.08 * wave(1.7), () => {
          path(
            "M-68 -29Q-35 -49 0 -25Q35 -49 68 -29V35Q34 16 0 42Q-35 16 -68 35Z",
            grad(-39, 38, cream, "#f1bc72"),
            ink,
            4,
          );
          path(
            "M0 -25V41M-54 -12L-14 -7M-54 1L-14 6M16 -8L55 -13M16 5L55 0",
            null,
            "#ab603a",
            3,
          );
        });
        star(10, -39, 12 + lift);
        break;
      case 35:
        for (let j = 0; j < 5; j++)
          paw(
            -45 + j * 23 + 10 * (j % 2),
            43 - j * 20,
            ease(p * 3 - j * 0.41) * 0.76,
            0.7,
          );
        star(44, -65, 7 + lift);
        break;
      case 36:
        home();
        at(0, -38 - 36 * travel, 1, 0, () => {
          path("M-78 20L0 -29 78 20V35L0 -9 -78 35Z", red, ink, 4);
          for (let i = -3; i <= 3; i++)
            path(`M${i * 19} ${Math.abs(i) * 11 - 24}v12`, null, gold, 3);
        });
        star(0, -69, 9 + lift);
        break;
      case 37:
        sun();
        heart(0, 18, 1.42);
        break;
      case 38:
        grass();
        at(0, 8, 1, p * tau, () => {
          face(0, 0, 0.91);
          paw(43, -15, 0.82, 0.4);
        });
        break;
      case 39:
        pond();
        at(43, 38, 0.68 + 0.23 * ease(p), -0.13, () => {
          path("M0 0Q-26 -38 0 -82", null, "#82402c", 14);
          for (let j = -3; j <= 3; j++)
            leaf(0, -82, 0.93, j * 0.77 + 0.13 * wave(2, j));
        });
        flower(-52, 21, 0.78);
        star(-14, 28, 8 + lift);
        break;
      case 40:
        glow(0, -20, 89, "#202a78ed");
        for (let i = 0; i < 21; i++) {
          const a = i * 2.39 + t * 0.11;
          star(
            Math.cos(a) * Math.sqrt(i) * 17,
            -15 + Math.sin(a) * Math.sqrt(i) * 14,
            4 + wave(2.4, i) * 2.8,
          );
        }
        at(59 - 125 * p, -79 + 119 * p, 1, 0.86, () => {
          path("M0 0L0 -54", null, cream, 2);
          star(0, 0, 8 + lift);
        });
        break;
      case 41:
        path(
          "M-53 8V-22Q0 -64 53 -22V8Z",
          grad(-52, 11, "#944c32", "#492431"),
          ink,
          5,
        );
        oval(0, 11, 53, 13, ink, gold, 3);
        at(0, -49 + 63 * ease(p), 0.52, 0.23, () => {
          rock(0, 0, 1);
          glow(0, 0, 66);
        });
        path(
          "M-53 10Q0 26 53 10V55Q0 69 -53 55Z",
          grad(10, 62, "#e68c48", "#823728"),
          ink,
          4,
        );
        path("M-40 14V54M40 14V54", null, gold, 8);
        oval(0, 31, 11, 13, gold, ink);
        oval(0, 31, 3, 5, ink);
        star(-31, -22 + lift, 8);
        break;
    }
  }
  at(248, 135, 1 - 0.13 * travel, 0, id === "glint" ? glint : warmth);
  if (
    (id === "glint"
      ? [2, 14, 24, 29, 34, 35]
      : [5, 7, 10, 12, 16, 25, 26, 32, 35, 36, 41]
    ).includes(index)
  ) {
    const radius = 4 + 2 * wave(2.6, index);
    for (let i = 0; i < 3; i++)
      star(
        201 + i * 45 + wave(1.7, i) * 7,
        123 + wave(1.4, i + index) * 32,
        radius,
        i + t * 0.25,
      );
  }
}
