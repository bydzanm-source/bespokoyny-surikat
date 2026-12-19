import type { SlotId } from "../../game/types";
type CaveProfile = Record<SlotId, string>;
export interface CaveDiscovery {
  slot: string;
  kind: string;
  motif: string;
  action: string;
}
export interface CaveInteraction {
  id: string;
  x: number;
  y: number;
  contact: number;
  hand: number;
  count: number;
  approaching?: boolean;
  scene: CaveDiscovery;
}
interface Lantern {
  x: number;
  y: number;
  pin: number;
  width: number;
  height: number;
}
import { vignette, weave } from "./vignettes";
// Coordinates match the 1500 × 1000 painted panorama, before camera translation.
const panes = new Path2D(
  "M629 388Q645 282 742 273V391H630ZM758 273Q851 282 869 391H758ZM625 406H742V578H625ZM758 406H873V578H758Z",
);
const lights = [
  [165, 214, 11],
  [219, 245, 16],
  [269, 227, 10],
  [320, 206, 13],
  [452, 498, 5],
  [488, 466, 8],
  [506, 439, 8],
  [531, 395, 9],
  [554, 350, 8],
  [565, 298, 8],
  [831, 161, 10],
  [873, 199, 9],
  [1186, 208, 12],
  [1236, 230, 10],
  [1285, 251, 16],
  [1340, 220, 10],
];
const { sin, cos, PI } = Math;

function glow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  color: string,
  strength: number,
) {
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
  gradient.addColorStop(0, color);
  gradient.addColorStop(0.35, color + "77");
  gradient.addColorStop(1, color + "00");
  ctx.globalAlpha = strength;
  ctx.fillStyle = gradient;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}

function sparkle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  brightness: number,
) {
  ctx.globalAlpha = brightness;
  ctx.fillStyle = "#fff9ce";
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x + 1, y - 1, x + r * 0.8, y);
  ctx.quadraticCurveTo(x + 1, y + 1, x, y + r);
  ctx.quadraticCurveTo(x - 1, y + 1, x - r * 0.8, y);
  ctx.quadraticCurveTo(x - 1, y - 1, x, y - r);
  ctx.fill();
}

// A translucent vertical ray, stretched along two independently moving curtains.
function rayTexture() {
  const ray = document.createElement("canvas");
  ray.width = 2;
  ray.height = 160;
  const ctx = ray.getContext("2d")!;
  const shade = ctx.createLinearGradient(0, 0, 0, 160);
  shade.addColorStop(0, "#976aff00");
  shade.addColorStop(0.32, "#a078ff73");
  shade.addColorStop(0.68, "#26ddf9ab");
  shade.addColorStop(0.88, "#54ffbbef");
  shade.addColorStop(0.93, "#c8ffe1");
  shade.addColorStop(1, "#50faba00");
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, 2, 160);
  return ray;
}

function sky(
  ctx: CanvasRenderingContext2D,
  ray: HTMLCanvasElement,
  time: number,
  snow: boolean,
  wish: number,
) {
  ctx.save();
  ctx.clip(panes);
  for (let layer = 0; layer < 2; layer++) {
    const t = layer ? -time * 0.46 : time * 0.69;
    for (let column = 468; column < 656; column++) {
      const x = column / 0.75;
      const u = (x - 750) / 43;
      const wave = sin(u + t) + 0.36 * sin(2.6 * u - t);
      const bottom = 393 + 24 * wave - 12 * u - 31 * layer;
      const height = 88 + 19 * cos(2 * u + t) + 15 * sin(x * 0.37 - t);
      const fold = 0.64 + 0.19 * sin(9 * u + 2 * t) + 0.13 * sin(x * 0.53 + t);
      ctx.globalAlpha = fold * (layer ? 0.4 : 0.83);
      ctx.drawImage(ray, x, bottom - height, 1 / 0.75, height);
    }
  }
  if (snow) {
    ctx.fillStyle = "#efffff";
    for (let i = 0; i < 44; i++) {
      const y = 266 + ((i * 73 + time * (10 + (i % 11))) % 320);
      const x = 625 + ((i * 97) % 248) + 8 * sin(i + time * 0.67);
      ctx.globalAlpha = 0.42 + 0.28 * sin(i + time);
      ctx.beginPath();
      ctx.arc(x, y, 0.8 + (i % 3) * 0.55, 0, 2 * PI);
      ctx.fill();
    }
  }
  const phase = wish >= 0 && wish < 1 ? wish : (time + 4) % 15;
  if (phase < 1) {
    const x = 858 - phase * 218,
      y = 292 + phase * 111;
    const tail = ctx.createLinearGradient(x, y, x + 89, y - 45);
    tail.addColorStop(0, "#ffffeb");
    tail.addColorStop(1, "#68ffff00");
    ctx.globalAlpha = sin(PI * phase);
    ctx.strokeStyle = tail;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 89, y - 45);
    ctx.stroke();
    sparkle(ctx, x, y, 11, sin(PI * phase));
  }
  ctx.restore();
}

