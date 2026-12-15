// Coordinates match the 1500 × 1000 painted panorama, before camera translation.
const panes = new Path2D("M629 388Q645 282 742 273V391H630ZM758 273Q851 282 869 391H758ZM625 406H742V578H625ZM758 406H873V578H758Z");
const lights = [
  [165,214,11], [219,245,16], [269,227,10], [320,206,13],
  [452,498,5], [488,466,8], [506,439,8], [531,395,9], [554,350,8], [565,298,8],
  [831,161,10], [873,199,9], [1186,208,12], [1236,230,10], [1285,251,16], [1340,220,10]
];
const { sin, cos, PI } = Math;

function glow(ctx, x, y, radius, color, strength) {
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
  gradient.addColorStop(0, color);
  gradient.addColorStop(.35, color + "77");
  gradient.addColorStop(1, color + "00");
  ctx.globalAlpha = strength;
  ctx.fillStyle = gradient;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}

function sparkle(ctx, x, y, r, brightness) {
  ctx.globalAlpha = brightness;
  ctx.fillStyle = "#fff9ce";
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x + 1, y - 1, x + r * .8, y);
  ctx.quadraticCurveTo(x + 1, y + 1, x, y + r);
  ctx.quadraticCurveTo(x - 1, y + 1, x - r * .8, y);
  ctx.quadraticCurveTo(x - 1, y - 1, x, y - r);
  ctx.fill();
}

// A translucent vertical ray, stretched along two independently moving curtains.
function rayTexture() {
  const ray = document.createElement("canvas");
  ray.width = 2;
  ray.height = 160;
  const ctx = ray.getContext("2d");
  const shade = ctx.createLinearGradient(0, 0, 0, 160);
  shade.addColorStop(0, "#976aff00");
  shade.addColorStop(.32, "#a078ff73");
  shade.addColorStop(.68, "#26ddf9ab");
  shade.addColorStop(.88, "#54ffbbef");
  shade.addColorStop(.93, "#c8ffe1");
  shade.addColorStop(1, "#50faba00");
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, 2, 160);
  return ray;
}

function sky(ctx, ray, time, snow, wish) {
  ctx.save();
  ctx.clip(panes);
  for (let layer = 0; layer < 2; layer++) {
    const t = layer ? -time * .46 : time * .69;
    for (let column = 468; column < 656; column++) {
      const x = column / .75;
      const u = (x - 750) / 43;
      const wave = sin(u + t) + .36 * sin(2.6 * u - t);
      const bottom = 393 + 24 * wave - 12 * u - 31 * layer;
      const height = 88 + 19 * cos(2 * u + t) + 15 * sin(x * .37 - t);
      const fold = .64 + .19 * sin(9 * u + 2 * t) + .13 * sin(x * .53 + t);
      ctx.globalAlpha = fold * (layer ? .4 : .83);
      ctx.drawImage(ray, x, bottom - height, 1 / .75, height);
    }
  }
  if (snow) {
    ctx.fillStyle = "#efffff";
    for (let i = 0; i < 44; i++) {
      const y = 266 + (i * 73 + time * (10 + i % 11)) % 320;
      const x = 625 + (i * 97) % 248 + 8 * sin(i + time * .67);
      ctx.globalAlpha = .42 + .28 * sin(i + time);
      ctx.beginPath();
      ctx.arc(x, y, .8 + i % 3 * .55, 0, 2 * PI);
      ctx.fill();
    }
  }
  const phase = wish >= 0 && wish < 1 ? wish : (time + 4) % 15;
  if (phase < 1) {
    const x = 858 - phase * 218, y = 292 + phase * 111;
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

function lamp(ctx, t, boost) {
  const sway = 2.8 * sin(t * 6) + 1.6 * sin(t * 13);
  const height = 27 + 4 * sin(t * 9.2) + 3 * sin(t * 17) + 8 * boost;
  glow(ctx, 1235, 510, 115 + height, "#ff8c26", .19 + height * .009);
  glow(ctx, 1235, 576, 71, "#ffb342", .11 + height * .006);
  ctx.save();
  ctx.translate(1235, 524);
  ctx.globalAlpha = .98;
  ctx.fillStyle = "#ffad24";
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(-14, -4, sway - 2, -height * .8, sway, -height);
  ctx.bezierCurveTo(sway + 1, -height * .7, 15, -6, 0, 0);
  ctx.fill();
  ctx.fillStyle = "#ffffcc";
  ctx.beginPath();
  ctx.ellipse(0, -7, 3.9, height * .26, sway * .07, 0, 2 * PI);
  ctx.fill();
  ctx.restore();
}

export function caveLight(world, profile) {
  const layer = document.createElement("canvas");
  layer.className = "cave-light";
  layer.setAttribute("aria-hidden", "true");
  layer.width = 1125;
  layer.height = 750;
  world.append(layer);
  const ctx = layer.getContext("2d");
  ctx.scale(.75, .75);
  const winter = ["sunrise", "aurora"].includes(profile.window);
  const ray = winter ? rayTexture() : null;
  let previous = -1;
  return (time, target, elapsed) => {
    if (time - previous < 1 / 30 && time !== 0) return;
    previous = time;
    ctx.clearRect(0, 0, 1500, 1000);
    const pulse = elapsed >= 0 && elapsed < 1.6 ? sin(PI * elapsed / 1.6) : 0;
    if (winter) {
      sky(ctx, ray, time, profile.window === "sunrise", target?.id === "window" ? elapsed - .35 : -1);
      glow(ctx, 749, 482, 235, "#5adfff", .065 + .035 * sin(time * .81));
    }
    lights.forEach(([x, y, size], i) => {
      const phase = .5 + .5 * sin(time * 2.2 - i * .86 + .58 * sin(time * 1.13 + i));
      glow(ctx, x, y, size * (3 + phase * 2), "#ffad32", .14 + phase * .63);
      sparkle(ctx, x, y, size * (.5 + phase), .14 + phase ** 3 * .86);
    });
    for (const [x, y] of [[114,339],[949,266],[1391,339]]) {
      const flicker = .05 * sin(time * 7 + x) + .06 * sin(time * 3.1 + y);
      glow(ctx, x, y, 142, "#ff9b32", .23 + flicker);
      glow(ctx, x, y, 42, "#fffbb3", .44 + flicker * 2);
    }
    if (profile.desk === "lamp") lamp(ctx, time, target?.id === "desk" ? pulse : 0);
    if (target && pulse) {
      const { x, y } = target;
      glow(ctx, x, y, 105, "#ffe497", pulse * .32);
      for (let i = 0; i < 5; i++) {
        sparkle(ctx, x + 63 * sin(i * 5 + elapsed), y - elapsed * 76 + 28 * cos(i * 4), 9, pulse);
      }
    }
  };
}
