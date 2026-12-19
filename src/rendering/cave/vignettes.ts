type CanvasPaint = string | CanvasGradient | CanvasPattern;
interface VignetteItem {
  scene: { motif: string; slot: string; action: string };
  x: number;
  y: number;
  contact: number;
  hand: number;
  count: number;
}
// Artwork is drawn in panorama coordinates. The same poses are sampled for the album.
const { sin, cos, PI, abs } = Math;
const tau = PI * 2;
const gold = "#ffc443",
  cream = "#fff6cf",
  ink = "#482142",
  pink = "#ff789c",
  aqua = "#74faff";
const clip = (n: number) => Math.max(0, Math.min(1, n));
const ease = (n: number) => clip(n) ** 2 * (3 - 2 * clip(n));
const shapes = new Map<string, Path2D>();

function at(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle: number,
  scale: number,
  draw: () => void,
) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(scale, scale);
  draw();
  c.restore();
}

function path(
  c: CanvasRenderingContext2D,
  data: string,
  fill: CanvasPaint | null,
  stroke: CanvasPaint | null = ink,
  width = 3,
) {
  if (!shapes.has(data)) shapes.set(data, new Path2D(data));
  const p = shapes.get(data)!;
  if (fill) {
    c.fillStyle = fill;
    c.fill(p);
  }
  if (stroke) {
    c.strokeStyle = stroke;
    c.lineWidth = width;
    c.stroke(p);
  }
}

function disc(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  color: CanvasPaint,
  h = r,
  angle = 0,
) {
  c.fillStyle = color;
  c.beginPath();
  c.ellipse(x, y, r, h, angle, 0, tau);
  c.fill();
}

function halo(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  color: string,
) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, color + "00");
  disc(c, x, y, r, g);
}

function line(
  c: CanvasRenderingContext2D,
  color: CanvasPaint,
  width: number,
  points: number[][],
) {
  c.beginPath();
  for (const [x, y] of points) c.lineTo(x, y);
  c.lineWidth = width;
  c.strokeStyle = color;
  c.stroke();
}

function ring(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: CanvasPaint,
  angle = 0,
) {
  c.strokeStyle = color;
  c.lineWidth = 2.7;
  c.beginPath();
  c.ellipse(x, y, w, h, angle, 0, tau);
  c.stroke();
}

function star(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  n: number,
  color = cream,
) {
  at(c, x, y, 0, n / 20, () =>
    path(c, "M0 -22Q3 -3 19 0Q3 3 0 22Q-3 3 -19 0Q-3 -3 0 -22", color, null),
  );
}

function flower(c: CanvasRenderingContext2D, color: CanvasPaint, t: number) {
  for (let i = 0; i < 6; i++) {
    const a = (i * PI) / 3 + t * 0.6;
    disc(c, 16 * cos(a), 16 * sin(a), 17, cream, 10, a);
    disc(c, 14 * cos(a), 14 * sin(a), 15, color, 8, a);
  }
  disc(c, 0, 0, 8, gold);
  disc(c, -2, -2, 4, cream);
}

function gem(c: CanvasRenderingContext2D, color: CanvasPaint) {
  path(c, "M-26 -9L-12 -26H12L26 -9L0 28Z", color, cream);
  path(
    c,
    "M-26 -9H26L0 28L-11 -9L0 -26L11 -9L0 28",
    "#44258970",
    "#ffffffab",
    2,
  );
  star(c, -12, -12, 10);
}

function moon(c: CanvasRenderingContext2D) {
  path(c, "M7 -31A32 32 0 1 0 31 12Q-10 15 7 -31", gold, cream);
  star(c, 20, -14, 9);
}

function sun(c: CanvasRenderingContext2D, t: number) {
  for (let i = 0; i < 12; i++) {
    const a = (i * PI) / 6 + t;
    disc(c, 30 * cos(a), 30 * sin(a), 7, cream, 2.4, a);
  }
  disc(c, 0, 0, 22, "#ff8528");
  disc(c, 0, -3, 19, gold);
  disc(c, -6, -10, 8, cream, 4, -0.48);
}

function cloud(c: CanvasRenderingContext2D) {
  disc(c, 0, 6, 40, "#9fbaed", 16);
  for (const [x, y, r] of [
    [-21, 0, 17],
    [0, -9, 24],
    [24, 1, 16],
  ])
    disc(c, x, y, r, cream);
}

