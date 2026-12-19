type CanvasPaint = string | CanvasGradient | CanvasPattern;
type PortraitPainter = (
  canvas: HTMLCanvasElement,
  id: string,
  level: number,
  time?: number,
  upgrade?: number,
) => void;
interface LivingPortrait {
  image: HTMLImageElement;
  canvas: HTMLCanvasElement;
  portrait: PortraitPainter | null;
  landscape: boolean;
  id: string;
  level: number;
  from: number;
  to: number;
  start: number | null;
  origin: number;
}
import { paintJoker } from "./joker-art";
// The stills and the upgrade sequence share the same drawing at integer levels.
const colors: Record<string, string> = {
  seed: "#67dfff",
  affirmation: "#baff62",
  trunk: "#ce94ff",
  flower: "#ffcb62",
};
const turn = Math.PI * 2;
const clamp = (x: number) => Math.max(0, Math.min(1, x));
function ease(x: number) {
  const t = clamp(x);
  return t * t * (3 - 2 * t);
}

function gradient(fill: CanvasGradient, stops: string[]) {
  stops.forEach((color, i) => fill.addColorStop(i / (stops.length - 1), color));
  return fill;
}

// Only these two layers are identical across all levels and frames.
let islandArt: HTMLCanvasElement | undefined,
  crownArt: HTMLCanvasElement | undefined;

