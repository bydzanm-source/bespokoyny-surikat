type Paint = string | CanvasGradient | CanvasPattern;
// Portraits use a shared articulated face. Each mentor has a costume, a tool and its own trail.
const looks: Record<string, string[]> = {
  sleepy: ["#181747", "#7462cc", "#75b2ff", "☾"],
  gardener: ["#103f46", "#8abb47", "#5ae2a0", "✿"],
  student: ["#172c61", "#4298cb", "#f9ad46", "✦"],
  chef: ["#5e2233", "#ff9948", "#ef5852", "♥"],
  detective: ["#291a4a", "#428ca0", "#e9984f", "?"],
  surfer: ["#06436d", "#24c9d4", "#ff6857", "☀"],
  samurai: ["#391c49", "#f46e75", "#ac4463", "✿"],
  astronaut: ["#080e43", "#5e4ad1", "#87d4ff", "✧"],
  knight: ["#11194a", "#6279cc", "#7fc6fb", "♜"],
  artist: ["#521757", "#e566ae", "#f86786", "✦"],
  alchemist: ["#241248", "#913de0", "#8e78fc", "✧"],
  explorer: ["#103947", "#47aa7c", "#ec9746", "✦"],
  zombie: ["#172036", "#52904d", "#6dc87b", "✧"],
  professor: ["#082d42", "#14a291", "#ffbc37", "⬡"],
  ninja: ["#131538", "#7245bb", "#ff5360", "✦"],
  "small-pauses": ["#1c3559", "#509dd7", "#99d3ff", "❄"],
  "kind-habits": ["#4c1e49", "#d68a45", "#f4bc62", "✧"],
  "spot-the-good": ["#3c2165", "#bd67cc", "#fb83a1", "♥"],
};
const tau = Math.PI * 2;
const clamp = (t: number) => Math.min(1, Math.max(0, t));
const ease = (t: number) => clamp(t) ** 2 * (3 - 2 * clamp(t));

