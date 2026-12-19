import type {
  PresentationReward,
  ChestPresentation,
} from "../../app/session/contracts";
import type { ItemDefinition, ChestReward } from "../../game/types";
import { renderMarkup } from "../../shared/ui/markup";
import type { GameSession } from "../../app/session/GameSession";
import { mountMissionRewardFlight } from "../../rendering/rewards/mission-reward-flight";
import { recordPractice } from "../moments/practice-completion";
import { mountFrames } from "../collection/card-frames";
import {
  rememberArrival,
  markArrivals,
  rememberItems,
} from "../collection/card-arrivals";
import { collectLoot } from "../../rendering/rewards/chest-collect";
import { openWave } from "../../rendering/rewards/chest-wave";
import { launchDrop } from "../../rendering/rewards/chest-drop";
import { shardArt } from "../../rendering/rewards/joker-fx";
import { grantTraining } from "../moments/training";
import { paintTraining } from "../../rendering/cards/training-art";
import { paintCourse } from "../../rendering/cards/course-art";
import { cards } from "../collection/cards";
import { animateCardArt } from "../../rendering/cards/moment-growth";
import { paintQuiet } from "../../rendering/cards/quiet-art";
import { momentImage, momentLevel } from "../moments/moments";
import { sparkle, revealCards } from "../../rendering/shared/effects";
import {
  hasDoubleStars,
  itemById,
  localDay,
  syncProfile,
  toAsset,
  walkGoal,
} from "../../game/player";
import { animateMeerkat } from "../../rendering/character/meerkat";
import {
  chestCount,
  chestTypes,
  claimLevelReward,
  claimMissionRewards,
  descendDig,
  digCell,
  finishDig,
  levelRewards,
  levelRewardState,
  openChest,
  recordSteps,
  repairDig,
  startDig,
  stepsOn,
} from "./adventure";
import {
  uiIcon,
  chestArt,
  digView,
  levelsView,
  lootSummary,
  prettyCount,
  rewardSparks,
  trailView,
  updateMissionSteps,
  updateTrailMap,
  updateWalkRing,
} from "./adventure_ui";
export const adventureActions = {
  refreshAdventure(this: GameSession, hit?: number, focus = false) {
    const session = this;
    const scroll = session.screen.scrollTop;
    if (session.route === "dig") {
      session.clean();
      renderMarkup(
        session.screen,
        digView(session.profile, session.day, hit, session.itemArt),
      );
      session.drawItemArt(session.screen);
      const pet = session.screen.querySelector<HTMLElement>(
        ".dig-cover-pet .meerkat-rig",
      )!;
      session.clean = pet
        ? animateMeerkat(pet, { direction: () => -1 }).stop
        : () => {};
      if (focus && hit != null) {
        const cells = [
          ...session.screen.querySelectorAll<HTMLElement>(
            "[data-dig-cell]:not(:disabled)",
          ),
        ];
        const next =
          cells.find((cell) => Number(cell.dataset.digCell) > hit) ??
          cells[0] ??
          session.screen.querySelector<HTMLElement>(
            "[data-dig-repair]:not(:disabled)",
          )! ??
          session.screen.querySelector<HTMLElement>("[data-dig-finish]")!;
        next?.focus({ preventScroll: true });
      }
    } else if (session.route === "missions") {
      session.missionPage();
    } else if (session.route === "trail") {
      session.clean();
      renderMarkup(session.screen, trailView(session.profile, session.day));
      const actor = session.screen.querySelector<HTMLElement>(".trail-actor")!;
      session.trailPet = animateMeerkat(
        actor.querySelector<HTMLElement>(".meerkat-rig")!,
        { direction: () => Number(actor.dataset.direction) || 1 },
      );
      session.clean = session.trailPet.stop;
      updateTrailMap(session.screen, session.profile, session.day, {
        init: true,
      });
      session.updateMotionNote();
    }
    if (session.route === "dig") {
      session.screen.scrollTop =
        hit == null || session.profile.expedition?.find ? 0 : scroll;
      session.screen
        .querySelector<HTMLElement>(".dig-verdict:not(.dig-found)")
        ?.scrollIntoView({ block: "nearest" });
    } else session.screen.scrollTop = scroll;
    if (session.route === "missions") session.animateTaskCrowns();
    if (hit != null) {
      const cell = session.screen.querySelector<HTMLElement>(".just-dug")!;
      sparkle(
        cell,
        cell?.classList.contains("found") ? "#6ffffa" : "#ffbc61",
        cell?.classList.contains("found") ? 100 : 38,
      );
    }
  },
  showLoot(
    this: GameSession,
    title: string,
    reward: PresentationReward,
    deliver = false,
  ) {
    const session = this;
    const image = reward.item
      ? `<span class="item-art">${session.itemArt(reward.item.slot, reward.item)}</span>`
      : reward.chests?.length
        ? chestArt(reward.chests[0])
        : '<span class="reward-gem" aria-hidden="true">✦</span>';
    session.showDialog(
      title,
      `<div class="reward-burst">
    <span class="reward-halo"></span><span class="reward-rays">${rewardSparks()}</span>${image}</div>
    ${lootSummary(reward)}
    ${(deliver ? [] : (reward.chests ?? []))
      .map(
        (
          key,
        ) => `<button class="primary wide" type="button" data-chest-open="${key}">
      ${reward.chests?.length === 1 ? "Открыть сундук" : `Открыть ${chestTypes[key].title.toLowerCase()}`}</button>`,
      )
      .join("")}
    ${reward.fragment?.ready ? '<button class="primary wide" type="button" data-sheet-go="courses">К курсам</button>' : ""}`,
      "Забрать",
    );
    session.drawItemArt(session.dialog);
    if (deliver) {
      const heading = session.dialog.querySelector<HTMLElement>("h2")!;
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
      session.dialog.scrollTop = 0;
      const stop = mountMissionRewardFlight(
        session.dialog,
        session.screen,
        {
          stars: reward.stars ?? 0,
          crystals: reward.crystals ?? 0,
          chests: reward.chests ?? [],
        },
        session.profile,
        prettyCount,
        session.chestChime,
      );
      const stopPage = session.clean;
      session.clean = () => {
        stop();
        stopPage();
      };
    }
  },
  jumpToLevel(this: GameSession, smooth = false, preferReward = false) {
    const session = this;
    const current =
      (preferReward
        ? session.screen.querySelector<HTMLElement>(".level-ready")!
        : null) ??
      session.screen.querySelector<HTMLElement>(".level-row[aria-current]")!;
    if (!current) return;
    const view = session.screen.getBoundingClientRect();
    const row = current.getBoundingClientRect();
    const top =
      session.screen.scrollTop +
      row.top -
      view.top +
      row.height / 2 -
      view.height * 0.62;
    const animate =
      smooth && !matchMedia("(prefers-reduced-motion: reduce)").matches;
    session.screen.scrollTo({ top, behavior: animate ? "smooth" : "auto" });
  },
  renderLevels(this: GameSession, retainScroll = false) {
    const session = this;
    const scroll = session.screen.scrollTop;
    renderMarkup(session.screen, levelsView(session.profile));
    if (retainScroll) session.screen.scrollTop = scroll;
  },
  previewLevel(this: GameSession, level: number) {
    const session = this;
    session.updateDay();
    syncProfile(session.profile);
    if (levelRewardState(session.profile, level) !== "ready") {
      session.renderLevels(true);
      return;
    }
    session.showChestPreview(
      levelRewards[level - 1].chest,
      `Награда ${level}-го уровня`,
      level,
    );
  },
  showChestPreview(
    this: GameSession,
    key: string,
    title?: string,
    level?: number,
    quantity = 1,
  ) {
    const session = this;
    const stock = level ? 0 : chestCount(session.profile, key);
    if (!level && !stock) return;
    const { title: name, rarity, stars } = chestTypes[key];
    const extra = level ? levelRewards[level - 1].extra : {};
    const starAmount =
      (stars + (extra.stars ?? 0)) *
      (hasDoubleStars(session.profile, session.day) ? 2 : 1);
    const bonusItem = extra.item ? itemById(extra.item)!.label : "";
    session.showDialog(
      title ?? name,
      `<section class="chest-preview chest-theme-${key}">
    <div class="chest-preview-art">${chestArt(key)}</div>
    ${title ? `<strong class="chest-preview-name">${name}</strong>` : ""}<p class="chest-rarity">${rarity}</p>
    ${stock > 1 ? `<p class="chest-bonus">В запасе ×${prettyCount(stock)} · Награды за один</p>` : ""}
    <ul class="chest-preview-loot" aria-label="Содержимое сундука">
      <li>${uiIcon("stars")}<strong>+${prettyCount(starAmount)}</strong><small>Звёзды</small></li>
      <li>${uiIcon("wardrobe")}<strong>${bonusItem ? "×2" : "×1"}</strong><small>${bonusItem ? "Предмета" : "Предмет"}</small></li>
      <li>${uiIcon("fragment")}<strong>100%</strong><small>Обрывки карты</small></li>
    </ul>
    ${bonusItem ? `<p class="chest-bonus">Бонус уровня · ${session.escapeHtml(bonusItem)}</p>` : ""}
    ${extra.crystals ? `<p class="chest-bonus">${uiIcon("crystals")} +${extra.crystals} кристаллов · до +${extra.vitality}% сил</p>` : ""}
    <button type="button" class="chest-action" data-reveal-chest="${key}"
      ${level ? `data-reveal-level="${level}"` : ""}>${stock > 1 ? "Открыть один" : "Открыть сундук"}</button>
    ${stock > 1 ? `<button type="button" class="chest-action open-stack" data-open-stack="${key}" data-open-count="${stock}">Открыть все ×${prettyCount(stock)}</button>` : ""}</section>`,
      quantity > 1 ? "Оставить в «Хотелках»" : "Позже",
    );
    session.dialog.querySelector<HTMLButtonElement>(
      ".dialog-actions button",
    )!.className = "secondary";
    const atlas = new Image();
    atlas.src = toAsset(
      `chest_${{ common: "wood", rare: "moon", epic: "crystal" }[key]}.png`,
    );
    atlas
      .decode()
      .then(() => document.documentElement.classList.add(`loaded-${key}`))
      .catch(() => {});
    session.dialog
      .querySelector<HTMLElement>("[data-reveal-chest]")!
      .focus({ preventScroll: true });
  },
  chestItem(
    this: GameSession,
    item: ItemDefinition,
    amount = 1,
  ): ChestPresentation {
    const session = this;
    return {
      title: item.label,
      art: session.itemArt(item.slot, item),
      count: "×" + amount,
      note: session.itemGrade(item),
      tone: `tier-${item.tier}`,
    };
  },
  chestCards(
    this: GameSession,
    reward: PresentationReward,
  ): ChestPresentation[] {
    const session = this;
    const { pieces } = reward;
    if (reward.drops) {
      const cards = session.chestCards({ stars: reward.stars });
      for (const drop of reward.drops) {
        const [card] = session.chestCards({ pieces: drop });
        if (drop.card.id === "wild") {
          card.title = drop.jokers
            ? "Обрывки · собрано джокеров ×" + drop.jokers
            : "Обрывок джокера";
          card.count = "+" + drop.amount;
          card.art = shardArt(false);
        }
        cards.push(card);
      }
      for (const [item, amount] of reward.items ?? [])
        cards.push(session.chestItem(item, amount));
      return cards;
    }
    const drop =
      pieces && ["common", "rare", "epic", "legendary"][pieces.card.rank];
    const presentable: (ChestPresentation | false | null | undefined | 0)[] = [
      reward.stars && {
        title: "Звёзды",
        art: uiIcon("stars"),
        count: `+${prettyCount(reward.stars)}`,
        currency: "stars",
        balance: session.profile.stars,
        tone: "gold",
      },
      reward.item && session.chestItem(reward.item),
      pieces && pieces.card.id === "wild"
        ? {
            title: pieces.joker ? "Джокер собран!" : "Обрывок джокера",
            art: shardArt(!!pieces.joker),
            count: pieces.joker ? "+1" : "1 / 2",
            tone: drop,
            drop,
            note: pieces.joker
              ? "В запасе ×" + session.profile.jokers
              : "Ещё один обрывок до сборки",
          }
        : pieces && {
            title: pieces.card.title,
            art: momentImage(
              pieces.card,
              pieces.copies ? momentLevel(session.profile, pieces.card) : 1,
            ),
            count: `+${pieces.amount}`,
            tone: drop,
            drop,
            note: pieces.copies
              ? pieces.amount === 1
                ? "копия карты"
                : pieces.amount < 5
                  ? "копии карты"
                  : "копий карты"
              : pieces.amount === 1
                ? "обрывок карты"
                : pieces.amount < 5
                  ? "обрывка карты"
                  : "обрывков карты",
          },
      reward.bonusItem && {
        title: reward.bonusItem.label,
        art: session.itemArt(reward.bonusItem.slot, reward.bonusItem),
        count: "×1",
        note: "Бонус уровня",
        tone: `tier-${reward.bonusItem.tier}`,
      },
      reward.crystals && {
        title: "Кристаллы",
        art: uiIcon("crystals"),
        count: `+${reward.crystals}`,
        currency: "crystals",
        balance: session.profile.crystals,
        tone: "violet",
      },
      (reward.vitality || reward.vitalityCap) && {
        title: "Жизненные силы",
        art: uiIcon("vitality"),
        tone: "mint",
        balance: session.profile.vitality,
        count: reward.vitality ? `+${reward.vitality}%` : "100%",
        note: reward.vitalityCap ? "Силы восстановлены полностью" : "",
      },
    ];
    return presentable.filter((card): card is ChestPresentation =>
      Boolean(card),
    );
  },
  chestChime(this: GameSession, hz: number, delay = 0) {
    const session = this;
    if (!window.AudioContext) return;
    const ctx = (session.chestAudio ??= new AudioContext());
    if (ctx.state === "suspended") void ctx.resume();
    const t = ctx.currentTime + delay;
    for (const partial of [1, 2.01]) {
      const tone = ctx.createOscillator();
      const volume = ctx.createGain();
      tone.frequency.value = hz * partial;
      volume.gain.setValueAtTime(0, t);
      volume.gain.linearRampToValueAtTime(0.052 / partial, t + 0.008);
      volume.gain.exponentialRampToValueAtTime(0.0001, t + 0.34);
      tone.connect(volume).connect(ctx.destination);
      tone.start(t);
      tone.stop(t + 0.35);
    }
  },
  scatterCoins(this: GameSession, sparks: HTMLElement) {
    for (let i = 0; i < 10; i++) {
      const coin = document.createElement("i");
      coin.className = "gold-piece";
      sparks.parentElement!.append(coin);
      const x = (i % 2 ? 1 : -1) * (42 + i * 8);
      const y = -80 - ((i * 43) % 85);
      coin.animate(
        [
          { transform: "scale(.3)" },
          {
            transform: `translate(${x * 0.74}px,${y}px) rotateY(330deg)`,
            offset: 0.55,
            opacity: 1,
          },
          {
            transform: `translate(${x}px,-22px) rotateY(580deg) scale(.5)`,
            opacity: 0,
          },
        ],
        { delay: 110 + i * 19, duration: 680, fill: "backwards" },
      ).onfinish = () => coin.remove();
    }
  },
  playChest(
    this: GameSession,
    key: string,
    reward: PresentationReward,
    focusAfter?: string,
  ) {
    const session = this;
    const cards = session.chestCards(reward);
    const cardArt = (
      { art, count, tone, drop }: ChestPresentation,
      summary = false,
    ) =>
      drop
        ? `<span class="chest-card-art drop-art" aria-hidden="true"><span class="moment-grid">
        <span class="moment-card" data-rarity="${drop}"><span class="moment-art">${art}</span></span>
      </span>${summary ? `<b>${count}</b>` : ""}</span>`
        : `<span class="chest-card-art card-${tone}" aria-hidden="true">${art}<b>${count}</b></span>`;
    let step = -1;
    renderMarkup(
      session.dialog,
      `<section class="chest-reveal chest-theme-${key}">
    <div class="chest-stage" data-chest-stage="sealed">
      <div class="chest-rays" aria-hidden="true"></div>
      <div class="chest-card-spot" aria-live="polite"></div>
      <button class="chest-prop" type="button" aria-label="Открыть крышку">
        <span class="chest-sparkles" aria-hidden="true">${rewardSparks(13)}</span>
        ${
          reward.drops
            ? chestArt(key, true)
            : `<span class="chest-shut">${chestArt(key)}</span>
        <span class="chest-base">${chestArt(key, true)}</span><span class="chest-lid">${chestArt(key, true)}</span>`
        }
        <span class="chest-counter" hidden></span>
      </button>
    </div>
    <audio preload="auto" src="${toAsset("chest_open.wav")}"></audio>
    <footer class="chest-controls"><button class="chest-action" type="button">Пропустить</button></footer>
  </section>`,
    );
    const stage = session.dialog.querySelector<HTMLElement>(".chest-stage")!;
    const spot = stage.querySelector<HTMLElement>(".chest-card-spot")!;
    const prop = stage.querySelector<HTMLButtonElement>(".chest-prop")!;
    const counter = prop.querySelector<HTMLElement>(".chest-counter")!;
    const sparks = prop.querySelector<HTMLElement>(".chest-sparkles")!;
    const sound = session.dialog.querySelector<HTMLMediaElement>("audio")!;
    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
    const action = session.dialog.querySelector<HTMLElement>(".chest-action")!;
    const title = chestTypes[key].title;
    renderMarkup(
      spot,
      `<h2 id="dialog-title">${title}</h2><p>Коснись сундука, чтобы открыть</p>`,
    );
    let stopArt: (() => void) | undefined,
      stopFlight: (() => void) | undefined,
      stopWave: (() => void) | undefined;
    function clearDrop() {
      stopWave?.();
      stopFlight?.();
      stopArt?.();
      stopArt = stopFlight = undefined;
    }
    session.dialog.addEventListener("close", clearDrop, { once: true });
    function summary() {
      clearDrop();
      if (reward.drops) stage.parentElement!.classList.add("chest-batch");
      const start = prop.getBoundingClientRect();
      stage
        .querySelectorAll<HTMLElement>(".loot-trail, .gold-piece")
        .forEach((el) => el.remove());
      stage.classList.remove("first-chest-draw");
      sparks.classList.remove("is-burst");
      stage.dataset.chestStage = "summary";
      counter.hidden = true;
      prop.disabled = true;
      renderMarkup(
        spot,
        `<h2 id="dialog-title">${reward.drops ? "Открыто сундуков · " + prettyCount(reward.quantity ?? reward.drops!.length) : "Твои награды"}</h2>
      <ul class="chest-card-grid">${cards
        .map(
          (card, index) => `<li style="--card-order:${index}">
        ${cardArt(card, true)}<b>${session.escapeHtml(card.title)}</b><span class="chest-sr-only"> ${card.count}</span></li>`,
        )
        .join("")}</ul>`,
      );
      if (reward.pieces)
        action.insertAdjacentHTML(
          "beforebegin",
          `<button class="chest-link" type="button" data-reward-card="${reward.pieces!.card.id}">${reward.pieces!.card.id === "wild" ? "К джокерам" : "К карте"}</button>`,
        );
      session.drawItemArt(spot);
      if (reward.pieces || reward.drops) mountFrames(spot);
      if (reward.drops && !reducedMotion.matches) {
        const waveReward: ChestReward = {
          key,
          stars: reward.stars ?? 0,
          drops: reward.drops,
          items: new Map(reward.items),
          quantity: reward.quantity,
          rolls: reward.rolls,
        };
        stopWave = openWave(
          stage,
          waveReward,
          action,
          session.chestChime,
          (feature: HTMLElement) =>
            animateCardArt(
              feature,
              session.dialog,
              paintQuiet,
              paintCourse,
              paintTraining,
            ),
        );
      } else {
        revealCards(stage, start);
        action.textContent = "Забрать";
      }
      action.focus({ preventScroll: true });
    }
    stage.addEventListener("click", () => {
      if (prop.disabled) return;
      if (
        !reducedMotion.matches &&
        spot.querySelector<HTMLElement>(".chest-in-flight")!
      )
        return;
      const card = cards[++step];
      if (!card) {
        summary();
        return;
      }
      clearDrop();
      stage.classList.toggle("first-chest-draw", step === 0);
      if (step === 0) void sound.play().catch(() => {});
      else if (!card.drop || reducedMotion.matches)
        session.chestChime(660 + step * 110, 0.16);
      stage.dataset.chestStage = "open";
      prop.setAttribute(
        "aria-label",
        step + 1 < cards.length ? "Следующая награда" : "Показать все награды",
      );
      stage.dataset.tone = card.tone;
      counter.textContent = String(cards.length - step - 1);
      counter.hidden = false;
      const hint =
        step + 1 < cards.length
          ? "Коснись сундука для следующей награды"
          : "Коснись сундука, чтобы увидеть все награды";
      if (card.drop) {
        sparks.classList.remove("is-burst");
        const rarity = ["Обычная", "Редкая", "Эпическая", "Легендарная"][
          reward.pieces!.card.rank
        ];
        renderMarkup(
          spot,
          `<div class="chest-feature drop-feature">
        <span class="drop-rank">${rarity}</span><h2 id="dialog-title">${session.escapeHtml(card.title)}</h2>
        ${cardArt(card)}
        <span class="drop-count"><b>${card.count}</b> ${session.escapeHtml(card.note ?? "")}</span><p>${hint}</p>
      </div>`,
        );
        mountFrames(spot);
        if (spot.querySelector<HTMLImageElement>("img[data-illustration]")!)
          stopArt = animateCardArt(
            spot,
            session.dialog,
            paintQuiet,
            paintCourse,
            paintTraining,
          );
        if (!reducedMotion.matches)
          stopFlight = launchDrop(
            stage,
            spot.querySelector<HTMLElement>(".drop-art")!,
            sparks,
            card.drop,
            session.chestChime,
          );
        return;
      }
      renderMarkup(
        spot,
        `<h2 id="dialog-title">${session.escapeHtml(card.title)}</h2>
      <div class="chest-feature">${cardArt(card)}
        <div><span class="chest-sr-only">${card.count}</span>
          ${card.currency ? `<small>На счету</small><strong>${prettyCount(card.balance ?? 0)}</strong>` : ""}
          ${card.note ? `<small>${session.escapeHtml(card.note ?? "")}</small>` : ""}</div></div>
      <p>${hint}</p>`,
      );
      session.drawItemArt(spot);
      if (reducedMotion.matches) return;
      sparks.classList.remove("is-burst");
      const mouth = sparks.getBoundingClientRect();
      if (card.tone === "gold") session.scatterCoins(sparks);
      const art = spot.querySelector<HTMLElement>(".chest-card-art")!;
      const target = art.getBoundingClientRect();
      art.style.setProperty(
        "--flight-x",
        `${mouth.x - target.x - target.width / 2}px`,
      );
      art.style.setProperty(
        "--flight-y",
        `${mouth.y - target.y - target.height / 2}px`,
      );
      const trail = document.createElement("span");
      trail.className = "loot-trail";
      trail.setAttribute("aria-hidden", "true");
      const dx = target.x + target.width / 2 - mouth.x;
      const dy = target.y + target.height / 2 - mouth.y;
      trail.style.height = Math.hypot(dx, dy) + "px";
      trail.style.rotate = Math.atan2(dx, -dy) + "rad";
      trail.addEventListener("animationend", () => trail.remove(), {
        once: true,
      });
      sparks.append(trail);
      art.classList.add("chest-in-flight");
      const flight = art
        .getAnimations()
        .find(
          (animation) =>
            (animation as CSSAnimation).animationName === "chest-card-flight",
        );
      const finishFlight = () => {
        art.classList.remove("chest-in-flight");
        if (art.isConnected && session.dialog.open)
          sparkle(
            art,
            getComputedStyle(stage).getPropertyValue("--aura"),
            target.width * 0.85,
          );
      };
      if (flight) flight.finished.then(finishFlight, finishFlight);
      else finishFlight();
      sparks.classList.add("is-burst");
    });
    action.addEventListener("click", () => {
      if (stage.classList.contains("is-waving")) {
        stopWave?.();
        return;
      }
      if (stage.dataset.chestStage === "summary") {
        if (stage.inert) return;
        if (
          reward.pieces &&
          (session.route === "courses" || session.route === "card")
        ) {
          session.dialog.addEventListener(
            "close",
            () => {
              if (session.route === "courses" || session.route === "card")
                session.openArrivals(reward.pieces!.card);
            },
            { once: true },
          );
        }
        if (reducedMotion.matches) session.dialog.close();
        else
          collectLoot(
            session.dialog,
            stage,
            cards,
            {
              ...reward,
              stars: reward.stars ?? 0,
              items: new Map(reward.items),
            },
            session.chestChime,
          );
      } else {
        if (step < 0) void sound.play().catch(() => {});
        sparks.classList.remove("is-burst");
        summary();
      }
    });
    if (focusAfter)
      session.dialog.addEventListener(
        "close",
        () => {
          session.screen
            .querySelector<HTMLElement>(focusAfter)
            ?.focus({ preventScroll: true });
        },
        { once: true },
      );
    if (!session.dialog.open) session.dialog.showModal();
    session.dialog.scrollTop = 0;
    if (reward.drops) action.click();
    else prop.focus({ preventScroll: true });
  },
  revealChest(this: GameSession, key: string, level: number, quantity = 1) {
    const session = this;
    session.updateDay();
    syncProfile(session.profile);
    if (quantity > 1 && quantity !== chestCount(session.profile, key)) {
      if (chestCount(session.profile, key)) session.showChestPreview(key);
      else session.dialog.close();
      return;
    }
    const reward: PresentationReward | null = level
      ? claimLevelReward(session.profile, session.day, level)
      : openChest(session.profile, session.day, key, quantity);
    if (reward) {
      rememberItems(session.profile, reward);
      if (reward.pieces) rememberArrival(session.profile, reward.pieces);
      for (const drop of reward.drops ?? [])
        rememberArrival(session.profile, drop);
      session.saveProfile(session.profile);
      markArrivals(session.profile);
    }
    if (level) session.renderLevels(true);
    else if (session.route === "dailyshop") session.refreshShop();
    else session.refreshAdventure();
    if (reward) {
      const focusAfter = level
        ? `[data-level-row="${level}"]`
        : session.route === "trail"
          ? ".trail-heading h1"
          : session.route === "dailyshop"
            ? `[data-purchase-id="${key}"]`
            : ".mission-heading h1";
      session.playChest(key, reward, focusAfter);
    } else session.dialog.close();
  },
  updateMotionNote(this: GameSession) {
    const session = this;
    const note =
      session.screen.querySelector<HTMLElement>("[data-motion-note]")!;
    if (!note) return;
    const button =
      session.screen.querySelector<HTMLButtonElement>("[data-motion]")!;
    if (session.motionTracking) {
      button.disabled = true;
      button.textContent = "Подсчёт включён ✓";
    }
    if (session.motionStatus) note.textContent = session.motionStatus;
    else if (!window.isSecureContext)
      note.textContent =
        "Для датчика нужна страница по HTTPS. Здесь доступен тест маршрута.";
    else if (button.disabled && !session.motionTracking)
      note.textContent =
        "Этот браузер не передаёт движения телефона. Доступен тест маршрута.";
  },
  addWalkSteps(this: GameSession, quantity: number) {
    const session = this;
    session.updateDay();
    syncProfile(session.profile);
    const result = recordSteps(session.profile, session.day, quantity);
    if (!result) return;
    const hike = cards.find((card) => card.id === "hike")!;
    if (result.chest)
      recordPractice(session.profile, hike, momentLevel(session.profile, hike));
    const bonus =
      result.chest && grantTraining(session.profile, hike, session.day);
    session.saveProfile(session.profile);
    if (session.route === "trail") {
      updateTrailMap(session.screen, session.profile, session.day, {
        completed: Boolean(result.chest),
      });
      session.trailPet?.play(
        result.chest ? "hop" : "walk",
        result.chest ? 760 : 420,
      );
    }
    if (session.route === "home")
      updateWalkRing(
        session.screen.querySelector<HTMLElement>(".walk-ring")!,
        result.steps,
      );
    if (session.route === "missions")
      updateMissionSteps(session.screen, result.steps);
    if (!result.chest) return;
    if (session.route === "trail" && !session.dialog.open)
      session.showChestPreview(
        result.chest,
        bonus ? "Сундук и копия «Прогулки»!" : "Сурикат нашёл сундук!",
      );
    if (session.route === "home") session.render();
    if (session.route === "missions") session.refreshAdventure();
  },
  measureStep(this: GameSession, event: DeviceMotionEvent) {
    const session = this;
    const data = event.accelerationIncludingGravity;
    if (
      document.hidden ||
      !data ||
      ![data.x, data.y, data.z].every(Number.isFinite)
    )
      return;
    clearTimeout(session.motionWatch);
    const magnitude = Math.hypot(data.x!, data.y!, data.z!);
    if (magnitude === 0) return;
    session.motionBaseline ??= magnitude;
    session.motionBaseline = session.motionBaseline * 0.9 + magnitude * 0.1;
    const excess = magnitude - session.motionBaseline;
    if (excess < 0.38) session.motionPeak = false;
    if (session.motionPeak || excess <= 1.28) return;
    session.motionPeak = true;
    if (event.timeStamp - session.lastFootfall < 285) return;
    session.lastFootfall = event.timeStamp;
    if (
      localDay() !== session.day ||
      stepsOn(session.profile, session.day) < walkGoal
    )
      session.addWalkSteps(1);
  },
  async enableMotion(this: GameSession, button: HTMLButtonElement) {
    const session = this;
    button.disabled = true;
    const motionAPI = DeviceMotionEvent as typeof DeviceMotionEvent & {
      requestPermission?: () => Promise<string>;
    };
    try {
      if (
        typeof motionAPI.requestPermission === "function" &&
        (await motionAPI.requestPermission!()) !== "granted"
      )
        throw new Error("denied");
      session.motionTracking = true;
      session.motionStatus = "Шаги засчитываются, пока приложение открыто.";
      window.addEventListener(
        "devicemotion",
        session.measureStep as OmitThisParameter<typeof session.measureStep>,
      );
      session.motionWatch = session.delay(() => {
        window.removeEventListener(
          "devicemotion",
          session.measureStep as OmitThisParameter<typeof session.measureStep>,
        );
        session.motionTracking = false;
        session.motionStatus =
          "Датчик пока не передаёт движения. Можно повторить попытку или пройти тест.";
        const control =
          session.screen.querySelector<HTMLButtonElement>("[data-motion]")!;
        if (control) {
          control.disabled = false;
          control.textContent = "Включить подсчёт шагов";
        }
        session.updateMotionNote();
      }, 4500);
    } catch {
      session.motionStatus =
        "Разреши доступ к датчику движения или пройди тест.";
      const control =
        session.screen.querySelector<HTMLButtonElement>("[data-motion]")!;
      if (control) control.disabled = false;
    }
    session.updateMotionNote();
  },
  adventureClick(
    this: GameSession,
    button: HTMLButtonElement,
    keyboard: boolean,
  ) {
    const session = this;
    if (button.hasAttribute("data-motion")) {
      void session.enableMotion(button);
      return;
    }
    if (button.hasAttribute("data-test-walk")) {
      session.addWalkSteps(walkGoal);
      return;
    }
    if (button.dataset.chestOpen) {
      session.showChestPreview(button.dataset.chestOpen);
      return;
    }
    const { digCell: cell, digRepair: currency } = button.dataset;
    const period = button.dataset.period ?? "";
    session.updateDay();
    syncProfile(session.profile);
    if (button.hasAttribute("data-claim-rewards")) {
      const reward = claimMissionRewards(
        session.profile,
        session.day,
        period.startsWith("week:"),
        period,
      );
      if (reward) session.saveProfile(session.profile);
      session.refreshAdventure();
      if (reward)
        session.showLoot(
          period.startsWith("week:") ? "Награды недели" : "Награды дня",
          reward,
          true,
        );
    } else if (button.hasAttribute("data-dig-start")) {
      if (startDig(session.profile, session.day))
        session.saveProfile(session.profile);
      session.refreshAdventure();
      if (keyboard)
        session.screen
          .querySelector<HTMLElement>("[data-dig-cell]")
          ?.focus({ preventScroll: true });
    } else if (cell != null) {
      const hit = Number(cell);
      if (digCell(session.profile, hit)) session.saveProfile(session.profile);
      session.refreshAdventure(hit, keyboard);
    } else if (currency) {
      const repaired = repairDig(
        session.profile,
        currency as "stars" | "crystals",
      );
      if (repaired) session.saveProfile(session.profile);
      session.refreshAdventure();
      if (repaired && keyboard)
        session.screen
          .querySelector<HTMLElement>(
            "[data-dig-down], [data-dig-cell]:not(:disabled)",
          )
          ?.focus({ preventScroll: true });
    } else if (button.hasAttribute("data-dig-down")) {
      if (descendDig(session.profile)) session.saveProfile(session.profile);
      session.refreshAdventure();
      if (keyboard)
        session.screen
          .querySelector<HTMLElement>("[data-dig-cell]")
          ?.focus({ preventScroll: true });
    } else if (button.hasAttribute("data-dig-finish")) {
      const reward = finishDig(session.profile, session.day);
      if (reward) session.saveProfile(session.profile);
      session.refreshAdventure();
      if (reward) session.showLoot("Сурикат вернулся с добычей!", reward);
    }
  },
};
export type AdventureActions = typeof adventureActions;
