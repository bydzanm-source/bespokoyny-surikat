import type { SlotId } from "../../game/types";
import type { GameSession } from "./GameSession";
import {
  trophyId,
  unlockPracticeTrophy,
} from "../../features/album/practice-trophy";
import {
  awardPracticeMedal,
  earnedPracticeMedals,
} from "../../features/album/practice-medals";
import { deliverCraft, installCraft } from "../../rendering/rewards/craft";
import {
  latestArrival,
  focusItem,
} from "../../features/collection/card-arrivals";
import { completeExercise } from "../../features/courses/course-ui";
import { cards, collectionGroup } from "../../features/collection/cards";
import { discoveries, inRoom } from "../../content/world/discoveries";
import { sparkle } from "../../rendering/shared/effects";
import {
  availableOptions,
  bundles,
  claimDailyGift,
  dailyGift,
  equipBundle,
  equipItem,
  itemById,
  marketOffers,
  marketWindow,
  localDay,
  profileStorageKey,
  quantityOf,
  syncProfile,
  wardrobeSlots,
} from "../../game/player";
export const eventsActions = {
  handleDialogClose(this: GameSession) {
    const session = this;
    session.pendingPurchase = null;
    session.stopPreview();
  },
  handleWindowPopstate(this: GameSession) {
    const session = this;
    if (session.dialog.open) session.dialog.close();
    const wasTutorial = session.route === "tutorial";
    session.route = session.restoredRoute(history.state?.route);
    session.introStep = history.state?.introStep ?? 0;
    session.shopFrom = session.shopOrigins.includes(history.state?.shopFrom)
      ? history.state.shopFrom
      : "home";
    session.shopFilter = session.shopFilters.some(
      ([id]) => id === history.state?.shopFilter,
    )
      ? history.state.shopFilter
      : "all";
    session.chatFrom = history.state?.chatFrom === "home" ? "home" : "profile";
    session.readingId = history.state?.readingId;
    session.postcardFrom =
      history.state?.postcardFrom === "album" ? "album" : "home";
    session.group = collectionGroup(history.state?.group ?? "courses");
    session.momentTab = history.state?.momentTab ?? "";
    session.episode = history.state?.episode ?? 0;
    session.phraseIndex = history.state?.phraseIndex;
    session.activeCard =
      cards.find((card) => card.id === history.state?.cardId)! ?? cards[0];
    session.activeMask = session.currentMask();
    session.courseId = history.state?.courseId;
    session.render();
    if (session.route === "card" && history.state?.cardScroll != null)
      session.screen.scrollTop = history.state.cardScroll;
    if (wasTutorial && session.route === "profile")
      session.screen
        .querySelector<HTMLElement>('[data-go="tutorial"]')
        ?.focus({ preventScroll: true });
    if (
      session.route === "missions" &&
      session.miraclePending &&
      !session.dialog.open
    )
      session.showMiracle();
  },
  handleScreenKeydown(this: GameSession, event: KeyboardEvent) {
    const session = this;
    if (session.route === "card" && event.key === "Escape") session.foldCard();
  },
  handleAppClick(this: GameSession, event: MouseEvent) {
    const session = this;
    const target = event.target;
    if (!(target instanceof Element)) return;
    const button = target.closest<HTMLButtonElement>("button")!;
    if (
      session.route === "card" &&
      !button &&
      !target.closest<HTMLElement>(".card-tools,.card-guide")!
    )
      return session.foldCard();
    if (!button || button.disabled) return;
    if (button.hasAttribute("data-practice-trophy"))
      return session.showPracticeTrophy();
    if (button.dataset.claimPracticeMedal) {
      const card = cards.find(
        (item) => item.id === button.dataset.claimPracticeMedal,
      )!;
      syncProfile(session.profile);
      if (!awardPracticeMedal(session.profile, card))
        return session.render(true);
      const trophy = unlockPracticeTrophy(
        session.profile,
        earnedPracticeMedals(session.profile, cards).length,
      );
      session.saveProfile(session.profile);
      session.render(true);
      const cabinet = session.screen.querySelector<HTMLDetailsElement>(
        ".practice-medal-album",
      )!;
      if (cabinet) cabinet.open = true;
      session.showPracticeMedal(card, true);
      if (trophy)
        session.dialog
          .querySelector<HTMLElement>("[data-medal-destination]")!
          .insertAdjacentHTML(
            "afterend",
            '<button type="button" class="primary wide" data-practice-trophy>Вручается кубок ›</button>',
          );
      return;
    }
    if (button.dataset.practiceMedal) {
      const card = cards.find(
        (item) => item.id === button.dataset.practiceMedal,
      )!;
      if (card && session.profile.practiceMedals?.[card.id])
        return session.showPracticeMedal(card);
    }
    if (button.dataset.storyAlbum != null)
      return session.openStoryChapter(Number(button.dataset.storyAlbum));
    if (button.hasAttribute("data-unlocked"))
      return session.openLevelReveal?.(true);
    if (button.hasAttribute("data-guide-back")) return session.leaveGuide();
    if (target.closest<HTMLElement>(".item-badge")!) {
      if (session.route === "wardrobe")
        return focusItem(session.screen, session.profile);
      return session.navigate("wardrobe");
    }
    if (
      button.dataset.go === "courses" ||
      button.matches('.deck-groups [data-group]:not([data-group="moments"])')
    ) {
      const next = latestArrival(session.profile, button.dataset.group ?? "");
      if (next) return session.openArrivals(next);
    }
    if (
      session.route === "card" &&
      (button.matches(".moment-card[aria-expanded]") ||
        button.dataset.go === "courses")
    )
      return session.foldCard();
    if (session.route === "card" && button.matches("[data-group]")) {
      session.route = "courses";
      session.momentTab = "";
      history.replaceState(session.routeState(), "");
    }
    if (button.dataset.confirmWild) {
      button.disabled = true;
      return session.growCard(button.dataset);
    }
    if (button.hasAttribute("data-cancel-wild")) {
      if (session.screen.querySelector<HTMLElement>(".card-guide")!)
        return session.render(true);
      session.showTools();
      return session.fitTools();
    }
    if (button.dataset.mask) return session.openMask(button.dataset.mask);
    if (button.matches(".guide-levels button")) {
      if (session.openLevelReveal && button.hasAttribute("data-earned"))
        return session.openLevelReveal(true);
      return session.previewCardLevel(button);
    }
    if (button.dataset.upgradeMask)
      return session.improveMask(Number(button.dataset.upgradeMask));
    if (button.dataset.castId)
      return session.askJoker(
        cards.find((card) => card.id === button.dataset.castId)!,
      );
    if (button.dataset.group) {
      session.group = button.dataset.group;
      if (session.route !== "courses") return session.navigate("courses");
      history.replaceState(session.routeState(), "");
      if (session.group === "moments") {
        session.screen.scrollTop = 0;
        return session.render(true);
      }
      return session.render();
    }
    if (button.dataset.openPhrase != null) {
      session.phraseIndex = Number(button.dataset.openPhrase);
      session.episode = Math.floor(session.phraseIndex / 6) + 1;
      session.practiceEntry = true;
      return session.navigate("practice");
    }
    if (button.dataset.openExercise != null) {
      session.episode = Number(button.dataset.openExercise);
      session.practiceEntry = true;
      return session.navigate("practice");
    }
    if (button.dataset.sunTask != null) {
      session.practiceEntry = Boolean(
        button.closest<HTMLElement>(".card-guide")!,
      );
      session.episode = Number(button.dataset.sunTask);
      return session.navigate("practice");
    }
    if (button.dataset.episode != null) {
      session.practiceEntry = Boolean(
        button.closest<HTMLElement>(".card-guide")!,
      );
      session.episode = Number(button.dataset.episode);
      session.navigate("practice");
      return;
    }
    if (button.dataset.momentTab) {
      const tab = button.dataset.momentTab;
      if (tab === "upgrade" && session.momentTab !== "upgrade") {
        const guideScroll = session.screen.scrollTop;
        history.replaceState({ ...history.state, cardScroll: guideScroll }, "");
        session.momentTab = "upgrade";
        history.pushState(
          { ...session.routeState(), openedUpgrade: true, guideScroll },
          "",
        );
        session.render();
      } else if (
        session.momentTab === "info" ||
        session.momentTab === "upgrade"
      ) {
        if (session.momentTab === "upgrade" && tab !== "upgrade")
          session.momentTab = "info";
        history.replaceState(
          { ...history.state, ...session.routeState(), guideTab: tab },
          "",
        );
        session.render(true);
      } else if (tab === "info") {
        const guideScroll = session.screen.scrollTop;
        session.momentTab = tab;
        history.pushState({ ...session.routeState(), guideScroll }, "");
        session.render();
      } else {
        session.momentTab = session.momentTab === tab ? "" : tab;
        history.replaceState(session.routeState(), "");
        session.showTools();
        session.fitTools();
      }
      session.screen
        .querySelector<HTMLElement>(`[data-moment-tab="${tab}"]`)
        ?.focus({ preventScroll: true });
      return;
    }
    if (button.dataset.card) {
      const tab = button.matches(".moment-card")
        ? ""
        : button.hasAttribute("data-improve")
          ? "upgrade"
          : "info";
      return session.selectCard(button.dataset.card, tab);
    }
    if (button.dataset.exercise) {
      syncProfile(session.profile);
      const bonus = completeExercise(
        session.profile,
        session.activeCard,
        Number(button.dataset.exercise),
      );
      session.saveProfile(session.profile);
      session.render(true);
      if (bonus)
        sparkle(
          session.screen.querySelector<HTMLElement>(
            `[data-finished="${button.dataset.exercise}"]`,
          )!,
          "#ffd67a",
          48,
          65,
        );
      return;
    }
    if (button.hasAttribute("data-start-card"))
      return session.startCard(Number(button.dataset.startCard));
    if (button.hasAttribute("data-upgrade"))
      return session.growCard(undefined, Number(button.dataset.upgrade));
    if (button.hasAttribute("data-wild"))
      return session.askJoker(session.activeCard);
    if (button.hasAttribute("data-enter")) {
      session.enterCave();
      return;
    }
    if (
      button.matches(
        "[data-motion],[data-test-walk],[data-chest-open],[data-period],[data-dig-start],[data-dig-cell],[data-dig-repair],[data-dig-down],[data-dig-finish]",
      )
    ) {
      session.adventureClick(button, event.detail === 0);
      return;
    }
    if (button.hasAttribute("data-hide-speech"))
      button.closest<HTMLElement>(".companion-speech")!.remove();
    if (button.hasAttribute("data-level-jump")) {
      session.jumpToLevel(true);
      return;
    }
    if (button.dataset.claimLevel) {
      session.previewLevel(Number(button.dataset.claimLevel));
      return;
    }
    if (button.hasAttribute("data-equipment-inventory")) {
      session.navigate("wardrobe");
      session.screen
        .querySelector<HTMLElement>('[data-inventory-group="equipment"]')
        ?.scrollIntoView({ block: "nearest" });
      return;
    }
    if (button.dataset.purchase) {
      session.requestPurchase(button);
      return;
    }
    if (button.dataset.scene) {
      const id = button.dataset.scene;
      const scene = discoveries[id];
      if (!session.profile.discoveries[id] && !inRoom(scene, session.profile))
        session.sceneRequirement(scene);
      else if (
        session.profile.discoveries[id] &&
        matchMedia("(prefers-reduced-motion: reduce)").matches
      )
        session.showDiscovery(id);
      else if (!inRoom(scene, session.profile)) session.archivedScene(scene);
      else {
        session.replayScene = id;
        session.navigate("home");
      }
      return;
    }
    if (button.dataset.companion === "discover") return;
    if (button.dataset.companion === "rename") session.renamePet();
    else if (button.dataset.companion)
      session.navigate(button.dataset.companion);
    if (button.dataset.read) {
      session.readingId = button.dataset.read;
      if (session.route === "read") {
        history.replaceState(session.routeState(), "");
        return session.render();
      }
      session.navigate("read");
    }
    if (button.dataset.course) {
      session.courseId = button.dataset.course;
      session.navigate("course");
    }
    if (button.hasAttribute("data-hang-postcard"))
      session.mark("postcard", true);
    if (button.hasAttribute("data-celebrate")) session.celebrateAtHome = true;
    if (button.dataset.focusScene)
      session.albumFocus = button.dataset.focusScene;
    if (button.dataset.go)
      session.navigate(button.dataset.go, button.dataset.filter);
    if (button.dataset.stat) session.showStat(button.dataset.stat);
    if (button.dataset.finish) session.mark(button.dataset.finish);
    if (button.hasAttribute("data-rename")) session.renamePet();
    if (button.hasAttribute("data-crystal-info")) session.showCrystals();
    if (button.hasAttribute("data-crystal-packs")) session.showCrystalPacks();
    if (button.dataset.bundleDetails)
      session.showBundle(button.dataset.bundleDetails);
    if (button.dataset.product) session.showProduct(button.dataset.product);
    if (button.hasAttribute("data-daily-gift")) {
      if (localDay() !== session.day) {
        session.updateDay();
        return;
      }
      syncProfile(session.profile);
      if (claimDailyGift(session.profile, session.day)) {
        session.saveProfile(session.profile);
        session.refreshShop();
        session.showPurchased(
          [dailyGift(session.day).item],
          null,
          "Подарок получен!",
        );
      } else session.refreshShop();
    }
    if (button.dataset.inventoryItem)
      session.showInventoryItem(
        button.dataset.itemSlot as SlotId,
        button.dataset.inventoryItem,
      );
    if (button.hasAttribute("data-open-contract")) {
      session.resetContract();
      session.showContract();
    }
    if (button.dataset.memory) session.showMemory(button.dataset.memory);
    if (button.hasAttribute("data-reset-wishes")) session.resetWishes();
    if (
      button.dataset.shopFilter &&
      session.shopFilter !== button.dataset.shopFilter
    ) {
      session.shopFilter = button.dataset.shopFilter;
      history.replaceState(session.routeState(), "");
      for (const filter of session.screen.querySelectorAll<HTMLElement>(
        "[data-shop-filter]",
      ))
        filter.setAttribute("aria-pressed", String(filter === button));
      session.screen.querySelector<HTMLElement>(".shop-feature")!.hidden =
        session.shopFilter === "stars";
      session.updateShopItems();
    }
  },
  handleDialogClick(this: GameSession, event: MouseEvent) {
    const session = this;
    const target = event.target;
    if (!(target instanceof Element)) return;
    const button = target.closest<HTMLButtonElement>("button")!;
    if (!button || button.disabled) return;
    if (button.hasAttribute("data-practice-trophy")) {
      session.dialog.dataset.openTrophy = "";
      session.dialog.addEventListener(
        "close",
        () => {
          delete session.dialog.dataset.openTrophy;
          session.showPracticeTrophy();
        },
        { once: true },
      );
      session.dialog.close();
      return;
    }
    if (button.hasAttribute("data-place-practice-trophy")) {
      syncProfile(session.profile);
      if (!equipItem(session.profile, "shelf", trophyId)) return;
      session.focusRoomSlot = "shelf";
      session.roomComment = {
        line: "Вот наше почётное место. В кубке блестят все девять медалей!",
      };
      session.saveProfile(session.profile);
      session.dialog.close();
      return session.navigate("home");
    }
    if (button.dataset.rewardCard) {
      session.dialog.close();
      if (button.dataset.rewardCard === "wild") {
        session.group = "joker";
        if (session.route !== "courses") return session.navigate("courses");
        history.replaceState(session.routeState(), "");
        return session.render();
      }
      return session.selectCard(button.dataset.rewardCard, "upgrade");
    }
    if (button.dataset.purchase) {
      session.requestPurchase(button);
      return;
    }
    if (button.hasAttribute("data-confirm-purchase")) {
      session.confirmPurchase();
      return;
    }
    if (button.dataset.chestOpen) {
      session.showChestPreview(button.dataset.chestOpen);
      return;
    }
    if (button.dataset.openStack) {
      session.revealChest(
        button.dataset.openStack,
        0,
        Number(button.dataset.openCount),
      );
      return;
    }
    if (button.dataset.revealChest) {
      session.revealChest(
        button.dataset.revealChest,
        Number(button.dataset.revealLevel),
      );
      return;
    }
    if (button.dataset.contractSlot != null) {
      session.pickingSlot = Number(button.dataset.contractSlot);
      session.showContract(".contract-material");
    }
    if (button.dataset.material)
      session.addContractMaterial(button.dataset.material);
    if (button.hasAttribute("data-remove-material")) {
      session.contractSlots[session.pickingSlot] = null;
      session.showContract(".contract-material");
    }
    if (button.hasAttribute("data-reset-contract")) {
      session.resetContract();
      session.showContract("[data-contract-slot]");
    }
    if (button.hasAttribute("data-craft-submit")) session.finishCraft();
    if (button.dataset.takeCraft) {
      const id = button.dataset.takeCraft;
      const target = session.screen.querySelector<HTMLElement>(
        `[data-inventory-item="${id}"]`,
      )!;
      if (!target) {
        session.dialog.close();
        return;
      }
      target.scrollIntoView({ block: "center", behavior: "instant" });
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
        session.dialog.close();
        target.focus({ preventScroll: true });
        return;
      }
      const label = target.querySelector<HTMLElement>(".inventory-qty")!;
      label.textContent =
        "×" +
        Math.max(
          0,
          quantityOf(session.profile, id) -
            (session.profile.itemArrivals?.[id] || 0),
        );
      deliverCraft(session.dialog, target, session.chestChime);
    }
    if (button.dataset.useItem || button.dataset.clearItem) {
      const { useItem, clearItem } = button.dataset;
      const slot = button.dataset.itemSlot as SlotId;
      syncProfile(session.profile);
      const target = useItem || wardrobeSlots[slot].options[0].id;
      const forge = button.closest<HTMLElement>(".forge-result")!;
      if (forge) {
        const previous = session.profile[slot];
        if (!equipItem(session.profile, slot, target)) return;
        session.saveProfile(session.profile);
        forge.inert = true;
        session.roomComment = { line: session.furnishingReactions[slot] };
        session.craftInstallation = {
          slot,
          previous,
          color: getComputedStyle(forge).getPropertyValue("--glint").trim(),
          fly(point) {
            return installCraft(
              session.dialog,
              new DOMRect(point.x, point.y, 0, 0),
              session.chestChime,
            );
          },
        };
        session.navigate("home");
        return;
      }
      if (
        (useItem || session.profile[slot] === clearItem) &&
        equipItem(session.profile, slot, target)
      ) {
        if (useItem) {
          session.roomComment = { line: session.furnishingReactions[slot] };
          session.focusRoomSlot = slot;
        }
        session.saveProfile(session.profile);
      }
      session.refreshInventory();
      if (
        availableOptions(session.profile, slot).some(
          (item) => item.id === (useItem || clearItem),
        )
      )
        session.showInventoryItem(slot, (useItem || clearItem)!);
      else session.dialog.close();
    }
    if (
      button.dataset.memoryPicture &&
      equipItem(session.profile, "picture", button.dataset.memoryPicture)
    ) {
      session.saveProfile(session.profile);
      session.roomComment = {
        line:
          button.dataset.memoryPicture === "lantern"
            ? "Теперь наш фонарь всегда со мной."
            : session.furnishingReactions.picture,
      };
      session.focusRoomSlot = "picture";
      session.dialog.close();
      session.navigate("home");
    }
    if (button.dataset.sheetGo) {
      session.focusRoomSlot = button.dataset.focusSlot || "";
      if (session.focusRoomSlot)
        session.roomComment = {
          line: session.furnishingReactions[session.focusRoomSlot],
        };
      session.dialog.close();
      session.navigate(button.dataset.sheetGo);
    }
    if (button.hasAttribute("data-crystal-info")) session.showCrystals();
    if (button.hasAttribute("data-crystal-packs")) session.showCrystalPacks();
    if (button.dataset.equipBundle) {
      syncProfile(session.profile);
      if (equipBundle(session.profile, button.dataset.equipBundle)) {
        session.saveProfile(session.profile);
        session.focusRoomSlot =
          button.dataset.equipBundle === "pushkarik"
            ? "desk"
            : bundles[button.dataset.equipBundle].items[1].slot;
        session.roomComment = {
          line: (
            {
              pushkarik: "Договор подписан! Посмотрим, что на табло?",
              coach: "Куртка на мне, лопата и подушка готовы!",
              heisenberg: "Костюм на мне, кровать и подушка на месте!",
            } as Record<string, string>
          )[button.dataset.equipBundle],
        };
        session.dialog.close();
        session.navigate("home");
      }
    }
    if (
      button.hasAttribute("data-top-up") &&
      session.profile.crystals <= Number.MAX_SAFE_INTEGER - 10
    ) {
      session.profile.crystals += 10;
      session.saveProfile(session.profile);
      session.refreshShop();
      session.showCrystals(true);
    }
    if (button.dataset.equipProduct) {
      const item = itemById(button.dataset.equipProduct);
      if (!item || !equipItem(session.profile, item.slot, item.id)) return;
      session.saveProfile(session.profile);
      if (session.route === "wardrobe") {
        session.refreshInventory();
        session.showInventoryItem(item.slot, item.id);
        return;
      }
      session.refreshShop();
      if (
        session.route === "dailyshop" &&
        !marketOffers(marketWindow()).some((offer) => offer.id === item.id)
      )
        session.dialog.close();
      else session.showProduct(item.id);
    }
  },
  handleWindowStorage(this: GameSession, event: StorageEvent) {
    const session = this;
    if (event.key !== profileStorageKey || !event.newValue) return;
    syncProfile(session.profile);
    if (session.dialog.open) return;
    if (session.route === "shop") session.refreshShop();
    if (session.route === "wardrobe") session.refreshInventory();
    if (session.route === "levels") session.renderLevels(true);
    if (
      session.areas.some(([id]) => id === session.route) ||
      session.route === "card"
    )
      session.render(true);
    else if (
      session.route === "missions" ||
      session.route === "dig" ||
      session.route === "trail"
    )
      session.refreshAdventure();
  },
  handleDocumentVisibilitychange(this: GameSession) {
    const session = this;
    session.motionBaseline = undefined;
    session.motionPeak = false;
    if (document.hidden) return;
    session.updateDaySafely();
    session.updateMarket();
  },
};
export type EventsActions = typeof eventsActions;
