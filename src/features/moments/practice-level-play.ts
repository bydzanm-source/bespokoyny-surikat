import { renderMarkup } from "../../shared/ui/markup";
import type { PlayerProfile, CardDefinition } from "../../game/types";
import { practiceLevel } from "../../content/moments/practice-levels";
import { momentImage } from "./moments";
import { meerkatArt, mountMeerkat } from "../../rendering/character/meerkat";
import { sparkle } from "../../rendering/shared/effects";
const beats = ["Левая", "Правая", "Пауза"];
const beatSymbols = ["◐", "◑", "☾"];
const symbols: Record<string, string[]> = {
  treat: ["✿", "◆", "✦", "◈", "♥"],
  wash: ["◌", "✧", "◍", "✦", "☾"],
};
export function playPracticeLevel(
  screen: HTMLElement,
  profile: PlayerProfile,
  card: CardDefinition,
  level: number,
  complete: () => void,
  openCamera: () => void,
) {
  const objective = practiceLevel(card, level);
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  renderMarkup(
    screen,
    `<section class="page courses deck detail practice-live practice-level-play" data-task="${card.id}" data-rarity="${card.theme}">
    <header><button class="deck-back" data-go="card">‹ К карте</button><strong>Ур. ${level}</strong></header>
    <h1>${objective.title}</h1>
    <div class="practice-level-scene">
      <div class="practice-level-art">${momentImage(card, level)}</div>
      <span class="practice-level-guide" aria-hidden="true"></span>
      <div class="practice-level-pet">${meerkatArt(profile.outfit, "happy", "Сурикат")}</div>
    </div>
    <div class="moment-panel">
      <p class="practice-hint">${objective.intro}</p>
      <strong class="practice-level-status" role="status"></strong>
      <progress aria-label="Прохождение" max="1" value="0"></progress>
      <div class="practice-level-controls"></div>
      <p class="practice-level-reply" aria-live="polite"></p>
      ${card.id === "pulse" ? '<button class="secondary wide" type="button" data-practice-camera>Камера · отдельный режим</button>' : ""}
      ${card.id === "hike" ? '<button class="secondary wide" type="button" data-go="trail">Карта и счётчик прогулки</button>' : ""}
    </div>
  </section>`,
  );
  const root = screen.firstElementChild as HTMLElement;
  const find = <T extends HTMLElement = HTMLElement>(s: string) =>
    root.querySelector<T>(s)!;
  const pet = mountMeerkat(find(".meerkat-rig"), "happy");
  const guide = find(".practice-level-guide"),
    controls = find(".practice-level-controls");
  const status = find(".practice-level-status"),
    progress = find<HTMLProgressElement>("progress"),
    reply = find(".practice-level-reply");
  let action = objective.reaction[0],
    reactionStart = performance.now(),
    frame = 0,
    finished = false;
  let loop: Animation | undefined,
    timeout: ReturnType<typeof setTimeout> | undefined;
  function draw(now: number) {
    const t = (now - reactionStart) / 1000;
    pet.draw(
      {
        time: now / 1000,
        elapsed: t,
        action: t < 2.8 ? action : null,
        observing: t < 2.8,
        look: 0.6,
      },
      1,
    );
    if (!still) frame = requestAnimationFrame(draw);
  }
  draw(reactionStart);
  function react(pose = objective.reaction[0]) {
    action = pose;
    reactionStart = performance.now();
  }
  function button(label: string, fn: () => void, primary = false) {
    const item = document.createElement("button");
    item.type = "button";
    item.textContent = label;
    item.className = (primary ? "primary" : "secondary") + " wide";
    item.onclick = fn;
    controls.append(item);
    return item;
  }
  function percent(value: number) {
    progress.value = value;
  }
  function finish() {
    if (finished) return;
    finished = true;
    loop?.cancel();
    root
      .querySelectorAll<HTMLButtonElement>(
        ".practice-level-controls button,[data-practice-camera]",
      )
      .forEach((b) => (b.disabled = true));
    percent(1);
    reply.textContent = objective.reaction[1];
    react();
    if (!still) sparkle(find(".practice-level-pet"), "#ffd688", 52);
    timeout = setTimeout(
      () => {
        if (root.isConnected) complete();
      },
      still ? 0 : 710,
    );
  }
  if (objective.points || card.id === "breath") {
    const isEyes = Boolean(objective.points);
    const sequence = objective.points
      ? objective.cues.map((cue) => [cue, 0, 0] as const)
      : (objective.steps as [string, number, number][]);
    let step = 0;
    function phase() {
      loop?.cancel();
      if (step === sequence.length) return finish();
      renderMarkup(controls, "");
      const entry = sequence[step];
      status.textContent = entry[0];
      guide.removeAttribute("data-practice-guide");
      if (isEyes) {
        guide.dataset.practiceGuide = "eyes";
        if (!still)
          loop = guide.animate(
            objective.points!.map(([x, y]) => ({
              left: x + "%",
              top: y + "%",
            })),
            {
              duration: Math.max(3450, objective.points!.length * 1000),
              iterations: Infinity,
              direction: "alternate",
              easing: "linear",
            },
          );
      } else if (entry[1]) {
        guide.dataset.practiceGuide = "breath";
        if (!still && typeof guide.animate === "function") {
          const total = entry[1] + entry[2];
          loop = guide.animate(
            [
              { scale: 0.68 },
              { scale: 1.55, offset: entry[1] / total },
              { scale: 0.68 },
            ],
            {
              duration: total * 1000,
              iterations: Infinity,
              easing: "ease-in-out",
            },
          );
        }
      }
      button(
        step === sequence.length - 1 ? "Завершить" : "Дальше",
        () => {
          step++;
          percent(step / sequence.length);
          react(step % 2 ? "watch" : "warm");
          phase();
        },
        true,
      );
    }
    button("Начать", phase, true);
  } else if (objective.targets) {
    const targets = objective.targets;
    const targetSequence = objective.steps;
    const targetButtons = targets.map((target, i) => {
      const item = button(target, () => pick(i));
      item.dataset.sceneTarget = String(i);
      item.insertAdjacentHTML(
        "afterbegin",
        `<span aria-hidden="true">${symbols[card.id][i]}</span>`,
      );
      return item;
    });
    controls.classList.add("practice-targets");
    let step = 0;
    function paint() {
      const expected = targetSequence[step];
      status.textContent =
        (card.id === "wash" ? "Сейчас · " : "Положи или выбери · ") +
        targets[expected];
      targetButtons.forEach((item, i) =>
        item.classList.toggle("target-hint", i === expected),
      );
    }
    function pick(i: number) {
      if (finished) return;
      if (targetSequence[step] !== i) {
        react("inspect");
        return;
      }
      const item = targetButtons[i];
      if (!still)
        item.animate(
          [{ scale: 1 }, { scale: 0.92, offset: 0.35 }, { scale: 1 }],
          220,
        );
      step++;
      percent(step / targetSequence.length);
      if (step === targetSequence.length) return finish();
      react(
        card.id === "wash"
          ? step % 2
            ? "pop"
            : "play"
          : step % 2
            ? "nibble"
            : "catch",
      );
      paint();
    }
    paint();
  } else if (objective.clouds) {
    const clouds = objective.clouds,
      question = objective.question,
      choices = objective.choices;
    let left = clouds.length;
    controls.classList.add("practice-clouds");
    status.textContent = "Сотри слова касанием или проведи по ним пальцем.";
    function clear(item: HTMLButtonElement | null | undefined) {
      if (!item || item.disabled || !controls.contains(item)) return;
      item.disabled = true;
      item.classList.add("practice-cloud-cleared");
      react("release");
      if (!still) sparkle(item, "#d1a8ff", 24);
      left--;
      percent((clouds.length - left) / (clouds.length + 1));
      if (left) return;
      controls.classList.remove("practice-clouds");
      renderMarkup(controls, "");
      status.textContent = question;
      choices.forEach((choice) => button(choice, finish));
    }
    clouds.forEach((text) => {
      const cloud = button(text, () => clear(cloud));
      cloud.dataset.practiceCloud = "";
    });
    controls.onpointerdown = (event) => {
      if (event.pointerType === "mouse") return;
      const cloud = (event.target as Element).closest<HTMLButtonElement>(
        "[data-practice-cloud]",
      );
      cloud?.releasePointerCapture(event.pointerId);
      clear(cloud);
    };
    controls.onpointermove = (event) => {
      if (event.buttons)
        clear(
          document
            .elementFromPoint(event.clientX, event.clientY)
            ?.closest<HTMLButtonElement>("[data-practice-cloud]"),
        );
    };
  } else if (objective.patterns) {
    const patterns = objective.patterns;
    let round = 0,
      index = 0;
    const notation = document.createElement("div");
    notation.className = "practice-notation";
    notation.setAttribute("aria-label", "Рисунок ритма");
    controls.append(notation);
    const all = patterns.flat().length;
    let done = 0;
    function paint() {
      status.textContent =
        "Повтори рисунок · " + (round + 1) + " / " + patterns.length;
      notation.replaceChildren(
        ...patterns[round].map((beat, i) => {
          const chip = document.createElement("span");
          chip.textContent = beatSymbols[beat];
          chip.title = beats[beat];
          chip.setAttribute("aria-label", beats[beat]);
          if (i < index) chip.classList.add("beat-done");
          if (i === index) chip.classList.add("beat-now");
          return chip;
        }),
      );
    }
    for (const [i, name] of beats.entries()) {
      button(beatSymbols[i] + " " + name, () => {
        if (finished) return;
        if (i !== patterns[round][index]) {
          status.textContent = "Посмотри на следующий значок в ряду.";
          react("listen");
          return;
        }
        index++;
        done++;
        percent(done / all);
        react(i === 2 ? "listen" : i ? "hop" : "perk");
        if (index === patterns[round].length) {
          round++;
          index = 0;
          if (round === patterns.length) {
            notation
              .querySelectorAll("span")
              .forEach((chip) => chip.classList.add("beat-done"));
            return finish();
          }
        }
        paint();
      });
    }
    paint();
    find("[data-practice-camera]").onclick = openCamera;
  } else {
    const textSteps = objective.steps as string[];
    let step = 0;
    function paint() {
      renderMarkup(controls, "");
      status.textContent = textSteps[step];
      button(
        step === textSteps.length - 1 ? "Готово" : "Отметить шаг",
        () => {
          step++;
          percent(step / textSteps.length);
          if (step === textSteps.length) return finish();
          react(step % 2 ? "perk" : "inspect");
          paint();
        },
        true,
      );
    }
    paint();
  }
  return () => {
    clearTimeout(timeout);
    cancelAnimationFrame(frame);
    loop?.cancel();
    pet.destroy();
  };
}
