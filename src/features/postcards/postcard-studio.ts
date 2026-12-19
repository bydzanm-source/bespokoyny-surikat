import { renderMarkup } from "../../shared/ui/markup";
import type { PlayerProfile, StudioPostcard } from "../../game/types";
import {
  dispatchPostcard,
  unfoldPostcard,
} from "../../rendering/rewards/postcard-delivery";
import { animateMeerkat, meerkatArt } from "../../rendering/character/meerkat";
type PostcardDraft = Pick<StudioPostcard, "theme" | "stamp" | "text"> & {
  id?: string;
  queued?: boolean;
};
type UpdateProfile = (write: (profile: PlayerProfile) => void) => void;
const themes = [
  [
    "me",
    "Утро с запасом",
    "cave_sunrise.webp",
    "#863e39",
    "Пусть сегодня найдётся одно дело, которое я сделаю в своём темпе.",
  ],
  [
    "me",
    "Свет на подоконнике",
    "cave_aurora.webp",
    "#3d476e",
    "Если день станет шумным, я оставлю себе минуту у окна.",
  ],
  [
    "me",
    "Тихая победа",
    "memory_stars.jpg",
    "#684265",
    "Я хочу запомнить, сколько мне стоил этот маленький шаг, и порадоваться ему.",
  ],
  [
    "me",
    "Плед и пауза",
    "memory_home.jpg",
    "#734753",
    "Сегодня я могу отложить незаконченные дела и укрыться пледом.",
  ],
  [
    "friend",
    "Тепло по адресу",
    "cave_entrance.webp",
    "#87472f",
    "Когда захочешь передохнуть, мысленно заходи ко мне на чай. Тебе уже поставили кружку.",
  ],
  [
    "friend",
    "Сюрприз на тропе",
    "adventure_trail.jpg",
    "#386052",
    "Я увидел кое-что смешное и сразу подумал о тебе. По-моему, это хороший повод написать.",
  ],
  [
    "friend",
    "За то, что рядом",
    "memory_paw.jpg",
    "#8b465f",
    "Спасибо, что рядом с тобой мне иногда даже объяснять ничего не нужно.",
  ],
  [
    "friend",
    "Вечер вдвоём",
    "cave_moonview.webp",
    "#494379",
    "Давай найдём вечер, когда можно долго сидеть рядом и никуда не спешить.",
  ],
  [
    "keep",
    "Фонарь на память",
    "memory_lantern.jpg",
    "#93532f",
    "Из этого дня хочется оставить себе один тёплый круг света.",
  ],
  [
    "keep",
    "Небо, которое мы видели",
    "cave_sunset.webp",
    "#834760",
    "Сохраню цвет этого неба, чтобы однажды вспомнить, где мы стояли и о чём говорили.",
  ],
  [
    "keep",
    "Привет из будущего",
    "story_postcard.jpg",
    "#6d4657",
    "Если перечитываю это через год, надеюсь, я всё ещё замечаю хорошие мелочи.",
  ],
  [
    "keep",
    "Место для маленького чуда",
    "memory_moon.jpg",
    "#404e76",
    "Здесь будет место для неожиданности, о которой захочется рассказать вечером.",
  ],
];
const groups = [
  ["me", "Для себя"],
  ["friend", "Для близких"],
  ["keep", "На память"],
];
const stamps = [
  ["✦", "Звезда"],
  ["♥", "Сердце"],
  ["☾", "Луна"],
  ["✿", "Цветок"],
];
const archiveKey = "studioPostcards";
const maxText = 160;
function stored(profile: PlayerProfile) {
  const values = profile[archiveKey];
  return Array.isArray(values)
    ? values.filter(
        (card) =>
          card &&
          typeof card.id === "string" &&
          Number.isInteger(card.theme) &&
          themes[card.theme] &&
          Number.isInteger(card.stamp) &&
          stamps[card.stamp] &&
          typeof card.text === "string",
      )
    : [];
}
function markDelivered(update: UpdateProfile, id: string) {
  update((profile) => {
    const item = stored(profile).find((card) => card.id === id);
    if (item) delete item.queued;
  });
}
function shelfCaption(entries: StudioPostcard[]) {
  const unread = entries.filter((item) => item.queued).length;
  return unread
    ? "Новых открыток · " + unread
    : entries.length
      ? "В альбоме · " + entries.length
      : "Создать открытку";
}
export function postcardShelf(profile: PlayerProfile) {
  return `<button class="postcard-album-entry secondary wide" type="button" data-go="postcard-studio">
    <img src="./assets/icons/postcard.svg" alt=""><span>Мои открытки<small>${shelfCaption(stored(profile))}</small></span><b aria-hidden="true">›</b></button>
    <div data-postcard-arrival></div>`;
}
export function mountPostcardArrival(
  host: HTMLElement,
  profile: PlayerProfile,
  update: UpdateProfile,
  onSeen?: (id: string, label: string) => void,
) {
  const item = stored(profile)
    .slice()
    .reverse()
    .find((card) => card.queued);
  if (!host || !item) return () => {};
  const [, title, art, tint] = themes[item.theme];
  renderMarkup(
    host,
    `<section class="postal-arrival" aria-label="Новая открытка">
    <article class="postal-arrival-card"><img src="./assets/${art}" alt="">
      <small class="postal-arrival-badge">✦ Новая открытка</small><strong>${title}</strong><p></p></article></section>`,
  );
  const arrival = host.firstElementChild as HTMLElement;
  arrival.querySelector("p")!.textContent = item.text;
  return unfoldPostcard(
    arrival,
    "./assets/" + art,
    tint,
    stamps[item.stamp][0],
    () => {
      markDelivered(update, item.id);
      onSeen?.(item.id, shelfCaption(stored(profile)));
    },
  );
}
function inkLines(ctx: CanvasRenderingContext2D, text: string, width: number) {
  const lines = [];
  for (const paragraph of text.split("\n")) {
    let line = "";
    for (const word of paragraph.split(/ +/)) {
      if (ctx.measureText(line ? line + " " + word : word).width <= width) {
        line = line ? line + " " + word : word;
        continue;
      }
      if (line) lines.push(line);
      line = "";
      for (const char of word) {
        if (ctx.measureText(line + char).width > width) {
          lines.push(line);
          line = "";
        }
        line += char;
      }
    }
    lines.push(line);
  }
  return lines;
}
async function exportCard(card: PostcardDraft) {
  const [, title, art, tint] = themes[card.theme];
  const photo = new Image();
  photo.src = "./assets/" + art;
  await photo.decode();
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d")!;
  const w = 1040;
  let points = 42,
    lines;
  do {
    ctx.font = points + "px Georgia, serif";
    lines = inkLines(ctx, card.text, w - 160);
    points -= 2;
  } while (lines.length > 5 && points >= 28);
  points += 2;
  const h = 748 + lines.length * (points + 14);
  canvas.width = w;
  canvas.height = h;
  const paper = ctx.createLinearGradient(0, 0, w, h);
  paper.addColorStop(0, "#fcf0d7");
  paper.addColorStop(1, "#e1ba91");
  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = tint;
  ctx.lineWidth = 7;
  ctx.strokeRect(29, 29, w - 58, h - 58);
  const x = 58,
    y = 58,
    pw = w - 116,
    ph = 480;
  const scale = Math.max(pw / photo.width, ph / photo.height);
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, pw, ph);
  ctx.clip();
  ctx.drawImage(
    photo,
    x + (pw - photo.width * scale) / 2,
    y + (ph - photo.height * scale) / 2,
    photo.width * scale,
    photo.height * scale,
  );
  ctx.restore();
  ctx.fillStyle = tint;
  ctx.font = "bold 48px Georgia, serif";
  ctx.fillText(title, 80, 623, w - 160);
  ctx.font = points + "px Georgia, serif";
  ctx.fillStyle = "#392638";
  lines.forEach((line, i) => ctx.fillText(line, 80, 687 + i * (points + 14)));
  ctx.beginPath();
  ctx.arc(w - 116, h - 89, 40, 0, Math.PI * 2);
  ctx.fillStyle = tint;
  ctx.fill();
  ctx.fillStyle = "#fff0bc";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "40px Georgia, serif";
  ctx.fillText(stamps[card.stamp][0], w - 116, h - 89);
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/png"),
  );
  if (!blob) throw new Error("Не удалось подготовить изображение.");
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "otkrytka-surikata.png";
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
export function mountPostcards(
  screen: HTMLElement,
  profile: PlayerProfile,
  back: () => void,
  openAlbum: () => void,
  update: UpdateProfile,
  fromAlbum = false,
) {
  let card: PostcardDraft = { theme: 0, stamp: 0, text: themes[0][4] },
    saved = false,
    view = 0;
  let stopPet: (() => void) | null | undefined,
    stopMail: (() => void) | null | undefined,
    stopArrival: (() => void) | null | undefined;
  renderMarkup(
    screen,
    `<section class="page postcard-studio">
    <button class="deck-back postcard-studio-back" type="button">‹ Назад</button>
    <h1>Почта пещеры</h1>
    <div class="studio-switch" role="group" aria-label="Режим мастерской">
      <button type="button" data-studio-tab="0" aria-pressed="true">Создать</button>
      <button type="button" data-studio-tab="1" aria-pressed="false">Мои открытки</button>
    </div><div class="studio-view"></div>
  </section>`,
  );
  const root = screen.firstElementChild as HTMLElement,
    host = root.querySelector<HTMLElement>(".studio-view")!;
  root.querySelector<HTMLElement>(".postcard-studio-back")!.onclick = back;
  root.querySelector<HTMLElement>(".studio-switch")!.onclick = (event) => {
    const button = (event.target as Element).closest<HTMLElement>(
      "[data-studio-tab]",
    );
    if (button) show(Number(button.dataset.studioTab));
  };
  function show(next: number) {
    view = next;
    stopPet?.();
    stopPet = null;
    stopMail?.();
    stopMail = null;
    stopArrival?.();
    stopArrival = null;
    for (const button of root.querySelectorAll<HTMLButtonElement>(
      "[data-studio-tab]",
    ))
      button.setAttribute(
        "aria-pressed",
        String(Number(button.dataset.studioTab) === view),
      );
    if (view === 0) return editor();
    const entries = stored(profile);
    renderMarkup(
      host,
      entries.length
        ? '<div data-postcard-arrival></div><div class="studio-archive"></div>'
        : '<p class="studio-empty">Здесь будут твои открытки. Выбери рисунок, напиши пару слов и поставь печать.</p>',
    );
    const labels = new Map<string, HTMLElement>();
    for (const item of entries.slice().reverse()) {
      const [, title, art] = themes[item.theme];
      const button = document.createElement("button");
      button.type = "button";
      button.className = "studio-archive-card";
      renderMarkup(
        button,
        `<img src="./assets/${art}" alt="" loading="lazy"><strong>${title}</strong>`,
      );
      const excerpt = document.createElement("small");
      excerpt.textContent = item.text;
      button.append(excerpt);
      if (item.queued) {
        const label = document.createElement("small");
        label.className = "studio-mail-new";
        label.textContent = "Новое";
        labels.set(item.id, label);
        button.append(label);
      }
      host.querySelector(".studio-archive")!.append(button);
      button.onclick = () => {
        if (item.queued) markDelivered(update, item.id);
        card = { ...item };
        saved = true;
        show(0);
        screen.scrollTop = 0;
      };
    }
    stopArrival = mountPostcardArrival(
      host.querySelector<HTMLElement>("[data-postcard-arrival]")!,
      profile,
      update,
      (id) => labels.get(id)?.remove(),
    );
  }
  function editor() {
    renderMarkup(
      host,
      `<figure class="studio-paper" aria-label="Предпросмотр открытки">
      <img class="studio-photo" alt=""><figcaption><strong></strong><p></p><span class="studio-stamp" aria-hidden="true"></span></figcaption>
    </figure>
    <button class="secondary wide studio-select-picture" type="button">Выбрать рисунок ↓</button>
    <div class="studio-controls">
      <label for="studio-message">Послание</label>
      <textarea id="studio-message" rows="3" maxlength="${maxText}" placeholder="Напиши пару тёплых строк"></textarea>
      <div class="studio-ink-tools"><button class="secondary" type="button" data-studio-preset>Подставить текст открытки</button><small class="studio-length"></small></div>
      <h2>Печать</h2><div class="studio-stamps" role="group" aria-label="Печать на открытке">${stamps.map(([glyph, name], i) => `<button type="button" data-studio-stamp="${i}" aria-label="${name}" title="${name}">${glyph}</button>`).join("")}</div>
      <div class="studio-actions">
        <button class="primary wide" type="button" data-studio-save>Запечатать и сохранить</button>
        <button class="secondary wide" type="button" data-studio-download>Скачать PNG</button>
        <button class="secondary wide" type="button" data-studio-new hidden>Создать ещё одну</button></div>
      <div class="studio-success" hidden><span class="studio-pet"></span><span class="studio-fresh-seal" aria-hidden="true"></span><div class="studio-postal-stage" hidden></div><p role="status"></p><button type="button" class="secondary wide" data-open-postcard-album>К открыткам в альбоме ›</button></div>
    </div>
    <div class="studio-themes">${groups
      .map(
        ([group, label]) =>
          `<section><h2>${label}</h2><div>${themes
            .map(([theme, title, art], i) =>
              group === theme
                ? `<button type="button" data-studio-theme="${i}"><img src="./assets/${art}" alt="" loading="lazy"><span>${title}</span></button>`
                : "",
            )
            .join("")}</div></section>`,
      )
      .join("")}</div>`,
    );
    const find = <T extends HTMLElement = HTMLElement>(selector: string) =>
      host.querySelector<T>(selector)!;
    const message = find<HTMLTextAreaElement>("textarea"),
      paper = find(".studio-paper"),
      seal = find(".studio-stamp"),
      success = find(".studio-success");
    const save = find<HTMLButtonElement>("[data-studio-save]"),
      download = find<HTMLButtonElement>("[data-studio-download]");
    message.value = card.text;
    function paint() {
      const [, title, art, tint] = themes[card.theme];
      paper.style.setProperty("--studio-ink", tint);
      const photo = find<HTMLImageElement>(".studio-photo"),
        src = "./assets/" + art;
      if (photo.getAttribute("src") !== src) photo.src = src;
      find("figcaption strong").textContent = title;
      find("figcaption p").textContent = card.text;
      seal.textContent = stamps[card.stamp][0];
      find(".studio-length").textContent = card.text.length + " / " + maxText;
      const empty = !card.text.trim();
      save.disabled = empty || saved;
      save.textContent = saved ? "✓ Сохранено" : "Запечатать и сохранить";
      download.disabled = empty;
      find("[data-studio-new]").hidden = !card.id;
      host
        .querySelectorAll<HTMLButtonElement>("[data-studio-stamp]")
        .forEach((b) =>
          b.setAttribute(
            "aria-pressed",
            String(Number(b.dataset.studioStamp) === card.stamp),
          ),
        );
      host
        .querySelectorAll<HTMLButtonElement>("[data-studio-theme]")
        .forEach((b) =>
          b.setAttribute(
            "aria-pressed",
            String(Number(b.dataset.studioTheme) === card.theme),
          ),
        );
    }
    function edit() {
      saved = false;
      success.hidden = true;
      stopPet?.();
      stopPet = null;
      stopMail?.();
      stopMail = null;
      paint();
    }
    message.oninput = () => {
      card.text = message.value;
      edit();
    };
    find("[data-studio-preset]").onclick = () => {
      card.text = message.value = themes[card.theme][4];
      edit();
    };
    find("[data-open-postcard-album]").onclick = openAlbum;
    find(".studio-select-picture").onclick = () =>
      find(".studio-themes").scrollIntoView({ block: "start" });
    find("[data-studio-new]").onclick = () => {
      card = {
        theme: card.theme,
        stamp: card.stamp,
        text: themes[card.theme][4],
      };
      saved = false;
      show(0);
      screen.scrollTop = 0;
    };
    host
      .querySelectorAll<HTMLButtonElement>("[data-studio-stamp]")
      .forEach((button) => {
        button.onclick = () => {
          card.stamp = Number(button.dataset.studioStamp);
          edit();
        };
      });
    host
      .querySelectorAll<HTMLButtonElement>("[data-studio-theme]")
      .forEach((button) => {
        button.onclick = () => {
          const id = Number(button.dataset.studioTheme);
          if (id === card.theme) return;
          if (!card.text.trim() || card.text === themes[card.theme][4])
            card.text = message.value = themes[id][4];
          card.theme = id;
          edit();
          paper.scrollIntoView({ block: "start" });
        };
      });
    save.onclick = () => {
      card.text = message.value = message.value.trim();
      card.id ??= crypto.randomUUID();
      const entry: StudioPostcard = { ...card, id: card.id };
      update((latest) => {
        const entries = stored(latest);
        const index = entries.findIndex((item) => item.id === entry.id);
        if (index < 0) entries.push({ ...entry, queued: true });
        else entries[index] = { ...entry, queued: entries[index].queued };
        latest[archiveKey] = entries;
      });
      saved = true;
      paint();
      success.hidden = false;
      const [, , art, tint] = themes[card.theme];
      const status = success.querySelector("p")!;
      const target = find("[data-open-postcard-album]");
      const stage = find(".studio-postal-stage");
      const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
      status.textContent = still
        ? "Открытка сохранена в альбоме."
        : "Сурикат запечатывает конверт…";
      renderMarkup(
        success.querySelector<HTMLElement>(".studio-pet")!,
        meerkatArt(profile.outfit, "happy", ""),
      );
      const imprint = success.querySelector<HTMLElement>(".studio-fresh-seal")!;
      imprint.style.setProperty("--studio-ink", tint);
      imprint.textContent = stamps[card.stamp][0];
      if (!still) stage.hidden = false;
      success.scrollIntoView({ block: "nearest" });
      let pet: ReturnType<typeof animateMeerkat> | undefined;
      if (!still) {
        pet = animateMeerkat(
          success.querySelector<HTMLElement>(".meerkat-rig")!,
          { mood: "happy", action: "read" },
        );
        pet.play("read", 740);
        let running = true;
        const pause = () => {
          if (running) {
            running = false;
            pet?.stop();
          }
        };
        const timeout = setTimeout(pause, 2600);
        stopPet = () => {
          clearTimeout(timeout);
          pause();
        };
      }
      stopMail = dispatchPostcard(
        stage,
        target,
        "./assets/" + art,
        tint,
        stamps[card.stamp][0],
        () => pet?.play("hop", 780),
        () => {
          status.textContent = "Письмо доставлено в альбом!";
        },
      );
    };
    download.onclick = async () => {
      download.disabled = true;
      try {
        await exportCard({ ...card, text: card.text.trim() });
      } catch {
        success.hidden = false;
        success.querySelector("p")!.textContent =
          "Изображение не загрузилось. Попробуй скачать ещё раз.";
      } finally {
        if (download.isConnected) paint();
      }
    };
    paint();
  }
  show(fromAlbum && stored(profile).length ? 1 : 0);
  return () => {
    stopPet?.();
    stopMail?.();
    stopArrival?.();
  };
}