function leaf(c: CanvasRenderingContext2D, color: CanvasPaint) {
  path(c, "M-22 15Q-27 -20 27 -21Q19 27 -22 15", color, "#edffb4", 2);
  path(c, "M-25 20L14 -10M-5 5L-7 -8M1 0L12 3", null, "#268d72", 2);
}

function bird(c: CanvasRenderingContext2D, t: number, fire: boolean) {
  const wing = sin(9 * t);
  for (const d of [-1, 1]) {
    c.save();
    c.scale(d, 1);
    c.rotate(wing * 0.64);
    path(
      c,
      "M3 0Q17 -22 54 -38Q49 -19 31 -10L45 -13Q34 7 11 8",
      fire ? "#ff6339" : "#54c9e6",
      cream,
    );
    path(c, "M3 1L41 -24Q29 5 3 6", gold, null);
    c.restore();
  }
  path(
    c,
    "M-7 8Q0 21 -10 42L2 36L9 46Q19 24 7 6",
    fire ? "#ff7545" : "#53bef0",
    cream,
    2,
  );
  disc(c, 0, 0, 11, gold, 19);
  disc(c, 0, -15, 11, cream);
  disc(c, 4, -17, 2.8, ink);
  path(c, "M9 -16L19 -11L8 -10", gold, null);
}

function butterfly(c: CanvasRenderingContext2D, t: number, mode: string) {
  for (const d of [-1, 1]) {
    c.save();
    c.scale(d * (0.17 + 0.83 * abs(cos(t * 9))), 1);
    path(
      c,
      "M0 0Q9 -37 35 -29Q43 -11 21 3Q36 15 21 25Q8 31 0 6",
      mode === "moth" ? "#ffb541" : pink,
      cream,
    );
    disc(c, 23, -14, 8, mode === "moth" ? ink : aqua);
    disc(c, 24, -15, 3, cream);
    disc(c, 15, 12, 6, gold);
    c.restore();
  }
  disc(c, 0, 0, 4, ink, 18);
}

function threads(c: CanvasRenderingContext2D, t: number) {
  disc(c, 0, 0, 27, ink);
  disc(c, 0, 0, 24, "#db3f79");
  for (let i = 0; i < 5; i++) ring(c, 0, 0, 22, 6, "#ffc5dc", t * 3 + i * 0.63);
}

function littleFace(c: CanvasRenderingContext2D, fox: boolean, t: number) {
  if (fox)
    path(c, "M-29 1L-31 -35L-8 -20H8L31 -35L29 1L0 27Z", "#ff8739", cream);
  else {
    disc(c, -20, -16, 10, ink);
    disc(c, 20, -16, 10, ink);
    disc(c, 0, 0, 28, "#ed995a");
  }
  for (const d of [-1, 1]) {
    disc(c, d * 11, 2, 11, fox ? cream : ink, 13, 0.44 * d);
    disc(c, d * 10, 1, 5, fox ? ink : cream, 6);
    disc(c, d * 10, 1, 3, ink);
  }
  disc(c, 0, 13, 12, cream, 8);
  disc(c, 0, 9, 6, ink, 4);
  disc(c, 0, 16, 3, ink, 1 + abs(sin(t * 4)) * 2);
}

function prize(c: CanvasRenderingContext2D, m: string) {
  if (m === "cup") {
    path(c, "M-21 -23H-37Q-37 3 -13 3M21 -23H37Q37 3 13 3", null, gold, 6);
    path(
      c,
      "M-24 -30H24Q24 1 5 8L5 20L23 24V31H-23V24L-5 20V8Q-24 0 -24 -30",
      gold,
      cream,
    );
    star(c, 0, -12, 12);
  } else if (m === "medal") {
    path(c, "M-27 -35H-6L19 6H-3ZM27 -35H6L-19 6H3Z", "#e75352", cream);
    disc(c, 0, 11, 24, gold);
    ring(c, 0, 11, 21, 21, cream);
    star(c, 0, 11, 15);
  } else {
    path(c, "M-27 21L-37 -21L-15 -7L0 -33L15 -7L37 -21L27 21Z", gold, cream);
    line(c, "#c25224", 4, [
      [-25, 12],
      [25, 12],
    ]);
    at(c, 0, 0, 0, 0.4, () => gem(c, pink));
  }
}

