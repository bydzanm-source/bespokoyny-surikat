import type { PurchaseOrder } from "../../app/session/contracts";
import type {
  ItemDefinition,
  BundleDefinition,
  CurrencyId,
  CourseDefinition,
} from "../../game/types";
import { renderMarkup } from "../../shared/ui/markup";
import type { GameSession } from "../../app/session/GameSession";
import { mountDeal } from "./pushkarik-show";
import { markArrivals } from "../collection/card-arrivals";
import { revealCourse } from "../courses/course-ui";
import { cards } from "../collection/cards";
import {
  allWishes,
  availableOptions,
  bundles,
  buyBundle,
  buyMarketItem,
  buyItem,
  catalog,
  chatMemory,
  currencies,
  courses as courseCatalog,
  dailyGift,
  itemBonus,
  itemById,
  courseAvailable,
  coursePrice,
  fragmentsNeeded,
  fragmentsOf,
  marketItemBought,
  marketOffers,
  marketSeconds,
  marketWindow,
  nextEquipment,
  maskOn,
  memories,
  quantityOf,
  regularOffer,
  sprite,
  syncProfile,
  toAsset,
  unlockCourse,
  upgradeEquipment,
  wardrobeSlots,
  wishCount,
  wishesOn,
} from "../../game/player";
import { animateMeerkat, meerkatArt } from "../../rendering/character/meerkat";
import { buyChest, chestLimit, chestTypes } from "../adventure/adventure";
import {
  uiIcon,
  chestArt,
  levelShopOffer,
  prettyCount,
  rewardSparks,
} from "../adventure/adventure_ui";
interface AvailableOffer {
  chest?: (typeof chestTypes)[string];
  course?: CourseDefinition;
  item?: ItemDefinition;
  bundle?: BundleDefinition;
  title: string;
  currency: CurrencyId;
  price: number;
}