function lamp(ctx: CanvasRenderingContext2D, t: number, boost: number) {
  const sway = 2.8 * sin(t * 6) + 1.6 * sin(t * 13);
  const height = 27 + 4 * sin(t * 9.2) + 3 * sin(t * 17) + 8 * boost;
  glow(ctx, 1235, 510, 115 + height, "#ff8c26", 0.19 + height * 0.009);
  glow(ctx, 1235, 576, 71, "#ffb342", 0.11 + height * 0.006);
  ctx.save();
  ctx.translate(1235, 524);
  ctx.globalAlpha = 0.98;
  ctx.fillStyle = "#ffad24";
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(-14, -4, sway - 2, -height * 0.8, sway, -height);
  ctx.bezierCurveTo(sway + 1, -height * 0.7, 15, -6, 0, 0);
  ctx.fill();
  ctx.fillStyle = "#ffffcc";
  ctx.beginPath();
  ctx.ellipse(0, -7, 3.9, height * 0.26, sway * 0.07, 0, 2 * PI);
  ctx.fill();
  ctx.restore();
}

function oval(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string | CanvasGradient,
  angle = 0,
) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, w, h, angle, 0, PI * 2);
  ctx.fill();
}

function planetarium(ctx: CanvasRenderingContext2D, t: number, fade: number) {
  ctx.save();
  ctx.translate(0, -54);
  glow(ctx, 0, 0, 115, "#4737da", 0.75 * fade);
  glow(ctx, 0, 0, 52, "#ffac21", fade);
  ctx.globalAlpha = fade;
  oval(ctx, 0, 0, 17, 17, "#ffdc65");
  oval(ctx, -4, -5, 9, 8, "#fff6b7");
  for (let i = 0; i < 3; i++) {
    const radius = 44 + 33 * i;
    const a = i * 2.2 + t * (3 - i * 0.8);
    ctx.save();
    ctx.rotate(-0.27);
    ctx.beginPath();
    ctx.ellipse(0, 0, radius, radius * 0.43, 0, 0, 2 * PI);
    ctx.lineWidth = 2;
    ctx.strokeStyle = "#b0eeff88";
    ctx.stroke();
    ctx.translate(radius * cos(a), radius * 0.43 * sin(a));
    const r = 8 + i * 3;
    oval(ctx, 0, 0, r, r, ["#ff8873", "#46c5ff", "#be8cff"][i]);
    oval(ctx, -r * 0.26, -r * 0.32, r * 0.42, r * 0.32, "#fff9");
    if (i === 2) {
      ctx.beginPath();
      ctx.ellipse(0, 0, 22, 6, -0.35, 0, PI);
      ctx.strokeStyle = "#ffe99c";
      ctx.lineWidth = 4;
      ctx.stroke();
    }
    ctx.restore();
  }
  ctx.restore();
}

function lookingGlass(
  ctx: CanvasRenderingContext2D,
  item: CaveInteraction,
  t: number,
  fade: number,
) {
  // Start the projection at the brass lens, not the centre of its hit area.
  const shelf = item.id === "telescope";
  ctx.translate(shelf ? 395 : 1284, shelf ? 262 : 466);
  const reach = 1 - Math.exp(-6 * t);
  const x = 81 * reach,
    y = (-68 + 6 * sin(t * 3)) * reach;
  const beam = ctx.createLinearGradient(0, 0, x, y);
  beam.addColorStop(0, "#eaffff");
  beam.addColorStop(1, "#63ddff12");
  ctx.globalAlpha = fade * 0.67;
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(x - 32, y - 34);
  ctx.lineTo(x + 32, y + 34);
  ctx.fill();
  sparkle(ctx, 0, 0, 14, fade);
  ctx.translate(x, y);
  ctx.scale(reach, reach);
  if (!shelf) {
    // The brass desk telescope tracks a second body on a tilted orbit.
    ctx.save();
    ctx.rotate(0.58 + 0.23 * sin(t * 2));
    ctx.strokeStyle = "#ffda8b88";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 0, 102, 40, 0, 0, 2 * PI);
    ctx.stroke();
    for (let i = 0; i < item.count; i++) {
      const a = t * 2.7 + (2 * PI * i) / item.count;
      const dx = 102 * cos(a),
        dy = 40 * sin(a);
      glow(ctx, dx, dy, 27, "#ffb835", fade);
      sparkle(ctx, dx, dy, 10, fade);
    }
    ctx.restore();
  }
  glow(ctx, 0, 0, 105, "#70caff", fade);
  ctx.globalAlpha = fade;
  if (item.count === 3) {
    ctx.rotate(-0.43);
    ctx.scale(1, 0.62);
    for (let i = 0; i < 126; i++) {
      const r = 5 + i * 0.65;
      const a = (i * 2 * PI) / 3 + r * 0.066 - t * 1.65;
      oval(
        ctx,
        r * cos(a),
        r * sin(a) + 5 * sin(i * 7),
        2 + (i % 3),
        3,
        ["#88eeff", "#ffe7ae", "#edbfff"][i % 3],
      );
    }
    glow(ctx, 0, 0, 45, "#fff4c2", fade);
    sparkle(ctx, 0, 0, 25, fade);
    return;
  }
  const moon = item.count === 1;
  const disk = ctx.createRadialGradient(-12, -16, 3, 0, 0, 42);
  disk.addColorStop(0, moon ? "#fffde6" : "#ffd891");
  disk.addColorStop(0.7, moon ? "#c9e6ff" : "#fe885f");
  disk.addColorStop(1, moon ? "#6576ae" : "#933666");
  ctx.rotate(-0.37);
  ctx.strokeStyle = "#ffedab";
  ctx.lineWidth = 6;
  function ring(a: number) {
    ctx.beginPath();
    ctx.ellipse(0, 0, 67, 16, 0, a, a + PI);
    ctx.stroke();
  }
  if (!moon) ring(PI);
  oval(ctx, 0, 0, 42, 42, disk);
  if (moon) {
    for (const [cx, cy, r] of [
      [-19, -12, 9],
      [-9, -23, 4],
      [12, 17, 11],
      [22, 3, 5],
      [-19, 21, 6],
    ]) {
      oval(ctx, cx, cy, r, r, "#758bb863");
      oval(ctx, cx + 1, cy + 2, r * 0.81, r * 0.81, "#f6fcff61");
    }
    const a = t * 3.3;
    sparkle(ctx, 55 * cos(a), 55 * sin(a), 12, fade);
  } else {
    ring(0);
    oval(ctx, 67 * cos(t * 4), 16 * sin(t * 4), 6, 6, "#fffef1");
  }
}