function book(c: CanvasRenderingContext2D, t: number) {
  path(c, "M0 26L-38 17V-24L0 -15L38 -24V17Z", "#a6225e", gold);
  path(
    c,
    "M0 19Q-19 8 -33 12V-28Q-11 -30 0 -20Q11 -30 33 -28V12Q19 8 0 19",
    cream,
    "#895333",
    2,
  );
  for (const d of [-1, 1])
    for (let i = 0; i < 4; i++)
      line(c, "#a67451", 2, [
        [d * 6, i * 7 - 13],
        [d * 25, i * 7 - 18],
      ]);
  c.scale(cos(t * 6), 1);
  path(c, "M0 19V-20Q14 -36 32 -33V6Q12 6 0 19", "#ffdc86", "#a96c46", 1);
}

function bubble(c: CanvasRenderingContext2D, x: number, y: number, r: number) {
  disc(c, x, y, r, "#68f3ff32");
  ring(c, x, y, r, r, "#b2ffff");
  disc(c, x - r * 0.35, y - r * 0.49, r * 0.28, cream, r * 0.13, -0.6);
}

function crystalFan(c: CanvasRenderingContext2D, m: string, t: number) {
  for (let i = -2; i <= 2; i++) {
    const u = ease((t - 0.3 - 0.12 * abs(i)) * 2);
    at(
      c,
      i * 24,
      20 - u * (31 - abs(i) * 9),
      i * 0.25,
      u * (1.15 - abs(i) * 0.15),
      () => {
        c.scale(0.72, 1.52);
        gem(c, m === "ore" ? "#ff9055" : i % 2 ? "#bc84ff" : aqua);
      },
    );
  }
}

