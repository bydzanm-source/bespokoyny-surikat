interface CollectionCard {
  currency?: "stars" | "crystals";
  balance?: number;
  drop?: string;
  tone?: string;
}
interface CollectionReward {
  stars: number;
  crystals?: number;
  vitality?: number;
  drops?: unknown[];
  items?: ReadonlyMap<unknown, number>;
}
interface Flight {
  el: HTMLElement;
  start: { x: number; y: number };
  end: { x: number; y: number };
  color: string;
  delay: number;
  duration: number;
  drop?: string;
  done?: boolean;
  started?: boolean;
  pose: (t: number) => [number, number, number, string, number];
  land: () => void;
}
import { prettyCount, uiIcon } from "../../features/adventure/adventure_ui";
import { sparkle } from "../shared/effects";

const clamp = (t: number) => Math.max(0, Math.min(1, t));
const colors: Record<string, string> = {
  common: "#7fdcff",
  rare: "#83ffad",
  epic: "#da95ff",
  legendary: "#ffcf53",
};

// The reward is already persisted. Only the displayed digits wait for the arrivals.
export function collectLoot(
  dialog: HTMLDialogElement,
  stage: HTMLElement,
  cards: CollectionCard[],
  reward: CollectionReward,
  chime: (frequency: number, delay?: number) => void,
) {
  const scene = stage.parentElement!;
  stage.inert = true;
  scene.querySelector("footer")!.inert = true;
  stage
    .querySelectorAll(".chest-card-grid li")
    .forEach((tile) => tile.getAnimations().forEach((a) => a.finish()));
  const batch = !!reward.drops;
  const arts = [
    ...stage.querySelectorAll<HTMLElement>(".chest-card-grid .chest-card-art"),
  ];
  // Measure before the scroll container disappears, including partly visible rows.
  const rects = arts.map((art) => art.getBoundingClientRect());
  scene.classList.add("collecting");
  const canvas = document.createElement("canvas");
  canvas.className = "loot-trails";
  canvas.setAttribute("aria-hidden", "true");
  scene.append(canvas);
  const box = canvas.getBoundingClientRect();
  const dpr = Math.min(2, devicePixelRatio);
  canvas.width = box.width * dpr;
  canvas.height = box.height * dpr;
  const ctx = canvas.getContext("2d")!;
  ctx.scale(dpr, dpr);
  ctx.lineCap = "round";
  const center = (el: Element | null) => {
    const r = el!.getBoundingClientRect();
    return {
      x: r.left + r.width / 2 - box.left,
      y: r.top + r.height / 2 - box.top,
    };
  };
  const visible = (selector: string) => {
    const el = document.querySelector<HTMLElement>(selector);
    if (!el) return null;
    const r = el!.getBoundingClientRect();
    const screen = document.querySelector("#screen")!.getBoundingClientRect();
    return r.width && r.top >= screen.top && r.bottom <= screen.bottom
      ? el
      : null;
  };
  const book = document.querySelector<HTMLElement>(
    '#tabs [data-go="courses"] img',
  );
  let inventory = visible(
    batch
      ? '#screen .shop-collection[data-go="wardrobe"]'
      : '#screen [data-go="wardrobe"]',
  );
  if (batch && !inventory && reward.items!.size) {
    scene.insertAdjacentHTML(
      "beforeend",
      `<div class="loot-inventory" aria-hidden="true">${uiIcon("wardrobe")}<span>Инвентарь</span></div>`,
    );
    inventory = scene.querySelector(".loot-inventory img");
  }
  inventory ??= book;
  const vitality =
    visible('[data-stat="vitality"] img') ||
    document.querySelector(
      '#tabs:not([hidden]) [data-go="home"] img, #cave-return:not([hidden]) img',
    );
  const flights: Flight[] = [];
  const restore: (() => void)[] = [];
  let frameId = 0,
    items = 0,
    drops = 0;

  function impact(
    target: Element,
    color: string,
    note: number,
    radius: number,
  ) {
    target.animate(
      [{}, { scale: "1.24", filter: "brightness(1.7)", offset: 0.28 }, {}],
      240,
    );
    if (radius) sparkle(target, color, radius);
    if (note) chime(note);
  }

  // Fan the rows into two decks. Offscreen rewards join from the nearest edge.
  function gather(
    art: HTMLElement,
    index: number,
    currency: string | undefined,
    drop: string | undefined,
    order: number,
  ) {
    const rect = rects[index];
    const depth = Math.min(order, 4);
    const x =
      box.width * (currency ? 0.5 : drop ? 0.29 : 0.71) +
      depth * (drop ? -4 : 4);
    const y = box.height * (currency ? 0.23 : drop ? 0.435 : 0.49) - depth * 5;
    const left = x - rect.width / 2,
      top = y - rect.height / 2;
    Object.assign(art.style, {
      left: left + "px",
      top: top + "px",
      width: rect.width + "px",
      height: rect.height + "px",
      zIndex: arts.length - index + 3,
      transform: `rotate(${(drop ? -1 : 1) * depth * 3}deg)`,
    });
    art.classList.add("loot-stack");
    scene.append(art);
    const origin = rect.top - box.top;
    const outside = origin < 0 || rect.bottom > box.bottom;
    art.animate(
      [
        {
          translate:
            rect.left -
            box.left -
            left +
            "px " +
            (Math.max(-rect.height, Math.min(box.height, origin)) - top) +
            "px",
          opacity: outside ? 0 : 1,
        },
        { translate: "0 -5px", opacity: 1, offset: 0.79 },
        { translate: "0 0", opacity: 1 },
      ],
      { duration: currency ? 230 : 340 + depth * 18, easing: "ease-out" },
    );
    return { x, y };
  }

  const spacing = (n: number) =>
    Math.max(82, Math.min(245, 3600 / Math.max(1, n)));
  arts.forEach((art, index) => {
    const { currency, balance = 0, drop, tone } = cards[index];
    const order = currency ? 0 : drop ? drops++ : items++;
    const start = batch
      ? gather(art, index, currency, drop, order)
      : center(art);
    if (currency) {
      const digits = document.querySelector<HTMLElement>(
        `#player-bar:not([hidden]) [data-balance="${currency}"], .room-wallet [data-balance="${currency}"]`,
      )!;
      const target = digits.parentElement!.querySelector("img")!;
      const end = center(target);
      const format = digits.closest(".room-wallet") ? String : prettyCount;
      const amount = reward[currency] ?? 0;
      const gem = currency === "crystals";
      const color = gem ? "#ef99ff" : "#ffd258";
      const total = Math.min(amount, gem ? 7 : 13);
      digits.style.minWidth = digits.offsetWidth + "px";
      digits.textContent = format(balance - amount);
      restore.push(() => {
        digits.textContent = format(balance);
        digits.style.minWidth = "";
      });
      const delay = batch ? 220 : gem ? 185 : 0;
      art.animate(
        [{}, { scale: "1.1", offset: 0.36 }, { scale: ".35", opacity: 0 }],
        { duration: 230, delay, fill: "forwards" },
      );
      for (let i = 0; i < total; i++) {
        const token = art.querySelector("img")!.cloneNode() as HTMLImageElement;
        token.className = "loot-token";
        token.style.left = start.x + "px";
        token.style.top = start.y + "px";
        token.hidden = true;
        scene.append(token);
        const angle = 2.4 * i;
        const spread = Math.min(box.width * 0.16, start.x * 0.63, 68);
        const sx = spread * Math.cos(angle),
          sy = spread * Math.sin(angle);
        flights.push({
          el: token,
          start,
          end,
          color,
          delay: delay + i * (gem ? 62 : 34),
          duration: gem ? 835 : 740,
          pose(t: number): [number, number, number, string, number] {
            const fan = Math.sin(Math.PI * Math.min(1, t * 1.35));
            const wave = Math.sin(Math.PI * t);
            const u = t * t;
            const x =
              sx * fan +
              wave *
                (gem
                  ? box.width * 0.31
                  : batch
                    ? box.width * 0.13
                    : -start.x * 0.19);
            const y =
              sy * fan - wave * (gem ? 38 : batch ? box.height * 0.035 : 65);
            const turn = gem
              ? `rotate(${(i % 2 ? -1 : 1) * wave * 52}deg)`
              : `rotateY(${t * 720}deg)`;
            return [u, x, y, turn, (0.48 + 0.65 * wave) * clamp(t * 9)];
          },
          land() {
            const last = i === total - 1;
            digits.textContent = format(
              balance - amount + Math.round((amount * (i + 1)) / total),
            );
            if (last || i % (gem ? 2 : 4) === 0) {
              impact(
                target,
                color,
                (gem ? 1047 : 660) * 2 ** (i / total),
                last ? 47 : 0,
              );
            }
          },
        });
      }
      return;
    }
    const energy = tone === "mint";
    const target = (drop ? book : energy ? vitality : inventory)!;
    const end = center(target);
    const stat = energy && target.closest('[data-stat="vitality"]');
    if (stat && reward.vitality) {
      const percent = stat.querySelector("strong")!;
      const fill = stat.querySelector<HTMLElement>(".meter span")!;
      percent.textContent = balance - reward.vitality + "%";
      fill.style.width = percent.textContent;
      restore.push(() => {
        percent.textContent = balance + "%";
        fill.style.width = percent.textContent;
      });
    }
    const color = drop
      ? colors[drop]
      : energy
        ? "#70faff"
        : getComputedStyle(art).getPropertyValue("--card-color").trim();
    const delay = batch
      ? (drop ? 430 : 670) +
        order * spacing(drop ? reward.drops!.length : reward.items!.size)
      : drop
        ? 410
        : energy
          ? 330
          : 145 + order * 130;
    flights.push({
      el: art,
      start,
      end,
      color,
      delay,
      drop,
      duration: batch ? (drop ? 875 : 740) : drop ? 1110 : energy ? 715 : 805,
      pose(t: number): [number, number, number, string, number] {
        const wave = Math.sin(Math.PI * t);
        const u = t * t * t;
        if (batch) {
          const pull = clamp((t - 0.16) / 0.84) ** 1.85;
          const lift = Math.sin(Math.PI * t ** 0.75);
          const side = drop ? -1 : 1;
          const arc = box.width * (drop ? 0.16 : 0.12) * (1 - 2.6 * t);
          const turn = Math.sin(t * Math.PI * 2);
          const angle =
            side * Math.min(order, 4) * 3 * (1 - t) + turn * (drop ? 17 : -19);
          const tilt = `perspective(420px) rotateY(${drop ? turn * 40 : 0}deg) rotate(${angle}deg)`;
          return [
            pull,
            -side * arc * wave,
            -lift * box.height * (drop ? 0.127 : 0.099),
            tilt,
            1 +
              lift * (drop === "legendary" ? 0.62 : drop ? 0.34 : 0.13) -
              0.89 * pull,
          ];
        }
        if (drop) {
          const pull = clamp((t - 0.38) / 0.62) ** 2;
          const lift = (1 - pull) * Math.sin(Math.PI * 0.5 * clamp(t / 0.42));
          const tilt = Math.sin(t * Math.PI * 2);
          return [
            pull,
            (box.width * 0.5 - start.x) * lift,
            -box.height * 0.14 * lift,
            `perspective(460px) rotateY(${tilt * 32}deg) rotate(${tilt * 13}deg)`,
            1 + 0.6 * lift - 0.84 * pull,
          ];
        }
        if (energy)
          return [
            t * t,
            wave * Math.sin(t * 15) * 29,
            -wave * 53,
            `rotate(${wave * 24}deg)`,
            1 - 0.85 * t * t,
          ];
        return [
          t * t,
          -wave * box.width * 0.12,
          -wave * 45,
          `rotate(${-wave * 22}deg)`,
          1 + 0.12 * wave - 0.83 * u,
        ];
      },
      land() {
        if (batch) {
          const last =
            order + 1 === (drop ? reward.drops!.length : reward.items!.size);
          if (!drop && last && target.closest(".loot-inventory")) {
            const badge = document.querySelector("#tabs .item-badge");
            if (badge) target.parentElement!.append(badge.cloneNode(true));
          }
          const note = [523, 659, 784, 880, 1047, 1319][order % 6];
          impact(
            target,
            color,
            drop ? note : note / 2,
            last || drop === "legendary" ? 65 : order % 3 === 0 ? 32 : 0,
          );
          if (drop === "legendary") chime(1976, 0.09);
        } else {
          impact(
            target,
            color,
            drop ? 1319 : energy ? 988 : 523,
            drop ? 78 : 42,
          );
          if (drop) chime(1976, 0.09);
        }
        if (stat && reward.vitality) {
          const fill = stat.querySelector<HTMLElement>(".meter span")!;
          stat.querySelector("strong")!.textContent = balance + "%";
          fill.animate(
            [{ width: fill.style.width }, { width: balance + "%" }],
            { duration: 380, easing: "ease-out" },
          );
          fill.style.width = balance + "%";
        }
      },
    });
  });

  const duration = batch
    ? Math.max(...flights.map((f) => f.delay + f.duration)) + 420
    : 1820;
  scene.style.setProperty("--loot-time", duration + "ms");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  function cleanup() {
    cancelAnimationFrame(frameId);
    restore.forEach((reset) => reset());
    canvas.remove();
    scene
      .querySelectorAll(".loot-token, .loot-inventory, .loot-stack")
      .forEach((el) => el.remove());
    window.removeEventListener("resize", finish);
    reduced.removeEventListener("change", finish);
    dialog.removeEventListener("close", cleanup);
    dialog.removeEventListener("cancel", cleanup);
  }
  function finish() {
    cleanup();
    if (scene.isConnected) dialog.close();
  }
  function draw(now: number) {
    if (!dialog.open || !scene.isConnected) return cleanup();
    startTime ??= now;
    const elapsed = now - startTime;
    ctx.clearRect(0, 0, box.width, box.height);
    for (const f of flights) {
      if (f.done || elapsed < f.delay) continue;
      const t = clamp((elapsed - f.delay) / f.duration);
      const [u, x, y, turn, size] = f.pose(t);
      const dx = (f.end.x - f.start.x) * u + x;
      const dy = (f.end.y - f.start.y) * u + y;
      if (f.el.hidden) f.el.hidden = false;
      if (batch && !f.started) {
        f.started = true;
        f.el.style.zIndex = String(arts.length + 5);
        f.el.classList.add("in-transit");
      }
      f.el.style.transform = `translate(${dx}px,${dy}px) ${turn} scale(${size})`;
      const px = f.start.x + dx,
        py = f.start.y + dy;
      // Sample by time so the trail stays smooth even when a frame is skipped.
      ctx.strokeStyle = ctx.shadowColor = f.color;
      ctx.shadowBlur = 6;
      let ax = px,
        ay = py;
      for (let i = 1; i <= 5; i++) {
        const [v, sx, sy] = f.pose(Math.max(0, t - i * 0.021));
        const bx = f.start.x + (f.end.x - f.start.x) * v + sx;
        const by = f.start.y + (f.end.y - f.start.y) * v + sy;
        ctx.globalAlpha = (6 - i) * 0.14;
        ctx.lineWidth = (6 - i) * (f.drop ? 1.65 : 0.85);
        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.lineTo(bx, by);
        ctx.stroke();
        ax = bx;
        ay = by;
      }
      if (f.drop && t < 0.9) {
        const glow = Math.sin((t * Math.PI) / 0.9);
        const r = (batch && f.drop !== "legendary" ? 58 : 95) * glow;
        const light = ctx.createRadialGradient(px, py, 0, px, py, r * 1.5);
        light.addColorStop(0, f.color);
        light.addColorStop(1, f.color + "00");
        ctx.globalAlpha = glow * 0.65;
        ctx.fillStyle = light;
        ctx.fillRect(px - 150, py - 150, 300, 300);
        ctx.fillStyle = "#fffbe1";
        ctx.globalAlpha = glow;
        const count = f.drop === "legendary" ? 22 : 10;
        for (let i = 0; i < count; i++) {
          const a = i * 2.4 + t * 3;
          const x = px + Math.cos(a) * r * (0.8 + (i % 4) * 0.13);
          const y = py + Math.sin(a) * r * 0.9;
          const s = 2 + 3 * Math.sin(a * 4) ** 2;
          ctx.fillRect(x - s, y - 1, s * 2, 2);
          ctx.fillRect(x - 1, y - s, 2, s * 2);
        }
      }
      if (t === 1) {
        f.done = true;
        f.el.style.opacity = "0";
        f.land();
      }
    }
    if (elapsed >= duration) finish();
    else frameId = requestAnimationFrame(draw);
  }
  dialog.addEventListener("close", cleanup, { once: true });
  dialog.addEventListener("cancel", cleanup, { once: true });
  window.addEventListener("resize", finish, { once: true });
  reduced.addEventListener("change", finish);
  let startTime: number | undefined;
  frameId = requestAnimationFrame(draw);
}
