import { renderMarkup } from "../../shared/ui/markup";
import type {
  PlayerProfile,
  CardDefinition,
  CourseDefinition,
  ItemDefinition,
  SlotId,
  Expedition,
} from "../../game/types";
import { meerkatArt } from "../../rendering/character/meerkat";
import { itemById, sprite, toAsset, walkGoal } from "../../game/player";
import {
  activitiesOn,
  chestCount,
  chestTypes,
  digCapacity,
  digCost,
  digLayers,
  digLimit,
  digRepairOffers,
  digSize,
  digTaskGoal,
  digTaskProgress,
  levelRewards,
  levelRewardState,
  missionBoard,
  stepsOn,
  walkChestOn,
} from "./adventure";
export interface RewardView {
  stars?: number;
  crystals?: number;
  vitality?: number;
  vitalityCap?: boolean;
  chests?: (string | number)[];
  item?: ItemDefinition | null;
  bonusItem?: ItemDefinition | null;
  pieces?: {
    amount: number;
    card: CardDefinition;
    joker?: boolean;
    copies?: boolean;
  };
  fragment?: {
    course: CourseDefinition;
    ready: boolean;
    amount: number;
  } | null;
}
type ItemArt = (slot: SlotId, item: ItemDefinition) => string;
const numberFormat = new Intl.NumberFormat("ru");
export const prettyCount = (value: number) => numberFormat.format(value);
export const uiIcon = (id: string) =>
  `<img class="ui-icon" src="${toAsset(`icons/${id}.svg`)}" alt="" aria-hidden="true">`;
export const crownArt = `<span class="crown-symbol" aria-hidden="true"></span>`;
export const crownBadge = (amount: number) =>
  `<span class="task-crowns" aria-label="Короны за выполнение · ${amount}">${crownArt}+ ${amount}</span>`;
const meter = (
  value: number,
  total: number,
  label: string,
) => `<div class="adventure-meter" role="progressbar" aria-label="${label}"
  aria-valuenow="${value}" aria-valuemin="0" aria-valuemax="${total}"><i style="width:${(value / total) * 100}%"></i></div>`;
export function chestArt(key: string, open = false) {
  return `<span class="loot-chest loot-${key}${open ? " loot-open" : ""}" aria-hidden="true"></span>`;
}
const lootLine = (
  count: number | string,
  label: string,
  glyph: string,
  target?: string | number,
) =>
  `<li${target ? ` data-loot-target="${target}"` : ""}><span aria-hidden="true">${glyph}</span><b>${count}</b><small>${label}</small></li>`;
export function lootSummary(reward: RewardView) {
  const fragment = reward.fragment;
  return `<ul class="loot-lines">
    ${reward.stars ? lootLine(`+${reward.stars}`, "Звёзды", uiIcon("stars"), "stars") : ""}
    ${reward.crystals ? lootLine(`+${reward.crystals}`, "Кристаллы", uiIcon("crystals"), "crystals") : ""}
    ${reward.vitality || reward.vitalityCap ? lootLine(reward.vitality ? `+${reward.vitality}%` : "100%", reward.vitalityCap ? "Жизненные силы заполнены" : "Жизненные силы", uiIcon("vitality")) : ""}
    ${(reward.chests ?? []).map((key) => lootLine(chestTypes[String(key)].title, "Добавлен в твои сундуки", chestArt(String(key)), key)).join("")}
    ${reward.item ? lootLine(reward.item.label, "Добавлено в инвентарь", uiIcon("wardrobe")) : ""}
    ${reward.bonusItem ? lootLine(reward.bonusItem.label, "Бонус уровня", uiIcon("wardrobe")) : ""}
    ${reward.pieces ? lootLine(`+${reward.pieces.amount} · ${reward.pieces.card.title}`, reward.pieces.joker ? "Джокер собран!" : reward.pieces.copies ? "Копии карты" : "Обрывки карты", `<img width="32" src="${reward.pieces.card.art}" alt="">`) : ""}
    ${fragment ? lootLine(`Обрывок «${fragment.course.title}»`, fragment.ready ? "Все обрывки собраны" : `${fragment.amount} из 5 обрывков`, uiIcon("fragment")) : ""}
  </ul>`;
}
export const rewardSparks = (total = 10) =>
  Array.from(
    { length: total },
    (_, index) =>
      `<i style="--turn:${(index * 360) / total}deg;--order:${index}" aria-hidden="true">${index % 3 ? "✦" : "✧"}</i>`,
  ).join("");