export function paintGrowth(
  canvas: HTMLCanvasElement,
  id: string,
  level: number,
  time = 0,
  seconds: number | null = null,
) {
  let ctx = canvas.getContext("2d")!;
  function layer(
    width: number,
    height: number,
    x: number,
    y: number,
    draw: () => void,
  ) {
    const target = ctx;
    const sprite = document.createElement("canvas");
    sprite.width = width * 2;
    sprite.height = height * 2;
    ctx = sprite.getContext("2d")!;
    ctx.scale(2, 2);
    ctx.translate(x, y);
    ctx.lineJoin = ctx.lineCap = "round";
    draw();
    ctx = target;
    return sprite;
  }
  ctx.setTransform(canvas.width / 320, 0, 0, canvas.height / 280, 0, 0);
  ctx.clearRect(0, 0, 320, 280);
  const light = colors[id];
  const pulse = Math.sin(Math.PI * time);
  const living = seconds !== null;
  const phase = Number(seconds) * (1.25 + 0.065 * level);
  const wave = (rate: number, delay = 0) =>
    living ? Math.sin(phase * rate + delay) : 0;
  const breeze = (delay = 0) =>
    0.73 * wave(1, delay) + 0.27 * wave(2.31, delay + 0.7);
  const glint = (delay = 0) => Math.pow(Math.max(0, wave(1.7, delay)), 8);
  const stage = (n: number) => ease(level - n + 1);
  const linear = (
    x: number,
    y: number,
    u: number,
    v: number,
    ...stops: string[]
  ) => gradient(ctx.createLinearGradient(x, y, u, v), stops);
  function shape(
    d: string,
    fill: CanvasPaint | null,
    stroke: CanvasPaint | null = null,
    width = 1,
  ) {
    const path = new Path2D(d);
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill(path);
    }
    if (stroke) {
      ctx.lineWidth = width;
      ctx.strokeStyle = stroke;
      ctx.stroke(path);
    }
  }
  function oval(
    x: number,
    y: number,
    rx: number,
    ry: number,
    fill: CanvasPaint,
  ) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, turn);
    ctx.fillStyle = fill;
    ctx.fill();
  }
  function glow(x: number, y: number, r: number, color: string) {
    oval(
      x,
      y,
      r,
      r,
      gradient(ctx.createRadialGradient(x, y, 0, x, y, r), [
        color,
        color.slice(0, 7) + "00",
      ]),
    );
  }
  function star(x: number, y: number, size: number, color: string) {
    glow(x, y, size * 2, color + "84");
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(size, size);
    shape(
      "M0 -1.5 Q.09 -.13 1 0 Q.09 .13 0 1.5 Q-.09 .13 -1 0 Q-.09 -.13 0 -1.5",
      "#fffada",
    );
    ctx.restore();
  }

  function dew(x: number, y: number, radius: number, delay = 0) {
    const shift = wave(1.7, delay);
    const shine = glint(delay);
    glow(x, y, radius * (2 + shine), "#86fff799");
    oval(
      x,
      y,
      radius,
      radius * 1.08,
      linear(
        x - radius,
        y - radius,
        x + radius,
        y + radius,
        "#f1ffff",
        "#66e7fd",
        "#1a809f",
        "#cdfff5",
      ),
    );
    oval(
      x + radius * (0.42 * shift - 0.16),
      y - radius * 0.4,
      radius * 0.33,
      radius * 0.28,
      "white",
    );
    if (shine)
      star(
        x + radius * 0.26,
        y - radius * 0.44,
        radius * 1.65 * shine,
        "#d1ffff",
      );
  }

  function ripple(x: number, y: number, progress: number) {
    ctx.save();
    ctx.globalAlpha = 0.85 * Math.sin(progress * Math.PI);
    ctx.strokeStyle = "#b3faff";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(x, y, 42 * progress, 10 * progress, 0, 0, turn);
    ctx.stroke();
    ctx.restore();
  }

  // Draw each blade from its attachment point. Its width opens after the tip extends.
  function leaf(
    x: number,
    y: number,
    angle: number,
    length: number,
    width: number,
    growth = 1,
    dark = false,
  ) {
    if (growth <= 0) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle * (0.45 + growth * 0.55));
    ctx.scale((width * growth * growth) / 20, (length * growth) / 70);
    const top = dark
      ? ["#a4d168", "#27885e", "#123d45"]
      : ["#fbff96", "#89ce37", "#14744e"];
    shape(
      "M0 0 C-35 -19 -15 -55 0 -70 C-3 -55 43 -29 0 0",
      linear(0, -68, 12, 0, ...top),
      "#153d37",
      2,
    );
    shape("M0 -1 Q-6 -30 0 -68 C-2 -55 41 -29 0 -1", "#0a58394d");
    shape("M-12 -21 Q-22 -37 -1 -66 Q-13 -44 -12 -21", "#ffffc575");
    shape(
      "M0 0 Q-6 -25 0 -65 M-2 -15 Q7 -29 13 -30 M-3 -30 L-13 -42 M-2 -40 L6 -48",
      null,
      "#edff9ba8",
      1.8,
    );
    ctx.restore();
  }

  function island() {
    oval(160, 246, 92, 12, "#0908225c");
    shape(
      "M62 222 L91 201 138 195 181 197 219 202 256 222 230 243 189 252 132 253 87 243Z",
      linear(0, 202, 0, 254, "#ae7343", "#553148", "#211934"),
      "#141326",
      3,
    );
    shape(
      "M66 223 L100 226 119 247 88 241 M118 230 L153 229 138 250 M155 231 L197 229 173 250 M213 225 L250 221 221 240",
      "#8d5b5c",
    );
    oval(
      159,
      216,
      89,
      20,
      linear(0, 198, 0, 236, "#47313a", "#9f6b46", "#533747"),
    );
    shape(
      "M74 216 Q101 191 152 201 Q109 203 107 211 L90 210 96 216 85 214 89 224Z M197 201 Q241 204 250 224 L225 218 230 214 211 214Z",
      "#a7bd57",
    );
    for (let i = 0; i < 27; i++) {
      const x = 160 + Math.sin(i * 19) * (62 + (i % 5) * 5);
      const y = 214 + Math.cos(i * 19) * 13;
      const r = 2 + (i % 5);
      oval(x, y, r * 1.4, r, "#493041");
      oval(x - 1, y - 2, r * 1.3, r * 0.8, i % 3 ? "#96654f" : "#c7945b");
      oval(x - 2, y - 3, r * 0.65, 1.3, "#fbd9959e");
    }
    for (const side of [-1, 1]) {
      for (let i = 0; i < 3; i++)
        leaf(
          160 + side * 64,
          214,
          side * (0.4 + i * 0.52),
          24 - i * 3,
          7,
          1,
          true,
        );
    }
  }

  function seed() {
    const open = stage(3) + stage(4) + stage(5);
    const lift =
      10 * stage(2) +
      4 * open +
      8 * stage(6) +
      4 * pulse +
      (level > 1 ? 3 * breeze() : 0);
    if (living && level >= 4) ripple(160, 219, (seconds / 3.2) % 1);
    ctx.save();
    ctx.translate(160, 148 - lift);
    for (let i = -2; i <= 2; i++) {
      const growth = stage(2 + Math.abs(i));
      if (!growth) continue;
      ctx.save();
      ctx.translate(0, 34);
      ctx.scale(growth, growth * (1 + lift / 55));
      const d = `M0 0 Q${i * 7 - 12} 23 ${i * 17} 27 T${i * 31 + 4} 51`;
      shape(d, null, "#2278ab", 6);
      shape(d, null, "#b2ffff", 2.5);
      if (living) {
        ctx.setLineDash([6, 90]);
        ctx.lineDashOffset = -Number(seconds) * 44 + i * 19;
        shape(d, null, "#ffffff", 4);
        ctx.setLineDash([]);
      }
      if (level > 4)
        shape(`M${i * 17} 27 q-16 4 -19 14`, null, "#67dfff", 2 * stage(5));
      ctx.restore();
    }
    glow(0, -4, 77 + open * 4, "#4cbfff80");
    oval(
      0,
      1,
      29,
      39,
      linear(-20, -30, 10, 35, "#c1ffff", "#50dcff", "#2958a2"),
    );
    if (open) star(0, -9, open * (6 + 2.8 * wave(2)), light);
    if (living && level >= 3) glow(0, -10, 35 + 17 * wave(2), "#9dfbffcc");
    ctx.save();
    ctx.translate(0, 42 * (1 - stage(2)));
    ctx.rotate((0.085 * breeze()) / level);
    ctx.translate(0, -42 * (1 - stage(2)));
    ctx.rotate(0.46 * (1 - stage(2)) + 0.1 * (1 - open / 3));
    for (const sign of [-1, 1]) {
      ctx.save();
      ctx.translate(sign * open * 4, 0);
      ctx.rotate(sign * open * (0.146 + 0.018 * wave(2)));
      ctx.scale(sign, 1);
      const shell =
        sign < 0
          ? ["#fff7b2", "#eda057", "#a95330", "#5d2b37"]
          : ["#ffc265", "#ad552e", "#733034", "#361e35"];
      shape(
        "M0 -68 C12 -49 63 -11 42 23 Q29 49 0 45 L0 22 5 10 0 4 0 -17 4 -29 0 -33Z",
        linear(24, -58, 7, 50, ...shell),
        "#432035",
        3,
      );
      shape(
        "M1 -62 Q54 -5 28 24 Q42 -3 1 -62 M0 -54 Q34 -2 14 29 Q25 -4 0 -54",
        "#ffcb7a95",
      );
      shape(
        "M2 -36 L6 -29 2 -17 2 4 7 11 2 22 2 43",
        null,
        stage(2) ? "#c2fcff" : "#ffd87e",
        1.8 + stage(2) * 3,
      );
      if (sign < 0) {
        oval(30, -10 + 5 * wave(1), 5, 9, "#fff2bbbe");
        if (living) star(30, -14 + 5 * wave(1), 11 * glint(0.3), "#ffe495");
      }
      ctx.restore();
    }
    ctx.restore();
    if (level > 1)
      star(1, -17 + 7 * wave(2), (9 + 5 * wave(2)) * stage(2), light);
    if (living && level >= 5) {
      for (let i = 0; i < level - 3; i++) {
        const a = phase + (i * turn) / (level - 3);
        star(
          76 * Math.cos(a),
          10 + 14 * Math.sin(a) - 22 * Math.cos(a),
          4 + 2 * Math.sin(a),
          light,
        );
      }
    }
    leaf(0, -23, -0.83 + 0.14 * breeze(0.6), 65, 21, stage(6));
    leaf(0, -22, 0.75 + 0.13 * breeze(-0.6), 79, 23, stage(7));
    if (living && level === 7) {
      const angle = 0.75 + 0.13 * breeze(-0.6);
      dew(48 * Math.sin(angle), -22 - 48 * Math.cos(angle), 6, 1);
    }
    ctx.restore();
    if (living && level <= 3) {
      const t = (seconds / (4.8 - level * 0.4)) % 1;
      const tip = level === 1 ? 194 + 6 * breeze() : 160;
      if (t < 0.7) {
        const fall = clamp((t - 0.52) / 0.18);
        dew(tip, 36 + fall * fall * (45 - lift), 9 * ease(t / 0.45), 1.6);
      } else {
        const flash = Math.sin((Math.PI * (t - 0.7)) / 0.3);
        star(tip, 86 - lift, 17 * flash, light);
      }
    }
    if (time) {
      const y = 18 + ease(time / 0.36) * 86;
      ctx.globalAlpha = 1 - ease((time - 0.28) / 0.13);
      glow(160, y, 28, "#55bfffca");
      shape(
        `M160 ${y - 23} q-21 32 0 33 q21 -1 0 -33`,
        linear(149, y, 171, y, "#dcffff", "#37b3ff", "#a3ffff"),
      );
      ctx.globalAlpha = 1;
    }
  }

  function butterfly() {
    ctx.save();
    const flight = Number(seconds) * 1.13;
    ctx.translate(
      160 + Math.sin(flight) * 96,
      65 + 27 * Math.cos(2 * flight) + 6 * wave(4),
    );
    ctx.rotate(0.4 * Math.cos(flight));
    for (const sign of [-1, 1]) {
      ctx.save();
      ctx.scale(sign * (0.63 + 0.37 * wave(8)), 1);
      const wing = linear(0, 0, 20, -11, "#ef6d29", "#ffdc51", "#fff9dd");
      shape(
        "M0 0 Q16 -22 22 -13 Q26 -4 13 0 Q23 10 11 11 Q4 11 0 0",
        wing,
        "#6a3326",
        1.8,
      );
      oval(15, -7, 3, 3, "#fff8cd");
      ctx.restore();
    }
    oval(0, 0, 2, 8, "#412134");
    ctx.restore();
  }

  function sprout() {
    const height = 76 + (level - 1) * 14;
    const sway =
      pulse * Math.sin(time * turn) * 13 + (10 + level) * breeze(0.4);
    const stemX = (t: number) =>
      160 + 108 * t * (1 - t) * (1 - 2 * t) + t * sway;
    const stemY = (t: number) => 220 - t * height;
    const stem = `M160 220 C${196 + sway / 3} ${220 - height / 3} ${124 + (sway * 2) / 3} ${220 - (height * 2) / 3} ${160 + sway} ${220 - height}`;
    shape(stem, null, "#133d3a", 12);
    shape(
      stem,
      null,
      linear(145, 0, 171, 0, "#548e37", "#ccf06b", "#52a33b"),
      8,
    );
    for (let n = 1; n <= 7; n++) {
      const g = stage(n);
      if (!g) continue;
      const t = Math.min(1, (n + 0.35) / (level + 0.35));
      const side = n % 2 ? -1 : 1;
      const angle =
        side * (0.78 + (1 - t) * 1.1 + 0.15 * Math.sin(10 * time + n) * pulse) +
        0.16 * breeze(-1.6 * t) +
        side * 0.06 * wave(2.1, n);
      const length = 56 + (1 - t) * 40;
      leaf(stemX(t), stemY(t), angle, length, 24 + 5 * (1 - t), g, n % 3 === 0);
      if (living) {
        const reach = length * (0.5 + 0.13 * wave(1.3, n));
        const x = stemX(t) + reach * Math.sin(angle);
        const y = stemY(t) - reach * Math.cos(angle);
        if (
          n === 1 ||
          (level >= 3 && n === level) ||
          (n >= 3 && n <= level - 2)
        ) {
          dew(x, y, 5 + (n % 3), n * 2.1);
        } else {
          star(x, y, 8 * glint(n * 1.2), "#f6ffc5");
        }
        if (level >= 4 && n === 2) {
          const fall = (seconds / 4.7) % 1;
          const tipX = stemX(t) + length * Math.sin(angle);
          const tipY = stemY(t) - length * Math.cos(angle);
          if (fall < 0.74) {
            dew(
              tipX,
              tipY + 4 + (211 - tipY) * clamp((fall - 0.56) / 0.18) ** 2,
              6 * ease(fall / 0.5),
              1.2,
            );
          } else ripple(tipX, 215, (fall - 0.74) / 0.26);
        }
      }
    }
    leaf(
      160 + sway,
      220 - height,
      0.63 * Math.cos((level - 1) * Math.PI) + 0.2 * breeze(-1.8),
      39,
      16,
    );
    if (living) {
      if (level === 7) butterfly();
      if (level >= 6) {
        for (let i = 0; i < level; i++) {
          const drift = (seconds / 5 + i / level) % 1;
          const x = 160 + 88 * Math.cos(drift * turn + i);
          star(x, 218 - 186 * drift, 5 * Math.sin(Math.PI * drift), light);
        }
      }
      return;
    }
    for (let n = 0; n < 3; n++) {
      const g = stage(5 + n);
      if (!g) continue;
      const t = (n + 3.35) / (level + 0.35);
      const side = n % 2 ? 1 : -1;
      const x = stemX(t) + side * 33;
      const y = stemY(t) - 14;
      glow(x, y, 15 * g, "#bfff6180");
      oval(
        x,
        y,
        6 * g,
        7 * g,
        linear(x - 4, y - 5, x + 5, y + 5, "#fcffda", "#83eee3", "#286074"),
      );
      oval(x - 1, y - 3, 2 * g, 2 * g, "white");
    }
  }

  function crown() {
    for (let j = 0; j < 12; j++) {
      const px = j < 9 ? 25 * Math.cos((j * turn) / 9) : (j - 10) * 12;
      const py = j < 9 ? 19 * Math.sin((j * turn) / 9) : -4;
      const shade = py > 7 ? ["#a65cc1", "#422455"] : ["#ee9dff", "#7734ac"];
      oval(px, py, 19, 17, linear(px, py - 15, px + 5, py + 13, ...shade));
      shape(`M${px - 13} ${py - 6} q7 -15 21 -5 q-9 -4 -21 5`, "#ffe0fc80");
    }
    for (let j = 0; j < 23; j++) {
      const px = Math.cos(j * 2.4) * Math.sqrt(j) * 7;
      const py = Math.sin(j * 2.4) * Math.sqrt(j) * 5;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(Math.sin(j * 4.2));
      shape("M-7 0 Q-3 -9 7 -5 Q6 3 -7 0", py > 4 ? "#5b278392" : "#ffbcff93");
      ctx.restore();
    }
  }

  function tree() {
    ctx.save();
    ctx.translate(160, 216);
    ctx.scale(0.68 + 0.052 * level, 0.64 + 0.047 * level);
    const branchWind = (i: number) => (4 + level * 0.45) * breeze(i * -0.5);
    const limbs = [
      [-55, -118],
      [48, -122],
      [-87, -79],
      [81, -87],
      [-32, -165],
      [29, -166],
      [0, -141],
    ];
    limbs.forEach(([x, y], i) => {
      const grow = stage(Math.max(1, i));
      if (!grow) return;
      ctx.save();
      ctx.translate(-5, -52);
      ctx.scale(grow, grow);
      ctx.transform(1, 0, branchWind(i) / (y + 52), 1, 0, 0);
      const fork = `M0 0 Q${x * 0.88} -7 ${x} ${y + 52} m${-x * 0.27} ${-(y + 52) * 0.64} l${x * 0.52} -19`;
      shape(fork, null, "#352138", 14);
      shape(fork, null, "#9c5351", 9);
      shape(fork, null, "#fabc74", 3);
      if (living && level >= 3) {
        ctx.setLineDash([11, 170]);
        ctx.lineDashOffset = -seconds * 49 + 21 * i;
        shape(fork, null, "#fff6c1", 4);
        ctx.setLineDash([]);
      }
      ctx.restore();
    });
    ctx.translate(-160, -216);
    const wood = linear(
      132,
      0,
      182,
      0,
      "#311b37",
      "#ba6851",
      "#f5b765",
      "#884241",
      "#39203c",
    );
    shape(
      "M97 218 Q163 205 146 159 C124 121 173 108 143 65 Q186 96 164 129 C156 169 188 146 175 194 Q190 211 224 220 L178 214 187 225 154 217 132 226 136 215Z",
      wood,
      "#351e32",
      3,
    );
    shape(
      "M124 213 Q168 198 151 161 Q141 133 159 116 Q150 140 163 161 Q177 195 143 210 M158 214 Q182 199 168 175 Q189 204 158 214",
      "#ffcc7c",
    );
    shape(
      "M156 186 Q132 154 157 128 Q182 165 156 186",
      "#48203a",
      "#e4975c",
      3,
    );
    shape("M156 174 Q144 157 157 142 Q170 161 156 174", "#ec9fff");
    glow(157, 157, 24 + 8 * pulse + 11 * wave(2), "#ed68ff96");
    if (living) star(157, 157, 5 + 7 * glint(), light);
    ctx.translate(160, 216);
    leaf(-13, -144, -0.68, 25, 11, 1 - stage(4));
    leaf(-14, -144, 0.76, 22, 10, 1 - stage(4));
    const crowns = [
      [-51, -118],
      [42, -112],
      [-87, -81],
      [78, -88],
      [-40, -160],
      [37, -157],
      [0, -139],
      [0, -177],
    ];
    crowns.forEach(([x, y], i) => {
      const growth = stage(Math.max(1, i));
      if (!growth) return;
      const r = (29 + 1.4 * level) * growth;
      ctx.save();
      ctx.translate(
        x * growth + Math.sin(i + time * 8) * pulse * 4 + branchWind(i),
        -52 + (y + 52) * growth + 2 * wave(1.3, i),
      );
      ctx.rotate(0.08 * breeze(i * -0.5));
      ctx.scale(r / 40, r / 40);
      crownArt ??= layer(94, 80, 47, 40, crown);
      ctx.drawImage(crownArt, -47, -40, 94, 80);
      ctx.restore();
    });
    for (let k = 0; k < 8; k++) {
      const g = stage([4, 4, 5, 6, 6, 7, 5, 7][k]);
      if (!g) continue;
      const [anchor, base] = [
        [-53, -108],
        [63, -94],
        [-97, -74],
        [16, -134],
        [44, -141],
        [-23, -136],
        [89, -87],
        [-66, -150],
      ][k];
      const top = anchor + branchWind([0, 1, 2, 6, 5, 6, 3, 4][k]);
      const pendulum = 0.33 * wave(1.6, k * 0.8);
      const cord = (12 + (k % 3) * 5) * g;
      const x = top + cord * Math.sin(pendulum);
      const y = base + cord * Math.cos(pendulum);
      shape(`M${top} ${base} L${x} ${y}`, null, "#f7d8a4", 1.4);
      glow(x, y, (18 + glint(k) * 19) * g, "#ffbf3b99");
      oval(
        x,
        y,
        6 * g,
        7 * g,
        linear(x, y - 6, x, y + 7, "#fffdab", "#ff872d", "#ba394e"),
      );
      oval(x - 1, y - 3, 2 * g, 2 * g, "#fffacf");
      if (living) star(x, y, 9 * glint(k), "#ffcc6d");
    }
    if (living && level === 7) {
      for (let i = 0; i < 6; i++) {
        const t = (seconds / 4.5 + i / 6) % 1;
        const x = 119 * Math.cos(turn * t);
        const y = -36 - t * 136 - 8 * wave(2, i);
        const r = Math.sin(t * Math.PI);
        glow(x, y, 15 * r, "#ffb353c9");
        star(x, y, 5 * r, "#ffbb65");
      }
    }
    if (living && level >= 2) {
      for (let i = 0; i < level - 1; i++) {
        const fall = (seconds / (4.8 + i * 0.27) + i * 0.41) % 1;
        ctx.save();
        ctx.globalAlpha = Math.sin(Math.PI * fall);
        ctx.translate(
          (i % 2 ? 1 : -1) * (68 + fall * 52) + 12 * wave(2, i),
          -101 + 108 * fall,
        );
        ctx.rotate(fall * 8 + i);
        ctx.scale(1, 0.7 + 0.45 * wave(2, i));
        shape("M-12 0 Q1 -12 12 0 Q-1 12 -12 0", i % 2 ? "#f8bbff" : "#c386ff");
        ctx.restore();
      }
    }
    ctx.restore();
  }

  function flower() {
    const x = 160 + 12 * breeze(-1);
    const y = 134 - (level - 1) * 5 + 3 * wave(1.6);
    const stem = `M160 223 Q${180 + 5 * breeze()} 170 ${x} ${y}`;
    shape(stem, null, "#1b4e43", 12);
    shape(stem, null, "#b8d944", 5);
    for (const side of [-1, 1]) {
      leaf(163, 218, side * 1.25 + 0.1 * breeze(side), 79, 22);
      leaf(163, 220, side * 1.67, 58, 18, 1, true);
      leaf(166, 198, side * 0.95, 80, 19, stage(3), true);
    }
    for (const side of [-1, 1]) {
      const grow = stage(side < 0 ? 5 : 6);
      if (!grow) continue;
      ctx.save();
      ctx.translate(163, 208);
      ctx.rotate(0.09 * breeze(side));
      ctx.scale(side * grow, grow);
      shape("M0 0 Q70 6 94 -48", null, "#79bd5f", 5);
      ctx.translate(94, -48);
      ctx.rotate(0.16 * wave(1.6, side));
      const bloom = 1 + 0.1 * wave(2, side);
      ctx.scale(bloom, bloom);
      for (let k = 0; k < 8; k++) {
        ctx.rotate(turn / 8);
        shape(
          "M0 1 Q-16 -12 0 -29 Q17 -13 0 1",
          linear(0, -29, 0, 0, "#fff9b4", "#ffb035", "#b33148"),
          "#942535",
          1.4,
        );
      }
      oval(0, 0, 7, 7, "#ffec91");
      ctx.restore();
    }
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(0.07 * Math.sin(time * 10) * pulse + 0.12 * breeze(-1.4));
    // Outer whorls unfold first, each petal curving away from the centre.
    for (let row = 0; row < 3; row++) {
      const open = clamp((level - 1 - row * 1.4) / 2.8);
      const count = 10 - row * 2;
      for (let i = 0; i < count; i++) {
        const side = i % 2 ? 1 : -1;
        const angle = (side * (i + 1) * Math.PI) / count;
        const spread = ease(open * (1.15 - 0.15 * Math.cos(i * 3)));
        ctx.save();
        const flutter = wave(1.7, -row * 0.85 + angle);
        ctx.rotate(
          angle * (0.16 + 0.84 * spread) +
            row * 0.13 * spread +
            0.049 * flutter,
        );
        ctx.scale(
          1 + 0.04 * flutter,
          1 + 0.065 * wave(1.7, -row * 0.85 + 0.25 * angle),
        );
        ctx.scale(
          0.66 + 0.34 * spread,
          (1 - 0.18 * row) * (0.61 + spread * 0.39),
        );
        const silk =
          row === 1
            ? linear(
                -14,
                -85,
                8,
                -4,
                "#fff5b3",
                "#ff9c45",
                "#f04443",
                "#93244c",
              )
            : linear(
                -20,
                -81,
                14,
                -4,
                "#ffffdf",
                "#ffde79",
                "#ff9162",
                "#a43258",
              );
        shape(
          "M0 5 C-9 -4 -41 -54 0 -88 C36 -62 20 -15 0 5",
          silk,
          "#8b3d3c",
          1.9,
        );
        shape("M-2 -4 Q-34 -58 0 -87 Q-22 -53 -2 -4", "#fffed1");
        shape(
          "M0 -8 Q-9 -49 0 -83 Q-4 -46 0 -8 M2 -5 Q20 -48 4 -81 Q30 -47 2 -5",
          "#fff9b76b",
        );
        ctx.restore();
      }
    }
    for (const side of [-1, 1])
      leaf(
        0,
        10,
        side * (0.36 + stage(2) * 1.5 + 0.09 * wave(1.7)),
        61,
        17,
        1 - stage(3),
        true,
      );
    const heart = stage(3);
    glow(0, 0, 42 * heart, "#ffb607d9");
    oval(0, 0, 21 * heart, 21 * heart, "#9f3c27");
    for (let i = 0; i < 35; i++) {
      const radius = Math.sqrt(i) * 3.1 * heart;
      oval(
        radius * Math.cos(i * 2.4),
        radius * Math.sin(i * 2.4),
        3 * heart,
        3 * heart,
        i % 2 ? "#fff6ac" : "#ffb62b",
      );
    }
    if (living && level >= 2) {
      for (let i = 0; i < level * 2; i++) {
        const t = (seconds / 3.8 + i * 0.618) % 1;
        const dustX = (19 + 86 * t) * Math.sin(i * 2.4 + t * 1.5);
        const dustY = (18 + 50 * t) * Math.cos(i * 2.4 + t * 1.5) - t * 41;
        star(dustX, dustY, 4.6 * Math.sin(t * Math.PI), "#ffe774");
      }
      glow(0, 0, (24 + 10 * wave(1.7)) * heart, "#ffdf6ab3");
      if (level >= 4) {
        const a = -seconds * 1.25;
        for (let i = 0; i < 7; i++) {
          const trail = a + 0.075 * i;
          const radius = 73 + 8 * wave(1.5);
          star(
            radius * Math.cos(trail),
            radius * Math.sin(trail),
            9 - i * 1.3,
            "#ffed9d",
          );
        }
      }
    }
    if (level > 6) {
      if (living) ctx.rotate(phase * 0.27);
      for (let i = 0; i < 8; i++) {
        ctx.rotate(turn / 8);
        star(0, -96, stage(7) * (6 + 3 * wave(2, i)), "#fff694");
      }
      star(0, 0, stage(7) * 20, "#fff694");
    }
    ctx.restore();
  }

  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  glow(160, 135, 118, light + "46");
  const halo = stage(5) * 0.4 + stage(6) * 0.3 + stage(7) * 0.3;
  if (halo) {
    ctx.save();
    ctx.translate(160, 133);
    ctx.rotate(time * turn + phase * 0.065);
    ctx.globalAlpha = halo * 0.8;
    for (const radius of [108, 114]) {
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, turn);
      ctx.strokeStyle = light;
      ctx.lineWidth = radius === 108 ? 2 : 1;
      ctx.stroke();
    }
    for (let i = 0; i < 12; i++) {
      ctx.rotate(turn / 12);
      star(0, -111, i % 3 ? 3 : 7, light);
    }
    ctx.restore();
  }
  islandArt ??= layer(208, 84, -56, -182, island);
  ctx.drawImage(islandArt, 56, 182, 208, 84);
  (
    ({ seed, affirmation: sprout, trunk: tree, flower }) as Record<
      string,
      () => void
    >
  )[id]();

  for (let i = 0; i < 6 + 2 * level; i++) {
    const x = 160 + Math.sin(i * 23.5) * (76 + (i % 6) * 9);
    const y = 128 + Math.cos(i * 23.5) * (90 + (i % 3) * 12);
    star(
      x,
      y + 4 * wave(0.84, i),
      (i % 4 === 0 ? 5 : 2) * (1 + 0.65 * wave(1.4, i * 2.3)) + pulse * 2,
      light,
    );
  }
  if (!time || time >= 1) return;
  for (let i = 0; i < 32; i++) {
    const t = clamp((time - 0.03 - (i % 5) * 0.045) * 1.35);
    const angle = i * 2.4;
    ctx.globalAlpha = Math.sin(t * Math.PI);
    if (id === "seed") {
      const r = t * 132;
      star(
        160 + Math.cos(angle) * r,
        211 + Math.sin(angle) * r * 0.29 - 90 * t * t,
        4,
        light,
      );
    } else if (id === "affirmation") {
      const a = angle + t * turn;
      const x = 160 + Math.cos(a) * (88 - 40 * t);
      const y = 213 - t * 199 + Math.sin(a) * 21;
      if (i % 3) star(x, y, 4, light);
      else leaf(x, y, a, 20, 7);
    } else if (id === "trunk") {
      const r = 29 + t * 105;
      const x = 160 + Math.cos(angle) * r;
      const y = 121 + Math.sin(angle) * r * 0.76;
      glow(x, y, 13, "#ffb784ac");
      oval(x, y, 3, 3, "#fff1c5");
    } else {
      ctx.save();
      ctx.translate(
        160 + Math.cos(angle + t) * t * 147,
        112 + Math.sin(angle + t) * t * 114 + 55 * t * t,
      );
      ctx.rotate(angle + t * 6);
      ctx.scale(1, Math.cos(angle + t * 8));
      shape("M0 -10 Q13 1 0 10 Q-11 0 0 -10", i % 2 ? "#ffc55a" : "#fff3c8");
      ctx.restore();
    }
  }
  ctx.globalAlpha = 1;
}

