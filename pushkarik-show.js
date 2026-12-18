const clamp = t => Math.max(0, Math.min(1, t));
function ease(t, from, to) {
  const x = clamp((t - from) / (to - from));
  return x * x * (3 - 2 * x);
}

function sparkle(ctx, x, y, radius) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(radius, radius);
  ctx.fillStyle = "#fffce7";
  ctx.beginPath();
  ctx.moveTo(0, -1.3);
  for (let i = 0; i < 4; i++) {
    ctx.rotate(Math.PI / 2);
    ctx.quadraticCurveTo(-.09, -.09, 0, -1.3);
  }
  ctx.fill();
  ctx.restore();
}

function mintCoin() {
  const coin = document.createElement("canvas");
  coin.width = coin.height = 128;
  const ctx = coin.getContext("2d");
  const metal = ctx.createLinearGradient(22, 4, 95, 116);
  ["#fffcca", "#ffc529", "#fff38b", "#ed8209"].forEach((color, i) => metal.addColorStop(i / 3, color));
  for (const [radius, fill] of [[63,"#9d450d"], [59,metal], [51,"#b5610c"], [47,"#ffcf43"]]) {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.arc(64, 64, radius, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.font = "900 45px sans-serif";
  ctx.textAlign = "center";
  ctx.fillStyle = "#fff6ae";
  ctx.fillText("TTS", 64, 83, 87);
  ctx.fillStyle = "#71300b";
  ctx.fillText("TTS", 64, 79, 87);
  sparkle(ctx, 32, 21, 10);
  return coin;
}

function shower(ctx, coin, time) {
  for (let i = 0; i < 12; i++) {
    const age = (time - i * .085) / 1.65;
    if (age <= 0 || age >= 1) continue;
    const side = i % 2 ? 1 : -1;
    const x = 109 + side * (28 + (43 + i % 5 * 5) * Math.sin(age * 2.4));
    const y = 164 - (540 + i % 4 * 59) * age * (1 - age) + age * 64;
    const size = (21 + i % 3 * 6) * ease(age, 0, .13);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(side * .32 * Math.sin(age * 7));
    ctx.scale(.12 + .88 * Math.abs(Math.cos(age * 9 + i)), 1);
    ctx.drawImage(coin, -size / 2, -size / 2, size, size);
    ctx.restore();
    sparkle(ctx, x - side * 9, y + 15, 3 * Math.sin(age * Math.PI));
  }
}

// Source rectangles in the 768 × 512 puppet atlas.
const parts = {
  head: [26, 15, 230, 214], coat: [311, 25, 149, 212], sleeve: [590, 39, 92, 144],
  victory: [80, 281, 106, 211], point: [321, 280, 107, 212], grip: [584, 316, 110, 171]
};

function drawDeal(ctx, [atlas, bag, contract], coin, t) {
  const part = (key, x, y, w, h, angle = 0) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.drawImage(atlas, ...parts[key], -w / 2, -h / 2, w, h);
    ctx.restore();
  };
  function sleeve(x, y, wristX, wristY) {
    const length = Math.hypot(wristX - x, wristY - y) + 22;
    ctx.save();
    ctx.translate((x + wristX) / 2, (y + wristY) / 2);
    ctx.rotate(Math.atan2(x - wristX, wristY - y));
    ctx.beginPath();
    ctx.roundRect(-12, -length / 2, 24, length, 11);
    ctx.clip();
    part("sleeve", 0, 0, 35, length);
    ctx.restore();
  }

  const lift = ease(t, .7, 1.94) - ease(t, 6, 7.1);
  const reach = ease(t, .05, .69) - ease(t, 7.1, 7.85);
  const adjust = ease(t, 2, 2.67) - ease(t, 2.92, 3.38);
  const peace = ease(t, 3.1, 3.78) - ease(t, 5.57, 6.22);
  const dip = (reach - lift) * 13 + Math.sin(t * Math.PI / 2) * 1.6;
  const nod = Math.sin(Math.PI * ease(t, 2.5, 3.1));
  ctx.clearRect(0, 0, 220, 200);
  shower(ctx, coin, t - 3.38);
  part("coat", 98, 154 + dip, 90, 132);
  sleeve(66, 122 + dip, 44, 166 + dip);
  sleeve(132, 122 + dip, 149, 166);
  part("head", 98 + dip * .48, 62 + dip - nod * 4, 115, 107, .013 * dip - .1 * peace);
  const bagTop = 121 + 9 * lift;

  // The hand and document share a pivot. The lip hides the paper inside the bag.
  const wristX = 162 + 29 * lift - 20 * (1 - reach);
  const wristY = 194 - 65 * lift - 24 * (1 - reach) + 2 * Math.sin(t * Math.PI);
  ctx.drawImage(bag, 105, bagTop, 112, 90);
  sleeve(144, 162, wristX, wristY);
  ctx.save();
  ctx.beginPath();
  ctx.rect(100, 0, 120, bagTop + 54);
  ctx.clip();
  ctx.translate(wristX, wristY);
  ctx.rotate(.12 * lift);
  ctx.drawImage(contract, -56, 20 - 36 * reach - 38 * lift, 65, 65);
  part("grip", -2, -4, 23, 34, .38);
  ctx.restore();
  ctx.drawImage(bag, 0, 215, 360, 145, 105, bagTop + 53.75, 112, 36.25);

  const x = 43 + 20 * adjust - 8 * peace;
  const y = 172 + dip - 69 * adjust - 42 * peace - 5 * nod;
  sleeve(44, 161 + dip, x, y);
  const open = ease(t, 3.29, 3.49) - ease(t, 5.8, 6.04);
  const hand = (key, opacity) => {
    ctx.globalAlpha = opacity;
    part(key, x, y - 22, 29, 56, .22 * adjust - .17 * peace);
  };
  const point = ease(t, 2, 2.26) - ease(t, 5.85, 6.18);
  ctx.globalAlpha = 1 - point;
  part("grip", x, y - 10, 25, 34, .12);
  hand("point", point * (1 - open));
  hand("victory", point * open);
  ctx.globalAlpha = 1;
  const shine = ease(t, 2.53, 3.16);
  if (shine > 0 && shine < 1) sparkle(ctx, 71 + 61 * shine, 62 - nod * 4, 12 * Math.sin(Math.PI * shine));
  if (peace > 0) {
    for (let i = 0; i < 18; i++) {
      const angle = i * 2.4 + t * .16;
      sparkle(ctx, 103 + Math.cos(angle) * 83, 91 + Math.sin(angle) * 77, peace * (2 + 2 * Math.sin(6 * t + i)));
    }
  }
}

export function mountDeal(canvas) {
  const ctx = canvas.getContext("2d");
  ctx.scale(3, 3);
  const art = ["pose", "open", "contract"].map(name => {
    const image = new Image();
    image.src = "./assets/push_" + name + ".webp";
    return image;
  });
  const coin = mintCoin();
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let frame, start, visible = false, loaded = false;
  function paint(now) {
    start ??= now;
    drawDeal(ctx, art, coin, reduced.matches ? 4.42 : ((now - start) / 1000) % 8);
    if (!reduced.matches) frame = requestAnimationFrame(paint);
  }
  function update() {
    cancelAnimationFrame(frame);
    if (loaded && visible) frame = requestAnimationFrame(paint);
  }
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (!visible) start = undefined;
    update();
  });
  observer.observe(canvas);
  reduced.addEventListener("change", update);
  Promise.all(art.map(image => image.decode())).then(() => {
    loaded = true;
    update();
  }).catch(() => canvas.hidden = true);
  return () => {
    visible = false;
    observer.disconnect();
    reduced.removeEventListener("change", update);
    cancelAnimationFrame(frame);
  };
}
