import { renderMarkup } from "../../shared/ui/markup";
import type { StoredNote } from "../notes/trainer-note";
import type { PlayerProfile, CardDefinition } from "../../game/types";
import { localDate } from "./moment-diary";
import { paintDesert } from "../../rendering/cards/oasis-small";
import { paintGarden } from "../../rendering/cards/oasis-great";
import { paintLand } from "../../rendering/cards/oasis-land";
import { mountExercise } from "./oasis-practice";
import { oasisCount } from "./training";
import { mountMeerkat, meerkatArt } from "../../rendering/character/meerkat";
import { mountNote } from "../notes/trainer-note";
import { paintSmall } from "../../rendering/cards/day-small";
import { paintGreat } from "../../rendering/cards/day-great";
import { momentLevel } from "./moments";
// Six poses per level, in the same order as the prompts.
const poses: Record<string, string> = {
  drop: `sip release inspect nibble nap dig
    warm listen play window rug nibble
    nest listen follow sniff nibble inspect
    perk nest play follow sniff catch
    play inspect listen nibble nap perk
    nibble dance nest inspect hop release
    sip warm dig rug listen walk`,
  stream: `watch inspect play walk paint hop
    dig play window catch dig paint
    nest nibble telescope inspect dig play
    sniff perk watch inspect listen rug
    follow catch play nap dig nibble
    hop read inspect perk release warm
    dig follow paint sniff watch warm`,
  spring: `warm dig nibble watch dig rug
    release nest nap inspect play dig
    perk play rug paint sip hop
    nap inspect warm follow dig catch
    watch nest inspect perk dig telescope
    walk warm play catch dig listen
    release rug paint nibble walk nap`,
  oasis: `dance release window dig nap read
    warm nap release dig watch inspect
    read sniff perk follow telescope release
    dance warm follow dig rug catch
    nibble play listen inspect window dig
    warm listen walk release nap sniff
    inspect dig dance nest rug warm`,
  glint: `catch warm window listen sniff warm
    follow rug play hop sniff dance
    nibble nest dig listen play read
    follow release perk warm dance paint
    inspect warm catch window play dig
    hop watch warm inspect nibble walk
    release dance warm perk nest nap`,
  warmth: `listen perk catch dig rug hop
    warm watch paint inspect inspect nap
    catch paint watch walk follow nibble
    sip nest perk release hop play
    listen dig sniff nap inspect warm
    paint rug release walk read inspect
    dig warm rug watch window catch`,
  radiance: `hop watch release warm inspect inspect
    dance catch dig sniff nest paint
    rug play release perk release watch
    catch watch inspect telescope listen dig
    follow dig warm watch nap nibble
    warm inspect perk dance read window
    perk release warm paint watch window`,
  zenith: `release telescope warm inspect watch hop
    warm perk watch release telescope dig
    window rug dig dance read walk
    listen release warm inspect walk catch
    telescope warm release follow paint watch
    warm window sniff perk watch follow
    nap inspect dance sniff warm release`,
};
const colors = [
  ["#326ec0", "#ffbc76", "#9e5062"],
  ["#993e80", "#ffb456", "#913c42"],
  ["#56369e", "#ff928c", "#692f62"],
  ["#1468ab", "#ffdb76", "#a95c31"],
];
function paintScene(
  c: CanvasRenderingContext2D,
  card: CardDefinition,
  index: number,
  t: number,
  p: number,
  travel: number,
  pose: string,
  drops: number,
) {
  const dark = /ноч|зв[её]зд|вечер|сумерк|перед сном|костр|спать/i.test(
    card.tasks![index][1],
  );
  const [sky, horizon, land] = dark
    ? ["#0c1144", "#8956ad", "#352348"]
    : colors[card.rank];
  c.setTransform(2, 0, 0, 2, 0, 0);
  c.save();
  function circle(
    x: number,
    y: number,
    w: number,
    h: number,
    fill: string | CanvasGradient,
  ) {
    c.beginPath();
    c.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
    c.fillStyle = fill;
    c.fill();
  }
  if (card.group === "positive") {
    const sand = c.createLinearGradient(0, 170, 0, 236);
    sand.addColorStop(0, "#c66946");
    sand.addColorStop(1, dark ? "#331f51" : "#ffcf7e");
    c.fillStyle = sand;
    c.fillRect(0, 169, 360, 67);
    c.save();
    c.scale(360 / 420, 170 / 112);
    paintLand(c, drops, t, dark);
    c.restore();
  } else {
    const grad = c.createLinearGradient(0, 0, 0, 210);
    grad.addColorStop(0, sky);
    grad.addColorStop(0.7, horizon);
    grad.addColorStop(1, land);
    c.fillStyle = grad;
    c.fillRect(0, 0, 360, 236);
    const x = 269 + 19 * Math.sin(index),
      y = 49 + 11 * Math.cos(index) + 3 * Math.sin(t * 0.74);
    const light = c.createRadialGradient(x, y, 0, x, y, 93);
    light.addColorStop(0, "#fff9b7");
    light.addColorStop(1, "#fff9b700");
    c.fillStyle = light;
    c.fillRect(0, 0, 360, 180);
    circle(x, y, 26, 26, "#ffface");
    for (let i = 0; i < 32; i++) {
      const r = 1 + Math.sin(i + t * 2) * 0.77;
      circle((i * 43) % 360, (i * i * 31 + index) % 134, r, r, "#fff6c2bf");
    }
    for (let j = 0; j < 4; j++) {
      const x = ((t * 8 + j * 156) % 560) - 100;
      circle(x, 41 + j * 21, 54, 4, "#fff1c94d");
    }
    for (let i = 0; i < 3; i++) {
      const y = 131 + i * 44;
      c.beginPath();
      c.moveTo(-2, 240);
      c.lineTo(-2, y - 29);
      c.bezierCurveTo(100, y + 52, 230, y - 69, 364, y - 13);
      c.lineTo(364, 240);
      c.fillStyle = [
        land,
        dark ? "#78406e" : "#ef9257",
        dark ? "#442956" : "#ffc66d",
      ][i];
      c.fill();
      c.strokeStyle = "#ffe19c8f";
      c.lineWidth = 2;
      c.stroke();
    }
  }
  for (let i = 0; i < 34; i++) {
    const dx = (i * 127) % 360,
      dy = 183 + ((i * i * 13) % 53);
    circle(dx, dy, 1 + (i % 4), 0.8, i % 2 ? "#ffe99870" : "#71273936");
  }
  circle(103 + travel, 206, 64, 9, "#46243d40");
  circle(103 + travel, 206, 37, 5, "#48203840");
  const painter =
    card.group === "positive"
      ? card.rank < 2
        ? paintDesert
        : paintGarden
      : card.rank < 2
        ? paintSmall
        : paintGreat;
  painter(c, card.id, index, t, p);
  if (["catch", "release", "warm", "sip"].includes(pose) && t < 4) {
    const outbound = pose === "release";
    c.save();
    c.globalCompositeOperation = "lighter";
    for (let i = 0; i < 16; i++) {
      const u = (t - 0.55 - i * 0.09) / 1.9;
      if (u <= 0 || u >= 1) continue;
      const a = outbound ? u : 1 - u;
      const x = 139 + 97 * a,
        y = 157 - 49 * a - Math.sin(a * Math.PI) * (23 + 13 * Math.cos(i));
      const size = Math.sin(u * Math.PI) * (1.7 + 0.9 * Math.cos(i * 3));
      circle(x, y, size * 3, size * 3, "#ffaf471c");
      circle(x, y, size, size, "#ffe39acf");
    }
    c.restore();
  }
  c.restore();
}
export function dayStage(
  screen: HTMLElement,
  profile: PlayerProfile,
  card: CardDefinition,
  index: number,
  onSaved: (note?: StoredNote, key?: string) => void,
) {
  const water = card.group === "positive";
  const drops = water ? oasisCount(profile) : 0;
  const [title, action, question] = card.tasks![index];
  const pose = poses[card.id].split(/\s+/)[index];
  renderMarkup(
    screen,
    `<section class="page courses deck moment-detail sun-play" data-rarity="${card.theme}">
    <button class="deck-back" data-go="card">‹ ${card.title}</button>
    <div class="moment-heading"><span class="moment-rarity">${water ? card.title : "Момент дня"} · ${index + 1} из 42</span><h1>${title}</h1></div>
    <button class="sun-scene" type="button" aria-label="Повторить действие с сурикатом">
      <canvas width="720" height="472"></canvas>${meerkatArt(profile.outfit, "happy", "Сурикат", pose === "walk")}
      <span class="replay">↻ Повторить</span>
    </button>
    <div class="moment-panel"><p>${action}</p><p class="sun-question">${question}</p>
      <div class="sun-response"></div>
      <button class="secondary wide" data-go="card">К заданиям · Ур. ${momentLevel(profile, card)}</button>
    </div></section>`,
  );
  const scene = screen.querySelector<HTMLElement>(".sun-scene")!;
  const pet = mountMeerkat(
    scene.querySelector<HTMLElement>(".meerkat-rig")!,
    "happy",
  );
  const ctx = scene.querySelector("canvas")!.getContext("2d")!;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let frame = 0,
    start = performance.now(),
    last = 0;
  function draw(now: number) {
    if (now - last > 31 || reduced.matches) {
      last = now;
      const t = reduced.matches ? 3.5 : Math.max(0, (now - start) / 1000);
      const p = Math.min(1, t / 3);
      const travel = pose === "walk" ? 48 * Math.min(1, t / 2.1) : 0;
      paintScene(ctx, card, index, t, p, travel, pose, drops);
      const moving = pose === "walk" && t < 2.1;
      const sit = ["rug", "nest", "nap"].includes(pose)
        ? Math.sin(Math.PI * Math.min(1, t / 4)) * 0.65
        : 0;
      const rig = scene.querySelector<HTMLElement>(".meerkat-rig")!;
      if (pose === "walk") rig.style.left = 5 + travel / 3.6 + "%";
      pet.draw(
        {
          time: now / 1000,
          elapsed: t,
          action: t < 4.2 ? pose : null,
          observing: t < 4.2,
          scene: "day",
          sit,
          walkPhase: moving ? t / 1.05 : null,
          look: 0.6,
        },
        1,
      );
    }
    if (!reduced.matches) frame = requestAnimationFrame(draw);
  }
  function resume() {
    cancelAnimationFrame(frame);
    if (!document.hidden) draw(performance.now());
  }
  scene.onclick = () => {
    start = performance.now();
    resume();
  };
  const response = screen.querySelector<HTMLElement>(".sun-response")!;
  const disposeNote = water
    ? mountExercise(
        response,
        card,
        index,
        profile.oasisProgress?.[card.id]?.includes(index),
        onSaved,
      )
    : mountNote(response, localDate() + "|" + card.id + "-" + index, onSaved);
  reduced.addEventListener("change", resume);
  document.addEventListener("visibilitychange", resume);
  resume();
  return () => {
    disposeNote();
    cancelAnimationFrame(frame);
    pet.destroy();
    document.removeEventListener("visibilitychange", resume);
    reduced.removeEventListener("change", resume);
  };
}
