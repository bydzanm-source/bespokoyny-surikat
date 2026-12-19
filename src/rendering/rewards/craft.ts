import { renderMarkup } from "../../shared/ui/markup";
import type { ItemDefinition } from "../../game/types";
type CraftChime = (frequency: number, delay?: number) => void;
import { sparkle } from "../shared/effects";
const turn = Math.PI * 2;
const unit = (n: number) => Math.max(0, Math.min(1, n));
const ease = (t: number) => t * t * (3 - 2 * t);
export function fuse(
  dialog: HTMLDialogElement,
  item: ItemDefinition,
  art: string,
  bonus: string,
  chime: CraftChime,
) {
  const royal = item.tier === 3;
  const materials = [
    ...dialog.querySelectorAll<HTMLElement>(".contract-slot :is(img,canvas)"),
  ];
  const origins = materials.map((el) => el.getBoundingClientRect());
  renderMarkup(
    dialog,
    `<section class="fusion grade-${item.tier}">
    <h2 id="dialog-title" aria-live="polite">Слияние</h2>
    <div class="forge">
      <canvas class="forge-sky" width="800" height="800" aria-hidden="true"></canvas>
      <div class="forge-prize">${art}</div>
    </div>
    <button class="forge-skip" type="button">Пропустить</button>
    <div class="forge-result" hidden>
      <strong>${item.label}</strong><small>Уровень ${royal ? "III" : "II"}${bonus ? " · " + bonus : ""}</small>
      <form method="dialog"><button class="primary" type="button" data-use-item="${item.id}" data-item-slot="${item.slot}">Использовать</button>
        <button class="secondary" type="button" data-take-craft="${item.id}">Готово</button></form>
    </div></section>`,
  );
  dialog.scrollTop = 0;
  const scene = dialog.firstElementChild as HTMLElement;
  const skip = scene.querySelector<HTMLElement>(".forge-skip")!;
  const stage = scene.querySelector<HTMLElement>(".forge")!;
  const prize = stage.querySelector<HTMLImageElement>(".forge-prize img");
  stage.append(...materials);
  const box = stage.getBoundingClientRect();
  const scale = 400 / box.width;
  const starts = origins.map((r) => [
    (r.x + r.width / 2 - box.x) * scale - 200,
    (r.y + r.height / 2 - box.y) * scale - 200,
  ]);
  const ctx = stage.querySelector("canvas")!.getContext("2d")!;
  ctx.setTransform(2, 0, 0, 2, 400, 400);
  const tint = royal ? "#ff6639" : "#9050ff";
  const light = royal ? "#ffda64" : "#7ffbff";
  const white = royal ? "#fffcdb" : "#fff3ff";
  const hit = royal ? 1750 : 1430;
  const quiet = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function glow(x: number, y: number, r: number, color: string) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, color + "00");
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  function star(x: number, y: number, r: number, color: string) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x, y - r);
    for (const [dx, dy] of [
      [0.64, 0],
      [0, 1],
      [-0.64, 0],
      [0, -1],
    ])
      ctx.quadraticCurveTo(x, y, x + dx * r, y + dy * r);
    ctx.fill();
  }
  function ring(radius: number, width: number, color: string) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, turn);
    ctx.stroke();
  }
  function wings(open: number) {
    const gold = ctx.createLinearGradient(72, 20, 184, -15);
    ["#a52049", "#ff8031", "#ffd546", "#fff9ad"].forEach((c, i) =>
      gold.addColorStop(i / 3, c),
    );
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.scale(side, 1);
      ctx.translate(65, 18);
      ctx.rotate((1 - open) * 1.5);
      ctx.scale(open, open);
      ctx.translate(-65, -18);
      for (let i = 5; i >= 0; i--) {
        const x = 193 - 7 * i - 1.6 * i * i,
          y = -109 + i * 36;
        const ax = 78 + 4 * i,
          ay = -45 + i * 18;
        const bx = 180 - i * 19,
          by = 75 - (5 - i) ** 2 * 3.3;
        ctx.beginPath();
        ctx.moveTo(61, 42);
        ctx.quadraticCurveTo(ax, ay, x, y);
        ctx.quadraticCurveTo(bx, by, 61, 42);
        ctx.fillStyle = gold;
        ctx.fill();
        ctx.lineWidth = 4;
        ctx.strokeStyle = "#af451d";
        ctx.stroke();
        ctx.lineWidth = 1.8;
        ctx.strokeStyle = white;
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(61, 42);
        ctx.quadraticCurveTo(ax, ay, x, y);
        ctx.quadraticCurveTo((bx + ax) / 2, (by + ay) / 2, 61, 42);
        ctx.fillStyle = "#fffed49c";
        ctx.fill();
      }
      star(92, 35, 18, white);
      ctx.restore();
    }
  }
  // The visible trail is sampled from the same curve as its material.
  function path(i: number, t: number): [number, number] {
    const rise = ease(unit((t - i * 0.045) / 0.32));
    const orbit = unit((t - 0.3) / 0.7);
    const fall = unit((t - 0.67) / 0.33);
    const angle =
      ((i - 1) * turn) / 3 -
      Math.PI / 2 +
      (royal
        ? -2.9 * orbit - 0.31 * Math.sin(turn * orbit)
        : 5.3 * orbit * orbit);
    const radius =
      (111 + (royal ? 15 * Math.sin(orbit * Math.PI) : 0)) * (1 - fall ** 2.5);
    return [
      starts[i][0] * (1 - rise) + Math.cos(angle) * radius * rise,
      starts[i][1] * (1 - rise) + Math.sin(angle) * radius * rise,
    ];
  }
  function fly(el: HTMLElement, i: number, t: number) {
    const [x, y] = path(i, t);
    const lift = ease(unit((t - i * 0.045) / 0.32));
    const size = (0.41 + 0.46 * lift) * (1 - unit((t - 0.89) / 0.11) ** 2);
    el.style.transform = `translate(${x}%,${y}%) rotate(${Math.sin(t * 9 + i) * 16 * lift}deg) scale(${size})`;
    let [a, b] = path(i, t - 0.18);
    for (let j = 1; j <= 16; j++) {
      const [u, v] = path(i, t - 0.18 * (1 - j / 16));
      ctx.globalAlpha = j / 16;
      ctx.beginPath();
      ctx.moveTo(a, b);
      ctx.lineTo(u, v);
      ctx.strokeStyle = tint;
      ctx.lineWidth = j * 1.3;
      ctx.stroke();
      ctx.strokeStyle = white;
      ctx.lineWidth = j * 0.33;
      ctx.stroke();
      if (j % 3 === 0)
        star(u + 13 * Math.cos(i + j), v + 15 * Math.sin(j), j * 0.55, light);
      a = u;
      b = v;
    }
    glow(x, y, 55, tint);
    const r = 39 * size;
    ctx.save();
    ctx.translate(x, y);
    ring(r, 1.3, light);
    ring(r + 3, 0.6, white);
    ctx.restore();
  }
  function paint(ms: number) {
    const t = unit(ms / hit),
      age = ms - hit,
      burst = unit(age / 800);
    ctx.clearRect(-200, -200, 400, 400);
    ctx.globalCompositeOperation = "lighter";
    ctx.globalAlpha = 0.6;
    glow(0, 0, 193, tint);
    for (let i = 0; i < 53; i++) {
      const a = i * 2.4 + ms * 0.00008,
        r = 58 + ((i * 59) % 137);
      ctx.globalAlpha = 0.52 + 0.45 * Math.sin(i + ms * 0.004);
      star(
        Math.cos(a) * r,
        Math.sin(a) * r,
        2 + (i % 6),
        i % 2 ? light : white,
      );
    }
    ctx.save();
    ctx.rotate(ms * (royal ? -0.0003 : 0.0005));
    ctx.globalAlpha = 0.63;
    ring(97, 1, light);
    ring(103, 2, tint);
    for (let i = 0; i < 12; i++) {
      ctx.rotate(turn / 12);
      if (royal) {
        ctx.fillStyle = i % 2 ? "#ff992430" : "#ff54842d";
        ctx.beginPath();
        ctx.moveTo(-26, 30);
        ctx.lineTo(0, 153 + (i % 2) * 34);
        ctx.lineTo(18, 30);
        ctx.fill();
      } else {
        ctx.strokeStyle = light;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(-39, 89);
        ctx.lineTo(0, 137);
        ctx.lineTo(39, 89);
        ctx.stroke();
      }
      if (!royal && i % 2 === 0) {
        ctx.fillStyle = "#72faff91";
        ctx.beginPath();
        ctx.moveTo(0, 142);
        ctx.lineTo(9, 113);
        ctx.lineTo(0, 100);
        ctx.lineTo(-9, 113);
        ctx.fill();
        star(0, 137, 12, white);
      }
      star(0, 101, 10, white);
    }
    ctx.restore();
    ctx.globalAlpha = 1;
    if (t < 1) {
      ctx.lineCap = "round";
      if (royal && t > 0.34) {
        ctx.globalAlpha = Math.sin(((t - 0.34) / 0.66) * Math.PI);
        ctx.beginPath();
        for (let i = 0; i < 3; i++) ctx.lineTo(...path(i, t));
        ctx.closePath();
        ctx.lineWidth = 2;
        ctx.strokeStyle = light;
        ctx.stroke();
        ctx.fillStyle = "#ff72252e";
        ctx.fill();
      }
      materials.forEach((el, i) => fly(el, i, t));
      const charge = unit((t - 0.5) / 0.5);
      glow(0, 0, 1 + charge * 74, light);
      star(0, 0, charge ** 3 * 105, white);
      return;
    }
    if (royal) {
      ctx.globalCompositeOperation = "source-over";
      wings(1 - (1 - unit(age / 580)) ** 3);
      ctx.globalCompositeOperation = "lighter";
    }
    const travel = 1 - (1 - burst) ** 3;
    ctx.globalAlpha = 1 - burst;
    ring(12 + 176 * travel, 5 - 4 * burst, white);
    for (let i = 0; i < 39; i++) {
      const a = i * 2.4,
        r = (85 + ((i * 37) % 110)) * travel;
      star(
        Math.cos(a) * r,
        Math.sin(a) * r,
        4 + (i % 12),
        i % 3 ? light : white,
      );
    }
    glow(0, 0, 160, white);
    ctx.globalAlpha = 1;
    if (prize && !prize.naturalWidth) {
      glow(0, 0, 83, light);
      star(0, 0, 66, white);
    }
  }
  let frame: number | null = 0,
    note = 0;
  const start = performance.now();
  function reveal() {
    materials.forEach((el) => el.remove());
    skip.remove();
    if (prize && !prize.complete) {
      const timeout = setTimeout(showResult, 1500);
      prize.onload = prize.onerror = () => {
        clearTimeout(timeout);
        if (!dialog.open || !scene.isConnected) return;
        if (!frame) paint(hit + 850);
        if (!scene.classList.contains("forged")) showResult();
      };
    } else showResult();
  }
  function showResult() {
    if (!dialog.open || !scene.isConnected) return;
    scene.classList.add("forged");
    scene.querySelector("h2")!.textContent = "Предмет создан!";
    scene.querySelector<HTMLElement>(".forge-result")!.hidden = false;
    scene
      .querySelector<HTMLElement>("[data-use-item]")!
      .focus({ preventScroll: true });
  }
  function tick(now: number) {
    if (!dialog.open || !scene.isConnected) return;
    const ms = now - start;
    paint(ms);
    if (note < 3 && ms >= note * 145) chime([392, 494, 587][note++]);
    if (ms >= hit && skip.isConnected) {
      reveal();
      (royal ? [330, 659, 988, 1319, 1661] : [523, 784, 1047]).forEach(
        (hz, i) => chime(hz, i * 0.085),
      );
    }
    frame = ms < hit + 850 ? requestAnimationFrame(tick) : null;
  }
  function finish() {
    cancelAnimationFrame(frame ?? 0);
    frame = null;
    paint(hit + 850);
    reveal();
  }
  if (quiet) return finish();
  skip.onclick = finish;
  skip.focus({ preventScroll: true });
  tick(start);
}
function liftCraft(
  dialog: HTMLDialogElement,
  scene: HTMLElement,
  end:
    | DOMRect
    | {
        x: number;
        y: number;
        width: number;
        height: number;
      },
  color: string,
) {
  const prize = scene.querySelector<HTMLElement>(".forge-prize")!;
  const art = prize.querySelector("img")?.naturalWidth
    ? prize.firstElementChild!.cloneNode()
    : document.createElement("i");
  const start = prize.getBoundingClientRect();
  const x = end.x + end.width / 2 - start.x - start.width / 2;
  const y = end.y + end.height / 2 - start.y - start.height / 2;
  const arc = x < 0 ? 1 : -1;
  const box = document.createElement("div");
  box.className = "craft-flight";
  box.setAttribute("aria-hidden", "true");
  Object.assign(box.style, {
    left: start.x + "px",
    top: start.y + "px",
    width: start.width + "px",
    height: start.height + "px",
    color,
  });
  box.append(art);
  dialog.append(box);
  scene.inert = true;
  prize.style.visibility = "hidden";
  dialog.classList.add("delivering-craft");
  dialog.focus({ preventScroll: true });
  const sceneFade = scene.animate([{ opacity: 1 }, { opacity: 0 }], {
    duration: 430,
    fill: "forwards",
  });
  const pose = (t: number) => {
    const wave = Math.sin(Math.PI * t);
    return `translate(${x * t + arc * wave * 49}px,${y * t - wave * 64}px)`;
  };
  const path = Array.from({ length: 13 }, (_, i) => {
    const t = i / 12;
    return {
      transform: `${pose(t)} rotate(${arc * Math.sin(t * Math.PI) * 29}deg) scale(${1 + 0.44 * t - 1.11 * t * t})`,
      opacity: t < 0.92 ? 1 : 0.65,
    };
  });
  const flight = box.animate(path, {
    duration: 820,
    easing: "cubic-bezier(.44,.07,.45,1)",
    fill: "both",
  });
  for (let i = 0; i < 13; i++) {
    const spark = document.createElement("i");
    spark.className = "craft-ember";
    dialog.append(spark);
    spark.style.left = start.x + start.width / 2 + "px";
    spark.style.top = start.y + start.height / 2 + "px";
    const trail = path.map((_, j) => {
      const t = j / 12,
        flare = Math.sin(Math.PI * t);
      return {
        transform: `${pose(t)} translate(${Math.cos(i * 2.4) * flare * (12 + i * 2)}px,${Math.sin(i * 2.4) * flare * 34}px) rotate(${j * 17}deg) scale(${0.35 + flare * (i % 4) * 0.26})`,
        opacity: flare,
      };
    });
    spark.animate(trail, {
      duration: 820,
      delay: i * 14,
      easing: "cubic-bezier(.44,.07,.45,1)",
      fill: "both",
    });
  }
  function cleanup() {
    sceneFade.cancel();
    dialog.classList.remove("delivering-craft");
    box.remove();
    dialog.querySelectorAll(".craft-ember").forEach((spark) => spark.remove());
  }
  dialog.addEventListener("close", cleanup, { once: true });
  return flight;
}
export function deliverCraft(
  dialog: HTMLDialogElement,
  target: HTMLElement,
  chime: CraftChime,
) {
  const scene = dialog.querySelector<HTMLElement>(".fusion")!;
  const color = getComputedStyle(scene).getPropertyValue("--glint").trim();
  const end = target.querySelector(".inventory-art")!.getBoundingClientRect();
  const flight = liftCraft(dialog, scene, end, color);
  target.classList.add("awaiting-craft");
  dialog.addEventListener(
    "close",
    () => target.classList.remove("awaiting-craft"),
    { once: true },
  );
  chime(659);
  flight.onfinish = () => {
    if (!dialog.open || !scene.isConnected) return;
    dialog.close();
    if (!target.isConnected) return;
    target.focus({ preventScroll: true });
    sparkle(target, color, 76);
    chime(1047);
  };
}
export function installCraft(
  dialog: HTMLDialogElement,
  rect:
    | DOMRect
    | {
        x: number;
        y: number;
        width: number;
        height: number;
      },
  chime: CraftChime,
) {
  const scene = dialog.querySelector<HTMLElement>(".fusion")!;
  if (
    !dialog.open ||
    !scene ||
    matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    if (dialog.open && scene) dialog.close();
    return Promise.resolve();
  }
  const color = getComputedStyle(scene).getPropertyValue("--glint").trim();
  const flight = liftCraft(dialog, scene, rect, color);
  chime(659);
  return new Promise<void>((resolve) => {
    dialog.addEventListener("close", () => resolve(), { once: true });
    flight.onfinish = () => {
      if (dialog.open && scene.isConnected) dialog.close();
    };
  });
}