function levelExtras({
  stars,
  item,
  crystals,
  vitality,
}: {
  stars?: number;
  item?: string;
  crystals?: number;
  vitality?: number;
}) {
  if (stars)
    return `<span class="level-extra"><img src="${toAsset("icons/stars.svg")}" alt=""><strong>+${stars} ★</strong></span>`;
  if (item) {
    const reward = itemById(item)!;
    return `<span class="level-extra level-decor"><img src="${toAsset(reward.image!)}" alt=""><strong>${reward.label}</strong></span>`;
  }
  return `<span class="level-extra level-milestone-bonus">
    <strong><img src="${toAsset("icons/crystals.svg")}" alt="">+${crystals} ◆</strong>
    <strong><span aria-hidden="true">${uiIcon("vitality")}</span>+${vitality}% сил</strong></span>`;
}
export function levelShopOffer(profile: PlayerProfile) {
  const reward =
    [...levelRewards]
      .reverse()
      .find(({ level }) => levelRewardState(profile, level) === "ready") ??
    levelRewards.find(({ level }) => level > profile.level);
  if (!reward) {
    return `<button class="shop-level-offer is-complete" type="button" data-go="levels">
      <span class="shop-level-copy"><strong>Награды за уровни</strong><small>Все сундуки получены</small></span>
      <span class="shop-level-arrow" aria-hidden="true">›</span>
    </button>`;
  }
  const { level, chest, extra } = reward;
  const ready = levelRewardState(profile, level) === "ready";
  return `<button class="shop-level-offer${ready ? " is-ready" : ""}" type="button" data-go="levels">
    ${chestArt(chest)}
    <span class="shop-level-copy"><strong>Набор ${level}-го уровня</strong><small>${chestTypes[chest].title}</small>
      <span class="shop-level-state">${ready ? "Можно забрать" : `Откроется на ${level}-м уровне`}</span></span>
    ${levelExtras(extra)}
    <span class="shop-level-arrow" aria-hidden="true">›</span>
  </button>`;
}
export function levelsView(profile: PlayerProfile) {
  const ready = levelRewards.filter(
    ({ level }) => levelRewardState(profile, level) === "ready",
  ).length;
  const current = Math.min(profile.level, levelRewards.length);
  return `<section class="page level-page">
    <header class="level-page-header">
      <div class="level-cover"><h1>Награды за уровни</h1></div>
      <div class="level-progress">
        <button class="level-jump" type="button" data-level-jump aria-label="К моему уровню ${profile.level}">
          <span aria-hidden="true">↕</span> Ур. ${profile.level}</button>
        <p>${ready ? `Доступно наград · ${ready}` : "Хотелка даёт +1 уровень, когда хватает сил."}</p>
      </div>
    </header>
    <ol class="level-rail" aria-label="Награды до 20-го уровня" reversed>
      ${[...levelRewards]
        .reverse()
        .map(({ level, chest, extra }) => {
          const state = levelRewardState(profile, level);
          const label = {
            ready: "Открыть",
            claimed: "Получено",
            locked: "Закрыто",
          }[state];
          return `<li class="level-row level-${state} ${extra.vitality ? "level-highlight" : ""}"
            data-level-row="${level}" tabindex="-1" ${current === level ? 'aria-current="step"' : ""}>
          <div class="level-extra-slot">${levelExtras(extra)}</div>
          <span class="level-marker" aria-label="Уровень ${level}">${level}</span>
          <button class="level-chest" type="button" data-claim-level="${level}" ${state === "ready" ? "" : "disabled"}
            aria-label="${label} · ${chestTypes[chest].title} · уровень ${level}">
            ${chestArt(chest)}<span>${state === "claimed" ? "✓ " : ""}${label}</span>
          </button>
        </li>`;
        })
        .join("")}
    </ol>
  </section>`;
}
export function hasMissionPrize(profile: PlayerProfile, day: number) {
  return (
    Object.keys(chestTypes).some((key) => chestCount(profile, key)) ||
    [false, true].some((weekly) => {
      const board = missionBoard(profile, day, weekly);
      return board.milestones.some(
        (milestone) =>
          !milestone.claimed && milestone.threshold <= board.points,
      );
    })
  );
}
export function walkRing() {
  return `<button type="button" class="walk-ring" data-go="trail">
    <span class="walk-ring-inner" aria-hidden="true"><img src="${toAsset("icons/paws.svg")}" alt=""><strong>0%</strong></span></button>`;
}
export function updateWalkRing(button: HTMLElement, steps: number) {
  const fraction = (steps / walkGoal) * 100;
  button.style.setProperty("--walk-progress", `${fraction}%`);
  button.setAttribute(
    "aria-label",
    `Прогулка, ${prettyCount(steps)} из ${prettyCount(walkGoal)} шагов`,
  );
  button.querySelector<HTMLElement>("strong")!.textContent =
    `${Math.floor(fraction)}%`;
}
function looseTreasure(
  find: NonNullable<Expedition["find"]>,
  itemArt: ItemArt,
) {
  const item = itemById(find.item ?? "");
  const title =
    item?.label ??
    (find.fragment
      ? "Обрывок курса"
      : find.stars
        ? `+${find.stars} звёзд`
        : "Звёзды за раскопки");
  const art = item
    ? itemArt(item.slot, item)
    : uiIcon(find.fragment ? "fragment" : "stars");
  return `<div class="treasure-find" role="status"><span class="treasure-art" aria-hidden="true">${art}</span>
    <div><small>Тайник найден</small><h2>${title}</h2></div></div>`;
}
function digRepairOptions(profile: PlayerProfile) {
  if (profile.expedition!.repaired)
    return "<p>Ремонт уже использован в этой вылазке.</p>";
  const { stars, crystals } = digRepairOffers;
  const capacity = digLimit(profile.expedition!);
  return `<p>Починить лопату можно один раз за вылазку.</p>
    <div class="dig-repair-options">
      <button class="adventure-gold" type="button" data-dig-repair="stars" aria-label="Починить за ${stars.price} звёзд, плюс ${stars.swings} удара"
        ${profile.stars < stars.price ? "disabled" : ""}><b>${stars.price} ${uiIcon("stars")}</b><small>+${stars.swings} удара</small></button>
      <button class="adventure-quiet crystal-repair" type="button" data-dig-repair="crystals" aria-label="Починить за ${crystals.price} кристаллов, полная лопата"
        ${profile.crystals < crystals.price ? "disabled" : ""}><b>${crystals.price} ${uiIcon("crystals")}</b><small>Полная лопата · +${capacity}</small></button>
    </div>
    <p class="dig-repair-balance">На счету ${prettyCount(profile.stars)} ★ · ${prettyCount(profile.crystals)} ◆</p>`;
}
export function digView(
  profile: PlayerProfile,
  day: number,
  hit: number | undefined,
  itemArt: ItemArt,
) {
  const run = profile.expedition;
  const layer = run?.depth ?? 0;
  const capacity = run ? digLimit(run) : digCapacity(profile);
  const completed = digTaskProgress(profile, day);
  let content;
  if (!run) {
    content = `<div class="dig-cover">
      <div class="dig-cover-pet">${meerkatArt(profile.outfit)}</div>
      <span class="cover-lit" aria-hidden="true">✦</span>
      <div class="dig-cover-copy"><strong>Что скрывается в глубине?</strong><span>Запас ударов общий для всех глубин.</span></div>
    </div>
    <div class="dig-entry"><span>${uiIcon("vitality")} <b>${profile.vitality}%</b> сил</span><button type="button" data-equipment-inventory>${capacity} ударов · Снаряжение ›</button></div>
    ${
      completed < digTaskGoal
        ? `<button class="adventure-gold wide" type="button" data-go="missions">Выполнить 5 заданий · ${completed}/${digTaskGoal}</button>`
        : `<button class="adventure-gold wide" type="button" data-dig-start ${profile.vitality < digCost ? "disabled" : ""}>${profile.vitality < digCost ? "Нужно 10 жизненных сил" : "Открыть люк · ϟ −10"}</button>`
    }`;
  } else {
    const board = Array.from({ length: digSize ** 2 }, (_, index) => {
      const dug = Object.hasOwn(run.marks, index);
      const found = run.marks[index] === "found";
      return `<button type="button" class="dig-cell ${found ? "found" : dug ? "empty" : ""} ${index === hit ? "just-dug" : ""}" data-dig-cell="${index}"
        aria-label="Клетка ${index + 1}${found ? ", тайник найден" : dug ? ", пусто" : ""}" ${dug || run.find || !run.swings ? "disabled" : ""}>
        ${found ? '<span aria-hidden="true">◆</span>' : ""}
        ${index === hit ? `<span class="dig-dust" aria-hidden="true">${rewardSparks(6)}</span>` : ""}</button>`;
    }).join("");
    const verdict = run.find
      ? `<div class="dig-verdict dig-found">${looseTreasure(run.find, itemArt)}
      ${layer < digLayers.length - 1 && run.swings ? "<p>Ниже выше шанс на редкую находку. Если спустишься, этот тайник останется здесь.</p>" : ""}
      ${layer < digLayers.length - 1 && !run.swings ? `<p>Лопата сломалась.${run.repaired ? "" : " Почини её, чтобы спуститься ниже."}</p>${digRepairOptions(profile)}` : ""}
      <button class="adventure-gold wide" type="button" data-dig-finish>Забрать и выйти</button>
      ${layer < digLayers.length - 1 && run.swings ? `<button class="adventure-quiet wide" type="button" data-dig-down>↓ Оставить и спуститься ниже</button>` : ""}</div>`
      : run.swings
        ? ""
        : `<div class="dig-verdict"><h2>Лопата сломалась</h2>${digRepairOptions(profile)}
        <button class="adventure-quiet wide" type="button" data-dig-finish>Забрать звёзды и выйти</button></div>`;
    content = `<div class="dig-status"><span>Глубина ${layer + 1} из ${digLayers.length}<strong>${digLayers[layer]}</strong></span>
      <span class="dig-swings"><b>${run.swings} / ${capacity} ударов</b><span aria-hidden="true">${Array.from({ length: capacity }, (_, n) => `<i class="${n < run.swings ? "has-swing" : ""}"></i>`).join("")}</span></span></div>
      ${run.find ? verdict : ""}
      <div class="dig-chamber ${hit == null ? "dig-enter" : ""}">
        <div class="dig-board" role="group" aria-label="Поле раскопок">${board}</div>
      </div>${run.find ? "" : verdict}`;
  }
  return `<section class="page dig-page depth-${layer}"><h1>Под пещерой</h1>${content}</section>`;
}
const trailPath =
  "M56 343 C91 369 142 344 137 311 S110 279 123 263 S198 277 221 244 S183 201 189 177 S238 181 253 151 S212 130 224 104 S260 100 278 78";
