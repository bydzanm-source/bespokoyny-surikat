import { renderMarkup } from "../../shared/ui/markup";
import type { ChestReward, ItemDefinition } from "../../game/types";
import {
  chestArt,
  prettyCount,
  rewardSparks,
} from "../../features/adventure/adventure_ui";
import { launchDrop } from "./chest-drop";
// The rolls have already been saved. The timeline only touches the open dialog.
export function openWave(
  stage: HTMLElement,
  reward: ChestReward,
  action: HTMLElement,
  chime: (frequency: number, delay?: number) => void,
  animateArt: (host: HTMLElement) => () => void,
) {
  const {
    rolls = [],
    drops = [],
    items = new Map<ItemDefinition, number>(),
    key,
    quantity = 1,
  } = reward;
  const grid = stage.querySelector<HTMLElement>(".chest-card-grid")!;
  const tiles = [...grid.children] as HTMLElement[];
  const title = stage.querySelector("h2")!;
  const finalTitle = title.textContent;
  const labels = tiles.map((tile) =>
    tile.querySelector<HTMLElement>(".chest-card-art > b")!,
  );
  const totals = labels.map((label) => label.textContent!);
  const counts = tiles.map(() => 0);
  const first = reward.stars ? 1 : 0;
  const targets = new Map<string | ItemDefinition, number>(
    drops.map((drop, i) => [drop.card.id, first + i]),
  );
  for (const item of items.keys()) targets.set(item, first + targets.size);
  const rack = document.createElement("div");
  rack.className = "wave-rack";
  rack.setAttribute("aria-hidden", "true");
  stage.append(rack);
  stage.classList.add("is-waving");
  grid.inert = true;
  action.textContent = "Пропустить";
  title.textContent = "Сундуки · 0 / " + prettyCount(quantity);
  let frame = 0,
    stopLegend: (() => void) | null = null;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  function finish(settle: boolean | Event = false) {
    if (!stage.classList.contains("is-waving")) return;
    cancelAnimationFrame(frame);
    window.removeEventListener("resize", finish);
    reduced.removeEventListener("change", finish);
    stopLegend?.();
    const top = grid.getBoundingClientRect().top;
    rack.remove();
    stage.querySelectorAll(".wave-token").forEach((el) => el.remove());
    stage.classList.remove("is-waving");
    title.textContent = finalTitle;
    grid.inert = false;
    tiles.forEach((tile, i) => {
      tile.classList.remove("landed");
      labels[i].textContent = totals[i];
    });
    action.textContent = "Забрать";
    if (settle === true) {
      const lift = top - grid.getBoundingClientRect().top;
      const chest = stage.querySelector<HTMLElement>(":scope > .chest-prop")!;
      chest.animate(
        [
          { scale: 0.65, opacity: 0.2 },
          { scale: 1.07, opacity: 1, offset: 0.7 },
          { scale: 1 },
        ],
        330,
      );
      grid.parentElement!.animate(
        [{ translate: "0 " + lift + "px" }, { translate: "0 0" }],
        { duration: 350, easing: "ease-out" },
      );
    }
  }
  function fly(
    source: HTMLElement,
    index: number,
    amount: number,
    large = false,
  ) {
    const tile = tiles[index];
    const art = tile.querySelector<HTMLElement>(".chest-card-art")!;
    const start = source.getBoundingClientRect();
    const end = art.getBoundingClientRect();
    const bounds = stage.getBoundingClientRect();
    const floor = grid.getBoundingClientRect().bottom;
    const hidden = end.top + end.height / 2 > floor;
    const x = end.left + end.width / 2,
      y = Math.min(end.top + end.height / 2, floor - 12);
    const dx = start.left + start.width / 2 - x,
      dy = start.top + start.height / 2 - y;
    const token = art.cloneNode(true) as HTMLElement;
    token.classList.add("wave-token");
    token.querySelector("b")!.remove();
    const canvas = token.querySelector("canvas");
    if (canvas)
      canvas.getContext("2d")!.drawImage(art.querySelector("canvas")!, 0, 0);
    Object.assign(token.style, {
      left: x - bounds.left - end.width / 2 + "px",
      top: y - bounds.top - end.height / 2 + "px",
      width: end.width + "px",
      height: end.height + "px",
    });
    stage.append(token);
    const sign = dx < 0 ? -1 : 1;
    const scale = large ? 1.5 : quantity > 9 ? 0.48 : 0.72;
    const flight = token.animate(
      [
        {
          transform: `translate(${dx}px,${dy}px) scale(${large ? start.width / end.width : 0.1})`,
          opacity: 1,
        },
        {
          transform: `translate(${dx * 0.76 + sign * 24}px,${dy * 0.8 - (large ? 0 : 55)}px) rotate(${sign * 16}deg) scale(${scale})`,
          offset: 0.38,
        },
        { transform: `scale(${hidden ? 0.18 : 1})`, opacity: hidden ? 0 : 1 },
      ],
      {
        duration: large ? 580 : quantity > 9 ? 405 : 510,
        easing: "cubic-bezier(.24,.5,.5,1)",
      },
    );
    flight.onfinish = () => {
      token.remove();
      if (!stage.classList.contains("is-waving")) return;
      counts[index] += amount;
      labels[index].textContent = totals[index][0] + prettyCount(counts[index]);
      tile.classList.add("landed");
      if (!hidden)
        tile.animate(
          [
            { scale: 1.13, filter: "brightness(1.9)" },
            { scale: 1, filter: "brightness(1)" },
          ],
          285,
        );
    };
  }
  function spotlight(source: HTMLElement, index: number, amount: number) {
    const veil = document.createElement("div");
    veil.className = "wave-legend";
    renderMarkup(
      veil,
      '<div class="drop-feature"><span class="drop-rank">Легендарная</span><strong></strong><span class="drop-count"></span></div>',
    );
    const feature = veil.firstElementChild as HTMLElement;
    const tile = tiles[index];
    const art = tile
      .querySelector<HTMLElement>(".drop-art")!
      .cloneNode(true) as HTMLElement;
    art.querySelector("b")!.remove();
    feature.querySelector("strong")!.textContent =
      tile.querySelector(":scope > b")!.textContent;
    feature.lastElementChild!.textContent = "+" + amount;
    feature.insertBefore(art, feature.lastElementChild);
    stage.append(veil);
    const stopArt = animateArt(feature);
    const stopDrop = launchDrop(veil, art, source, "legendary", chime);
    stopLegend = () => {
      stopDrop();
      stopArt();
      veil.remove();
      stopLegend = null;
    };
  }
  // Schedule one rack at a time, even if the player saved hundreds of chests.
  const gap = Math.max(120, 348 - quantity * 18);
  const featured = new Set();
  const notes = [392, 494, 587, 659, 784, 880, 988, 1175, 1319];
  function schedule(base: number) {
    const events: {
      time: number;
      run: () => void;
    }[] = [];
    const at = (time: number, run: () => void) => events.push({ time, run });
    let time = 0;
    const length = Math.min(9, quantity - base);
    const slots: HTMLElement[] = [];
    at(time, () => {
      renderMarkup(rack, "");
      const columns = length === 4 ? 2 : Math.min(length, 3);
      rack.style.setProperty("--columns", String(columns));
      rack.style.setProperty("--rows", String(Math.ceil(length / columns)));
      for (let j = 0; j < length; j++) {
        const slot = document.createElement("div");
        slot.className = "chest-prop wave-chest";
        slot.style.setProperty("--wait", j * 55 + "ms");
        renderMarkup(
          slot,
          `<span class="chest-sparkles">${rewardSparks(8)}</span>
          <span class="chest-shut">${chestArt(key)}</span><span class="chest-base">${chestArt(key, true)}</span>
          <span class="chest-lid">${chestArt(key, true)}</span>`,
        );
        slots.push(slot);
        rack.append(slot);
      }
    });
    time += quantity > 9 ? 650 : 490 + 45 * length;
    for (let j = 0; j < length; j++) {
      const roll = rolls[base + j];
      const index = targets.get(roll.id)!;
      const gold = drops[index - first].card.rank === 3 && !featured.has(index);
      const mouth = () =>
        slots[j].querySelector<HTMLElement>(".chest-sparkles")!;
      at(time, () => {
        slots[j].classList.add("unsealed");
        mouth().classList.add("is-burst");
        title.textContent =
          "Сундуки · " +
          prettyCount(base + j + 1) +
          " / " +
          prettyCount(quantity);
        chime(notes[j]);
      });
      if (first) at(time + 40, () => fly(mouth(), 0, roll.stars));
      if (roll.item)
        at(time + 94, () => fly(mouth(), targets.get(roll.item!)!, 1));
      if (gold) {
        featured.add(index);
        at(time + 260, () => spotlight(mouth(), index, roll.amount));
        at(time + 2950, () => {
          fly(
            stage.querySelector<HTMLElement>(".wave-legend .drop-art")!,
            index,
            roll.amount,
            true,
          );
          stopLegend?.();
        });
        time += 3390;
      } else at(time + 148, () => fly(mouth(), index, roll.amount));
      time += gap;
    }
    at(time + 670, () => {
      if (base + length === quantity) finish(true);
      else schedule(base + length);
    });
    events.sort((a, b) => a.time - b.time);
    let start: number | undefined,
      next = 0;
    function tick(now: number) {
      if (!stage.isConnected) return finish();
      start ??= now;
      while (next < events.length && events[next].time <= now - start)
        events[next++].run();
      if (next < events.length) frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
  }
  window.addEventListener("resize", finish);
  reduced.addEventListener("change", finish);
  schedule(0);
  return finish;
}