function porcelainPet(
  ctx: CanvasRenderingContext2D,
  count: number,
  t: number,
  fade: number,
) {
  ctx.translate(368, 356);
  if (count === 3) {
    // Roll the yarn along the lower shelf, with a shorter bounce on each pass.
    const d = 0.5 - 0.5 * cos(t * 5.24);
    const x = -44 - 94 * d,
      y = 16 - 30 * Math.abs(sin(t * 5.24)) * Math.exp(-t * 0.8);
    ctx.globalAlpha = fade;
    ctx.strokeStyle = "#ff91ba";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-20, 25);
    ctx.bezierCurveTo(-40, 10, -55, 49, x, y + 12);
    ctx.stroke();
    ctx.translate(x, y);
    ctx.rotate(x / 18);
    oval(ctx, 0, 0, 19, 19, "#b52367");
    oval(ctx, -2, -2, 16, 16, "#fa659e");
    ctx.strokeStyle = "#ffbdd4";
    ctx.lineWidth = 2;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.ellipse(0, 0, 17, 5 + i, 0.3 + i * 0.72, 0, 2 * PI);
      ctx.stroke();
    }
    return;
  }
  for (let i = 0; i < 5; i++) {
    const u = (t - i * 0.22) / 1.52;
    if (u <= 0 || u >= 1) continue;
    ctx.save();
    ctx.globalAlpha = fade * sin(PI * u);
    if (count === 1) {
      ctx.translate(-18 - 46 * u + 20 * sin(i * 3 + u * 5), -25 - 123 * u);
      ctx.rotate(0.26 * sin(i + t * 4));
      ctx.fillStyle = i % 2 ? "#ffb0ca" : "#ff5485";
      ctx.beginPath();
      ctx.moveTo(0, 13);
      ctx.bezierCurveTo(-29, -5, -9, -21, 0, -9);
      ctx.bezierCurveTo(9, -21, 29, -5, 0, 13);
      ctx.fill();
      oval(ctx, -8, -6, 3, 2, "#fff4ed", -0.7);
    } else {
      ctx.translate(-30 - i * 30, i % 2 ? 10 : -10);
      ctx.rotate(-PI / 2);
      oval(ctx, 0, 5, 10, 7, "#ffdf85");
      for (let j = -1; j <= 1; j++)
        oval(ctx, j * 8, -7 + 3 * j * j, 3, 4, "#fff4bf", j * 0.4);
    }
    ctx.restore();
  }
}

function meteorShower(
  ctx: CanvasRenderingContext2D,
  item: CaveInteraction,
  t: number,
  fade: number,
) {
  ctx.clip(panes);
  const style = item.scene.motif;
  const color =
    {
      mint: "#76fff1",
      amber: "#ffd45d",
      silver: "#f2faff",
      rain: "#82cfff",
      autumn: "#ff9953",
      violet: "#d596ff",
    }[style] || "#fffbea";
  for (let i = 0; i < (item.approaching ? 1 : item.count === 3 ? 12 : 8); i++) {
    const u = (t - i * (item.count === 3 ? 0.21 : 0.18)) / 0.95;
    if (u < 0 || u > 1) continue;
    const dx =
      style === "rain"
        ? 61
        : style === "violet"
          ? 120 + 36 * (i % 5)
          : style === "mint"
            ? 330
            : 266;
    const x =
      (style === "rain" ? 780 + 88 * sin(5 * i) : 875) -
      dx * u +
      30 * sin(i * 5);
    const y = 276 + (i % 4) * 39 + u * (style === "rain" ? 240 : 150);
    const bright = i % 4 === 0;
    if (bright) glow(ctx, x, y, 40, "#9cffff", fade * 0.8 * sin(PI * u));
    ctx.lineWidth = style === "silver" ? 1.8 : bright ? 5 : 2.5;
    const length = dx * 0.4,
      rise = style === "rain" ? 96 : 60;
    const tail = ctx.createLinearGradient(x, y, x + length, y - rise);
    tail.addColorStop(0, color);
    tail.addColorStop(1, i % 2 ? "#96ffff00" : "#ffbc6500");
    ctx.globalAlpha = fade * sin(PI * u);
    ctx.strokeStyle = tail;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + length, y - rise);
    if (style === "autumn" || style === "amber") {
      ctx.moveTo(x, y + (style === "autumn" ? 19 : 0));
      ctx.lineTo(x + length * 0.8, y - 27);
    }
    ctx.stroke();
    sparkle(ctx, x, y, bright ? 17 : 10, fade * sin(PI * u));
  }
}

