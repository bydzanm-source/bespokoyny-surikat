import { sparkle } from "../shared/effects";

export function stageLevelUnlock(
  guide: HTMLElement,
  row: HTMLElement,
  tile: HTMLElement,
) {
  const quiet = matchMedia("(prefers-reduced-motion: reduce)");
  const tag = document.createElement("small");
  tag.className = "level-unlock-note";
  tag.textContent = "Открыто";
  row.querySelector("h3")!.append(tag);
  if (quiet.matches) return () => {};

  const lock = new Image();
  lock.className = "level-unlock-lock";
  lock.alt = "";
  lock.src = "./assets/icons/lock.svg";
  tile.append(lock);
  tile.dataset.unlockPhase = "waiting";
  row.dataset.unlockAwait = "";
  return (play = false) => {
    delete row.dataset.unlockAwait;
    if (!play || quiet.matches) {
      delete tile.dataset.unlockPhase;
      lock.remove();
      return;
    }
    const rank = guide.dataset.rarity;
    const gold = rank === "legendary";
    const color =
      getComputedStyle(tile).getPropertyValue("--moment-rim").trim() ||
      "#ffd67d";
    tile.dataset.unlockPhase = "opening";
    const items = row.querySelectorAll(
      "h4, li, summary, p, .quiet-item, [data-sun-task], .level-play, [data-finished]",
    );
    const effects: Animation[] = [];
    const fragments: HTMLImageElement[] = [];
    const shatter = () => {
      if (!tile.isConnected || row.hidden) return;
      sparkle(lock, color, gold ? 82 : 54);
      for (const [i, cut] of [
        "0 0, 100% 0, 49% 47%",
        "100% 0, 100% 100%, 49% 47%",
        "100% 100%, 0 100%, 49% 47%",
        "0 100%, 0 0, 49% 47%",
      ].entries()) {
        const piece = lock.cloneNode() as HTMLImageElement;
        piece.className = "level-unlock-fragment";
        piece.style.clipPath = "polygon(" + cut + ")";
        tile.append(piece);
        fragments.push(piece);
        const a = (i * Math.PI) / 2 - Math.PI / 2;
        const x = Math.cos(a) * 25,
          y = Math.sin(a) * 22;
        const drift = piece.animate(
          [
            { transform: "translate(-50%,-50%) scale(1.25)", opacity: 1 },
            {
              transform: `translate(-50%,-50%) translate(${x}px,${y}px) rotate(${(i - 1.5) * 93}deg) scale(.43)`,
              opacity: 0,
            },
          ],
          { duration: 420, easing: "ease-out" },
        );
        drift.onfinish = () => piece.remove();
        effects.push(drift);
      }
      lock.style.visibility = "hidden";
      if (gold) sparkle(tile, "#fff0ab", 110, 90);
    };
    const burst = setTimeout(shatter, 225);
    effects.push(
      lock.animate(
        [
          { transform: "translate(-50%,-50%) scale(1)", opacity: 1 },
          {
            transform: "translate(-50%,-54%) rotate(-12deg) scale(1.24)",
            offset: 0.34,
            opacity: 1,
          },
          {
            transform: "translate(-50%,-58%) rotate(9deg) scale(1.34)",
            offset: 0.48,
            opacity: 1,
          },
          {
            transform: "translate(-50%,-60%) rotate(20deg) scale(.5)",
            opacity: 0,
          },
        ],
        { duration: 480, fill: "forwards" },
      ),
    );
    effects[0].onfinish = () => lock.remove();
    effects.push(
      tag.animate(
        [
          { opacity: 0, translate: "0 5px" },
          { opacity: 1, translate: "0 0" },
        ],
        { delay: 265, duration: 350, fill: "backwards" },
      ),
    );
    items.forEach((item, i) => {
      effects.push(
        item.animate(
          [
            { opacity: 0, translate: "0 9px" },
            { opacity: 1, translate: "0 0" },
          ],
          {
            delay: 365 + i * 94,
            duration: 330,
            easing: "cubic-bezier(.15,.73,.25,1)",
            fill: "backwards",
          },
        ),
      );
    });
    const timer = setTimeout(
      () => delete tile.dataset.unlockPhase,
      Math.max(1450, 700 + items.length * 94),
    );
    return () => {
      clearTimeout(burst);
      clearTimeout(timer);
      effects.forEach((effect) => effect.cancel());
      fragments.forEach((piece) => piece.remove());
      lock.remove();
      delete tile.dataset.unlockPhase;
    };
  };
}
