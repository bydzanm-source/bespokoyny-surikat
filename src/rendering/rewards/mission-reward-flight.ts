interface RewardFlight {
  id: string;
  source: HTMLElement;
  anchor: HTMLElement;
  button: HTMLButtonElement;
  currency: boolean;
  restore: () => void;
}
interface RewardVisual extends RewardFlight {
  art: HTMLElement;
  from: DOMRect;
}
interface MissionReward {
  stars: number;
  crystals: number;
  chests: string[];
}
interface MissionBalance {
  stars: number;
  crystals: number;
  chestCounts: Record<string, number>;
}
import { sparkle } from "../shared/effects";

const motion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const palette: Record<string, string> = {
  stars: "#ffcf53",
  crystals: "#e4a0ff",
  common: "#ffd290",
  rare: "#9ce9d3",
  epic: "#e9a1ff",
};

export function mountMissionRewardFlight(
  dialog: HTMLDialogElement,
  screen: HTMLElement,
  reward: MissionReward,
  profile: MissionBalance,
  prettyCount: (value: number) => string,
  chime: (frequency: number) => void,
) {
  const sources = [
    ...dialog.querySelectorAll<HTMLElement>("[data-loot-target]"),
  ];
  const flights: RewardFlight[] = [];
  const updates = new Set<() => void>();
  const tokens = new Set<HTMLElement>();
  const animations = new Set<Animation>();
  let active = true,
    started = false;
  const form = dialog.querySelector<HTMLFormElement>(".dialog-actions")!;
  for (const source of sources) {
    const id = source.dataset.lootTarget!;
    const currency = id === "stars" || id === "crystals";
    const text = currency
      ? document.querySelector<HTMLElement>(
          `#player-bar [data-balance="${id}"]`,
        )
      : screen.querySelector<HTMLElement>(
          `.mission-stash [data-chest-open="${id}"] [data-chest-amount]`,
        );
    if (!text) continue;
    const button = text.closest("button")!;
    const anchor = button?.querySelector<HTMLElement>(".loot-chest, img");
    if (!anchor) continue;
    const final = text.textContent;
    const amount = currency
      ? reward[id]
      : reward.chests.filter((key) => key === id).length;
    const balance = currency ? profile[id] : profile.chestCounts[id];
    text.textContent = currency
      ? prettyCount(balance - amount)
      : "×" + (balance - amount);
    const restore = () => {
      text.textContent = final;
      updates.delete(restore);
    };
    updates.add(restore);
    flights.push({ id, source, anchor, button, currency, restore });
  }
  function stop() {
    if (!active) return;
    active = false;
    for (const animation of animations) animation.cancel();
    for (const token of tokens) token.remove();
    for (const restore of updates) restore();
    form.removeEventListener("submit", take);
    dialog.removeEventListener("close", onClose);
  }
  function onClose() {
    if (!started) stop();
  }
  async function fly(entry: RewardVisual, index: number) {
    const { id, art, from, anchor, button, restore, currency } = entry;
    if (!active || !anchor.isConnected) return;
    const end = anchor.getBoundingClientRect();
    const x = from.left + from.width / 2,
      y = from.top + from.height / 2;
    const dx = end.left + end.width / 2 - x,
      dy = end.top + end.height / 2 - y;
    const color = palette[id];
    art.className += " mission-loot-flight";
    art.style.cssText = `--flight-glow:${color};left:${x}px;top:${y}px`;
    document.body.append(art);
    tokens.add(art);
    const swing = currency ? (id === "stars" ? -27 : 27) : 33;
    const animation = art.animate(
      [
        { translate: "0 0", rotate: "0deg", scale: 0.9, opacity: 0.8 },
        {
          translate: `${dx * 0.37 + swing}px ${dy * 0.31 - 43}px`,
          rotate: `${swing * 0.52}deg`,
          scale: 1.13,
          opacity: 1,
          offset: 0.46,
        },
        {
          translate: `${dx}px ${dy}px`,
          rotate: "0deg",
          scale: 0.36,
          opacity: 0.9,
        },
      ],
      {
        duration: currency ? 670 : 820,
        delay: index * 100,
        fill: "both",
        easing: "cubic-bezier(.27,.44,.28,1)",
      },
    );
    animations.add(animation);
    try {
      await animation.finished;
    } catch {
      return;
    }
    animations.delete(animation);
    tokens.delete(art);
    art.remove();
    if (!active) return;
    restore();
    button.animate(
      [
        { filter: "brightness(1.7)", scale: "1.04" },
        { filter: "none", scale: "1" },
      ],
      { duration: 360 },
    );
    sparkle(anchor, color, currency ? 34 : 49);
    chime(id === "stars" ? 784 : id === "crystals" ? 1175 : 523);
  }
  async function take(event: SubmitEvent) {
    event.preventDefault();
    if (started || !active) return;
    started = true;
    const visuals = flights.map((entry) => {
      const icon = entry.source.querySelector<HTMLElement>(".loot-chest,img")!;
      return {
        ...entry,
        art: icon.cloneNode(true) as HTMLElement,
        from: icon.getBoundingClientRect(),
      };
    });
    dialog.close();
    if (motion()) {
      stop();
      return;
    }
    await new Promise((resolve) => requestAnimationFrame(resolve));
    await Promise.all(visuals.filter((entry) => entry.currency).map(fly));
    const chest = visuals.filter((entry) => !entry.currency);
    if (active && chest.length) {
      const target = chest[0].button;
      const bounds = target.getBoundingClientRect();
      const view = screen.getBoundingClientRect();
      if (bounds.top < view.top || bounds.bottom > view.bottom)
        target.closest(".mission-stash")!.scrollIntoView({ block: "end" });
      await new Promise((resolve) => requestAnimationFrame(resolve));
      await Promise.all(chest.map(fly));
    }
    stop();
  }
  form.addEventListener("submit", take);
  dialog.addEventListener("close", onClose);
  return stop;
}