// Special reactions are purely visual. All coordinates are local to the prop.
function thirdTap(
  ctx: CanvasRenderingContext2D,
  item: CaveInteraction,
  kind: string,
  t: number,
  fade: number,
) {
  const { id } = item;
  const p = t / 3.6;
  ctx.globalAlpha = fade;
  if (id === "bed") {
    ctx.translate(0, -120 - 86 * p);
    for (let i = 0; i < 3; i++)
      oval(ctx, -35 + i * 12, 105 - i * 22, 5 + i * 3, 5 + i * 3, "#fff8ddcc");
    for (let i = 0; i < 12; i++)
      oval(
        ctx,
        75 * cos((i * PI) / 6),
        39 * sin((i * PI) / 6),
        33,
        29,
        "#fff4d5",
      );
    oval(ctx, 0, 0, 91, 55, "#433563");
    for (let i = 0; i < 8; i++)
      sparkle(
        ctx,
        62 * cos(i * 2.4),
        35 * sin(i * 2.4),
        6 + 3 * sin(i + t * 4),
        fade,
      );
    ctx.globalAlpha = fade;
    oval(ctx, 0, 0, 28, 28, "#ffdf83");
    oval(ctx, 11, -7, 23, 23, "#433563");
  } else if (id === "cushion") {
    for (let i = 0; i < 11; i++) {
      const u = Math.max(0, p * 1.14 - i * 0.014);
      ctx.save();
      ctx.translate(
        (i - 5) * 22 * Math.sqrt(u) + 16 * sin(i + t * 3),
        -20 - (590 + (i % 4) * 112) * u * (1 - u),
      );
      ctx.rotate(i + 2 * sin(t * 2 + i));
      ctx.globalAlpha = fade * Math.max(0, sin(PI * u));
      oval(ctx, 0, 0, 7, 23, i % 2 ? "#fff6dd" : "#d9eaff");
      ctx.strokeStyle = "#b69ac5";
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.moveTo(0, -17);
      ctx.quadraticCurveTo(-3, 4, 2, 30);
      ctx.stroke();
      ctx.restore();
    }
  } else if (id === "plant" || kind === "jade" || id === "picture") {
    for (let i = 0; i < 6; i++) {
      const u = Math.max(0, (t - i * 0.19) / 2.7);
      ctx.save();
      ctx.translate(
        (i % 2 ? 1 : -1) * (42 + 14 * i) * sin(u * 3.1) + 17 * sin(i + u * 12),
        -208 * u + 21 * sin(i + u * 15),
      );
      ctx.rotate(0.5 * cos(i + t * 3));
      ctx.globalAlpha = fade * Math.max(0, sin(PI * u));
      const flap = 0.2 + 0.8 * Math.abs(cos(t * 10 + i));
      for (const side of [-1, 1]) {
        oval(
          ctx,
          side * 13 * flap,
          -6,
          12 * flap,
          15,
          ["#ffbe60", "#6af8ed", "#ff94c8"][i % 3],
          side * 0.48,
        );
        oval(ctx, side * 9 * flap, 9, 8 * flap, 9, "#fff0bb");
        oval(ctx, side * 15 * flap, -9, 3, 4, "#fff");
      }
      oval(ctx, 0, 1, 2.4, 11, "#422742");
      ctx.restore();
    }
  } else if (["orrery", "globe", "amethyst"].includes(kind)) {
    planetarium(ctx, t, fade);
  } else if (id === "equipment") {
    for (let i = 0; i < 7; i++) {
      const u = Math.min(1, Math.max(0, (t - i * 0.11) / 2.3));
      const x = -u * (30 + i * 22),
        y = 48 - (530 + 95 * (i % 3)) * u * (1 - u);
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(u * 6 + i);
      ctx.globalAlpha = fade * Math.min(1, u * 8);
      ctx.fillStyle = i % 2 ? "#5bf9ff" : "#e99cff";
      ctx.strokeStyle = "#fff6db";
      ctx.beginPath();
      ctx.moveTo(0, -23);
      ctx.lineTo(15, 0);
      ctx.lineTo(0, 22);
      ctx.lineTo(-15, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#4933b6aa";
      ctx.beginPath();
      ctx.moveTo(0, -20);
      ctx.lineTo(12, 0);
      ctx.lineTo(0, 19);
      ctx.fill();
      ctx.restore();
    }
  } else if (id === "clock" || kind === "hourglass") {
    for (let i = 1; i <= 12; i++) {
      const a = (i * PI) / 6;
      ctx.fillStyle = "#ffefbb";
      ctx.font = "bold 22px Jost, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(String(i), 90 * sin(a), 7 - 90 * cos(a));
    }
    for (const speed of [1, 4]) {
      const a = 2 * PI * speed * (1 - (1 - p) ** 3);
      ctx.strokeStyle = speed === 1 ? "#ffdb73" : "#afffff";
      ctx.lineWidth = speed === 1 ? 7 : 4;
      const r = speed === 1 ? 42 : 71;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(r * sin(a), -r * cos(a));
      ctx.stroke();
    }
    oval(ctx, 0, 0, 7, 7, "#ffefa5");
  } else if (id === "charm" || kind === "musicbox") {
    ctx.font = "bold 33px serif";
    for (let i = 0; i < 12; i++) {
      const u = Math.max(0, (t - i * 0.135) / 2.1);
      ctx.globalAlpha = fade * Math.max(0, sin(PI * u));
      ctx.fillStyle = ["#ffec92", "#99fff6", "#ffb5ea"][i % 3];
      ctx.fillText(
        i % 2 ? "♪" : "♫",
        (i % 2 ? 1 : -1) * 95 * sin(u * 4) - 11,
        -145 * u + 16 * cos(t * 4 + i),
      );
    }
  } else {
    // Fireflies rise from the wick or the shelf, then gather into a heart.
    const gather = Math.min(1, t / 1.45);
    for (let i = 0; i < 32; i++) {
      const a = (PI * i) / 16;
      const x = 89 * sin(a) ** 3 * gather + (1 - gather) * 47 * sin(i + t * 5);
      const y =
        -100 * gather -
        5 *
          gather *
          (13 * cos(a) - 5 * cos(2 * a) - 2 * cos(3 * a) - cos(4 * a)) +
        7 * sin(t * 4 + i * 0.3);
      glow(ctx, x, y, 24, "#ffa733", fade * 0.68);
      sparkle(ctx, x, y, 6 + 3 * sin(t * 6 + i), fade);
    }
  }
}

function rugTrail(
  ctx: CanvasRenderingContext2D,
  item: CaveInteraction,
  t: number,
) {
  const count = 4 + 2 * item.count;
  const contact = item.contact ?? 790;
  const fade = Math.min(1, (4.2 - t) * 1.8);
  ctx.save();
  ctx.translate(790, 886);
  for (let i = 0; i < count; i++) {
    const u = t - i * 0.12;
    if (u < 0) continue;
    const p = i / (count - 1);
    const x = (1 - p) * (contact < 790 ? 264 : -264) + p * (contact - 790);
    const y = 28 * sin(p * PI) - 33 * p + (i % 2 ? 11 : -11);
    const alpha = fade * Math.min(1, u * 9) * Math.max(0, 1 - u / 2.2);
    ctx.save();
    glow(ctx, x, y, 43, "#70faff", alpha);
    ctx.translate(x, y);
    ctx.scale(1, 0.82);
    ctx.rotate((contact < 790 ? -1 : 1) * (PI / 2 + 0.44 * cos(p * PI)));
    ctx.globalAlpha = alpha;
    oval(ctx, 0, 6, 14, 10, "#fff2b0");
    for (let j = -1; j <= 1; j++)
      oval(ctx, j * 11, -10 + 4 * j * j, 4.7, 6, "#fffbe5", j * 0.42);
    ctx.restore();
  }
  if (!item.approaching) {
    weave(ctx, item.scene.motif, t, fade);
    ctx.beginPath();
    ctx.ellipse(0, 0, 351, 99, 0, 0, 2 * PI);
    ctx.clip();
    glow(
      ctx,
      contact - 790,
      -23,
      98,
      "#ffdf75",
      Math.max(0, 1 - Math.abs(t - 1.04) * 2),
    );
    for (let i = 0; i <= item.count; i++) {
      const p = (t - 0.95 - i * 0.44) / 1.8;
      if (p < 0 || p > 1) continue;
      const r = 440 * (1 - (1 - p) ** 2);
      const x = contact - 790;
      ctx.strokeStyle = i % 2 ? "#fff8a4" : "#71fff9";
      ctx.shadowColor = ctx.strokeStyle;
      ctx.shadowBlur = 12;
      ctx.globalAlpha = (1 - p) * fade;
      ctx.lineWidth = 6 - 4 * p;
      ctx.beginPath();
      ctx.ellipse(x, -23, r, r * 0.29, 0, 0, 2 * PI);
      ctx.stroke();
      for (let j = 0; j < 14; j++) {
        const a = (j * PI) / 7 + p;
        sparkle(
          ctx,
          x + r * cos(a),
          -23 + r * 0.29 * sin(a),
          10,
          (1 - p) * fade,
        );
      }
    }
  }
  ctx.restore();
}

export function drawDiscovery(
  ctx: CanvasRenderingContext2D,
  profile: CaveProfile,
  scene: CaveDiscovery,
  count: number,
) {
  const id = scene.slot;
  const [x, y] = {
    desk: [1240, 510],
    picture: [1240, 365],
    bed: [332, 701],
    plant: [513, 704],
    equipment: [1383, 755],
    charm: [1026, 345],
    clock: [469, 321],
    shelf: [368, 356],
    books: [241, 267],
    cushion: [998, 744],
    lantern: { left: [114, 339], middle: [949, 266], right: [1391, 339] }[
      scene.kind
    ],
  }[id] || [790, 886];
  if (id === "window" && ["sunrise", "aurora"].includes(profile.window)) {
    sky(ctx, rayTexture(), 2, profile.window === "sunrise", 0.38);
  }
  respond(
    ctx,
    profile,
    {
      id,
      count,
      scene,
      x,
      y,
      contact: id === "rug" ? 790 : x + (x < 750 ? 114 : -114),
      hand: y + 65,
    },
    id === "rug" ? 1.53 : scene.motif === "cup" ? 1.8 : 1.06,
  );
}

// Short, tap-driven vignettes share the panorama's light layer and clock.
function respond(
  ctx: CanvasRenderingContext2D,
  profile: CaveProfile,
  item: CaveInteraction,
  t: number,
) {
  const { id } = item;
  const kind = profile[id as SlotId];
  if (id === "rug") return rugTrail(ctx, item, t);
  if (!item.approaching && id !== "window" && item.scene.motif !== "lens") {
    return vignette(ctx, item, t);
  }
  const special = item.count === 3;
  const p = t / (item.approaching ? (special ? 3.6 : 2.4) : 4.2);
  const fade = Math.min(1, t * 9, (1 - p) * 3);
  if (
    id === "window" ||
    id === "telescope" ||
    kind === "telescope" ||
    kind === "ceramicfox"
  ) {
    ctx.save();
    if (item.approaching && id === "telescope") {
      const pulse = fade * (0.7 + 0.28 * cos(t * 11));
      glow(ctx, 395, 262, 74, "#77eaff", pulse);
      sparkle(ctx, 395, 262, 28, pulse);
    } else if (id === "window") meteorShower(ctx, item, t, fade);
    else if (kind === "ceramicfox") porcelainPet(ctx, item.count, t, fade);
    else lookingGlass(ctx, item, t, fade);
    ctx.restore();
    return;
  }
  const x = id === "shelf" ? (kind === "empty" ? 350 : 368) : item.x;
  const y = id === "desk" ? 510 : item.y;
  const cool =
    ["clock", "picture"].includes(id) ||
    ["amethyst", "orrery", "nightlight", "excavationlamp"].includes(kind);
  const hue = cool ? "#89eaff" : "#ffbd55";
  ctx.save();
  ctx.translate(x, y);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.strokeStyle = cool ? "#aefaff" : "#ffebaa";
  ctx.lineWidth = 3;
  glow(ctx, 0, 0, 157, hue, 0.42 * fade);
  if (item.count === 2) {
    for (let i = 0; i < 2; i++) {
      const u = Math.min(1, Math.max(0, t * 1.65 - i * 0.32));
      ctx.globalAlpha = 0.8 * sin(PI * u);
      ctx.beginPath();
      ctx.ellipse(0, 0, 115 * u, 99 * u, 0, 0, 2 * PI);
      ctx.stroke();
    }
  }
  if (special) {
    thirdTap(ctx, item, kind, t, fade);
  } else if (id === "clock" || id === "charm") {
    for (let i = 0; i < 12; i++) {
      const a = (PI * i) / 6;
      const r = 65 + 40 * p;
      const intensity = 0.5 + 0.5 * cos(a - t * 4);
      sparkle(
        ctx,
        r * sin(a),
        -r * cos(a),
        5 + 12 * intensity,
        fade * (0.3 + 0.7 * intensity),
      );
    }
    if (id === "clock") {
      ctx.globalAlpha = fade;
      ctx.beginPath();
      ctx.arc(0, 0, 54, -PI / 2, -PI / 2 + 2 * PI * Math.min(1, t));
      ctx.stroke();
    }
  } else if (id === "picture") {
    const w = kind === "nebula" ? 85 : 72;
    const h = kind === "nebula" ? 96 : 82;
    for (let i = 0; i < 13; i++) {
      const a = 2 * PI * (p - i * 0.009);
      const edge = Math.max(Math.abs(cos(a)), Math.abs(sin(a)));
      const dx = (w * cos(a)) / edge,
        dy = (h * sin(a)) / edge;
      glow(ctx, dx, dy, 27, "#ffca50", fade * (1 - i / 13));
      sparkle(ctx, dx, dy, 17 - i, fade * (1 - i / 13));
    }
  } else if (id === "shelf" && kind === "empty") {
    for (let i = 0; i < 8; i++) {
      const u = Math.max(0, p * 1.35 - i * 0.055);
      const dx = 42 * sin(i + u * 5) * u,
        dy = -174 * u;
      const r = 5 + (i % 3) * 4;
      ctx.globalAlpha = fade * Math.max(0, sin(u * PI));
      ctx.strokeStyle = "#b9fff4";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(dx, dy, r, 0, 2 * PI);
      ctx.stroke();
      oval(ctx, dx - r * 0.36, dy - r * 0.4, r * 0.23, r * 0.23, "#fff");
    }
  } else if (id === "cushion") {
    for (let i = 0; i < 10; i++) {
      const u = Math.min(1, t / (0.9 + i * 0.1));
      const dx = (i % 2 ? -1 : 1) * (55 + 80 * u);
      const dy = -u * (60 + 14 * i) + 14 * sin(i + u * 6);
      ctx.globalAlpha = fade * (1 - u);
      oval(ctx, dx, dy, 7, 3, "#fff4d8", i + u * 4);
    }
  } else if (id === "bed") {
    ctx.translate(0, -60 - p * 105);
    glow(ctx, 0, 0, 98, "#ffd460", 0.6 * fade);
    ctx.globalAlpha = fade;
    ctx.fillStyle = "#fff2af";
    ctx.beginPath();
    ctx.arc(0, 0, 34, 0.35, 4.65);
    ctx.bezierCurveTo(-15, -3, 10, 19, 32, 12);
    ctx.fill();
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4 + t * 0.45;
      sparkle(ctx, 90 * cos(a), 55 * sin(a), 9 + 5 * sin(i + t * 4), fade);
    }
  } else if (id === "plant" || kind === "jade") {
    for (let i = 0; i < 15; i++) {
      const u = Math.max(0, (p - i * 0.017) * 1.3);
      ctx.save();
      ctx.translate(
        (i % 2 ? 1 : -1) * (27 + i * 9) * Math.sqrt(u) + 10 * sin(i + t * 4),
        -38 - 350 * u + 440 * u * u,
      );
      ctx.rotate(i + 5 * u);
      ctx.globalAlpha = Math.max(0, sin(PI * u));
      ctx.fillStyle =
        kind === "orchid" || kind === "bonsai"
          ? i % 2
            ? "#ffb3da"
            : "#fff3f9"
          : i % 2
            ? "#dbff8b"
            : "#7bec93";
      ctx.beginPath();
      ctx.ellipse(0, 0, 5, 11, 0, 0, 2 * PI);
      ctx.fill();
      ctx.restore();
    }
  } else if (kind === "teacup") {
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      for (let j = 0; j < 65; j++)
        ctx.lineTo((i - 1) * 23 + 9 * sin(j * 0.14 - t * 4 + i), 31 - j * 2);
      ctx.globalAlpha = fade * (0.47 + 0.22 * sin(t * 4 + i));
      ctx.strokeStyle = "#fff6da";
      ctx.lineWidth = 5;
      ctx.stroke();
    }
  } else if (kind === "musicbox") {
    ctx.font = "bold 38px serif";
    ctx.fillStyle = "#fff1ab";
    for (let i = 0; i < 5; i++) {
      const u = Math.max(0, p - i * 0.125);
      ctx.globalAlpha = fade * Math.min(1, u * 10);
      ctx.fillText(i % 2 ? "♪" : "♫", 62 * sin(7 * u) - 13, -235 * u);
    }
  } else if (id === "shelf" || ["orrery", "amethyst"].includes(kind)) {
    const stars = [
      [-104, -20],
      [-70, -66],
      [-23, -51],
      [8, -13],
      [57, -31],
      [86, 18],
      [29, 40],
      [8, -13],
    ];
    const count = Math.min(7, t * 6);
    ctx.globalAlpha = fade * 0.88;
    ctx.beginPath();
    for (let i = 0; i < count; i++) {
      const [a, b] = stars[i],
        [c, d] = stars[i + 1];
      const v = Math.min(1, count - i);
      ctx.lineTo(a, b);
      ctx.lineTo(a + (c - a) * v, b + (d - b) * v);
    }
    ctx.stroke();
    for (let i = 0; i <= count; i++) {
      const [a, b] = stars[i];
      glow(ctx, a, b, 28, hue, fade);
      sparkle(ctx, a, b, 11 + 5 * sin(i + t * 5), fade);
    }
  } else {
    const tools = id === "equipment";
    for (let i = 0; i < 21; i++) {
      const u = Math.max(0, (p - i * 0.015) * 1.4);
      const a = sin(i * 4) * (tools ? 145 * u : 22 + 48 * u);
      const b = tools
        ? 40 - (380 + i * 9) * u + 510 * u * u
        : -215 * u + 12 * cos(i + t * 4);
      const alpha = Math.max(0, sin(PI * u));
      glow(ctx, a, b, 21, hue, alpha * 0.7);
      sparkle(ctx, a, b, 4 + (i % 8), alpha);
    }
  }
  ctx.restore();
}