function emblem(c: CanvasRenderingContext2D, m: string | undefined, t: number) {
  switch (m) {
    case "moon":
      return moon(c);
    case "sun":
      return sun(c, t);
    case "cloud":
      return cloud(c);
    case "gem":
      return gem(c, aqua);
    case "book":
      return book(c, t);
    case "star":
    case "comet":
      return star(c, 0, 0, 32);
    case "rose":
    case "cherry":
    case "blossom":
    case "orchid":
      return flower(c, m === "orchid" ? "#c9e6ff" : pink, t);
    case "frond":
    case "willow":
    case "sprout":
    case "tea":
      return leaf(c, "#71e897");
    case "crown":
    case "medal":
    case "cup":
      return prize(c, m);
    case "moth":
    case "butterfly":
      return butterfly(c, t, m);
    case "phoenix":
    case "cuckoo":
    case "bird":
      return bird(c, t, m === "phoenix");
    case "puppet":
    case "fox":
      return littleFace(c, m === "fox", t);
    case "yarn":
    case "knit":
      return threads(c, t);
    case "fan":
      for (let i = -3; i <= 3; i++)
        at(c, 0, 23, i * 0.38, 1, () =>
          disc(c, 0, -24, 6, i % 2 ? aqua : cream, 24),
        );
      break;
    case "dune":
      for (let i = 0; i < 3; i++)
        at(c, 0, i * 12 - 13, 0, 1, () =>
          path(c, "M-36 9Q-19 -14 0 0T36 -9", null, i % 2 ? gold : cream, 5),
        );
      break;
    case "flame":
      path(
        c,
        "M0 29Q-35 22 -14 -9L-11 0Q1 -20 -6 -37Q29 -3 20 16Q17 25 0 29",
        "#ff7b32",
        gold,
      );
      disc(c, 0, 12, 10, cream, 15, 0.22 * sin(t * 9));
      break;
    case "skyLamp":
      path(c, "M-22 -24Q0 -38 22 -24L18 17L9 25H-9L-18 17Z", "#ff674a", gold);
      disc(c, 0, 5, 12, gold, 18);
      star(c, 0, 11, 12);
      break;
    case "feather":
      path(
        c,
        "M-13 25Q-26 -21 19 -35Q33 -18 13 -7L23 -9Q24 1 4 9L14 10Q11 20 -13 25",
        cream,
        "#dfa9e7",
      );
      path(c, "M-19 34L14 -23", null, "#bd85b4");
      break;
    case "music":
      path(c, "M-12 11V-20L19 -29V2M-12 -11L19 -20", null, cream, 6);
      disc(c, -20, 12, 12, gold, 8, -0.4);
      disc(c, 11, 4, 12, pink, 8, -0.4);
      break;
    case "plane":
      path(c, "M-38 -23L40 0L-31 24L-16 2Z", cream, "#574682");
      path(c, "M-16 2L38 0L-8 9L-16 27Z", "#99dafa", "#574682", 2);
      break;
    case "boat":
      path(c, "M-42 -8L-13 16H19L43 -8L0 2Z", cream, "#4882a7");
      path(c, "M-21 -4L0 -29L19 -4L0 2Z", aqua, cream, 2);
      break;
    case "letter":
      path(c, "M-32 -11L0 -33L32 -11V23H-32Z", "#faae48", cream);
      path(c, "M-32 -11L0 9L32 -11V23H-32Z", cream, "#c07d42");
      at(c, 0, 4 - 33 * ease(t - 0.6), 0, 0.8, () =>
        path(c, "M0 14C-42 -7 -12 -31 0 -12C12 -31 42 -7 0 14", pink, cream),
      );
      break;
    case "compass":
      disc(c, 0, 0, 34, gold);
      disc(c, 0, 0, 29, "#183466");
      ring(c, 0, 0, 26, 26, cream);
      for (let i = 0; i < 8; i++)
        star(c, 21 * sin((i * PI) / 4), 21 * cos((i * PI) / 4), 4);
      at(c, 0, 0, 12 * ease(t / 2.1) + 0.67, 1, () => {
        path(c, "M0 -25L8 0L0 25L-8 0Z", cream, null);
        path(c, "M0 -25L8 0H-8Z", pink, null);
      });
      break;
    case "flask":
      path(
        c,
        "M-10 -30H10V-8L28 21Q30 29 18 29H-18Q-30 29 -28 21L-10 -8Z",
        "#6ad6ff66",
        cream,
      );
      path(c, "M-10 1H10L23 22H-23Z", aqua, null);
      for (let i = 0; i < 5; i++)
        disc(c, 5 * sin(i + t * 4), 10 - ((i * 11 + 23 * t) % 57), 3, cream);
      break;
    case "honey":
      for (let i = 0; i < 3; i++)
        at(c, i * 24 - 24, i % 2 ? 10 : -3, 0, 0.85, () =>
          path(c, "M-17 0L-9 -16H9L17 0L9 16H-9Z", "#f5a324", cream),
        );
      at(c, 29 * sin(4 * t), -22 + 7 * cos(6 * t), 0.32, 1, () => {
        disc(c, -5, -9, 6, cream, 10, -0.6);
        disc(c, 6, -9, 6, cream, 9, 0.6);
        disc(c, 0, 0, 14, gold, 9);
        disc(c, 0, 0, 4, ink, 9);
        disc(c, 8, -2, 2, ink);
      });
      break;
    case "peach":
      disc(c, -9, 2, 21, "#ff865d", 24, -0.35);
      disc(c, 9, 2, 21, "#ffbe74", 24, 0.35);
      at(c, 10, -22, 0, 0.54, () => leaf(c, "#8ac95e"));
      star(c, -14, -8, 8);
      break;
    case "bell":
      disc(c, 0, 20, 7, gold);
      path(
        c,
        "M-26 13Q-18 8 -17 -7A17 17 0 0 1 17 -7Q18 8 26 13Z",
        gold,
        cream,
      );
      star(c, -8, -10, 8);
      break;
    case "brush":
      path(c, "M-15 13L20 -29Q30 -37 29 -23L-6 19Z", gold, cream);
      path(c, "M-7 20Q-11 32 -32 30Q-22 8 -14 12Z", pink, cream);
      break;
    case "record":
      disc(c, 0, 0, 35, "#201837");
      ring(c, 0, 0, 30, 30, "#855b99");
      disc(c, 0, 0, 14, pink);
      disc(c, 0, 0, 4, cream);
      star(c, 21 * cos(t * 4), 21 * sin(t * 4), 9);
      break;
    case "globe":
      disc(c, 0, 0, 32, "#3d95da");
      ring(c, 0, 0, 32, 32, cream);
      ring(c, 0, 0, 32, 10, aqua);
      ring(c, 0, 0, 4 + 28 * abs(cos(t * 2)), 32, aqua);
      ring(c, 0, 0, 51, 14, gold, -0.7);
      at(c, 0, 0, -0.7, 1, () => star(c, 51 * cos(t * 4), 14 * sin(t * 4), 11));
      break;
    case "eclipse":
    case "phases":
      disc(c, 0, 0, 30, m === "eclipse" ? gold : cream);
      c.save();
      c.clip();
      disc(c, 55 * cos(1.7 * t + 0.3), 0, m === "eclipse" ? 26 : 30, "#352956");
      c.restore();
      ring(c, 0, 0, 30, 30, cream);
      break;
  }
}