const trailStops = 5;
function trailActions(profile: PlayerProfile, day: number) {
  const chest = walkChestOn(profile, day);
  if (stepsOn(profile, day) >= walkGoal) {
    return `<div class="trail-finished">${chest ? chestArt(chest) : ""}<span><strong>Маршрут пройден!</strong>
      <small>${chest ? `Найден ${chestTypes[chest].title.toLowerCase()}` : "Сурикат дошёл до грота"}</small></span></div>
      ${chest && chestCount(profile, chest) ? `<button class="adventure-gold wide" type="button" data-chest-open="${chest}">Открыть сундук</button>` : ""}`;
  }
  return `<div class="trail-controls">
    <button class="adventure-gold wide" type="button" data-motion ${globalThis.isSecureContext && typeof globalThis.DeviceMotionEvent !== "undefined" ? "" : "disabled"}>Включить подсчёт шагов</button>
    <p class="trail-note" data-motion-note>Пока страница открыта, телефон считает шаги по движениям.</p>
    <button class="trail-test" type="button" data-test-walk>Завершить прогулку быстро · тест</button>
  </div>`;
}
export function trailView(profile: PlayerProfile, day: number) {
  const steps = stepsOn(profile, day);
  return `<section class="page trail-page">
    <header class="trail-heading"><h1 tabindex="-1">Прогулка</h1><p>5 000 шагов от пещеры до кристального грота</p></header>
    <div class="trail-map" role="group" aria-label="Карта маршрута">
      <svg viewBox="0 0 360 420" preserveAspectRatio="none" aria-hidden="true">
        <path class="trail-outline" d="${trailPath}"/>
        <path class="trail-track" d="${trailPath}"/>
        <path class="trail-done" d="${trailPath}" pathLength="100"/>
        ${'<circle class="trail-node" r="5"/>'.repeat(trailStops)}
      </svg>
      <span class="trail-start">Пещера</span><span class="trail-end">Кристальный грот</span>
      <span class="trail-actor">${meerkatArt(profile.outfit, steps === walkGoal ? "happy" : "calm", "Сурикат", true)}</span>
    </div>
    <div class="trail-stats"><strong data-trail-count>${prettyCount(steps)} / 5 000</strong><span data-trail-percent>${Math.floor((steps / walkGoal) * 100)}%</span></div>
    ${meter(steps, walkGoal, "Пройдено шагов")}
    <div data-trail-actions>${trailActions(profile, day)}</div>
  </section>`;
}
export function updateTrailMap(
  container: HTMLElement,
  profile: PlayerProfile,
  day: number,
  { init = false, completed = false } = {},
) {
  const map = container.querySelector<HTMLElement>(".trail-map")!;
  if (!map) return;
  const steps = stepsOn(profile, day);
  const part = steps / walkGoal;
  const path = map.querySelector<SVGPathElement>(".trail-done")!;
  const length = path.getTotalLength();
  if (init)
    map.querySelectorAll<HTMLElement>(".trail-node").forEach((point, index) => {
      const at = path.getPointAtLength((length * index) / (trailStops - 1));
      point.setAttribute("cx", String(at.x));
      point.setAttribute("cy", String(at.y));
    });
  path.style.strokeDasharray = `${part * 100} 100`;
  const location = path.getPointAtLength(length * part);
  const actor = map.querySelector<HTMLElement>(".trail-actor")!;
  const previous = parseFloat(actor.style.left);
  const next = (location.x / 360) * 100;
  if (Number.isFinite(previous) && Math.abs(next - previous) > 0.04)
    actor.dataset.direction = next < previous ? "-1" : "1";
  actor.style.left = `${next}%`;
  actor.style.top = `${(location.y / 420) * 100}%`;
  container.querySelector<HTMLElement>("[data-trail-count]")!.textContent =
    `${prettyCount(steps)} / 5 000`;
  container.querySelector<HTMLElement>("[data-trail-percent]")!.textContent =
    `${Math.floor(part * 100)}%`;
  const progress = container.querySelector<HTMLElement>(".adventure-meter")!;
  progress.setAttribute("aria-valuenow", String(steps));
  (progress.firstElementChild as HTMLElement).style.width = `${part * 100}%`;
  if (completed) {
    actor.querySelector<HTMLImageElement>("img")!.src = sprite(
      profile.outfit,
      "happy",
    );
    renderMarkup(
      container.querySelector<HTMLElement>("[data-trail-actions]")!,
      trailActions(profile, day),
    );
  }
}
function missionPanel(board: ReturnType<typeof missionBoard>, weekly: boolean) {
  const hasReward = board.milestones.some(
    (milestone) => !milestone.claimed && board.points >= milestone.threshold,
  );
  return `<section class="mission-panel ${weekly ? "weekly" : "daily"}"><div class="mission-panel-head">
    <h2>${weekly ? "Награды недели" : "Награды дня"}</h2><small>Сброс через <span data-mission-deadline="${board.end}"></span></small></div>
    <div class="mission-panel-body"><div class="mission-scale"><strong data-crown-target>${crownArt}<span>${board.points}/${board.max}</span></strong>
    <div class="mission-milestones">${meter(board.points, board.max, weekly ? "Короны за неделю" : "Короны за день")}
    ${board.milestones
      .map((milestone) => {
        const remaining = Math.max(0, milestone.threshold - board.points);
        const available = remaining === 0 && !milestone.claimed;
        const status = milestone.claimed
          ? "Получено"
          : available
            ? "Доступно"
            : `Ещё ${remaining} корон`;
        const chest = milestone.kind === "chest";
        const amount = chest ? "" : `<b>${milestone.amount}</b>`;
        const label = chest
          ? chestTypes[milestone.amount].title
          : `${milestone.amount} ${milestone.kind === "stars" ? "★" : "◆"}`;
        return `<span class="mission-milestone ${available ? "is-ready" : ""} ${milestone.claimed ? "is-claimed" : ""}" role="img"
        style="--threshold:${(milestone.threshold / board.max) * 100}%" aria-label="${label}, ${status}">
        <span class="milestone-art">${chest ? chestArt(String(milestone.amount)) : `<img src="${toAsset(`icons/${milestone.kind}.svg`)}" alt="">`}${amount}</span>
        <span class="milestone-text">${milestone.claimed ? "✓" : available ? "Готово" : `Ещё ${remaining}`}</span></span>`;
      })
      .join("")}</div></div>
    <button class="mission-collect" type="button" data-period="${board.key}" data-claim-rewards ${hasReward ? "" : "disabled"}>Получить</button>
    </div></section>`;
}
export function missionActivities(profile: PlayerProfile, day: number) {
  const completed = digTaskProgress(profile, day);
  return activitiesOn(profile, day)
    .map(
      (
        task,
      ) => `<article class="mission-task mission-wish ${task.value === task.goal ? "is-done" : ""}" data-crown-task="${task.id}" ${task.id === "steps" ? "data-step-activity" : ""}>
    <span class="mission-wish-art task-icon-art">${uiIcon(({ steps: "paws", digs: "dig", crafts: "craft", market: "shop" } as Record<string, string>)[task.id])}</span>
    <div><h3>${task.title}</h3>${meter(task.value, task.goal, task.title)}
      <small>${prettyCount(task.value)} / ${prettyCount(task.goal)}</small> ${crownBadge(task.crowns)}
      ${task.id === "digs" && completed < digTaskGoal && !profile.expedition && !task.value ? `<small class="task-hint">Доступно после 5 заданий · ${completed}/${digTaskGoal}</small>` : ""}
      ${task.hint && task.value < task.goal ? `<small class="task-hint">${task.hint}</small>` : ""}</div>
    ${
      task.value === task.goal
        ? '<span class="mission-claimed" aria-label="Выполнено">✓</span>'
        : `<button type="button" class="mission-go" data-go="${task.go}" aria-label="${task.title}, перейти">›</button>`
    }
  </article>`,
    )
    .join("");
}
export function missionsView(
  profile: PlayerProfile,
  day: number,
  wishes: string,
) {
  const stash = Object.keys(chestTypes).filter((key) =>
    chestCount(profile, key),
  );
  return `<section class="page missions-page">
    <header class="mission-heading"><h1 tabindex="-1">Хотелки</h1></header>
    ${missionPanel(missionBoard(profile, day), false)}${missionPanel(missionBoard(profile, day, true), true)}
    ${wishes}
    ${
      stash.length
        ? `<section class="mission-stash"><h2>Твои сундуки</h2>${stash
            .map(
              (
                key,
              ) => `<button type="button" data-chest-open="${key}">${chestArt(key)}<span><strong>${chestTypes[String(key)].title} <span data-chest-amount>×${chestCount(profile, key)}</span></strong>
      <small>${chestTypes[key].rarity}</small></span><span>Открыть ›</span></button>`,
            )
            .join("")}</section>`
        : ""
    }
    <button class="reset-wishes" type="button" data-reset-wishes>Сбросить прогресс хотелок · тест</button>
  </section>`;
}
export function updateMissionSteps(container: HTMLElement, steps: number) {
  const activity = container.querySelector<HTMLElement>(
    "[data-step-activity]",
  )!;
  const progress = activity?.querySelector<HTMLElement>(".adventure-meter");
  const stepsText = `${prettyCount(steps)} / ${prettyCount(walkGoal)}`;
  if (progress) {
    progress.setAttribute("aria-valuenow", String(steps));
    (progress.firstElementChild as HTMLElement).style.width =
      `${(steps / walkGoal) * 100}%`;
    activity.querySelector<HTMLElement>("small")!.textContent = stepsText;
  }
}
export function updateMissionTimers(container: HTMLElement, now = Date.now()) {
  for (const node of container.querySelectorAll<HTMLElement>(
    "[data-mission-deadline]",
  )) {
    const date = new Date(Number(node.dataset.missionDeadline) * 86400000);
    const midnight = new Date(
      date.getUTCFullYear(),
      date.getUTCMonth(),
      date.getUTCDate(),
    );
    const minutes = Math.max(0, Math.ceil((midnight.getTime() - now) / 60000));
    const days = Math.floor(minutes / 1440);
    const hours = Math.floor(minutes / 60) % 24;
    node.textContent = `${days ? `${days} д ` : ""}${hours ? `${hours} ч ` : ""}${minutes % 60} мин`;
  }
}