// The three lights are painted into the panorama. Keep the chain fixed and
// rotate the metal housing around its last link, including the pool of light.
const lanterns = [
  { x: 114, y: 339, pin: 266, width: 74, height: 112 },
  { x: 949, y: 266, pin: 202, width: 69, height: 105 },
  { x: 1391, y: 339, pin: 266, width: 74, height: 113 },
];
const housing = new Path2D(
  "M-4 4L-4 10Q-13 12 -14 15L-37 43L-37 46L-31 47L-29 102L-33 104L-33 110L0 113L33 110L33 104L30 102L31 47L37 46L37 43L14 15Q10 10 4 10L4 4Z",
);

function swingLantern(
  ctx: CanvasRenderingContext2D,
  scene: HTMLCanvasElement,
  light: Lantern,
  age: number,
) {
  const { x, y, pin, width, height } = light;
  const angle =
    0.34 *
    sin(age * 8.6) *
    Math.exp(-age * 1.15) *
    Math.min(1, (2.4 - age) * 3);
  const reach = y - pin;
  ctx.save();
  ctx.globalAlpha = Math.min(1, age * 25, (2.4 - age) * 5);
  ctx.translate(x, pin);
  // A soft amber reflection covers only the original silhouette.
  ctx.save();
  ctx.scale((width + 3) / 74, (height + 2) / 113);
  const wall = ctx.createLinearGradient(0, 0, 0, 113);
  wall.addColorStop(0, "#925c32");
  wall.addColorStop(0.4, "#bd803f");
  wall.addColorStop(1, "#cc8d4a");
  ctx.shadowColor = "#d5914e";
  ctx.shadowBlur = 12;
  ctx.fillStyle = wall;
  ctx.fill(housing);
  ctx.strokeStyle = wall;
  ctx.lineWidth = 3;
  ctx.stroke(housing);
  ctx.restore();
  ctx.rotate(angle);
  ctx.scale(width / 74, height / 113);
  ctx.clip(housing);
  ctx.drawImage(scene, x - width / 2, pin, width, height, -37, 0, 74, 113);
  ctx.restore();
  return [x - reach * sin(angle), pin + reach * cos(angle)];
}