// A different pattern is woven into each purchased rug.
export function weave(
  c: CanvasRenderingContext2D,
  m: string,
  t: number,
  fade: number,
) {
  if (m === "paws") return;
  for (let i = 0; i < 10; i++) {
    const u = clip((t - 0.1 * i) * 2);
    const a = (i * tau) / 10 + (m === "comet" ? t * 2 : 0);
    const x = 251 * cos(a),
      y = 68 * sin(a);
    if (!u) continue;
    c.save();
    c.globalAlpha = fade * u;
    if (m === "comet" || m === "star") {
      const b = a - tau / 10;
      line(c, m === "star" ? cream : aqua, 3, [
        [251 * cos(b), 68 * sin(b)],
        [x, y],
      ]);
    }
    at(c, x, y, 0.3 * sin(a + t), u * 0.62, () => emblem(c, m, t));
    c.restore();
  }
}

function tradingChart(c: CanvasRenderingContext2D, t: number, count: number) {
  const values = [20, 6, 14, -4, -14, 1, -8, -24, -33];
  c.fillStyle = "#0e2038";
  c.strokeStyle = gold;
  c.lineWidth = 2;
  c.beginPath();
  c.roundRect(-63, -45, 126, 90, 10);
  c.fill();
  c.stroke();
  c.fillStyle = cream;
  c.font = "bold 18px sans-serif";
  c.textAlign = "left";
  c.fillText("TTS", -54, -21);
  for (let i = 1; i < values.length; i++) {
    const progress = ease((t - 0.35 - i * 0.2) * 5);
    if (!progress) continue;
    const x = i * 14 - 63;
    const start = values[i - 1];
    const end = start + (values[i] - start) * progress;
    const color = i === 8 ? gold : end < start ? "#4cfdc5" : "#ff6d74";
    line(c, color, 2, [
      [x, start + 6],
      [x, end - 6],
    ]);
    line(c, color, 8, [
      [x, start],
      [x, end],
    ]);
    if (i === 8) star(c, x, end, progress * (8 + count + 2 * sin(7 * t)));
  }
}