export const shopProfileActions = {
  showPurchased(
    this: GameSession,
    items: ItemDefinition[],
    bundle: BundleDefinition | null = null,
    title = "Предмет куплен!",
  ) {
    const session = this;
    const single = items[0];
    const equipped = !bundle && session.profile[single.slot] === single.id;
    session.showDialog(
      bundle ? "Набор куплен!" : title,
      `<div class="reward-burst purchased">
    <span class="reward-halo"></span><span class="reward-rays">${rewardSparks()}</span>
    <span class="purchase-trophy ${bundle ? "purchase-bundle" : ""}">${items.map((item) => `<span class="item-art">${session.itemArt(item.slot, item)}</span>`).join("")}</span>
    </div><p class="crafted-label"><strong>${bundle ? bundle.title : single.label}</strong><small>Уже в инвентаре</small></p>
    ${
      bundle
        ? `<button class="primary wide" type="button" data-equip-bundle="${bundle.id}">Надеть и расставить</button>`
        : equipped
          ? `<button class="primary wide" type="button" data-sheet-go="home" data-focus-slot="${single.slot}">Посмотреть в пещере</button>`
          : `<button class="primary wide" type="button" data-equip-product="${single.id}">${single.slot === "outfit" ? "Надеть" : "Установить"}</button>`
    }`,
      "Продолжить",
    );
    session.drawItemArt(session.dialog);
    session.dialog.querySelector<HTMLButtonElement>(
      ".dialog-actions button",
    )!.className = "secondary";
  },
  shopCard(this: GameSession, item: ItemDefinition, daily = false) {
    const session = this;
    const count = quantityOf(session.profile, item.id);
    const locked = session.profile.level < (item.level ?? 1);
    const sold =
      daily && marketItemBought(session.profile, session.day, item.id);
    const { currency, price } = (
      daily ? item : regularOffer(session.profile, item)
    ) as { currency: CurrencyId; price: number };
    return `<button class="shop-card ${currency}" type="button" data-product="${item.id}">
    <span class="item-art art-${item.id}">${session.itemArt(item.slot, item)}</span>
    <span class="item-copy"><small>${daily ? session.tierLabel(item.tier!) : wardrobeSlots[item.slot].type}${count ? ` · В наличии ×${count}` : ""}</small><strong>${item.label}</strong>
      ${daily ? `<small>${itemBonus(item)}</small>` : ""}</span>
    <span class="price ${sold ? "owned" : locked ? "locked" : currency}">${
      sold
        ? "✓ Куплено"
        : locked
          ? `С уровня ${item.level}`
          : `${uiIcon(currency)} ${price}
        <span class="sr-only">${currency === "stars" ? "звёзд" : "кристалликов"}</span>`
    }</span>
  </button>`;
  },
  shop(this: GameSession) {
    const session = this;
    const labels: Record<string, string> = {
      home: "В пещеру",
      profile: "В профиль",
      wardrobe: "В инвентарь",
    };
    renderMarkup(
      session.screen,
      `<section class="page shop">
    <header class="section-header">${session.back(session.shopFrom, labels[session.shopFrom])}${
      session.shopFrom === "wardrobe"
        ? ""
        : '<button class="shop-collection" type="button" data-go="wardrobe">Мои вещи ›</button>'
    }</header>
    <h1>Магазин</h1>
    <button class="shop-feature" type="button" data-product="golden" ${session.shopFilter === "stars" ? "hidden" : ""}>
      <span><small>Легендарный облик</small><strong>Хранитель<br>звёзд</strong><span class="feature-link">Рассмотреть ›</span></span>
      <img src="${sprite("golden", "happy")}" alt="">
    </button>
    <div class="shop-filters" role="group" aria-label="Валюта покупки">${session.shopFilters.map(([id, label]) => `<button type="button" data-shop-filter="${id}" aria-pressed="${id === session.shopFilter}">${label}</button>`).join("")}</div>
    <div id="shop-items"></div>
  </section>`,
    );
    session.updateShopItems();
  },
  updateShopItems(this: GameSession) {
    const session = this;
    const items = session.screen.querySelector<HTMLElement>("#shop-items")!;
    renderMarkup(
      items,
      ["stars", "crystals"]
        .filter(
          (id) => session.shopFilter === "all" || session.shopFilter === id,
        )
        .map(
          (
            id,
          ) => `<section class="catalog-section"><h2>${id === "stars" ? "Для пещеры" : "За кристаллы"}</h2>
      <div class="catalog-grid">${catalog
        .filter((item) => regularOffer(session.profile, item)?.currency === id)
        .map((item) => session.shopCard(item))
        .join("")}</div></section>`,
        )
        .join(""),
    );
    session.drawItemArt(items);
  },
  refreshShop(this: GameSession) {
    const session = this;
    const scroll = session.screen.scrollTop;
    if (session.route === "dailyshop") session.dailyShop();
    else session.shop();
    markArrivals(session.profile);
    session.screen.scrollTop = scroll;
  },
  timerText(this: GameSession, now: number) {
    const seconds = marketSeconds(now);
    return `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
  },
  giftCard(this: GameSession) {
    const session = this;
    const { item } = dailyGift(session.day);
    const claimed = Boolean(session.profile.giftDays[session.day]);
    if (claimed) session.tabs.querySelector<HTMLElement>(".shop-dot")?.remove();
    const art = session.itemArt(item.slot, item);
    return `<button class="shop-card market-gift" type="button" data-daily-gift ${claimed ? "disabled" : ""}>
    <span class="item-art">${art}<small class="market-free">Бесплатно</small></span>
    <span class="item-copy"><small>Подарок дня</small><strong>${item.label}</strong></span>
    <span class="price ${claimed ? "owned" : "stars"}">${claimed ? "✓ Получено" : "Забрать подарок"}</span></button>`;
  },
  bundleBanner(this: GameSession, bundle: BundleDefinition) {
    const session = this;
    const [outfit, gear, cushion] = bundle.items;
    const art =
      bundle.id === "pushkarik"
        ? '<canvas class="deal-stage" width="660" height="600" aria-hidden="true"></canvas>'
        : `${bundle.id === "heisenberg" ? meerkatArt(outfit.id, "calm", "") : `<img class="legendary-actor" src="${sprite(outfit.id)}" alt="">`}
      <img class="legendary-bed" src="${toAsset(gear.image!)}" alt="">
      <img class="legendary-cushion" src="${toAsset(cushion.image!)}" alt="">`;
    return `<button class="legendary-promo promo-${bundle.id}" type="button" data-bundle-details="${bundle.id}">
    <span class="legendary-copy"><small>Легендарный набор</small><strong>${bundle.title}</strong><small>${bundle.details}</small>
      <span class="legendary-price">${session.profile[bundle.flag] ? "✓ В инвентаре" : `<del>${bundle.items.reduce((sum, item) => sum + (item.price ?? 0), 0)}</del> ${uiIcon("crystals")} ${bundle.price}`}</span></span>
    ${art}</button>`;
  },
  dailyShop(this: GameSession) {
    const session = this;
    session.clean();
    const now = Date.now();
    session.shownMarketWindow = marketWindow(now);
    renderMarkup(
      session.screen,
      `<section class="page daily-shop">
    <header class="section-header">${session.back("home", "В пещеру")}<button class="shop-collection" type="button" data-go="wardrobe">Мои вещи ›</button></header>
    <div class="section-header daily-shop-title"><h1>Лавка</h1></div>
    ${levelShopOffer(session.profile)}
    <button class="crystal-placeholder" type="button" data-crystal-packs>${uiIcon("crystals")}<span><strong>Купить кристаллики</strong>
      <small>Для наборов и редких предметов</small></span><span class="crystal-soon">Скоро ›</span></button>
    ${Object.values(bundles).map(session.bundleBanner).join("")}
    <section class="daily-section"><div class="section-header"><h2>Предметы дня</h2>
      <span class="market-timer">Через <strong data-market-countdown>${session.timerText(now)}</strong></span></div>
      <p class="muted">Витрина обновляется каждые 15 минут.</p>
      <div class="catalog-grid daily-offers">${session.giftCard()}${marketOffers(
        session.shownMarketWindow!,
      )
        .map((item) => session.shopCard(item, true))
        .join("")}</div>
    </section><section class="daily-section"><h2>Сундуки</h2>
      <div class="catalog-grid chest-market">${Object.entries(chestTypes)
        .map(
          ([
            key,
            chest,
          ]) => `<button class="shop-card chest-market-card" type="button"
        data-purchase="chest" data-purchase-id="${key}"><span class="item-art">${chestArt(key)}</span>
        <span class="item-copy"><small>${chest.rarity}</small><strong>${chest.title}</strong></span>
        <span class="price crystals">${uiIcon("crystals")} ${chest.price}</span></button>`,
        )
        .join("")}</div></section>
  </section>`,
    );
    const actor = session.screen.querySelector<HTMLElement>(
      ".promo-heisenberg .meerkat-rig",
    )!;
    const chemist = animateMeerkat(actor, { rest: () => "crystal" });
    const stopDeal = mountDeal(
      session.screen.querySelector<HTMLCanvasElement>(".deal-stage")!,
    );
    session.clean = () => {
      chemist.stop();
      stopDeal();
    };
  },
  showBundle(this: GameSession, key: string) {
    const session = this;
    const bundle = bundles[key];
    if (!bundle) return;
    const bought = session.profile[bundle.flag];
    session.showDialog(
      bundle.title,
      `
    <div class="bundle-items" data-set="${key}">${bundle.items
      .map(
        (item) => `<div class="grade-3">
      <span class="inventory-art">${session.itemArt(item.slot, item)}</span><strong>${item.label}</strong><small>${session.itemGrade(item)}</small></div>`,
      )
      .join("")}</div>
    ${key === "pushkarik" ? '<div class="push-contract"><img src="./assets/push_contract.webp" alt=""><span lang="zh">合作协议</span><small>Соглашение о сотрудничестве</small></div>' : ""}
    ${
      bought
        ? `<p class="purchase-status">Набор в инвентаре</p><button class="primary wide" type="button" data-equip-bundle="${key}">Надеть и расставить</button>`
        : `<button class="primary wide" type="button" data-purchase="bundle" data-purchase-id="${key}">Купить набор за ${bundle.price} ${uiIcon("crystals")}</button>`
    }`,
      "Закрыть",
    );
    session.fittingRoom(bundle.items);
    session.dialog.querySelector<HTMLButtonElement>(
      ".dialog-actions button",
    )!.className = "secondary";
  },
  showCrystalPacks(this: GameSession) {
    const session = this;
    session.showDialog(
      "Купить кристаллики",
      `<p>Оплата за деньги появится позже.</p>
    <button class="secondary wide" type="button" data-crystal-info>Тестовое пополнение</button>`,
      "Закрыть",
    );
  },
  showProduct(this: GameSession, id: string) {
    const session = this;
    const daily = session.route === "dailyshop";
    if (daily && session.shownMarketWindow !== marketWindow()) {
      session.refreshShop();
      return;
    }
    const item = (
      daily ? marketOffers(session.shownMarketWindow!) : catalog
    ).find((entry) => entry.id === id);
    if (!item) return;
    const count = quantityOf(session.profile, id);
    const active = session.profile[item.slot] === id;
    const sold = daily && marketItemBought(session.profile, session.day, id);
    const locked = session.profile.level < (item.level ?? 1);
    const { currency, price } = (
      daily ? item : regularOffer(session.profile, item)
    ) as { currency: CurrencyId; price: number };
    const enough = session.profile[currency] >= price;
    const { label } = currencies[currency];
    const icon = uiIcon(currency);
    const bonus = itemBonus(itemById(id)!);
    renderMarkup(
      session.dialog,
      `<form method="dialog"><button class="sheet-close" aria-label="Закрыть" autofocus>×</button></form>
    <div class="item-art product-art art-${item.id}">${session.itemArt(item.slot, item)}</div>
    <p class="product-kind">${wardrobeSlots[item.slot].type} · ${session.tierLabel(itemById(id)!.tier!)}</p>
    <h2 id="dialog-title">${item.label}</h2><p>${item.description}</p>
    ${bonus ? `<p class="item-bonus">${bonus}</p>` : ""}
    ${count ? `<p class="purchase-status" role="status">В инвентаре ×${count}${active ? " · установлено" : ""}</p>` : ""}
    ${
      sold
        ? '<p class="purchase-note">Этот предмет дня уже куплен.</p>'
        : locked
          ? `<p class="purchase-note">Покупка откроется на ${item.level}-м уровне.</p>`
          : `<div class="purchase-balance"><span class="price ${currency}">${icon} ${price}</span><span>На счету · ${label.toLowerCase()} ${session.profile[currency]}</span></div>
        ${enough ? "" : `<p class="purchase-note">${currency === "stars" ? "Нужно больше звёзд." : "Нужно больше кристалликов."}</p>`}`
    }
    <div class="product-actions">
      ${locked || sold ? "" : `<button class="primary purchase-button ${currency}" type="button" data-purchase="${daily ? "market" : "item"}" data-purchase-id="${id}" ${daily ? `data-market-window="${session.shownMarketWindow}"` : ""}>${count && !daily ? "Купить ещё" : "Купить"} за ${icon} ${price}</button>`}
      ${
        count
          ? active
            ? `<button class="secondary" type="button" data-sheet-go="home" data-focus-slot="${item.slot}">Посмотреть в пещере</button>`
            : `<button class="secondary" type="button" data-equip-product="${id}">${item.slot === "outfit" ? "Надеть" : "Установить"}</button>`
          : ""
      }
      ${!daily && !locked && !enough && currency === "crystals" ? '<button class="secondary" type="button" data-crystal-info>Получить кристаллики</button>' : ""}
    </div>`,
    );
    session.stopPreview();
    session.fittingRoom([item]);
    session.drawItemArt(session.dialog);
    if (!session.dialog.open) session.dialog.showModal();
    else session.dialog.querySelector<HTMLElement>("[autofocus]")!.focus();
    session.dialog.scrollTop = 0;
  },
  purchaseOffer(
    this: GameSession,
    kind: string,
    id: string,
    period?: number,
  ): AvailableOffer | null {
    const session = this;
    if (kind === "item" || kind === "market") {
      const market = kind === "market";
      if (
        market &&
        (period !== marketWindow() ||
          marketItemBought(session.profile, session.day, id))
      )
        return null;
      const item = (market ? marketOffers(period!) : catalog).find(
        (entry) => entry.id === id,
      );
      if (!item || session.profile.level < (item.level ?? 1)) return null;
      const { price, currency } = (
        market ? item : regularOffer(session.profile, item)
      ) as { currency: CurrencyId; price: number };
      return { item, title: item.label, currency, price };
    }
    if (kind === "bundle" && Object.hasOwn(bundles, id)) {
      const bundle = bundles[id];
      return session.profile[bundle.flag]
        ? null
        : {
            bundle,
            item: bundle.items[0],
            title: bundle.title,
            currency: "crystals",
            price: bundle.price,
          };
    }
    if (kind === "chest" && Object.hasOwn(chestTypes, id)) {
      const chest = chestTypes[id];
      return {
        chest,
        title: chest.title,
        currency: "crystals",
        price: chest.price,
      };
    }
    if (kind === "course") {
      const course = courseCatalog.find((entry) => entry.id === id);
      return course &&
        !courseAvailable(session.profile, course) &&
        fragmentsOf(session.profile, course) === fragmentsNeeded
        ? { course, title: course.title, currency: "stars", price: coursePrice }
        : null;
    }
    if (kind === "equipment") {
      const next = nextEquipment(session.profile);
      return next?.item.id === id ? { ...next, title: next.item.label } : null;
    }
    return null;
  },
  setupChestQuantity(this: GameSession, order: PurchaseOrder) {
    const session = this;
    const max = chestLimit(session.profile, order.id);
    const input =
      session.dialog.querySelector<HTMLInputElement>("#chest-quantity")!;
    const [less, more] = session.dialog.querySelectorAll<HTMLButtonElement>(
      ".chest-quantity button",
    );
    const pay = session.dialog.querySelector<HTMLButtonElement>(
      "[data-confirm-purchase]",
    )!;
    const note = session.dialog.querySelector<HTMLElement>(
      ".chest-quantity-note",
    )!;
    input.max = String(Math.max(1, max));
    function update() {
      const n = input.valueAsNumber;
      const valid =
        /^[0-9]+$/.test(input.value) && Number.isSafeInteger(n) && n > 0;
      order.quantity = valid ? n : 0;
      less.disabled = !valid || n <= 1;
      more.disabled = !max || (valid && n >= max);
      pay.disabled = !valid || n > max;
      input.setAttribute("aria-invalid", String(pay.disabled));
      pay.querySelector<HTMLElement>("b")!.textContent =
        valid && Number.isSafeInteger(n * order.price)
          ? prettyCount(n * order.price)
          : "—";
      note.textContent = !max
        ? "Не хватает кристаллов"
        : !valid
          ? "Введи целое число от 1 до " + prettyCount(max)
          : n > max
            ? "Доступно для покупки · " + prettyCount(max)
            : "Останется кристаллов · " +
              prettyCount(session.profile.crystals - n * order.price);
    }
    input.addEventListener("input", update);
    input.addEventListener("click", () => input.select());
    less.onclick = () => {
      input.value = String(
        Math.max(1, Math.min(max, (order.quantity ?? 0) - 1)),
      );
      update();
    };
    more.onclick = () => {
      input.value = String((order.quantity ?? 0) + 1);
      update();
    };
    update();
  },
  requestPurchase(this: GameSession, button: HTMLButtonElement) {
    const session = this;
    const { purchase: kind, purchaseId: id } = button.dataset;
    if (!kind || !id) return;
    const period = Number(button.dataset.marketWindow);
    session.updateDay();
    syncProfile(session.profile);
    const offer = session.purchaseOffer(kind, id, period);
    if (!offer) {
      if (session.dialog.open) session.dialog.close();
      return;
    }
    const { currency, price, title, chest, course, item } = offer;
    const enough = session.profile[currency] >= price;
    session.pendingPurchase = { kind, id, period, currency, price };
    const art = chest
      ? chestArt(id)
      : course
        ? `<img src="${toAsset(course.image!)}" alt="">`
        : session.itemArt(item!.slot, item!);
    session.showDialog(
      kind === "course" ? "Открыть курс?" : "Подтвердить покупку",
      `
    <div class="checkout-preview"><div class="item-art">${art}</div><strong>${title}</strong>
      ${chest ? `<small>${chest.rarity} · звёзды, предмет и обрывки карты</small>` : ""}</div>
    ${kind === "market" ? `<p class="checkout-timer">Предложение обновится через <b data-market-quote-time>${session.timerText(Date.now())}</b></p>` : ""}
    <p class="checkout-balance">${chest ? `За шт. ${uiIcon(currency)} <strong>${price}</strong> ·` : ""} На счету ${uiIcon(currency)} <strong>${prettyCount(session.profile[currency])}</strong></p>
    ${
      chest
        ? `<div class="chest-quantity">
      <button class="secondary" type="button" aria-label="Уменьшить количество">‹</button>
      <input id="chest-quantity" aria-label="Количество сундуков" aria-describedby="quantity-note" type="number" inputmode="numeric" min="1" value="1">
      <button class="secondary" type="button" aria-label="Увеличить количество">›</button>
    </div><p class="chest-quantity-note" id="quantity-note" role="status"></p>`
        : ""
    }
    <button class="adventure-gold wide checkout-pay" type="button" data-confirm-purchase
      ${kind === "market" ? `data-market-window="${period}"` : ""} ${enough ? "" : "disabled"}>${uiIcon(currency)} <b>${prettyCount(price)}</b> <span>Оплатить</span></button>
    ${enough || chest ? "" : `<p class="purchase-note">${currency === "stars" ? "Не хватает звёзд." : "Не хватает кристаллов."}</p>`}`,
      "Отмена",
    );
    if (chest) session.setupChestQuantity(session.pendingPurchase);
    session.drawItemArt(session.dialog);
    const cancel = session.dialog.querySelector<HTMLButtonElement>(
      ".dialog-actions button",
    )!;
    cancel.className = "secondary";
    cancel.focus({ preventScroll: true });
  },
  confirmPurchase(this: GameSession) {
    const session = this;
    const pending = session.pendingPurchase;
    session.pendingPurchase = null;
    if (!pending) return;
    session.updateDay();
    syncProfile(session.profile);
    const { kind, id, period, price, currency, quantity = 1 } = pending;
    const offer = session.purchaseOffer(kind, id, period);
    if (
      !offer ||
      offer.price !== price ||
      offer.currency !== currency ||
      session.profile[currency] < price * quantity
    ) {
      session.showDialog(
        "Покупка недоступна",
        "<p>Баланс или предложение изменились.</p>",
        "Закрыть",
      );
      return;
    }
    let bought;
    switch (kind) {
      case "item":
        bought = buyItem(session.profile, id);
        break;
      case "market":
        bought = buyMarketItem(session.profile, period!, id);
        break;
      case "bundle":
        bought = buyBundle(session.profile, id);
        break;
      case "chest":
        bought = buyChest(session.profile, id, quantity);
        break;
      case "equipment":
        bought = upgradeEquipment(session.profile, id);
        break;
      case "course":
        bought = unlockCourse(session.profile, id);
        break;
    }
    if (!bought) {
      session.showDialog(
        "Покупка недоступна",
        "<p>Предложение обновилось. Открой его ещё раз.</p>",
        "Закрыть",
      );
      return;
    }
    if (kind === "course") delete session.profile.chestArrivals?.[id];
    session.saveProfile(session.profile);
    if (kind === "course") {
      const card = cards.find((c) => c.id === id)!;
      session.momentTab = "info";
      session.render();
      revealCourse(session.showDialog, session.dialog, card, 1);
      return;
    }
    if (session.route === "wardrobe") session.refreshInventory();
    else session.refreshShop();
    if (kind === "chest")
      session.showChestPreview(
        id,
        quantity > 1
          ? `Куплено сундуков · ${prettyCount(quantity)}`
          : "Сундук куплен!",
        0,
        quantity,
      );
    else if (kind === "bundle")
      session.showPurchased(offer.bundle!.items, offer.bundle!);
    else {
      if (kind === "item" || kind === "equipment")
        session.roomComment = {
          line: session.furnishingReactions[offer.item!.slot],
        };
      session.showPurchased([offer.item!]);
    }
  },
  showCrystals(this: GameSession, credited = false) {
    const session = this;
    session.showDialog(
      "Кристаллы",
      `<p class="crystal-total">${uiIcon("crystals")} ${session.profile.crystals}</p>
    ${credited ? '<p class="purchase-status" role="status">✓ Начислено 10 тестовых кристаллов</p>' : ""}
    <p>Кристаллы открывают особые облики и декор для пещеры. Сейчас доступно тестовое пополнение, без оплаты.</p>
    <button class="primary wide purchase-button crystals" type="button" data-top-up ${session.profile.crystals > Number.MAX_SAFE_INTEGER - 10 ? "disabled" : ""}>Получить 10 тестовых кристаллов</button>`,
      "Закрыть",
    );
    session.dialog
      .querySelector<HTMLElement>("[data-top-up]:not(:disabled)")
      ?.focus();
  },
  profilePage(this: GameSession) {
    const session = this;
    const outfit = availableOptions(session.profile, "outfit").find(
      (item) => item.id === session.profile.outfit,
    )!;
    const completeDays = Object.values(session.profile.days).filter(
      (mask) => (Number(mask) & allWishes) === allWishes,
    ).length;
    const today = wishCount(maskOn(session.profile, session.day));
    const dailyTotal = wishesOn(session.profile, session.day).length;
    const recent = session.profile.owned
      .slice(-3)
      .reverse()
      .map(itemById)
      .filter((item): item is ItemDefinition => Boolean(item));
    renderMarkup(
      session.screen,
      `<section class="page profile"><h1>Профиль</h1>
    <div class="profile-hero">
      <div class="profile-portrait"><img src="${sprite(session.profile.outfit)}" alt=""></div>
      <div class="profile-pet"><button class="profile-name" type="button" data-rename aria-label="Изменить имя суриката">${session.escapeHtml(session.profile.petName)} <span aria-hidden="true">${uiIcon("pencil")}</span></button>
        <p>${outfit.label}</p><small>${outfit.rarity}</small></div>
      <button class="profile-level" type="button" data-go="levels" aria-label="Уровень ${session.profile.level}, открыть награды"><span>Уровень</span><strong>${session.profile.level}</strong></button>
    </div>
    <button class="profile-chat" type="button" data-go="chat">${uiIcon("postcard")} Чат с сурикатом <span aria-hidden="true">›</span></button>
    <button class="profile-album" type="button" data-go="album">${uiIcon("album")}
      <span><strong>Альбом пещеры</strong><small>${session.profile.memoryKeys.length}/${memories.length} воспоминаний · ${Object.keys(session.profile.discoveries).length}/${session.sceneList.length} открытий</small></span><span aria-hidden="true">›</span></button>
    <button class="profile-chat" type="button" data-go="tutorial">${uiIcon("courses")} Обучение <span aria-hidden="true">›</span></button>
    <section class="profile-progress">
      <header class="section-header"><h2>Хотелки</h2></header>
      <div class="profile-metrics"><div><strong>${today} из ${dailyTotal}</strong><small>Выполнено сегодня</small></div>
        <div><strong>${completeDays}</strong><small>Дней со всеми хотелками</small></div></div>
      ${session.progressBar(today, dailyTotal)}
    </section>
    <section class="profile-collection">
      <header class="section-header"><h2>Коллекция</h2><button type="button" class="text-button" data-go="wardrobe">Мои вещи ›</button></header>
      <p class="muted">В инвентаре ${Object.keys(session.profile.inventory).length} видов предметов</p>
      ${
        recent.length
          ? `<div class="recent-items">${recent.map((item) => `<div><span class="item-art art-${item.id}">${session.itemArt(item.slot, item)}</span><small>${item.label}</small></div>`).join("")}</div>`
          : '<button class="secondary wide" type="button" data-go="shop">Заглянуть в магазин</button>'
      }
    </section>
  </section>`,
    );
    session.drawItemArt(session.screen);
  },
  chatPage(this: GameSession) {
    const session = this;
    renderMarkup(
      session.screen,
      `<section class="chat">
    <header class="chat-header">
      <span class="chat-avatar"><img src="${sprite(session.profile.outfit)}" alt=""></span>
      <button class="chat-name" type="button" data-rename aria-label="Изменить имя суриката">${session.escapeHtml(session.profile.petName)} ${uiIcon("pencil")}</button>
      <button class="secondary" type="button" data-go="${session.chatFrom}" aria-label="Закрыть чат">×</button>
    </header>
    <div class="messages" aria-live="polite"></div><div class="chat-status" role="status"></div>
    <form class="composer"><textarea aria-label="Сообщение" placeholder="Сообщение" rows="1" maxlength="2000"></textarea>
      <button class="primary" aria-label="Отправить" type="submit">${uiIcon("send")}</button></form>
  </section>`,
    );
    const form = session.screen.querySelector<HTMLElement>(".composer")!;
    const field = form.querySelector<HTMLTextAreaElement>("textarea")!;
    field.value = session.draft;
    field.addEventListener("input", () => {
      session.draft = field.value;
      session.updateChatStatus();
    });
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      if (session.waiting || !session.draft.trim()) return;
      session.profile.messages.push({ role: "user", content: session.draft });
      session.saveProfile(session.profile);
      session.draft = "";
      field.value = "";
      session.displayMessages();
      session.sendChat();
    });
    session.displayMessages();
    session.updateChatStatus();
  },
  displayMessages(this: GameSession) {
    const session = this;
    const area = session.screen.querySelector<HTMLElement>(".messages")!;
    const nodes = session.profile.messages.map(({ role, content }) => {
      const row = document.createElement("p");
      row.className = role === "user" ? "message user" : "message";
      row.textContent = content;
      return row;
    });
    if (!nodes.length) {
      const empty = document.createElement("div");
      empty.className = "empty-chat";
      const hello = maskOn(session.profile, session.day - 1)
        ? "Привет! Я тут думал про вчерашние хотелки."
        : "Привет! Если хочешь, расскажи мне про свой день.";
      const suggestion = maskOn(session.profile, session.day - 1)
        ? "Что мы сделали вчера?"
        : "Как тебе наша пещера?";
      renderMarkup(
        empty,
        `<p class="message">${hello}</p><button class="secondary" type="button" data-chat-suggestion>${suggestion}</button>`,
      );
      empty
        .querySelector<HTMLButtonElement>("button")!
        .addEventListener("click", () => {
          const field =
            session.screen.querySelector<HTMLTextAreaElement>(
              ".composer textarea",
            )!;
          field.value = session.draft = suggestion;
          field.focus();
          session.updateChatStatus();
        });
      nodes.push(empty);
    }
    renderMarkup(area, nodes.map((node) => node.outerHTML).join(""));
    requestAnimationFrame(() => {
      area.scrollTop = area.scrollHeight;
    });
  },
  updateChatStatus(this: GameSession) {
    const session = this;
    if (session.route !== "chat") return;
    const status = session.screen.querySelector<HTMLElement>(".chat-status")!;
    const send =
      session.screen.querySelector<HTMLButtonElement>(".composer button")!;
    send.disabled = session.waiting || !session.draft.trim();
    const message = session.waiting
      ? `${session.profile.petName} печатает…`
      : session.chatError;
    status.textContent = message;
    if (!session.waiting && session.profile.messages.at(-1)?.role === "user") {
      const retry = document.createElement("button");
      retry.type = "button";
      retry.textContent = "Повторить";
      retry.addEventListener("click", session.sendChat);
      status.append(retry);
    }
  },
  async sendChat(this: GameSession) {
    const session = this;
    if (session.waiting || session.profile.messages.at(-1)?.role !== "user")
      return;
    session.waiting = true;
    session.chatError = "";
    session.updateChatStatus();
    const controller = new AbortController();
    const timeout = session.delay(() => controller.abort(), 32000);
    try {
      const response = await fetch("./api/chat", {
        method: "POST",
        signal: controller.signal,
        headers: {
          "Content-Type": "application/json",
          "X-Preview-Pass": session.invite ?? "",
        },
        body: JSON.stringify({
          pet_name: session.profile.petName,
          user_name: session.profile.userName,
          memory: chatMemory(session.profile, session.day),
          messages: session.profile.messages.slice(-12),
        }),
      });
      if (response.status === 403)
        throw new Error("Открой ссылку-приглашение для доступа к чату.");
      if (response.status === 429)
        throw new Error(
          "Слишком много сообщений за минуту. Попробуй чуть позже.",
        );
      if (!response.ok) throw new Error("Ответ пока не пришёл.");
      const data = await response.json();
      if (typeof data.reply !== "string" || !data.reply.trim())
        throw new Error("Ответ пока не пришёл.");
      session.profile.messages.push({ role: "assistant", content: data.reply });
      if (typeof data.learned_name === "string" && data.learned_name.trim())
        session.profile.userName = data.learned_name;
      session.saveProfile(session.profile);
      if (session.route === "chat") session.displayMessages();
    } catch (error) {
      const message = error instanceof Error ? error.message : "";
      session.chatError =
        message?.startsWith("Открой") || message?.startsWith("Слишком")
          ? message
          : "Ответ пока не пришёл.";
    } finally {
      session.waiting = false;
      clearTimeout(timeout);
      session.updateChatStatus();
    }
  },
};
export type ShopProfileActions = typeof shopProfileActions;
