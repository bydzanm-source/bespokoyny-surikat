type PortraitPainter = (
  canvas: HTMLCanvasElement,
  id: string,
  level: number,
  time?: number,
  upgrade?: number,
) => void;
type Chime = (frequency: number, delay?: number) => void;
interface TransferCard {
  id: string;
  group?: string;
}
import { paintCast } from "./joker-cast";
import { paintJoker } from "../cards/joker-art";

const clamp = (n: number) => Math.min(1, Math.max(0, n));
const ease = (t: number) => t * t * (3 - 2 * t);
const pitch: Record<string, number> = {
  courses: 493.88,
  training: 587.33,
  positive: 659.25,
  quiet: 392,
};
export const shardArt = (assembled: boolean) =>
  `<span aria-hidden="true" class="joker-shard${assembled ? " is-whole" : ""}"><i></i><i></i></span>`;

function animate(
  canvas: HTMLCanvasElement,
  duration: number,
  paint: (canvas: HTMLCanvasElement, t: number) => void,
  mask: { id: string },
  chime: Chime,
) {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const start = performance.now();
  const base = pitch[mask.id];
  let struck = false;
  function frame(now: number) {
    if (!canvas.isConnected) return;
    const t = reduced.matches ? 1 : clamp((now - start) / duration);
    paint(canvas, t);
    if (!struck && t >= 0.42) {
      struck = true;
      chime(base * 1.5);
      chime(base * 2, 0.12);
    }
    if (t < 1) requestAnimationFrame(frame);
  }
  if (!reduced.matches) chime(base);
  frame(start);
}

export function revealMask(
  canvas: HTMLCanvasElement,
  mask: { id: string },
  level: number,
  chime: Chime,
) {
  animate(
    canvas,
    2450,
    (canvas, t) => {
      paintJoker(
        canvas,
        mask.id,
        level - 1 + ease(clamp((t - 0.1) / 0.74)),
        t * 3,
        t,
      );
    },
    mask,
    chime,
  );
}

export function paintTransfer(
  canvas: HTMLCanvasElement,
  mask: { id: string },
  rank: number,
  card: TransferCard,
  level: number,
  paint: PortraitPainter,
  t: number,
  source: HTMLCanvasElement,
  target: HTMLCanvasElement,
) {
  const grow = clamp((t - 0.38) / 0.56);
  if (t < 0.5) paintJoker(source, mask.id, rank, t * 4);
  if (t >= 0.35) paint(target, card.id, level - 1 + ease(grow), t * 3.2, grow);
  paintCast(canvas, mask.id, source, target, t);
}

export function castJoker(
  canvas: HTMLCanvasElement,
  mask: { id: string },
  rank: number,
  card: TransferCard,
  level: number,
  paint: PortraitPainter,
  chime: Chime,
) {
  const source = document.createElement("canvas");
  source.width = 540;
  source.height = 420;
  const target = source.cloneNode() as HTMLCanvasElement;
  if (card.group === "quiet") target.height = 360;
  animate(
    canvas,
    3200,
    (canvas, t) =>
      paintTransfer(canvas, mask, rank, card, level, paint, t, source, target),
    mask,
    chime,
  );
}
