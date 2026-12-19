import type { ItemDefinition, SlotId } from "../../game/types";
import { renderMarkup } from "../../shared/ui/markup";
import type { GameSession } from "../../app/session/GameSession";
import { fuse } from "../../rendering/rewards/craft";
import {
  markArrivals,
  rememberItems,
  watchItems,
} from "../collection/card-arrivals";
import { collectionHeader } from "../collection/cards";
import {
  availableOptions,
  canAddMaterial,
  collectibleItems,
  craftItem,
  craftPreview,
  itemBonus,
  itemById,
  nextEquipment,
  quantityOf,
  sprite,
  syncProfile,
  toAsset,
  wardrobeSlots,
} from "../../game/player";
import { paintBurrow, paintItemPreview } from "../../rendering/cave/scene";
import { animateMeerkat, meerkatArt } from "../../rendering/character/meerkat";
import { recordCraft } from "../adventure/adventure";
import { uiIcon } from "../adventure/adventure_ui";
export const inventoryActions = {
  itemArt(this: GameSession, slot: SlotId, item: ItemDefinition) {
    const image =
      slot === "outfit"
        ? sprite(item.id)
        : item.image
          ? toAsset(item.image)
          : null;
    return image
      ? `<img src="${image}" alt="">`
      : `<canvas width="288" height="176" data-art="${item.id}" aria-hidden="true"></canvas>`;
  },
  drawItemArt(this: GameSession, container: HTMLElement) {
    for (const canvas of container.querySelectorAll<HTMLCanvasElement>(
      "[data-art]",
    ))
      paintItemPreview(canvas, canvas.dataset.art!);
  },
  wardrobe(this: GameSession, focus = false) {
    const session = this;
    const upgrade = nextEquipment(session.profile);
    const categories = Object.entries(wardrobeSlots).map(([slot, category]) => {
      const items = availableOptions(session.profile, slot as SlotId)
        .filter((item) => item.id !== "empty")
        .sort((a, b) => (b.tier ?? 0) - (a.tier ?? 0));
      if (!items.length) return "";
      return `<section class="inventory-group" data-inventory-group="${slot}">
      <header><h2>${category.title}</h2><small>${items.length}</small></header>
      ${
        slot === "equipment" && upgrade
          ? `<button type="button" class="equipment-upgrade" data-purchase="equipment" data-purchase-id="${upgrade.item.id}">
        <span><b>Улучшить снаряжение</b><small>${upgrade.item.label} · ${itemBonus(upgrade.item)}</small></span><strong>${upgrade.price} ${uiIcon("stars")}</strong></button>`
          : ""
      }
      <div class="inventory-grid">
        ${
          slot === "outfit" && !quantityOf(session.profile, "pushkarik")
            ? `<button class="inventory-cell grade-3" type="button" data-bundle-details="pushkarik">
          <span class="inventory-art">${session.itemArt(slot as SlotId, itemById("pushkarik")!)}</span>
          <strong>Пушкарик</strong><small>Легендарный · Примерить</small>
        </button>`
            : ""
        }
        ${items
          .map(
            (
              item,
            ) => `<button class="inventory-cell grade-${item.tier ?? 0}${session.profile[slot as SlotId] === item.id ? " equipped" : ""}" type="button"
        data-inventory-item="${item.id}" data-item-slot="${slot}">
        <span class="inventory-art">${session.itemArt(slot as SlotId, item)}${item.tier ? `<small class="inventory-qty">×${quantityOf(session.profile, item.id)}</small>` : ""}</span>
        <strong>${item.label}</strong><small>${session.profile[slot as SlotId] === item.id ? "Установлено" : session.itemGrade(item)}</small>
      </button>`,
          )
          .join("")}</div></section>`;
    });
    renderMarkup(
      session.screen,
      `<section class="page inventory deck">${collectionHeader("items", !session.profile.giftDays[session.day])}
    <button class="contract-launch" type="button" data-open-contract><span aria-hidden="true">${uiIcon("craft")}</span>
      <span><strong>Крафт</strong><small>Три предмета одного типа и уровня</small></span><span aria-hidden="true">›</span></button>
    <div class="inventory-groups">${categories.join("")}</div>
  </section>`,
    );
    session.drawItemArt(session.screen);
    session.clean = watchItems(
      session.screen,
      session.dialog,
      session.profile,
      focus,
      session.chestChime,
    );
  },
  refreshInventory(this: GameSession) {
    const session = this;
    const scroll = session.screen.scrollTop;
    session.clean();
    session.wardrobe();
    markArrivals(session.profile);
    session.screen.scrollTop = scroll;
  },
  fittingRoom(this: GameSession, items: ItemDefinition[]) {
    const session = this;
    if (items.every((item) => session.profile[item.slot] === item.id)) return;
    const slot = items.length > 1 ? "bundle" : items[0].slot;
    // Crop the same painted room on both sides so even small shelf items line up.
    const [x, y, width] = {
      outfit: [368, 325, 850],
      bundle: [0, 130, 1500],
      bed: [0, 465, 870],
      window: [424, 236, 650],
      rug: [350, 515, 870],
      shelf: [155, 188, 395],
      charm: [803, 166, 434],
      clock: [245, 180, 455],
      desk: [972, 322, 528],
      equipment: [1050, 566, 450],
      cushion: [733, 571, 413],
      plant: [296, 525, 427],
      picture: [984, 230, 483],
    }[slot];
    const preview = document.createElement("div");
    preview.className = "fitting";
    renderMarkup(
      preview,
      `<div class="fitting-view"></div>
    <div class="compare" role="group" aria-label="Сравнить в пещере">
      <button type="button" aria-pressed="false">Сейчас</button>
      <button type="button" aria-pressed="true">Примерка</button>
    </div>`,
    );
    const art = session.dialog.querySelector<HTMLElement>(".product-art")!;
    if (art) art.replaceWith(preview);
    else
      session.dialog
        .querySelector<HTMLElement>(".bundle-items")!
        .before(preview);
    const view = preview.firstElementChild as HTMLElement;
    const buttons = preview.querySelectorAll<HTMLButtonElement>("button");
    const candidate = { ...session.profile };
    for (const item of items) candidate[item.slot] = item.id;
    const room = document.createElement("canvas");
    room.width = 1500;
    room.height = 1000;
    async function display(after: boolean) {
      buttons.forEach((button, i) =>
        button.setAttribute("aria-pressed", String(i === Number(after))),
      );
      const state = after ? candidate : session.profile;
      const frame = document.createElement("canvas");
      frame.width = 720;
      frame.height = 400;
      frame.setAttribute("aria-hidden", "true");
      await paintBurrow(room, state);
      if (
        !view.isConnected ||
        !session.dialog.open ||
        buttons[Number(after)].getAttribute("aria-pressed") !== "true"
      )
        return;
      session.stopPreview();
      view.replaceChildren(frame);
      frame
        .getContext("2d")!
        .drawImage(room, x, y, width, (width * 5) / 9, 0, 0, 720, 400);
      if (slot === "outfit" || slot === "bundle") {
        view.classList.toggle("whole-room", slot === "bundle");
        view.insertAdjacentHTML("beforeend", meerkatArt(state.outfit));
        session.previewActor = animateMeerkat(
          view.querySelector<HTMLElement>(".meerkat-rig")!,
          { action: "perk" },
        );
        if (state.outfit === "heisenberg")
          session.previewActor.play("crystal", 3250);
      }
    }
    buttons.forEach(
      (button, i) =>
        (button.onclick = () => {
          if (button.getAttribute("aria-pressed") !== "true")
            display(Boolean(i));
        }),
    );
    display(true);
  },
  showInventoryItem(this: GameSession, slot: SlotId, id: string) {
    const session = this;
    const item = availableOptions(session.profile, slot as SlotId).find(
      (entry) => entry.id === id,
    );
    if (!item) return;
    const active = session.profile[slot as SlotId] === id;
    const attributes = `data-item-slot="${slot}" data-use-item="${id}"`;
    session.showDialog(
      item.label,
      `<div class="item-art product-art grade-${item.tier ?? 0}">${session.itemArt(slot as SlotId, item)}</div>
    <p class="product-kind">${wardrobeSlots[slot].title} · ${session.itemGrade(item)}${item.tier ? ` · ×${quantityOf(session.profile, id)}` : ""}</p>
    ${item.description ? `<p>${item.description}</p>` : ""}
    ${item.tier && itemBonus(item) ? `<p class="item-bonus">${itemBonus(item)}</p>` : ""}
    <div class="product-actions">${
      active
        ? `<span class="purchase-status">Установлено</span><button class="secondary" type="button" data-sheet-go="home" data-focus-slot="${slot}">Посмотреть в пещере</button>
        ${id !== wardrobeSlots[slot].options[0].id ? `<button class="secondary" type="button" data-item-slot="${slot}" data-clear-item="${id}">Снять</button>` : ""}`
        : `<button class="primary" type="button" ${attributes}>Использовать</button>`
    }</div>`,
      "Закрыть",
    );
    session.dialog.scrollTop = 0;
    session.fittingRoom([{ ...item, slot, id }]);
    if (!active)
      session.dialog.querySelector<HTMLButtonElement>(
        ".dialog-actions button",
      )!.className = "secondary";
    session.drawItemArt(session.dialog);
  },
  showContract(this: GameSession, focus?: string) {
    const session = this;
    const used = session.contractSlots.filter(Boolean);
    const otherSlots = session.contractSlots.filter(
      (id, index) => id && index !== session.pickingSlot,
    );
    const first = itemById(otherSlots[0]);
    const candidates =
      session.pickingSlot < 0
        ? []
        : collectibleItems.filter((item) =>
            canAddMaterial(session.profile, otherSlots, item.id),
          );
    const results = craftPreview(session.profile, session.contractSlots);
    const result = results[0];
    const activeMaterial =
      result &&
      used.find(
        (id) =>
          session.profile[result.slot] === id &&
          quantityOf(session.profile, id) ===
            used.filter((entry) => entry === id).length,
      );
    const scroll = session.dialog.scrollTop;
    renderMarkup(
      session.dialog,
      `<div class="contract-panel">
    <form method="dialog"><button class="sheet-close" aria-label="Закрыть" autofocus>×</button></form>
    <h2 id="dialog-title">Контракт</h2><p>Три предмета одного типа и уровня дадут случайную вещь этого типа на уровень выше.</p>
    <div class="contract-slots" role="group" aria-label="Материалы">${session.contractSlots
      .map((id, index) => {
        const item = itemById(id);
        return `<button type="button" class="contract-slot ${item ? "grade-" + item.tier : ""}" data-contract-slot="${index}"
        aria-pressed="${index === session.pickingSlot}" aria-label="Ячейка ${index + 1}${item ? ` · ${item.label}` : " · добавить предмет"}">
        ${item ? `${session.itemArt(item.slot, item)}<strong>${item.label}</strong>` : '<span aria-hidden="true">+</span>'}</button>`;
      })
      .join("")}</div>
    <span class="contract-arrow" aria-hidden="true">↓</span>
    <div class="contract-output ${result ? `grade-${result.tier} contract-ready` : ""}" aria-live="polite">
      ${
        result
          ? `<div class="contract-results"><strong>${session.tierLabel(result.tier!)} · ${results.length === 1 ? "Результат" : `Один из ${results.length} вариантов`}</strong>
        <div class="contract-result-grid">${results.map((item) => `<div>${session.itemArt(item.slot, item)}<small>${item.label}</small></div>`).join("")}</div></div>`
          : "<span aria-hidden='true'>✧</span><small>Результат появится после выбора трёх предметов</small>"
      }
    </div>
    ${activeMaterial ? `<p class="contract-warning">«${itemById(activeMaterial)!.label}» снимется: в контракт уйдёт последняя копия.</p>` : ""}
    ${
      session.pickingSlot >= 0
        ? `<section class="contract-picker">
      <div class="section-header"><h3>${first ? `${wardrobeSlots[first.slot].type} · ${session.tierLabel(first.tier!)}` : "Предметы для контракта"}</h3>
        ${session.contractSlots[session.pickingSlot] ? '<button class="text-button" type="button" data-remove-material>Убрать</button>' : ""}</div>
      ${
        candidates.length
          ? `<div class="contract-candidates">${candidates
              .map(
                (
                  item,
                ) => `<button class="contract-material" type="button" data-material="${item.id}">${session.itemArt(item.slot, item)}
          <span><strong>${item.label}</strong><small>${session.tierLabel(item.tier!)} · доступно ${quantityOf(session.profile, item.id) - otherSlots.filter((id) => id === item.id).length}</small></span><span aria-hidden="true">+</span></button>`,
              )
              .join("")}</div>`
          : '<p class="muted">Подходящих копий пока нет.</p>'
      }
    </section>`
        : ""
    }
    <div class="contract-actions">
      <button class="primary wide" type="button" data-craft-submit ${result ? "" : "disabled"}>Создать предмет</button>
      ${used.length ? '<button class="secondary wide" type="button" data-reset-contract>Очистить ячейки</button>' : ""}
    </div></div>`,
    );
    if (!session.dialog.open) session.dialog.showModal();
    session.dialog.scrollTop = scroll;
    session.drawItemArt(session.dialog);
    if (focus)
      session.dialog
        .querySelector<HTMLElement>(focus)
        ?.focus({ preventScroll: true });
  },
  resetContract(this: GameSession) {
    const session = this;
    session.contractSlots = [null, null, null];
    session.pickingSlot = 0;
  },
  addContractMaterial(this: GameSession, id: string) {
    const session = this;
    if (
      session.pickingSlot < 0 ||
      !canAddMaterial(
        session.profile,
        session.contractSlots.filter(
          (value, index) => value && index !== session.pickingSlot,
        ),
        id,
      )
    )
      return;
    session.contractSlots[session.pickingSlot] = id;
    session.pickingSlot = session.contractSlots.indexOf(null);
    session.showContract(
      session.pickingSlot < 0
        ? "[data-craft-submit]"
        : `[data-contract-slot="${session.pickingSlot}"]`,
    );
  },
  finishCraft(this: GameSession) {
    const session = this;
    syncProfile(session.profile);
    const item = craftItem(session.profile, session.contractSlots);
    if (item && session.profile.itemArrivals) {
      for (const id of session.contractSlots as string[]) {
        if (!quantityOf(session.profile, id))
          delete session.profile.itemArrivals[id];
        else if (session.profile.itemArrivals[id])
          session.profile.itemArrivals[id] = Math.min(
            session.profile.itemArrivals[id],
            quantityOf(session.profile, id),
          );
      }
    }
    session.resetContract();
    if (!item) {
      session.showContract();
      return;
    }
    rememberItems(session.profile, { item });
    recordCraft(session.profile, session.day);
    session.saveProfile(session.profile);
    session.refreshInventory();
    fuse(
      session.dialog,
      item,
      session.itemArt(item.slot, item),
      itemBonus(item),
      session.chestChime,
    );
    session.drawItemArt(session.dialog);
  },
};
export type InventoryActions = typeof inventoryActions;