export function animateGrowth(
  canvas: HTMLCanvasElement,
  card: { id: string },
  level: number,
) {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const start = performance.now();
  function frame(now: number) {
    if (!canvas.isConnected) return;
    const time = reduced.matches ? 1 : clamp((now - start) / 2100);
    paintGrowth(canvas, card.id, level - 1 + ease((time - 0.14) / 0.67), time);
    if (time < 1) requestAnimationFrame(frame);
  }
  frame(start);
}

// Only the large illustration changes. Its thumbnail and the owned level stay intact.
const portraits = new WeakMap<HTMLImageElement, LivingPortrait>();
export function previewArt(
  image: HTMLImageElement,
  level: number,
  src: string,
) {
  const picture = portraits.get(image)!;
  picture.from = picture.level;
  picture.to = level;
  picture.start = 0;
  image.dataset.level = String(level);
  image.src = src;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
    picture.level = level;
    picture.start = null;
  }
}

// Share one clock across visible cards and keep the stills for reduced motion.
export function animateCardArt(
  screen: HTMLElement,
  dialog: HTMLDialogElement,
  paintQuiet: PortraitPainter,
  paintCourse: PortraitPainter,
  paintTraining: PortraitPainter,
) {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const inDialog = dialog.contains(screen);
  const pictures = [
    ...screen.querySelectorAll<HTMLImageElement>("img[data-illustration]"),
  ].map((image) => {
    const canvas = document.createElement("canvas");
    const landscape = image.dataset.illustration === "quiet";
    const portrait =
      image.dataset.illustration === "joker"
        ? paintJoker
        : image.dataset.illustration === "courses"
          ? paintCourse
          : ["training", "positive"].includes(image.dataset.illustration ?? "")
            ? paintTraining
            : null;
    canvas.width = landscape || portrait ? 540 : 400;
    canvas.height = portrait ? 420 : landscape ? 360 : 350;
    canvas.className = "live-plant";
    canvas.setAttribute("aria-hidden", "true");
    image.after(canvas);
    const picture: LivingPortrait = {
      image,
      canvas,
      portrait,
      landscape,
      id: image.dataset.artId!,
      level: Number(image.dataset.level),
      from: 0,
      to: 0,
      start: null,
      origin: 0,
    };
    if (image.closest(".guide-portrait")) portraits.set(image, picture);
    return picture;
  });
  let frameId = 0,
    last = 0;
  const visible = new Set<Element>();
  function frame(now: number) {
    if (now - last >= 1000 / 30 - 1) {
      last = now;
      for (const picture of pictures) {
        const { image, canvas, id, portrait, landscape } = picture;
        if (!visible.has(image)) continue;
        let progress = 0;
        if (picture.start != null) {
          // Start on the first visible frame, on the same clock as the plant particles.
          if (!picture.start) picture.start = picture.origin = now;
          progress = clamp((now - picture.start) / 980);
          picture.level =
            picture.from +
            (picture.to - picture.from) * ease((progress - 0.06) / 0.81);
          if (progress === 1) picture.start = null;
        }
        const { level } = picture;
        if (portrait) portrait(canvas, id, level, now / 1000, progress);
        else if (landscape) paintQuiet(canvas, id, level, now / 1000, progress);
        else
          paintGrowth(
            canvas,
            id,
            level,
            progress,
            (now - (picture.origin || 0)) / 1000,
          );
        if (!image.classList.contains("has-motion"))
          image.classList.add("has-motion");
      }
    }
    frameId = requestAnimationFrame(frame);
  }
  function update() {
    cancelAnimationFrame(frameId);
    if (reduced.matches) {
      for (const { image } of pictures) image.classList.remove("has-motion");
    } else if (visible.size && dialog.open === inDialog && !document.hidden) {
      frameId = requestAnimationFrame(frame);
    }
  }
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) visible.add(entry.target);
      else visible.delete(entry.target);
    }
    update();
  });
  for (const { image } of pictures) observer.observe(image);
  const modal = new MutationObserver(update);
  modal.observe(dialog, { attributes: true, attributeFilter: ["open"] });
  reduced.addEventListener("change", update);
  document.addEventListener("visibilitychange", update);
  return () => {
    cancelAnimationFrame(frameId);
    observer.disconnect();
    modal.disconnect();
    reduced.removeEventListener("change", update);
    document.removeEventListener("visibilitychange", update);
  };
}