export function caveLight(world: HTMLElement, profile: CaveProfile) {
  const scene = world.querySelector("canvas")!;
  const layer = document.createElement("canvas");
  layer.className = "cave-light";
  layer.setAttribute("aria-hidden", "true");
  layer.width = 1125;
  layer.height = 750;
  world.append(layer);
  const ctx = layer.getContext("2d")!;
  ctx.scale(0.75, 0.75);
  const winter = ["sunrise", "aurora"].includes(profile.window);
  const ray = winter ? rayTexture() : null;
  let previous = -1;
  return (
    time: number,
    target: CaveInteraction | null,
    elapsed: number,
    taps: Map<CaveInteraction, number>,
  ) => {
    if (time > previous && time - previous < 1 / 30) return;
    previous = time;
    ctx.clearRect(0, 0, 1500, 1000);
    const pulse = elapsed >= 0 && elapsed < 1.6 ? sin((PI * elapsed) / 1.6) : 0;
    if (winter) {
      sky(
        ctx,
        ray!,
        time,
        profile.window === "sunrise",
        target?.id === "window" ? elapsed - 0.35 : -1,
      );
      glow(ctx, 749, 482, 235, "#5adfff", 0.065 + 0.035 * sin(time * 0.81));
    }
    const wave = (x: number) => {
      let strength = 0;
      for (const [item, start] of taps) {
        if (item.id !== "lantern") continue;
        const distance = Math.abs(item.x - x);
        strength = Math.max(
          strength,
          1 - Math.abs((time - start) * 820 - distance - 120) / 210,
        );
      }
      return strength;
    };
    lights.forEach(([x, y, size], i: number) => {
      const phase =
        0.5 + 0.5 * sin(time * 2.2 - i * 0.86 + 0.58 * sin(time * 1.13 + i));
      glow(ctx, x, y, size * (3 + phase * 2), "#ffad32", 0.14 + phase * 0.63);
      const flash = wave(x);
      if (flash) glow(ctx, x, y, 92, "#ffda57", flash);
      sparkle(
        ctx,
        x,
        y,
        size * (0.5 + phase + flash),
        Math.min(1, 0.14 + phase ** 3 * 0.86 + flash),
      );
    });
    for (const light of lanterns) {
      let { x, y } = light;
      for (const [item, start] of taps) {
        if (
          item.id === "lantern" &&
          time - start < 2.4 &&
          Math.abs(item.x - x) < 20
        ) {
          [x, y] = swingLantern(ctx, scene, light, time - start);
        }
      }
      const flicker = 0.05 * sin(time * 7 + x) + 0.06 * sin(time * 3.1 + y);
      glow(ctx, x, y, 142, "#ff9b32", 0.23 + flicker + wave(x) * 0.58);
      glow(ctx, x, y, 42, "#fffbb3", 0.44 + flicker * 2);
    }
    if (profile.desk === "lamp")
      lamp(ctx, time, target?.id === "desk" ? pulse : 0);
    for (const [item, start] of taps) respond(ctx, profile, item, time - start);
    if (target && target.id !== "window" && pulse && !taps.has(target)) {
      const { x, y } = target;
      glow(ctx, x, y, 105, "#ffe497", pulse * 0.32);
      for (let i = 0; i < 5; i++) {
        sparkle(
          ctx,
          x + 63 * sin(i * 5 + elapsed),
          y - elapsed * 76 + 28 * cos(i * 4),
          9,
          pulse,
        );
      }
    }
  };
}
