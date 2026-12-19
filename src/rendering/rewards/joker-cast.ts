const palette: Record<string, string[]> = {
  courses: ["#542344", "#ff992e", "#fff1a0"],
  training: ["#411135", "#ff4926", "#ffcd65"],
  positive: ["#043c54", "#18e8bc", "#caff81"],
  quiet: ["#2a1967", "#ad76ff", "#a1f2ff"],
};
const cuts: Record<string, string> = {
  courses: "M-9 -140L12 -49 -19 -3 13 13 -7 33 12 140",
  training:
    "M29 -140Q1 -76 -39 -16Q12 -49 19 -73C18 -20 -56 10 -41 64Q-19 18 23 5Q-13 68 18 140",
  positive: "M0 -140C-97 -64 96 53 0 140",
  quiet: "M-23 -140Q76 0 -23 140",
};
const tau = 2 * Math.PI;
const ease = (n: number) => {
  const q = Math.min(1, Math.max(0, n));
  return q * q * (3 - 2 * q);
};

export function paintCast(
  canvas: HTMLCanvasElement,
  group: string,
  mask: HTMLCanvasElement,
  target: HTMLCanvasElement,
  t: number,
) {
  const c = canvas.getContext("2d")!;
  const [ink, fire, light] = palette[group];
  const phase = (a: number, b: number) => ease((t - a) / (b - a));
  const split = phase(0.23, 0.49),
    reveal = phase(0.35, 0.58);
  const flash = Math.sin(Math.PI * phase(0.29, 0.52));
  const settle = phase(0.69, 0.98);
  const charge = phase(0, 0.35) * (1 - phase(0.51, 0.73));
  const orbit =
    131 + 14 * Math.sin(t * 14) - 68 * charge * split + 122 * phase(0.5, 0.8);
  c.save();
  c.setTransform(
    canvas.width / 360,
    0,
    0,
    canvas.height / 280,
    canvas.width / 2,
    canvas.height / 2,
  );
  c.lineCap = c.lineJoin = "round";

  function shape(
    d: string,
    fill: string | null,
    edge: string | null = null,
    width = 1,
  ) {
    const p = new Path2D(d);
    if (fill) {
      c.fillStyle = fill;
      c.fill(p);
    }
    if (edge) {
      c.lineWidth = width;
      c.strokeStyle = edge;
      c.stroke(p);
    }
  }
  function glow(x: number, y: number, r: number, color: string) {
    if (r <= 0) return;
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, color.slice(0, 7) + "00");
    c.fillStyle = g;
    c.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  function star(x: number, y: number, r: number, color: string) {
    if (r <= 0) return;
    c.save();
    c.translate(x, y);
    c.scale(r, r);
    shape(
      "M0 -1Q.08 -.08 .78 0Q.08 .08 0 1Q-.08 .08 -.78 0Q-.08 -.08 0 -1",
      color,
    );
    c.restore();
  }
  function panel(img: HTMLCanvasElement, s: number, alpha: number) {
    const h = (180 * img.height) / img.width;
    c.save();
    c.scale(s, s);
    c.beginPath();
    c.roundRect(-180, -h, 360, 2 * h, 16 * alpha);
    c.clip();
    c.drawImage(img, -180, -h, 360, h * 2);
    if (alpha > 0) {
      c.globalAlpha *= alpha;
      const frame = c.createLinearGradient(0, -h, 0, h);
      ["#fffedb", "#f9a53c", "#fff29a", "#aa5119", "#ffdf6e"].forEach((v, i) =>
        frame.addColorStop(i / 4, v),
      );
      c.strokeStyle = frame;
      c.lineWidth = 10;
      c.stroke();
      c.strokeStyle = "#402144";
      c.lineWidth = 3;
      c.stroke();
      c.beginPath();
      c.roundRect(-172, 8 - h, 344, h * 2 - 16, 9);
      c.strokeStyle = "#fff6d7";
      c.lineWidth = 1.2;
      c.stroke();
      for (const x of [-172, 172])
        for (const y of [8 - h, h - 8]) star(x, y, 14, "#fff9b7");
    }
    c.restore();
  }

  c.fillStyle = "#0d0925";
  c.fillRect(-180, -140, 360, 280);
  glow(0, 0, 245, ink);
  if (t < 0.83) {
    c.save();
    c.globalAlpha = 1 - phase(0.69, 0.83);
    glow(0, 0, 175, fire + "85");
    for (let i = 0; i < 60; i++) {
      const drift = (i * 17.73 + t * 0.7) % 1;
      star(
        ((i * 197) % 357) - 177,
        140 - drift * 280,
        (1.8 + (i % 4)) * Math.sin(drift * Math.PI),
        i % 2 ? light : "#fff6dc",
      );
    }
    // A rotating sun dial, foxtails, a fan of peacock eyes or paired moons.
    const n = (
      { courses: 24, training: 3, positive: 12, quiet: 2 } as Record<
        string,
        number
      >
    )[group];
    for (let i = 0; i < n; i++) {
      c.save();
      c.rotate(
        (tau * i) / n +
          t * (group === "training" ? 9 : group === "courses" ? 2 : -1.6) +
          split * 1.6,
      );
      c.translate(0, -orbit);
      if (group === "courses") {
        c.scale(i % 2 ? 0.62 : 1, 1 + charge * 0.38);
        shape("M0 56L-16 0 0 -53 16 0Z", "#e7732ad9", light, 1.4);
        shape("M0 56L0 -53 16 0Z", "#ffcf4f");
        shape("M0 22L-7 0 0 -28 7 0Z", "#fffcbd");
      } else if (group === "training") {
        const s = orbit / 130;
        c.scale(s, s);
        shape(
          "M0 0C-50 -40 -158 -6 -135 114Q-132 88 -99 61L-125 116Q-87 64 -46 53Q-69 48 -66 41Q-8 54 0 0",
          "#eb3146",
          fire,
          3,
        );
        shape(
          "M0 0Q-94 -34 -125 64Q-97 27 -74 40L-93 57Q-35 31 -21 38Z",
          "#ff9324",
        );
        shape("M0 0Q-41 -11 -85 21Q-63 7 -51 21Q-24 34 0 0", "#ffe280");
        star(0, 3, 26, "#ffffd8");
      } else if (group === "positive") {
        c.rotate(0.28 * Math.sin(10 * t + i * 0.53));
        shape("M0 74Q-56 4 0 -54Q57 6 0 74", "#148681", light, 1.5);
        shape("M0 74Q44 -14 0 -54Q20 -25 0 74", fire);
        shape("M0 32Q-35 -1 0 -34Q33 -1 0 32", "#3257ab", "#ffe576", 3);
        shape("M0 17Q-24 -2 0 -20Q24 -2 0 17", "#0c164b", fire, 3);
        star(0, -4, 12, "#ffc25a");
      } else {
        for (let j = 1; j <= 16; j++) {
          c.rotate(-0.16);
          star(0, 0, 8 - j * 0.4, j % 3 ? light : "#fffaff");
        }
        c.rotate(2.56);
        shape("M-105 50Q0 -88 105 50Q0 -36 -105 50", light, "#e3ceff", 2);
        star(1, -5, 24, "#ffffef");
      }
      c.restore();
    }
    c.restore();
  }

  if (reveal > 0) {
    c.save();
    c.rotate(-0.24 * (1 - reveal));
    c.globalAlpha = reveal;
    panel(
      target,
      (0.63 + reveal * 0.17 + settle * 0.2) *
        (1 + Math.sin(reveal * Math.PI) * 0.17),
      1 - settle,
    );
    c.restore();
  }
  if (split < 1) {
    const enter = phase(0, 0.19);
    c.save();
    c.rotate(-0.31 * (1 - enter) + 0.05 * charge);
    c.scale(0.41 + 0.59 * enter, 1);
    const size = 0.41 + 0.32 * enter - 0.1 * split;
    if (!split) panel(mask, size, 1);
    else
      for (const sign of [-1, 1]) {
        c.save();
        c.translate(202 * sign * split, -38 * split);
        c.rotate(sign * split * 0.65);
        c.globalAlpha = 1 - split * split;
        const seam = cuts[group];
        const part = new Path2D(seam + "H" + sign * 180 + "V-140Z");
        c.scale(size, size);
        c.clip(part);
        panel(mask, 1, 1);
        shape(seam, null, fire, 13);
        shape(seam, null, "#ffffdc", 5);
        c.restore();
      }
    c.restore();
  }

  if (t < 0.98) {
    c.save();
    c.globalCompositeOperation = "lighter";
    c.globalAlpha = 1 - settle;
    // The broken seal collapses into the target then throws off a ring of sparks.
    const burst = phase(0.39, 0.75);
    for (let i = 0; i < 45; i++) {
      const a = i * 2.4 + t * (group === "training" ? 7 : 3);
      const r =
        (170 - charge * 139) * (1 - burst) + (130 + (i % 7) * 17) * burst;
      const x = Math.cos(a) * r,
        y = Math.sin(a) * r * 0.8;
      const size = (1 + (i % 6)) * (1 + 0.46 * Math.cos(i + t * 20));
      c.strokeStyle = fire + "95";
      c.lineWidth = 0.6 + (i % 3) * 0.45;
      c.beginPath();
      c.moveTo(x, y);
      const tail = burst > 0.2 ? r - 26 : r + 13;
      c.lineTo(Math.cos(a - 0.08) * tail, Math.sin(a - 0.08) * tail * 0.8);
      c.stroke();
      if (group === "positive" && i % 3 === 0) {
        c.beginPath();
        c.arc(x, y, size, 0, tau);
        c.strokeStyle = light;
        c.lineWidth = 0.9;
        c.stroke();
        star(x + size * 0.6, y - size * 0.6, size * 0.7, "#fbfff4");
      } else star(x, y, size, light);
    }
    glow(0, 0, flash * 172, fire);
    star(0, 0, flash * 112, "#fffddf");
    c.scale(1, 0.035);
    glow(0, 0, flash * 209, "#ffefbe");
    c.restore();
  }
  c.restore();
}