export function vignette(
  c: CanvasRenderingContext2D,
  item: VignetteItem,
  t: number,
) {
  const { motif: m, slot, action } = item.scene;
  const isBed = slot === "bed";
  const lift = isBed
    ? 177
    : slot === "cushion"
      ? 150
      : slot === "equipment"
        ? 128
        : slot === "shelf"
          ? 86
          : 105;
  const baseX = item.x,
    baseY = item.y;
  const dir = item.contact < baseX ? -1 : 1;
  const finishX = item.contact - baseX,
    finishY = item.hand - baseY;
  const fade = clip(t * 5) * clip((4.2 - t) * 1.5);
  const unfold = ease(t / 0.72);
  const catchAt = ease((t - 0.35) / 1.4);
  const jump = sin(PI * clip((t - 0.75) / 0.8));
  const sweep = sin(PI * clip((t - 1.6) / 1.9));
  const cold = [
    "geode",
    "prism",
    "cloud",
    "compass",
    "globe",
    "phases",
    "foam",
    "bubbles",
    "sand",
    "dial",
    "gem",
    "willow",
    "raincloud",
    "eclipse",
  ].includes(m);
  const hue = cold
    ? "#54ecff"
    : [
          "rose",
          "orchid",
          "blossom",
          "yarn",
          "music",
          "cherry",
          "letter",
        ].includes(m)
      ? "#ff80bd"
      : "#ffba3a";
  const count = item.count;
  c.save();
  c.lineCap = c.lineJoin = "round";
  c.translate(baseX, baseY);
  c.globalAlpha = fade * 0.6;
  halo(c, 0, 0, 115, hue);

  let x = 0,
    y = -lift * unfold + 8 * sin(t * 3),
    turn = 0.12 * sin(t * 3),
    size = 1.28 * unfold;
  if (isBed) {
    x = dir * 36;
    y += 11 * cos(t * 2);
    c.globalAlpha = 0.94 * fade;
    for (let i = 0; i < 3; i++)
      disc(c, dir * (87 - i * 12), y + 105 - i * 22, 5 + i * 3, cream);
    at(c, x, y, 0, unfold, () => {
      for (let i = 0; i < 12; i++)
        disc(c, 78 * cos((i * PI) / 6), 42 * sin((i * PI) / 6), 32, cream, 29);
      disc(c, 0, 0, 94, "#302456", 57);
      for (let i = 0; i < 9; i++)
        star(c, 77 * cos(i * 2.4), 42 * sin(i * 2.4), 4 + 2 * sin(4 * t + i));
    });
    if (m === "willow" || m === "cherry") {
      for (let i = 0; i < 9; i++) {
        const d = (i / 9 + t * 0.52) % 1;
        at(
          c,
          x + 142 * sin(3 * i) + 12 * cos(t * 4 + i),
          y - 70 + 175 * d,
          i + t,
          0.42 * sin(PI * d),
          () => emblem(c, m, t),
        );
      }
    }
  } else if (slot === "cushion" || slot === "equipment") {
    x = dir * 40 * unfold;
    if (action === "bounce") {
      y += 45 * sin(PI * clip(t / 0.8)) - 78 * jump;
      turn += 0.4 * sin(5 * t);
    }
    if (action === "dig") {
      const hit = ease((t - 0.74) * 3);
      size *= hit;
      y = 28 - (lift + 35) * hit + 24 * ease(t - 1.2);
      for (let i = 0; i < 9 + count * 3; i++) {
        const u = clip((t - 0.78 - i * 0.022) / 1.14);
        disc(
          c,
          cos(i * 13) * 105 * u,
          26 - 360 * u * (1 - u),
          8 * sin(PI * u),
          i % 2 ? gold : "#a16445",
        );
      }
    }
    if (m === "knit") {
      x = finishX * catchAt;
      y = -36 - 32 * abs(sin(t * 4));
      line(
        c,
        gold,
        4,
        Array.from({ length: 72 }, (_: number, i: number) => [
          (x * i) / 71 + 7 * sin(i * 0.58),
          -18 + 12 * cos(i * 0.58),
        ]),
      );
    }
    if (m === "feather" || m === "star" || m === "moon") {
      for (let i = 0; i < 4 + count * 2; i++) {
        const u = clip((t - 0.36 - i * 0.085) / 2.62);
        at(
          c,
          (i % 2 ? -1 : 1) * u * 182,
          -700 * u * (1 - u),
          i + t,
          0.44 * sin(PI * u),
          () => emblem(c, m, t),
        );
      }
    }
  } else if (
    [
      "plane",
      "fireflies",
      "flame",
      "moon",
      "sun",
      "yarn",
      "boat",
      "letter",
      "moth",
      "butterfly",
      "bird",
      "skyLamp",
      "phoenix",
    ].includes(m)
  ) {
    const retreat = ease((t - 2.27) / 1.52);
    const u = catchAt * (1 - retreat);
    x = finishX * u;
    y = finishY * u - 104 * sin(u * PI);
    if (m === "yarn") {
      y -= 55 * abs(sin(3 * PI * u));
      line(
        c,
        pink,
        3,
        Array.from({ length: 32 }, (_: number, i: number) => [
          (x * i) / 31,
          (y * i) / 31 + 24 * sin((PI * i) / 31),
        ]),
      );
    } else if (m === "bird" || m === "skyLamp" || m === "phoenix") {
      x += dir * 54 * retreat;
      y -= retreat * 172;
      size += 0.53 * sweep;
    } else if (m === "plane") {
      turn = (dir < 0 ? PI : 0) + dir * 0.52 * sin(5 * t);
    } else if (m === "boat") {
      y = finishY * u + 10 * sin(t * 4);
      for (let i = 0; i < 3; i++)
        ring(c, x, y + 14 + 9 * i, 46 + 14 * i + 8 * sin(t * 4), 6, aqua);
    } else if (m === "moth" || m === "butterfly") {
      x += 47 * sin(t * 5);
      y += 29 * cos(t * 7) - 68 * catchAt;
    }
  }
  if (m === "cuckoo") {
    x = dir * 100 * unfold;
    y += 66 * abs(cos(t * 4));
    turn = 0.16 * sin(t * 6);
  }
  if (m === "puppet" || m === "music" || m === "record") {
    x = 38 * sin(5 * t);
    turn = 0.32 * sin(5 * t);
    y -= 12 * abs(cos(t * 5));
  }
  if (m === "fox") {
    y += 54 * cos(t * 4);
    turn = 0.32 * sin(t * 4);
  }
  if (m === "pendulum" || m === "bell") {
    x = 97 * sin(4 * t);
    y = 28 * cos(8 * t);
    turn = 0.4 * sin(4 * t);
  }
  if (m === "tea") {
    const drift = catchAt * (1 - ease((t - 2.2) / 1.45));
    x = finishX * drift + 13 * sin(3 * t);
    y = -117 * unfold + drift * (finishY - 6) + 17 * sin(4 * t);
    size *= 0.82;
  }
  if (m === "sprout") {
    x = 42 * sin(3 * t);
    y = -145 * unfold + 19 * sin(4 * t);
  }
  if (m === "brush") {
    x = 105 * sin(t * 3);
    y = 65 * cos(t * 4) - 40;
  }
  if (m === "ticker") {
    y = -12 * unfold;
    turn = 0;
  }
  if (m === "raincloud") y = -79 * unfold;
  if (m === "dial" || m === "zodiac" || m === "sand") y = 0;
  if (m === "orchid" || m === "blossom") {
    y = -60 * unfold;
    size += 0.57 * sweep;
  }
  if (m === "rays") {
    x = finishX * abs(sin(t * 3));
    y = finishY * abs(sin(t * 3)) - 93 * abs(sin(t * 6));
  }
  if (m === "foam" || m === "bubbles") {
    x = finishX * catchAt;
    y = finishY * catchAt - 92 * sin(catchAt * PI);
  }
  c.globalAlpha = 0.57 * fade;
  halo(c, x, y, 108 * unfold, hue);
  c.globalAlpha = fade;
  if (m === "brush" || m === "prism") {
    for (let j = 0; j < 6; j++) {
      const points = [];
      for (let i = 0; i < 22; i++) {
        const u = i / 21,
          age = t - u * 0.94;
        points.push(
          m === "brush"
            ? [105 * sin(age * 3) - 24, 65 * cos(age * 4) - 33 + j * 5]
            : [x + dir * u * 175 * unfold, y + u * (j - 2.5) * 34],
        );
      }
      line(
        c,
        ["#fd6385", "#ffa441", "#fff498", "#8af99f", "#70edff", "#c992ff"][j],
        5,
        points,
      );
    }
  }
  if (m === "tea") {
    for (let j = 0; j < 3; j++)
      line(
        c,
        "#fff9e2bb",
        4,
        Array.from({ length: 35 }, (_: number, i: number) => [
          j * 20 - 20 + 14 * sin(0.26 * i - 4 * t + j),
          -i * 4,
        ]),
      );
  }
  if (m === "music" || m === "record" || m === "bell") {
    for (let i = 0; i < 4 + count; i++) {
      const u = (t * 0.48 + i * 0.18) % 1;
      if (m === "bell") {
        c.globalAlpha = fade * (1 - u);
        ring(c, x, y, 136 * u, 93 * u, cream);
      } else
        at(
          c,
          dir * 160 * u,
          -137 * u + 40 * sin(9 * u + i),
          0.34 * cos(6 * t),
          0.59 * sin(PI * u),
          () => emblem(c, "music", t),
        );
    }
  }
  if (m === "raincloud" || m === "orchid" || m === "blossom" || m === "fox") {
    for (let i = 0; i < 10 + 4 * count; i++) {
      const u = (t * 0.53 + i * 0.147) % 1;
      c.globalAlpha = fade * sin(PI * u);
      if (m === "raincloud")
        disc(c, x + 50 * sin(i * 6.9), y + 22 + 224 * u, 3, aqua, 11, 0.17);
      else {
        const r = m === "orchid" ? 48 + 160 * ease((t - 1.1) * 2) : 106;
        at(
          c,
          r * sin(i * 4 + u * 2),
          102 - 256 * u,
          t + i,
          m === "fox" ? 0.35 : 0.44 * u + 0.18,
          () => emblem(c, m === "fox" ? "frond" : m, t),
        );
      }
    }
  }
  c.globalAlpha = fade;
  at(c, x, y, turn, size, () => {
    if (m === "ticker") tradingChart(c, t, count);
    else if (
      m === "orbit" ||
      m === "mobile" ||
      m === "spiral" ||
      m === "fireflies"
    ) {
      if (m === "orbit") sun(c, t);
      for (
        let i = 0;
        i < (m === "spiral" ? 96 : m === "fireflies" ? 20 : 5);
        i++
      ) {
        const a = i * 2.4 + t * (m === "orbit" ? 1 + i * 0.36 : 1.75);
        const r =
          m === "spiral"
            ? 5 + i * 0.86
            : m === "fireflies"
              ? 56 - 31 * sweep
              : 38 + i * 12;
        if (m === "orbit") ring(c, 0, 0, r, r * 0.53, "#ffffff65");
        const dx = r * cos(a),
          dy = r * 0.57 * sin(a);
        if (m === "orbit")
          disc(c, dx, dy, i + 5, [pink, aqua, cream, gold, "#dab0ff"][i]);
        else if (m === "spiral")
          disc(c, dx, dy, 2 + (i % 3), i % 3 ? gold : cream);
        else
          star(
            c,
            dx,
            dy,
            m === "mobile" ? 11 + i : 6 + 2 * sin(t * 6 + i),
            i % 2 ? gold : cream,
          );
      }
    } else if (m === "dial" || m === "zodiac") {
      ring(c, 0, 0, 65, 65, gold);
      for (let j = 0; j < 12; j++)
        star(c, 57 * cos((PI * j) / 6), 57 * sin((PI * j) / 6), 6);
      for (let j = 0; j < 2; j++) {
        const a = ease(t / 3.3) * tau * (j ? 3 : 1),
          r = j ? 52 : 34;
        line(c, j ? aqua : gold, 5, [
          [0, 0],
          [r * sin(a), -r * cos(a)],
        ]);
        if (m === "zodiac")
          at(c, r * sin(a), -r * cos(a), 0, 0.45, () =>
            emblem(c, j ? "moon" : "sun", t),
          );
      }
      disc(c, 0, 0, 7, cream);
    } else if (m === "sand") {
      for (let i = 0; i < 80; i++) {
        const u = (t * 0.7 + i / 80) % 1;
        disc(
          c,
          43 * cos(i * 4) * abs(2 * u - 1),
          50 - u * 100,
          2.4,
          i % 2 ? cream : "#e1abfc",
        );
      }
      ring(c, 0, -49, 48, 9, cream);
      ring(c, 0, 49, 48, 9, gold);
    } else if (m === "geode" || m === "ore") crystalFan(c, m, t);
    else if (m === "foam" || m === "bubbles") {
      for (let j = 0; j < 9 + count; j++) {
        const u = (t * 0.53 + j * 0.17) % 1;
        bubble(c, 60 * sin(7 * j + u * 4), 65 - u * 166, 4 + 10 * sin(PI * u));
      }
      if (t < 1.88) bubble(c, 0, 0, 31 + 9 * sin(t * 4));
      else
        for (let j = 0; j < 10; j++)
          star(
            c,
            60 * cos((j * tau) / 10),
            60 * sin((j * tau) / 10),
            15 * clip(2.6 - t),
          );
    } else if (m === "prism") gem(c, "#cc91ff");
    else if (m === "pendulum") moon(c);
    else if (m === "raincloud") cloud(c);
    else if (m === "rays") sun(c, t);
    else emblem(c, m, t);
  });
  // On the third tap the smaller shapes follow the prop, then burst away from it.
  if (count > 1) {
    const u = clip((t - 1.42) / 2.24);
    const r = 28 + 93 * ease(u);
    c.globalAlpha = fade * sin(PI * u);
    if (count === 2) ring(c, x, y, r, r * 0.75, hue);
    else {
      const satellite = {
        books: "plane",
        lantern: "flame",
        bed: "star",
        desk: "comet",
        shelf: "music",
        picture: m === "ticker" ? "star" : "rose",
        plant: "frond",
        charm: "star",
        clock: "moon",
        equipment: "gem",
        cushion: "feather",
      }[slot];
      for (let j = 0; j < 6; j++) {
        const a = tau * (j / 6 + ease(u));
        at(
          c,
          x + r * cos(a),
          y + 0.69 * r * sin(a),
          a + PI / 2,
          0.56 * sin(PI * u),
          () => emblem(c, satellite, t),
        );
      }
    }
  }
  for (let i = 0; i < 7 + 5 * count; i++) {
    const u = (t * 0.54 + i * 0.153) % 1;
    const dx = x * u + 32 * sin(t * 4 + i),
      dy = y * u - 54 * sin(PI * u) + 32 * cos(i * 5);
    c.globalAlpha = fade * sin(PI * u);
    star(c, dx, dy, 5 + 5 * sin(PI * u), i % 2 ? cream : hue);
  }
  c.restore();
}
