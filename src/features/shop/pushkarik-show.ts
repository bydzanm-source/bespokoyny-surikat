const clamp = (t: number) => Math.max(0, Math.min(1, t));
function ease(t: number, from: number, to: number) {
  const x = clamp((t - from) / (to - from));
  return x * x * (3 - 2 * x);
}

function sparkle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(radius, radius);
  ctx.fillStyle = "#fffce7";
  ctx.beginPath();
  ctx.moveTo(0, -1.3);
  for (let i = 0; i < 4; i++) {
    ctx.rotate(Math.PI / 2);
    ctx.quadraticCurveTo(-0.09, -0.09, 0, -1.3);
  }
  ctx.fill();
  ctx.restore();
}

function mintCoin() {
  const coin = document.createElement("canvas");
  coin.width = coin.height = 128;
  const ctx = coin.getContext("2d")!;
  const metal = ctx.createLinearGradient(22, 4, 95, 116);
  ["#fffcca", "#ffc529", "#fff38b", "#ed8209"].forEach((color, i) =>
    metal.addColorStop(i / 3, color),
  );
  for (const [radius, fill] of [
    [63, "#9d450d"],
    [59, metal],
    [51, "#b5610c"],
    [47, "#ffcf43"],
  ] as [number, string | CanvasGradient][]) {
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

function shower(
  ctx: CanvasRenderingContext2D,
  coin: HTMLCanvasElement,
  time: number,
) {
  for (let i = 0; i < 12; i++) {
    const age = (time - i * 0.085) / 1.65;
    if (age <= 0 || age >= 1) continue;
    const side = i % 2 ? 1 : -1;
    const x = 109 + side * (28 + (43 + (i % 5) * 5) * Math.sin(age * 2.4));
    const y = 164 - (540 + (i % 4) * 59) * age * (1 - age) + age * 64;
    const size = (21 + (i % 3) * 6) * ease(age, 0, 0.13);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(side * 0.32 * Math.sin(age * 7));
    ctx.scale(0.12 + 0.88 * Math.abs(Math.cos(age * 9 + i)), 1);
    ctx.drawImage(coin, -size / 2, -size / 2, size, size);
    ctx.restore();
    sparkle(ctx, x - side * 9, y + 15, 3 * Math.sin(age * Math.PI));
  }
}

// Source rectangles in the 768 × 512 puppet atlas.
const parts: Record<string, [number, number, number, number]> = {
  head: [26, 15, 230, 214],
  coat: [311, 25, 149, 212],
  victory: [80, 281, 106, 211],
  point: [321, 280, 107, 212],
  grip: [584, 316, 110, 171],
};

function drawDeal(
  ctx: CanvasRenderingContext2D,
  [atlas, caseArt, contract]: HTMLImageElement[],
  coin: HTMLCanvasElement,
  t: number,
) {
  const part = (
    key: string,
    x: number,
    y: number,
    w: number,
    h: number,
    angle = 0,
  ) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.drawImage(atlas, ...parts[key], -w / 2, -h / 2, w, h);
    ctx.restore();
  };
  // Each sleeve is a continuous strip from the shoulder through a rounded elbow.
  function arm(
    sx: number,
    sy: number,
    ex: number,
    ey: number,
    wx: number,
    wy: number,
  ) {
    function segment(
      x: number,
      y: number,
      endX: number,
      endY: number,
      forearm: boolean,
    ) {
      const length = Math.hypot(endX - x, endY - y);
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(Math.atan2(x - endX, endY - y));
      ctx.beginPath();
      ctx.roundRect(
        -11,
        -11,
        22,
        length + (forearm ? 14 : 22),
        forearm ? [11, 11, 3, 3] : 11,
      );
      ctx.clip();
      ctx.drawImage(
        atlas,
        596,
        forearm ? 102 : 60,
        65,
        forearm ? 111 : 120,
        -14,
        -12,
        28,
        length + (forearm ? 16 : 24),
      );
      ctx.restore();
    }
    segment(sx, sy, ex, ey, false);
    segment(ex, ey, wx, wy, true);
  }

  const reach = ease(t, 0.08, 0.85) - ease(t, 7.1, 7.92);
  const lift = ease(t, 0.85, 1.98) - ease(t, 5.94, 7.1);
  const adjust = ease(t, 1.92, 2.64) - ease(t, 2.95, 3.53);
  const peace = ease(t, 3.02, 3.82) - ease(t, 5.43, 6.24);
  const dip = (reach - lift) * 11 + Math.sin((t * Math.PI) / 2) * 1.6;
  const nod = Math.sin(Math.PI * ease(t, 2.5, 3.1));
  ctx.clearRect(0, 0, 220, 200);
  shower(ctx, coin, t - 3.38);
  part("coat", 98, 154 + dip, 90, 132);
  part(
    "head",
    98 + dip * 0.48,
    62 + dip - nod * 4,
    115,
    107,
    0.013 * dip - 0.1 * peace,
  );

  // The elbow stays above the opening. The grip turns down to reach over the
  // hinge, then rotates outwards as the document clears the front edge.
  const arc = Math.sin(Math.PI * reach);
  const pull = Math.sin(Math.PI * lift);
  const wx = 189 - 21 * reach + 20 * lift + 5 * pull;
  const wy = 144 + 13 * reach - 40 * lift - 9 * arc - 2 * pull + dip * 0.5;
  const wrist = 2.3 + 0.66 * reach - 0.26 * arc - 2.22 * lift;
  const elbowX = 154 - 4 * reach + 6 * lift;
  const elbowY = 139 - 16 * reach + 5 * lift + dip;
  ctx.drawImage(caseArt, 112, 136, 108, 86);
  arm(131, 118 + dip, elbowX, elbowY, wx, wy);
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, 220, 188);
  ctx.clip();
  if (reach > 0.84) {
    ctx.save();
    ctx.translate(
      174 + 10 * lift,
      188 - 10 * ease(reach, 0.84, 1) - 124 * lift,
    );
    ctx.rotate(0.13 * lift);
    ctx.drawImage(contract, -32, 0, 66, 66);
    ctx.restore();
  }
  ctx.translate(wx, wy);
  ctx.rotate(wrist);
  ctx.scale(-1, 1);
  part("grip", -2, -11, 24, 35);
  ctx.restore();
  ctx.drawImage(
    caseArt,
    0,
    215,
    360,
    145,
    112,
    136 + (86 * 215) / 360,
    108,
    (86 * 145) / 360,
  );

  // Swivel the elbow out before bringing the fingertip up to the temple.
  const swing = Math.sin(Math.PI * (adjust + peace));
  const x = 65 - 27 * adjust - 31 * peace + 10 * swing;
  const y = 172 + dip - 66 * adjust - 45 * peace - 5 * nod;
  const ex = 44 + 3 * adjust + 5 * peace - 14 * swing;
  const ey = 148 + dip + 3 * adjust + 13 * peace - 4 * swing;
  arm(65, 118 + dip, ex, ey, x, y);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(2.07 - 1.53 * adjust - 2.19 * peace - 0.56 * swing);
  // Extend the fingers above the knuckles, keeping the cuff fixed at the wrist.
  const fingers = ease(t, 2.16, 2.39) - ease(t, 5.75, 5.98);
  if (!fingers) part("grip", 2, -11, 24, 35);
  else {
    const [u, v, w, h] = parts[t < 3.36 ? "point" : "victory"];
    ctx.drawImage(atlas, u, v + 80, w, h - 80, -13.5, -29, 27, 34.5);
    ctx.drawImage(
      atlas,
      u,
      v,
      w,
      81,
      -13.5,
      -29 - 21 * fingers,
      27,
      21 * fingers + 0.5,
    );
  }
  ctx.restore();
  const shine = ease(t, 2.53, 3.16);
  if (shine > 0 && shine < 1)
    sparkle(ctx, 71 + 61 * shine, 62 - nod * 4, 12 * Math.sin(Math.PI * shine));
  if (peace > 0) {
    for (let i = 0; i < 18; i++) {
      const angle = i * 2.4 + t * 0.16;
      sparkle(
        ctx,
        103 + Math.cos(angle) * 83,
        91 + Math.sin(angle) * 77,
        peace * (2 + 2 * Math.sin(6 * t + i)),
      );
    }
  }
}

export function mountDeal(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d")!;
  ctx.scale(3, 3);
  const art = ["pose", "open", "contract"].map((name) => {
    const image = new Image();
    image.src = "./assets/push_" + name + ".webp";
    return image;
  });
  const coin = mintCoin();
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let frame = 0,
    start: number | undefined,
    visible = false,
    loaded = false;
  function paint(now: number) {
    start ??= now;
    drawDeal(
      ctx,
      art,
      coin,
      reduced.matches ? 4.42 : ((now - start) / 1000) % 8,
    );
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
  Promise.all(art.map((image) => image.decode()))
    .then(() => {
      loaded = true;
      update();
    })
    .catch(() => (canvas.hidden = true));
  return () => {
    visible = false;
    observer.disconnect();
    reduced.removeEventListener("change", update);
    cancelAnimationFrame(frame);
  };
}