export function paintCourse(
  canvas: HTMLCanvasElement,
  id: string,
  level: number,
  time = 0,
  upgrade = 0,
) {
  const c = canvas.getContext("2d")!;
  c.setTransform(canvas.width / 360, 0, 0, canvas.height / 280, 0, 0);
  c.lineCap = c.lineJoin = "round";
  const [ink, sky, cloth, sigil] = looks[id];
  const line = "#351b32",
    cream = "#fff0bd",
    gold = "#ffcf63";
  const stage = (n: number) => ease(level + 1 - n);
  const flash = Math.sin(Math.PI * upgrade);
  const wave = (rate: number, i = 0) => Math.sin(time * rate + i);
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
  function grad(y: number, h: number, ...colors: string[]) {
    const g = c.createLinearGradient(0, y, 0, y + h);
    colors.forEach((v: string, i: number) =>
      g.addColorStop(i / (colors.length - 1), v),
    );
    return g;
  }
  function draw(
    shape: Path2D,
    fill: Paint | null = null,
    stroke: Paint | null = null,
    width: number,
  ) {
    if (fill) {
      c.fillStyle = fill;
      c.fill(shape);
    }
    if (stroke) {
      c.strokeStyle = stroke;
      c.lineWidth = width;
      c.stroke(shape);
    }
  }
  function path(
    d: string,
    fill: Paint | null = null,
    stroke: Paint | null = null,
    width = 3,
  ) {
    draw(new Path2D(d), fill, stroke, width);
  }
  function oval(
    x: number,
    y: number,
    w: number,
    h: number,
    fill: Paint | null = null,
    stroke: Paint | null = null,
    width = 3,
  ) {
    const p = new Path2D();
    p.ellipse(x, y, w, h, 0, 0, tau);
    draw(p, fill, stroke, width);
  }
  function glow(x: number, y: number, r: number, color: string) {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, color.slice(0, 7) + "00");
    oval(x, y, r, r, g);
  }
  function sparkle(x: number, y: number, r: number, a = 0) {
    at(x, y, r, a, () =>
      path(
        "M0 -1.6 Q.12 -.1 1 0 Q.1 .12 0 1.6 Q-.1 .1 -1 0 Q-.12 -.1 0 -1.6",
        cream,
      ),
    );
  }
  function leaf(x: number, y: number, s: number, a: number, color: string) {
    at(x, y, s, a, () => {
      path("M0 0Q-30 -22 0 -57Q27 -25 0 0", color, ink, 2);
      path("M0 0L-1 -46", null, "#ffffb492", 2);
    });
  }
  function flower(x: number, y: number, s: number, a: number) {
    at(x, y, s, a, () => {
      for (let j = 0; j < 6; j++)
        at(0, 0, 1, (j * tau) / 6, () =>
          oval(0, -10, 6, 10, j % 2 ? "#ff9896" : "#ffe1cf"),
        );
      oval(0, 0, 6, 6, gold, line, 1);
    });
  }
  function gem(x: number, y: number, r: number, color = cloth) {
    at(x, y, r / 16, 0, () => {
      path(
        "M0 -19L16 -6 11 12 0 19 -11 12 -16 -6Z",
        grad(-18, 37, "#ffffda", gold, "#a95326"),
        line,
        2,
      );
      path(
        "M0 -13L11 -5 7 9 0 13 -7 9 -11 -5Z",
        grad(-13, 26, cream, color, ink),
        line,
        1.3,
      );
      sparkle(-4, -6, 3);
    });
  }
  const metal = grad(-55, 110, "#fff9c7", "#ffbd46", "#90421c", "#ffe890");
  c.fillStyle = grad(0, 280, ink, sky, ink);
  c.fillRect(0, 0, 360, 280);
  glow(158, 130, 178, sky);
  // A new landscape, pin, companion, wreath, astrolabe and crown appear in turn.
  at(284, 75, stage(2), 0, () => {
    glow(0, 0, 100, "#fff7ab99");
    oval(0, 0, 36, 36, grad(-36, 72, "#fffbd9", "#ffbd5b"));
    if (["sleepy", "ninja", "alchemist", "zombie"].includes(id))
      oval(-11, -9, 34, 32, sky);
    if (id === "astronaut")
      at(0, 0, 1, -0.38, () => oval(0, 0, 64, 9, null, cream, 4));
  });
  for (let i = 0; i < 34; i++) {
    const x = (i * 89.7) % 360,
      y = (i * i * 13.9) % 247;
    if (i % 4) oval(x, y, 1.3, 1.3, "#fff5cee6");
    else sparkle(x, y, 3.8 + wave(2, i) * 2.5);
  }
  for (let i = 0; i < 3; i++) {
    const y = 145 + i * 30;
    c.globalAlpha = 0.35 + i * 0.21;
    const dx = wave(0.72, i) * 14;
    if (id === "surfer")
      path(`M0 ${y}q60 -55 120 0t120 0t120 0V280H0`, ink, "#94faff", 4);
    else
      path(
        `M0 ${y}L${45 + dx} ${y - 50}l35 34 85 -43 64 39 85 -58 60 39V280H0Z`,
        ink,
      );
  }
  c.globalAlpha = 1;
  at(160, 148, stage(6), time * 0.16 + upgrade * tau, () => {
    oval(0, 0, 128, 128, null, "#ffdd8fba", 2);
    oval(0, 0, 121, 121, null, "#ffffad83", 1);
    for (let i = 0; i < 32; i++)
      at(0, 0, 1, (i * tau) / 32, () => {
        if (i % 4) path("M0 -127V-119", null, cream, 1.5);
        else gem(0, -125, 7);
      });
  });
  for (const side of [-1, 1])
    at(
      side === 1 ? 10 : 345,
      274,
      stage(5),
      side * (0.21 + wave(0.9) * 0.04),
      () => {
        for (let j = 0; j < 8; j++)
          leaf(
            0,
            -15 * j,
            0.75 - j * 0.035,
            side * (j % 2 ? 0.72 : -0.52),
            j % 2 ? cloth : sky,
          );
        path("M0 0V-116", null, gold, 2);
        for (let j = 0; j < 3; j++)
          flower(0, -33 - j * 37, 0.42, j + time * 0.31);
      },
    );
  if (id === "ninja" || id === "samurai") {
    at(297, 146, 0.92, 0, () => {
      path("M-24 34V-32H24V34 M-15 -38V-63H15V-38", ink);
      for (let j = 0; j < 3; j++)
        at(0, -71 + j * 27, 0.63 + j * 0.24, 0, () => {
          path("M-46 6Q-25 5 0 -19Q25 5 46 6L34 11H-34Z", ink, sky, 1);
          for (let k = -1; k <= 1; k++) oval(k * 9, 17, 2, 4, cream);
        });
    });
  }
  if (["detective", "chef", "student", "artist", "professor"].includes(id)) {
    for (let j = 0; j < 15; j++) {
      const left = j * 26,
        top = 115 + 26 * wave(0, j * 7.7);
      path(`M${left} 280V${top}h23V280`, ink);
      for (let k = 0; k < 4; k++) {
        if ((j + k) % 3)
          oval(
            left + 6 + (k % 2) * 10,
            top + 9 + Math.floor(k / 2) * 14,
            2.4,
            4,
            (j + k) % 2 ? gold : sky,
          );
      }
    }
  }
  const bounce = wave(1.86) * 2.8 - flash * 8;
  const zombie = id === "zombie";
  const fur = grad(
    -66,
    138,
    zombie ? "#cded9d" : "#ffdc82",
    zombie ? "#67c28b" : "#e99946",
    zombie ? "#365f5a" : "#964322",
  );
  const coat = grad(-44, 113, "#ffffe4", cloth, ink);
  at(146, 229 + bounce * 0.6, 1, 0, () => {
    path("M-91 63 Q-82 -49 -45 -56H49Q91 -44 99 63", coat, line, 5);
    path("M-54 -46L0 44 54 -46", ink, line, 4);
    path("M-42 -38L-2 14 38 -38", cream);
    path(
      "M-64 -27L-37 -2 -54 8 -6 56M58 -24L39 -4 52 4 9 57",
      null,
      stage(3) ? gold : cloth,
      4,
    );
    if (id === "surfer")
      for (let j = 0; j < 4; j++) flower(-67 + j * 11, -2 + j * 16, 0.54, j);
    if (id === "knight" || id === "astronaut")
      oval(-60, -11, 28, 21, grad(-33, 46, cream, cloth, ink), line);
    gem(0, 15, stage(3) * (14 + 3 * wave(1.4)));
    path("M-78 44Q-42 61 10 54", null, ink, 8);
  });
  const tilt = 0.046 * wave(1.16, id.length) + flash * 0.09;
  at(146, 132 + bounce, 1, tilt, () => {
    if (id === "astronaut") {
      oval(
        0,
        -4,
        102,
        108,
        grad(-112, 216, cream, "#78b0d0", "#17395b"),
        line,
        5,
      );
      oval(0, -5, 93, 97, "#16335e", cream, 3);
    }
    for (const s of [-1, 1]) {
      oval(s * 73, -11, 23, 27, fur, line, 4);
      oval(s * 75, -11, 14, 17, "#69362d");
      oval(s * 75, -7, 11, 11, "#ab5840");
    }
    path(
      "M-80 17Q-81 -55 -41 -67Q-7 -84 38 -67Q82 -51 81 17L87 29 78 28Q76 58 26 70Q-31 81 -68 51L-84 31 -76 32Z",
      fur,
      line,
      4,
    );
    path(
      "M-74 21Q-63 7 -20 11L0 -23 20 11Q65 10 76 25Q62 69 0 71Q-64 66 -74 21",
      grad(9, 65, "#ffefbf", "#ffd490", "#df854c"),
    );
    const blink = Math.pow(Math.max(0, Math.cos(time * 1.57 + id.length)), 170);
    const gaze = wave(0.94, id.length) * 3 + 2;
    for (const side of [-1, 1])
      at(33 * side, 0, 1, side * 0.12, () => {
        oval(0, 0, 30, 32, grad(-32, 68, "#613023", "#8f462e", "#aa5d30"));
        const shut =
          (1 - blink * 0.97) * (id === "sleepy" ? 1 - 0.96 * flash : 1);
        oval(0, 0, 23, 24 * shut, "#fff4d8", line, 3);
        at(gaze, 0, 1, 0, () => {
          c.scale(1, shut);
          oval(
            0,
            0,
            16,
            22,
            grad(-18, 39, "#331925", "#884527", "#ffb433"),
            line,
            2,
          );
          oval(0, -1, 11, 16, "#1d1220");
          oval(-5, -9, 5.4, 6, "white");
          oval(6, 7, 2.4, 2.4, cream);
        });
        path(
          `M-21 ${-10 * shut}Q-4 ${8 - 43 * shut} 19 ${-14 * shut}`,
          null,
          "#361c21",
          3,
        );
        at(0, -35 + wave(1.9, side) * 2, 1, side * 0.18, () =>
          path("M-17 1Q0 -12 17 2Q1 -5 -17 6", "#532721", line, 2),
        );
      });
    for (const s of [-1, 1]) {
      oval(16 * s, 34, 22, 14, "#ffde9e");
      oval(52 * s, 31, 11, 4, "#e7806266");
      for (let j = 0; j < 3; j++)
        oval(s * (23 + j * 4), 32 + (j % 2) * 4, 1.4, 1.4, "#a56638");
    }
    path("M0 32V45 M-20 41Q0 57 21 40", null, line, 3);
    if (flash > 0.05 && id !== "ninja")
      at(1, 46, flash, 0, () => {
        path("M-14 -1Q0 6 14 -1Q1 23 -14 -1", line);
        oval(0, 7, 6, 2, "#f48076");
      });
    path(
      "M-16 23C-16 13 16 13 16 23Q0 45 -16 23",
      grad(16, 19, "#75423c", "#281623"),
      line,
      2,
    );
    oval(-5, 21, 5, 2, "#f9d4a0");
    path(
      "M-28 -49Q-47 -78 -12 -83L-17 -75Q11 -100 34 -67L16 -70 27 -57Q-2 -72 -28 -49",
      grad(-87, 37, "#a95024", "#552524"),
      line,
      3,
    );
    if (id === "sleepy") {
      path(
        "M-66 -41Q-61 -105 14 -101Q80 -101 88 -40Q57 -68 60 -49Z",
        grad(-103, 65, cream, cloth, ink),
        line,
        4,
      );
      oval(87, -39 + wave(2.5) * 5, 13, 14, cream, line);
      path("M-67 -40Q-5 -58 60 -46L61 -61Q-4 -78 -69 -56Z", cream, line);
      sparkle(-10, -81, 9);
    } else if (id === "chef") {
      path(
        "M-48 -45L-57 -70C-93 -74 -72 -118 -34 -101C-16 -138 20 -128 29 -104C66 -121 90 -77 52 -68L46 -46Z",
        grad(-113, 72, "#fffceb", "#fff7da", "#c49c91"),
        line,
        4,
      );
      path("M-50 -66H48M-31 -66L-38 -86M19 -66L23 -89", null, "#bf9a86", 3);
    } else if (
      ["gardener", "detective", "explorer", "professor"].includes(id)
    ) {
      const straw = id === "gardener";
      const hat =
        id === "professor" ? "#254559" : straw ? "#ffca4f" : "#ae6134";
      oval(0, -57, 94, 17, hat, line, 4);
      path(
        "M-58 -58L-49 -94 Q-28 -108 0 -98Q39 -108 49 -89L57 -58Q0 -48 -58 -58",
        grad(-106, 58, cream, hat, hat),
        line,
        4,
      );
      path(
        "M-54 -71Q0 -61 54 -71L57 -56Q1 -47 -58 -57Z",
        straw ? "#b5453b" : ink,
        line,
        2,
      );
      if (straw) flower(42, -67, 0.88, 0);
      if (id === "detective")
        path(
          "M-35 -98L-40 -69M-14 -99L-14 -67M9 -97V-66M32 -98L37 -69M-51 -84H49",
          null,
          "#48192697",
          3,
        );
    } else if (id === "knight" || id === "samurai") {
      path(
        "M-79 -12Q-86 -104 0 -94Q77 -99 81 -13L55 -45 0 -37 -50 -46Z",
        grad(-94, 66, cream, cloth, ink),
        line,
        4,
      );
      path(
        "M-67 -101Q0 -17 67 -101Q48 -43 0 -36Q-47 -44 -67 -101",
        metal,
        line,
      );
      gem(0, -56, 16);
    } else if (id === "alchemist") {
      path(
        "M-89 -44Q-48 -56 -28 -104L9 -122 8 -101 29 -94 56 -61 89 -45Q0 -57 -89 -39Z",
        grad(-122, 76, cream, cloth, ink),
        line,
        4,
      );
      sparkle(-3, -75, 11);
    } else if (id === "artist") {
      path(
        "M-60 -42Q-105 -83 -16 -99L-21 -112 -9 -115 -3 -101Q81 -101 54 -60Z",
        grad(-105, 70, "#ffab88", "#d42555", "#651f42"),
        line,
        4,
      );
      oval(-44, -76, 14, 6, "#ffbc9180");
    } else if (id === "ninja") {
      path("M-76 -33Q0 -52 79 -31L74 -57Q14 -89 -74 -57Z", ink, line, 4);
      path(
        "M-71 21Q0 40 74 21Q66 76 0 75Q-56 70 -71 21",
        grad(18, 60, "#54447a", "#231733"),
        line,
        4,
      );
      path("M-67 34Q0 55 54 42", null, cloth, 3);
      gem(1, -49, 14);
    } else if (id === "surfer") {
      path("M-78 -33Q0 -64 79 -35L75 -58Q0 -81 -76 -56Z", cloth, line, 3);
      flower(-62, -46, 1.1, wave(1) * 0.12);
    } else if (zombie) {
      path("M-51 -58L-29 -44 M-48 -49L-43 -59M-37 -45L-33 -54", null, line, 3);
      path("M5 -72L61 -38L67 -53L26 -73Z", cream, line);
    }
    if (["student", "professor", "kind-habits"].includes(id)) {
      for (const s of [-1, 1]) oval(s * 34, -1, 29, 29, "#86eaff24", line, 5);
      path("M-5 -2Q0 -9 5 -2M-65 -1L-79 -11M65 -1L79 -11", null, line, 4);
      path("M-55 -4L-39 -22M16 -5L33 -24", null, "#fffce28f", 5);
    }
    if (id === "astronaut")
      path("M-70 -50Q-28 -105 30 -83M71 -55L80 -39", null, "#fffafa97", 7);
    at(-55, -69, stage(7), -0.34 + wave(0.9) * 0.06, () => {
      glow(0, 0, 51, "#ffdb68b5");
      path("M-25 -22L-11 -7 0 -32 12 -7 26 -23 18 10H-18Z", metal, line, 3);
      gem(0, 0, 8);
      sparkle(0, -31, 6 + wave(2) * 2);
    });
  });
  function compass(r: number) {
    oval(0, 0, r, r, metal, line, 4);
    oval(0, 0, r - 7, r - 7, ink, cream, 2);
    for (let i = 0; i < 8; i++)
      at(0, 0, 1, (i * tau) / 8, () => oval(0, 9 - r, 2, 4, cream));
    at(0, 0, r / 44, wave(1.7) * 0.48 + upgrade * tau, () => {
      path("M0 -34L10 0 0 34 -10 0Z", cream, line);
      path("M0 -34L10 0H-10Z", "#ff4c53");
      oval(0, 0, 5, 5, gold, line, 1);
    });
  }
  const bob = wave(2.1, id.length) * 4;
  const x = 260 + (id === "detective" ? wave(0.94) * 16 - flash * 43 : 0);
  const y = 188 + bob - flash * (id === "astronaut" ? 60 : 24);
  at(
    x,
    y,
    1 + flash * 0.18 + 0.025 * (level - 1),
    0.08 * wave(1.25) + flash * (id === "surfer" ? -0.36 : 0.12),
    () => {
      glow(0, -12, 80 + flash * 26, sky + "bf");
      switch (id) {
        case "sleepy":
          path(
            "M-52 -43Q-4 -21 42 -50Q56 -52 47 -26Q38 -5 54 34Q59 51 35 40Q0 24 -45 43Q-67 46 -54 31Q-43 5 -56 -28Z",
            grad(-41, 88, "#fff9e0", "#b9caed", "#837cdc"),
            line,
            4,
          );
          path("M-26 -21Q-31 16 22 8Q-12 44 -26 -21", "#ffbc49", "#935538", 2);
          sparkle(10, -11, 11 + wave(1.6) * 2);
          break;
        case "gardener":
          path(
            "M26 -16C79 -49 63 22 25 14 M-30 -4L-74 -29 -43 21H-26",
            null,
            line,
            14,
          );
          path(
            "M26 -16C79 -49 63 22 25 14 M-30 -4L-74 -29 -43 21H-26",
            null,
            "#5bdaca",
            9,
          );
          path(
            "M-34 -12H31L37 39H-38Z",
            grad(-15, 56, "#b7ffe8", "#139d93", "#23545f"),
            line,
            4,
          );
          oval(0, -13, 33, 7, ink, gold, 3);
          path("M0 -12Q-9 -52 8 -78", null, "#71c74b", 5);
          leaf(-4, -31, 0.8, -0.98 + wave(2) * 0.12, "#8ad546");
          leaf(0, -45, 0.7, 0.87 + wave(2.3) * 0.13, "#b3ed53");
          flower(
            6,
            -73,
            0.58 + 0.09 * level + flash * 0.6,
            time * 0.34 + upgrade * 2,
          );
          break;
        case "student":
        case "small-pauses":
          path(
            "M-58 -39Q-29 -48 0 -29Q26 -49 57 -39V35Q28 24 0 43Q-30 24 -58 35Z",
            cloth,
            line,
            5,
          );
          path(
            "M-52 -44Q-25 -50 0 -34Q25 -50 51 -44V23Q20 21 0 34Q-26 20 -52 23Z",
            grad(-48, 87, "#fffed9", "#f3bd76"),
            line,
            3,
          );
          path(
            "M0 -33V31M-41 -27L-12 -20M-41 -12L-16 -6M12 -18L41 -27M12 -3L41 -12",
            null,
            "#a25a39",
            3,
          );
          at(4, 17, 0.92, 0.6 + wave(1.65) * 0.22 + flash * 0.62, () => {
            path(
              "M0 0Q-31 -66 12 -111L23 -66 13 -48 21 -49Q21 -23 0 0",
              grad(-111, 110, cream, cloth, ink),
              line,
              3,
            );
            path("M0 6L10 -91", null, cream, 3);
          });
          break;
        case "chef":
          path("M30 -17C83 -40 76 23 30 18", null, line, 16);
          path("M30 -17C83 -40 76 23 30 18", null, cream, 9);
          path(
            "M-45 -25Q-41 48 0 41Q44 44 45 -25Z",
            grad(-29, 71, cream, "#f99062", "#b72c42"),
            line,
            4,
          );
          oval(0, -25, 45, 11, "#80392e", cream, 5);
          for (let j = 0; j < 3; j++) {
            const a = wave(1.7, j) * 19;
            path(
              `M${j * 13 - 15} -29q${a} -14 0 -30t0 -33`,
              null,
              "#fffbe6bb",
              3,
            );
          }
          break;
        case "detective":
          path("M-10 5L-43 59", null, line, 20);
          path("M-10 5L-43 59", null, "#ae562b", 11);
          oval(2, -23, 41, 41, "#71cdf6bc", line, 11);
          oval(2, -23, 41, 41, null, gold, 6);
          path("M-26 -30Q-18 -51 1 -52", null, cream, 6);
          oval(5, -16, 11, 8, ink);
          for (let k = 0; k < 3; k++)
            oval(-6 + k * 11, -29 - (k % 2) * 4, 4, 5, ink);
          break;
        case "surfer":
          at(0, -8, 0.96, 0.29 + wave(1) * 0.15, () => {
            path(
              "M0 -102C-45 -61 -41 34 -19 94H20C39 52 46 -55 0 -102",
              grad(-103, 201, cream, "#ff9951", "#e13456"),
              line,
              4,
            );
            path("M0 -94V88", null, cream, 6);
            path("M-31 -28L31 -9V20L-31 2Z", "#24c1c5", cream, 3);
            flower(-2, -30, 0.94, time * 0.23);
          });
          break;
        case "samurai":
          at(-3, 19, 1, wave(1.8) * 0.16 + flash * 1.1, () => {
            path(
              "M-8 42L-5 -97Q4 -115 9 -95L8 42",
              grad(-95, 140, "#f6ce7a", "#b26541", "#472330"),
              line,
              4,
            );
            path("M-29 -9H28V3H-29Z", metal, line);
            path("M-1 -88V-19", null, cream, 2);
          });
          break;
        case "astronaut":
          oval(
            0,
            -10,
            38,
            38,
            grad(-42, 73, "#ffd78b", "#fa7b63", "#773b77"),
            line,
            3,
          );
          at(0, -9, 1, -0.38 + wave(1) * 0.1, () => {
            path("M-36 -6C-106 12 -16 29 63 4Q81 -10 37 -9", null, cream, 7);
            const a = time * 1.32 + tau * upgrade;
            oval(57 * Math.cos(a), 30 * Math.sin(a), 9, 9, cream, ink, 2);
          });
          break;
        case "knight":
          path(
            "M-51 -41L0 -59 51 -41Q54 28 0 57Q-55 27 -51 -41",
            metal,
            line,
            4,
          );
          path(
            "M-41 -34L0 -48 41 -34Q41 20 0 45Q-41 19 -41 -34",
            grad(-46, 90, cloth, ink),
            line,
          );
          sparkle(0, -5, 24);
          gem(0, -6, 12);
          break;
        case "artist":
          path(
            "M-42 26C-101 -72 67 -81 52 -7C47 27 9 -8 12 30Q-9 58 -42 26",
            grad(-55, 110, "#ffe783", "#bc5735"),
            line,
            4,
          );
          for (const [j, color] of [
            "#fa3471",
            "#ffdf56",
            "#71e687",
            "#369dff",
            "#8d35be",
          ].entries())
            oval(
              -40 + j * 19,
              -15 - Math.sin(j * 0.77) * 24,
              8,
              9,
              color,
              line,
              2,
            );
          at(12, 21, 1, 0.65 + wave(1.5) * 0.24 + flash, () => {
            path("M0 33V-72", null, ink, 10);
            path("M0 33V-65", null, gold, 5);
            path(
              "M0 -62Q-23 -81 7 -102Q6 -91 12 -83Q18 -76 0 -62",
              "#ff4862",
              line,
            );
          });
          break;
        case "alchemist":
        case "professor":
          path(
            "M-14 -64H14V-30C86 42 23 50 0 50C-26 51 -77 38 -14 -30Z",
            "#9efbff88",
            line,
            6,
          );
          path(
            "M-14 -64H14V-30C86 42 23 50 0 50C-26 51 -77 38 -14 -30Z",
            null,
            "#eaffff",
            3,
          );
          path(
            `M-28 -8q15 ${wave(3) * 12} 31 0t26 0C78 56 -74 56 -28 -8`,
            grad(
              -13,
              61,
              cream,
              id === "professor" ? "#12f9eb" : "#fb65fa",
              ink,
            ),
          );
          for (let i = 0; i < 8; i++) {
            const t = (time * 0.54 + i * 0.38) % 1;
            const bx = wave(2, i) * 7,
              by = 26 - 115 * t;
            oval(bx, by, 2 + (i % 4), 2 + (i % 4), "#b9ffff91", cream, 1);
          }
          path("M-18 -65H18M-25 1L-30 11", null, cream, 6);
          break;
        case "zombie":
          oval(0, -7, 44, 44, metal, line, 4);
          oval(0, -7, 35, 35, "#fcffbf", line);
          at(0, -7, 1, time * 0.58 + upgrade * tau, () =>
            path("M0 -27V0L15 9", null, ink, 5),
          );
          oval(0, -7, 5, 5, "#f06148");
          path("M-30 -42L-39 -55M30 -42L39 -55", null, line, 6);
          oval(-36, -51, 15, 10, cloth, line);
          oval(36, -51, 15, 10, cloth, line);
          break;
        case "ninja":
          for (let j = 4; j > 0; j--)
            oval(0, -8, j * 12, j * 12, j % 2 ? cream : "#ec4752", line, 1.5);
          sparkle(flash * 35, -8 - flash * 52, 11 + flash * 9, time * 1.34);
          break;
        case "spot-the-good":
          at(0, -10, 1 + 0.06 * wave(2), 0, () =>
            path(
              "M0 45C-102 -21 -32 -70 0 -31C37 -72 102 -21 0 45",
              grad(-43, 90, "#ffb8a7", "#fe3880", "#862464"),
              gold,
              4,
            ),
          );
          break;
        default:
          compass(46);
      }
      // Sleeve meets the moving wrist at every pose.
      path(
        "M-63 63Q-45 82 -21 48L-37 33Q-50 47 -64 42",
        grad(34, 40, cloth, ink),
        line,
        3,
      );
      // Paw curls around the lower edge of the tool.
      at(-26, 38, 0.96, 0.13, () => {
        oval(0, 6, 26, 17, grad(-13, 32, "#eead61", "#823c22"), line);
        for (let j = 0; j < 3; j++)
          oval(-16 + j * 14, -2 - (j % 2) * 3, 8, 10, "#ac5b35", line, 1.8);
      });
    },
  );
  const a = time * 0.86 + upgrade * tau;
  at(
    51 + wave(1.24) * 10,
    174 + wave(1.78) * 10,
    stage(4),
    0.15 * wave(1.51),
    () => {
      glow(0, 0, 39, sky + "df");
      for (const s of [-1, 1])
        at(12 * s, -3, 1, s * (0.7 + wave(12) * 0.39), () =>
          oval(0, -8, 6, 13, "#e6faffc4", cream, 1),
        );
      oval(0, 0, 14, 16, gold, line);
      oval(-4, -1, 2, 3, line);
      oval(4, -1, 2, 3, line);
      sparkle(-4, -14, 5);
    },
  );
  const mode = Object.keys(looks).indexOf(id);
  for (let i = 0; i < 7 + level; i++) {
    const t = (i * 0.382 + time * 0.12) % 1;
    const px = 180 + Math.cos(i * 2.4 + a * 0.25) * 159;
    sparkle(
      px,
      252 - 219 * t,
      (1 + wave(1.92, i) * 0.6) * Math.sin(t * Math.PI) * 4,
    );
  }
  if (upgrade > 0 && upgrade < 1) {
    const t = ease(upgrade);
    glow(x, y, 128 * flash, "#fff8adbc");
    c.save();
    c.globalAlpha = flash;
    if (id === "detective") {
      for (let i = 0; i < 8; i++)
        at(
          330 - 37 * i,
          239 - 22 * i + (i % 2) * 18,
          ease(10 * t - i),
          -0.66,
          () => {
            oval(0, 4, 10, 7, cream);
            for (let j = -1; j <= 1; j++)
              oval(j * 8, -7 + Math.abs(j) * 3, 3, 4, cream);
          },
        );
    } else if (id === "knight") {
      for (let i = 0; i < 3; i++)
        at(x, y, 0.9 + ((t + i / 3) % 1) * 1.8, 0, () => {
          path(
            "M-51 -41L0 -59 51 -41Q54 28 0 57Q-55 27 -51 -41",
            null,
            "#adfaff",
            1.8,
          );
        });
    } else if (id === "surfer") {
      at(360 - t * 440, 239, 1, 0, () => {
        path(
          "M0 62Q30 -110 132 -72C60 -34 145 38 262 -16T500 7V80Z",
          grad(-80, 124, cream, "#16ced6", "#165dc1"),
          cream,
          5,
        );
        path("M-42 65Q29 -38 100 8T300 11", null, cream, 4);
      });
    } else if (id === "artist" || id === "student" || id === "small-pauses") {
      for (let j = 0; j < (id === "artist" ? 4 : 1); j++) {
        c.beginPath();
        for (let k = 0; k < t * 96; k++) {
          c.lineTo(
            327 - 3.1 * k,
            169 + 67 * Math.sin(k * 0.093 + j * 0.12) + 9 * j,
          );
        }
        c.strokeStyle = [gold, "#ea5875", "#73ffff", "#99ed4c"][j];
        c.lineWidth = id === "artist" ? 9 : 3;
        c.stroke();
      }
    } else if (
      id === "astronaut" ||
      id === "explorer" ||
      id === "kind-habits"
    ) {
      at(168, 155, 1, -0.38, () => {
        for (let i = 0; i < 3; i++) {
          const orbit = t * tau + i * 2.1,
            rx = 168 + i * 13,
            ry = 48 + i * 17;
          oval(0, 0, rx, ry, null, cream, 1.3);
          gem(rx * Math.cos(orbit), ry * Math.sin(orbit), 11);
        }
      });
    } else if (id === "ninja" || id === "zombie") {
      for (let j = 0; j < 3; j++) {
        const r = 12 + ((t + j / 3) % 1) * 153;
        oval(x, y - 7, r, r, null, j === 0 ? cloth : cream, 3);
        if (id === "zombie")
          path(
            `M${x} ${y}l${r * Math.sin(t * tau)} ${r * Math.cos(t * tau)}`,
            null,
            cream,
            3,
          );
      }
    } else if (id === "professor") {
      for (let j = 0; j < 6; j++)
        at(
          x + 72 * Math.cos((j * tau) / 6),
          y + 72 * Math.sin((j * tau) / 6),
          ease(t * 6 - j * 0.45),
          t * tau,
          () => {
            path("M-22 0L-11 -19H11L22 0 11 19H-11Z", "#0cefd755", cream, 2);
            sparkle(0, 0, 9);
          },
        );
    }
    c.restore();
    for (let i = 0; i < 24; i++) {
      const angle = i * 2.4 + t * (1 + (mode % 6));
      const r = t * (105 + 14 * (i % 7));
      let dx = r * Math.cos(angle),
        dy = r * Math.sin(angle);
      if (["chef", "alchemist", "professor", "sleepy"].includes(id)) {
        dx *= 0.48;
        dy = -t * (110 + 7 * i);
      } else if (["surfer", "artist", "samurai"].includes(id)) {
        dx = -t * (110 + 8 * i);
        dy = 54 * Math.sin(angle * 0.38 + t * 4) - t * 64;
      } else if (["astronaut", "explorer", "ninja"].includes(id)) dy *= 0.49;
      at(x + dx, y + dy, flash * (0.62 + (i % 4) * 0.11), angle * 0.45, () => {
        if (id === "gardener" && i % 2)
          return path("M0 -16Q17 9 0 10Q-17 9 0 -16", "#7cffff", cream, 1);
        if (id === "alchemist")
          return oval(0, 0, 5 + (i % 8), 5 + (i % 8), "#cb86ff88", cream, 1.2);
        if (id === "gardener" || id === "samurai")
          return flower(0, 0, 0.62, angle);
        if (id === "artist" || id === "professor")
          return oval(0, 0, 6, 6, [cloth, sky, cream, gold][i % 4], cream, 1.4);
        c.textAlign = "center";
        c.font = "bold 22px sans-serif";
        c.fillStyle = cream;
        c.fillText(sigil, 0, 6);
      });
    }
  }
}

export function celebrateCourse(
  canvas: HTMLCanvasElement,
  id: string,
  level: number,
  finished = false,
) {
  const start = performance.now();
  function frame(now: number) {
    if (!canvas.isConnected || canvas.closest("dialog:not([open])")) return;
    const t = matchMedia("(prefers-reduced-motion: reduce)").matches
      ? 1
      : clamp((now - start) / 2300);
    paintCourse(
      canvas,
      id,
      finished ? level : Math.max(1, level - 1 + ease((t - 0.12) / 0.65)),
      t * 3,
      t,
    );
    if (t < 1) requestAnimationFrame(frame);
  }
  frame(start);
}
