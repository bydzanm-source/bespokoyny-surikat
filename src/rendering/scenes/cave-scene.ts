// @ts-nocheck - скопированный код из outputs/play/scene.js, будет рефакториться на этапе 6
import { sparkle } from "./effects";
import { discoveries, groups, inRoom, sceneRoom } from "./discoveries";
import { caveLight, drawDiscovery } from "./cave-light";
import { itemById, toAsset } from "./game";
import { meerkatArt, mountMeerkat, stepLength } from "./meerkat";

const imageCache = new Map();
function loadArt(file) {
  if (!imageCache.has(file)) {
    imageCache.set(file, new Promise((resolve) => {
      const art = new Image();
      art.onload = () => resolve(art);
      art.onerror = () => resolve(null);
      art.src = toAsset(file);
    }));
  }
  return imageCache.get(file);
}

function fill(ctx, color, x, y, w, h) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}
function gradient(ctx, y1, y2, colors) {
  const result = ctx.createLinearGradient(0, y1, 0, y2);
  colors.forEach((color, index) => result.addColorStop(index / (colors.length - 1), color));
  return result;
}
function rounded(ctx, color, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}
function oval(ctx, color, x, y, w, h, stroke = false) {
  ctx.beginPath();
  ctx.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
  if (stroke) {
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.4;
    ctx.stroke();
  } else {
    ctx.fillStyle = color;
    ctx.fill();
  }
}
function line(ctx, color, width, x, y, toX, toY) {
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(toX, toY);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  ctx.stroke();
}
function path(ctx, color, draw) {
  ctx.beginPath();
  draw(ctx);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}
function star(ctx, x, y, r, color = "#ffedc5") {
  path(ctx, color, (p) => {
    p.moveTo(x, y - r);
    p.lineTo(x + r * .23, y - r * .23);
    p.lineTo(x + r, y);
    p.lineTo(x + r * .23, y + r * .23);
    p.lineTo(x, y + r);
    p.lineTo(x - r * .23, y + r * .23);
    p.lineTo(x - r, y);
    p.lineTo(x - r * .23, y - r * .23);
  });
}
function fitted(ctx, art, x, y, w, h, bottom = false) {
  if (!art) return;
  const scale = Math.min(w / art.naturalWidth, h / art.naturalHeight);
  const drawWidth = art.naturalWidth * scale, drawHeight = art.naturalHeight * scale;
  ctx.drawImage(art, x + (w - drawWidth) / 2, y + (bottom ? h - drawHeight : (h - drawHeight) / 2), drawWidth, drawHeight);
}
function windowArt(ctx, x = 326, y = 57, scale = 1, view = null, style = "sunrise") {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  rounded(ctx, "#73568246", 8, 9, 168, 173, 16);
  rounded(ctx, "#f3d9df", 0, 0, 168, 173, 16);
  const night = style === "moonwindow";
  const sunset = style === "sunset";
  const sky = night ? ["#252857", "#67578f", "#9586b1"] : sunset ? ["#9b77bb", "#e2a1ad", "#fac68b"] : ["#b0bce3", "#ffd9b3", "#ffe7c6"];
  rounded(ctx, gradient(ctx, 10, 162, sky), 10, 11, 148, 152, 10);
  oval(ctx, night ? "#e1dcff50" : "#ffd99b65", 91, 33, 62, 62);
  oval(ctx, night ? "#f4e8ff" : "#ffe8b5", 100, 42, 44, 44);
  if (night) {
    star(ctx, 40, 32, 5, "#ffedc5");
    star(ctx, 72, 48, 3, "#ffedc5");
    star(ctx, 140, 105, 4, "#ffedc5");
  }
  oval(ctx, "#fee9db", 22, 61, 39, 10);
  oval(ctx, "#fee9db", 37, 57, 19, 12);
  path(ctx, night ? "#393c68" : sunset ? "#876185" : "#bda7c7", (p) => {
    p.moveTo(10, 126);
    p.quadraticCurveTo(39, 96, 84, 133);
    p.quadraticCurveTo(120, 98, 158, 125);
    p.lineTo(158, 149); p.quadraticCurveTo(158, 162, 146, 162);
    p.lineTo(21, 162); p.quadraticCurveTo(10, 162, 10, 149);
  });
  if (view) {
    ctx.save();
    rounded(ctx, "#232045", 10, 11, 148, 152, 10);
    ctx.clip();
    ctx.drawImage(view, 8, 11, 152, 152);
    ctx.restore();
  }
  line(ctx, "#f3d9df", 5, 84, 11, 84, 162);
  line(ctx, "#f3d9df", 5, 10, 89, 158, 89);
  rounded(ctx, "#f4dddb", -12, 161, 192, 11, 5);
  line(ctx, "#8a6389", 4, -22, -3, 191, -3);
  for (const left of [true, false]) {
    ctx.save();
    ctx.translate(left ? -14 : 182, 0);
    ctx.scale(left ? 1 : -1, 1);
    path(ctx, gradient(ctx, 0, 188, ["#946f9b", "#bb88ac", "#8d698e"]), (p) => {
      p.moveTo(-3, -1); p.lineTo(33, -1);
      p.bezierCurveTo(35, 50, 26, 92, 12, 121);
      p.quadraticCurveTo(16, 159, 31, 182);
      p.quadraticCurveTo(3, 193, -13, 180); p.quadraticCurveTo(-8, 101, -3, -1);
    });
    line(ctx, "#e8c08e", 2.8, -5, 121, 12, 121);
    ctx.restore();
  }
  ctx.restore();
}
function bedArt(ctx, style) {
  const peach = style === "peach";
  const canopy = style === "cherry" || style === "starbed";
  const starlit = style === "starbed";
  const wood = canopy ? "#ab765b" : peach ? "#ae663f" : "#8d6082";
  const feet = canopy ? "#744c60" : peach ? "#864e36" : "#724e73";
  if (canopy) {
    const fabric = starlit ? ["#6b5998", "#423563"] : ["#c77b91", "#944d6a"];
    line(ctx, wood, 6, 52, 220, 52, 347);
    line(ctx, wood, 6, 258, 220, 258, 347);
    path(ctx, gradient(ctx, 210, 265, fabric), (p) => {
      p.moveTo(45, 225); p.quadraticCurveTo(155, 188, 265, 225);
      p.lineTo(266, 250); p.quadraticCurveTo(155, 231, 45, 250);
    });
    line(ctx, "#f6d398", 2, 66, 239, 244, 239);
    for (const x of [80, 155, 230]) star(ctx, x, 229, starlit ? 7 : 4, "#f9dfae");
  }
  rounded(ctx, wood, 47, 235, 46, 122, 18);
  rounded(ctx, peach ? "#df9765" : "#ba88a4", 56, 242, 31, 91, 12);
  rounded(ctx, feet, 58, 332, 14, 34, 6);
  rounded(ctx, feet, 238, 331, 15, 35, 6);
  rounded(ctx, wood, 63, 319, 199, 32, 13);
  rounded(ctx, "#f4dad7", 65, 294, 192, 40, 16);
  rounded(ctx, peach ? "#fff1d6" : "#d9c3df", 73, 281, 73, 31, 14);
  const quilt = starlit ? ["#9682d1", "#534574"] : canopy ? ["#eb9eb3", "#b46482"] : peach ? ["#ffc393", "#d97563"] : ["#b994c8", "#8d68a5"];
  rounded(ctx, gradient(ctx, 298, 345, quilt), 133, 298, 130, 47, 12);
  for (let i = 0; i < 5; i++) line(ctx, "#e6c9eb7a", 1.5, 150 + i * 23, 304, 151 + i * 23, 338);
  if (starlit) {
    star(ctx, 168, 317, 8);
    star(ctx, 206, 328, 5);
    star(ctx, 234, 312, 7);
  }
}
function lampArt(ctx) {
  oval(ctx, "#9d6c87", 723, 261, 49, 8);
  line(ctx, "#946376", 4, 747, 219, 747, 263);
  path(ctx, gradient(ctx, 200, 233, ["#ebd0b1", "#ffe7c0"]), (p) => {
    p.moveTo(735, 200); p.lineTo(760, 200); p.lineTo(774, 230); p.quadraticCurveTo(747, 237, 721, 230);
  });
}
function plantArt(ctx) {
  line(ctx, "#556e47", 4, 745, 207, 745, 251);
  line(ctx, "#556e47", 3, 734, 219, 745, 231);
  line(ctx, "#556e47", 3, 758, 215, 745, 228);
  oval(ctx, "#5c926a", 720, 211, 23, 12);
  oval(ctx, "#74a879", 750, 207, 22, 13);
  oval(ctx, "#498564", 733, 192, 21, 20);
  oval(ctx, "#9ac88b", 736, 194, 13, 10);
  oval(ctx, "#8bb582", 725, 225, 22, 12);
  oval(ctx, "#598e67", 747, 225, 21, 12);
  path(ctx, gradient(ctx, 239, 266, ["#e6a16f", "#ad5546"]), (p) => {
    p.moveTo(721, 241); p.lineTo(771, 241); p.lineTo(763, 263);
    p.quadraticCurveTo(746, 273, 729, 263);
  });
  rounded(ctx, "#efb083", 719, 237, 54, 7, 3);
}
function telescopeArt(ctx) {
  rounded(ctx, "#8e6781", 719, 262, 53, 7, 3);
  line(ctx, "#986647", 4, 744, 230, 730, 264);
  line(ctx, "#986647", 4, 744, 230, 760, 264);
  line(ctx, "#b88a60", 4, 744, 230, 746, 265);
  ctx.save();
  ctx.translate(744, 229);
  ctx.rotate(-.45);
  rounded(ctx, "#663a5f", -30, -7, 62, 14, 6);
  rounded(ctx, "#dca669", -21, -7, 44, 14, 4);
  rounded(ctx, "#f6d290", 17, -10, 20, 20, 4);
  rounded(ctx, "#6e84ae", 33, -7, 7, 14, 3);
  ctx.restore();
}
function rugArt(ctx, style) {
  const rose = style === "rose";
  const fern = style === "fern";
  const stars = style === "starmap";
  const colors = fern ? ["#466656", "#769b81", "#e8e0b5"]
    : stars ? ["#40385e", "#5e557f", "#fbe2a3"] : rose ? ["#94445d", "#c66d8a", "#ffe0c3"] : ["#74577e", "#b486ae", "#e5bed3"];
  oval(ctx, "#77547160", 190, 391, 468, 69);
  oval(ctx, colors[0], 190, 384, 468, 69);
  oval(ctx, colors[1], 198, 390, 452, 56);
  oval(ctx, colors[2], 213, 396, 423, 44, true);
  for (let i = 0; i < 9; i++) {
    const x = 258 + i * 41;
    if (rose && i % 2 === 0) {
      oval(ctx, "#ffdcbd", x - 7, 415, 14, 6);
      oval(ctx, "#ffdcbd", x - 3, 411, 6, 14);
      oval(ctx, "#f4aa77", x - 2, 416, 4, 4);
    } else if (fern) {
      oval(ctx, colors[2], x - 8, 410, 16, 6);
      oval(ctx, colors[2], x + 3, 419, 14, 6);
    } else {
      const y = stars && i % 2 ? 409 : 422;
      if (stars && i) line(ctx, "#e5c99c8a", 1, x - 41, i % 2 ? 422 : 409, x, y);
      star(ctx, x, stars ? y : 418, i % 2 ? 3 : 5, colors[2]);
    }
  }
}
function pictureArt(ctx, picture, lunar = false) {
  rounded(ctx, "#936b914d", 640, 109, 120, 119, 7);
  rounded(ctx, "#926d88", 636, 103, 120, 119, 6);
  rounded(ctx, "#f1d9d7", 642, 109, 108, 107, 3);
  if (!lunar) {
    fitted(ctx, picture, 647, 114, 98, 97);
    return;
  }
  rounded(ctx, gradient(ctx, 114, 211, ["#42336b", "#af81bf"]), 647, 114, 98, 97, 2);
  path(ctx, "#ffdfa0", (p) => {
    p.moveTo(702, 130); p.bezierCurveTo(680, 131, 665, 154, 680, 176);
    p.bezierCurveTo(694, 195, 719, 187, 725, 172);
    p.bezierCurveTo(702, 180, 688, 151, 702, 130);
  });
  star(ctx, 722, 143, 8); star(ctx, 665, 143, 4); star(ctx, 716, 198, 4);
  star(ctx, 671, 192, 6); star(ctx, 709, 157, 3);
}

function frameItem(ctx, x, y, width, height, stretch = 1) {
  const { width: canvasWidth, height: canvasHeight } = ctx.canvas;
  const scale = Math.min((canvasWidth - 34) / width, (canvasHeight - 28) / (height * stretch));
  ctx.translate((canvasWidth - width * scale) / 2, (canvasHeight - height * scale * stretch) / 2);
  ctx.scale(scale, scale * stretch);
  ctx.translate(-x, -y);
}
export function paintItemPreview(canvas, id) {
  const ctx = canvas.getContext("2d");
  switch (id) {
    case "cherry": case "starbed":
      frameItem(ctx, 45, 205, 222, 161);
      bedArt(ctx, id); break;
    case "peach": case "classic":
      frameItem(ctx, 47, 235, 216, 131);
      bedArt(ctx, id); break;
    case "rose": case "stars": case "fern": case "starmap":
      frameItem(ctx, 190, 384, 468, 76, 1.65);
      rugArt(ctx, id); break;
    case "jade": case "lamp":
      frameItem(ctx, 719, 191, 55, 79);
      if (id === "jade") plantArt(ctx);
      else lampArt(ctx);
      break;
    case "telescope":
      frameItem(ctx, 715, 195, 68, 76);
      telescopeArt(ctx); break;
    case "nebula":
      frameItem(ctx, 636, 103, 124, 125);
      pictureArt(ctx, null, true); break;
    case "sunrise": case "sunset": case "moonwindow":
      windowArt(ctx, 82, 21, .73, null, id); break;
  }
}

const bedFeet = {
  classic: [[.06, .66], [.54, .99], [.97, .83]],
  mint: [[.95, .66], [.48, .99], [.04, .83]],
  peach: [[.05, .75], [.54, .99], [.97, .82]],
  labbed: [[.05, .69], [.50, .99], [.98, .83]],
  cherry: [[.04, .86], [.53, .99], [.97, .86]],
  starbed: [[.05, .86], [.55, .99], [.97, .86]],
  willowbed: [[.11, .74], [.52, .94], [.87, .84]],
  velvetbed: [[.10, .87], [.23, .96], [.89, .89]],
  royalbed: [[.18, .82], [.42, .94], [.88, .87]]
};

function floorShadow(ctx, x, y, width, height, opacity) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(width / 2, height / 2);
  const shade = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
  shade.addColorStop(0, `rgba(28, 15, 9, ${opacity})`);
  shade.addColorStop(1, "transparent");
  oval(ctx, shade, -1, -1, 2, 2);
  ctx.restore();
}

function placeBed(ctx, bed, id) {
  if (!bed) return;
  const feet = bedFeet[id] ?? bedFeet.classic;
  const scale = Math.min(223 / bed.naturalWidth, 149 / bed.naturalHeight);
  const width = bed.naturalWidth * scale;
  const height = bed.naturalHeight * scale;
  const x = 191 - width / 2;
  // The rear foot sits just beyond the wall line. The other feet advance into the room.
  const y = 376 - feet[0][1] * height;
  floorShadow(ctx, 191, y + height * .91, width * 1.10, 49, .58);
  for (const [footX, footY] of feet) {
    floorShadow(ctx, x + width * footX, y + height * footY, 38, 12, .79);
  }
  ctx.drawImage(bed, x, y, width, height);
}

export async function paintBurrow(canvas, profile, pieces) {
  const pictureFile = { postcard: "story_postcard.jpg", lantern: "memory_lantern.jpg" }[profile.picture]
    || itemById(profile.picture)?.image
    || `decor_${profile.picture}.jpg`;
  const [backdrop, table, shelves, picture, bed, rug, view, ornament, shelf, charm, cushion, plant, clock, equipment] = await Promise.all([
    loadArt("cave_panorama.webp"), loadArt("cave_desk.webp"), loadArt("cave_shelves.webp"),
    loadArt(pictureFile),
    ...["bed", "rug", "window", "desk", "shelf", "charm", "cushion", "plant", "clock"].map((slot) => {
      const defaults = { bed: "cave_bed.webp", rug: "cave_rug.webp", desk: "cave_lamp.webp" };
      const file = itemById(profile[slot])?.image ?? defaults[slot];
      return file ? loadArt(file) : null;
    }),
    loadArt(itemById(profile.equipment)?.image ?? "gear_basic.png")
  ]);
  if (pieces) for (const [slot, image] of Object.entries(pieces)) {
    image.remove();
    delete pieces[slot];
  }
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.save();
  ctx.scale(canvas.width / 850, canvas.height / 500);
  if (backdrop) ctx.drawImage(backdrop, 0, 0, 850, 500);
  else fill(ctx, gradient(ctx, 0, 500, ["#33251e", "#aa7d53", "#4d3427"]), 0, 0, 850, 500);
  if (view) {
    ctx.save();
    // Fill the glass panes while leaving the painted wooden mullions and stone frame intact.
    const glass = new Path2D("M352 195C354 169 383 144 420 140L420 195ZM431 140C461 142 492 169 493 195L431 195ZM352 203H420V291H352ZM431 203H493V291H431Z");
    ctx.clip(glass);
    const scale = Math.max(143 / view.naturalWidth, 166 / view.naturalHeight);
    ctx.drawImage(view, 429 - view.naturalWidth * scale / 2, 217 - view.naturalHeight * scale / 2,
      view.naturalWidth * scale, view.naturalHeight * scale);
    ctx.restore();
  }
  if (profile.picture === "nebula") fitted(ctx, picture, 655, 137, 97, 99);
  else {
    ctx.save();
    ctx.translate(665, 147);
    ctx.scale(.66, .66);
    ctx.translate(-640, -103);
    pictureArt(ctx, picture);
    ctx.restore();
  }
  // Keep the shadows painted on the floor while movable objects have their own pivots.
  function prop(slot, art, x, y, w, h, bottom = false) {
    if (!pieces) return fitted(ctx, art, x, y, w, h, bottom);
    if (!art) return;
    const image = art.cloneNode();
    image.alt = "";
    if(slot==="shelf" && profile.shelf==="practice-trophy")image.className="cave-practice-trophy";
    const anchor = bottom ? "bottom" : "center";
    image.style.cssText = `position:absolute;pointer-events:none;left:${x / 8.5}%;top:${y / 5}%;
      width:${w / 8.5}%;height:${h / 5}%;object-fit:contain;object-position:center ${anchor};
      transform-origin:center ${slot === "charm" ? "top" : anchor}`;
    canvas.parentElement.insertBefore(image, canvas.parentElement.querySelector(".cave-light"));
    pieces[slot] = image;
  }
  fitted(ctx, shelves, 108, 109, 125, 113);
  prop("shelf", shelf, 185, 152, 48, 48, true);
  prop("clock", clock, 238, 121, 55, 79);
  prop("charm", charm, 549, 110, 65, 125);
  if (rug) ctx.drawImage(rug, 239, 386, 421, 112);
  placeBed(ctx, bed, profile.bed);
  floorShadow(ctx, 707, 406, 197, 52, .66);
  fitted(ctx, table, 608, 269, 198, 140, true);
  prop("desk", ornament, 663, 226, 80, 76, true);
  if (cushion) {
    oval(ctx, "#21130d65", 516, 404, 112, 19);
    prop("cushion", cushion, 506, 334, 132, 82, true);
  }
  if (plant) {
    oval(ctx, "#21130d65", 269, 391, 59, 15);
    prop("plant", plant, 252, 311, 86, 90, true);
  }
  oval(ctx, "#21130d65", 749, 411, 74, 16);
  prop("equipment", equipment, 737, 327, 92, 94, true);
  ctx.restore();
}

export async function paintDiscoveries(container, profile) {
  const room = document.createElement("canvas");
  room.width = 1500;
  room.height = 1000;
  // Centre, height and width of the crop, in panorama pixels.
  const frames = {
    window:[750,424,496], telescope:[375,228,445], rug:[780,772,750], books:[278,235,436],
    bed:[365,607,630], desk:[1214,448,565], picture:[1210,322,560], shelf:[355,307,498],
    plant:[530,647,526], equipment:[1250,659,500], charm:[1020,305,520],
    clock:[471,309,455], cushion:[995,629,575]
  };
  let painted;
  for (const canvas of container.querySelectorAll("[data-postcard]")) {
    if (!canvas.isConnected) break;
    const scene = discoveries[canvas.dataset.postcard];
    const state = sceneRoom(scene, profile);
    if (painted !== state) {
      await paintBurrow(room, state);
      painted = state;
    }
    const [cx, cy, width] = scene.slot === "lantern"
      ? { left:[192,282,384], middle:[949,222,464], right:[1304,308,392] }[scene.kind]
      : frames[scene.slot];
    const x = cx - width / 2, y = cy - width * .3;
    const ctx = canvas.getContext("2d");
    ctx.save();
    ctx.scale(canvas.width / width, canvas.width / width);
    ctx.translate(-x, -y);
    ctx.drawImage(room, 0, 0);
    drawDiscovery(ctx, state, scene, profile.discoveries[scene.key] || 2);
    ctx.restore();
  }
}

// Landing centres in the same 850 × 500 coordinates used to paint the room.
const installSpots = {
  bed:[191,342,"nap"], rug:[450,439,"rug"], window:[423,214,"window"],
  picture:[697,180,"watch"], shelf:[209,176,"listen"], desk:[703,264,"inspect"],
  charm:[581,173,"follow"], cushion:[572,375,"nap"], plant:[295,355,"sniff"],
  clock:[265,160,"watch"], equipment:[783,374,"dig"], outfit:[0,0,"hop"]
};

export function mountBurrow(stage, profile, mood, {
  celebrate = false, focusSlot = "", settle = false, greet = false, replay, installation, onDiscover, onInteract, onObserve
} = {}) {
  const world = stage.querySelector(".room-world");
  const avatar = stage.querySelector(".room-pet");
  const shadow = stage.querySelector(".pet-shadow");
  let character = mountMeerkat(avatar.querySelector(".meerkat-rig"), mood);
  const pieces = {};
  const canvas = world.querySelector("canvas");
  const ready = paintBurrow(canvas, installation ? { ...profile, [installation.slot]: installation.previous } : profile,
    onInteract ? pieces : null);

  const illuminate = caveLight(world, profile);
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const focusPositions = { bed: .2, telescope: .34, rug: .54, window: .46, desk: .76, picture: .76, shelf: .20, charm: .64, cushion: .67, plant: .42, clock: .32, equipment: .87 };
  const measure = () => Math.max(1, stage.clientHeight * 1.5 / Math.max(1, stage.clientWidth));
  let ratio = measure();
  const cameraFor = x => Math.max(0, Math.min(1 - 1 / ratio, x - .5 / ratio));
  const cycle = (mood === "tired" ? .88 : .76) * (profile.outfit === "pushkarik" ? 1.22 : 1);
  const margin = () => Math.min(.38, Math.max(.19, avatar.clientWidth / (2 * Math.max(1, ratio * stage.clientWidth)) + .025));
  const start = performance.now();
  let last = start, frame, time = 0;
  let x = Math.max(margin(), Math.min(1 - margin(), focusPositions[focusSlot] ?? (profile.plant === "empty" ? .335 : .42)));
  let facing = x >= .76 ? -1 : 1;
  let camera = cameraFor(x);
  let stopUntil = settle ? 5 : greet ? 3.8 : focusSlot ? 2 : 1.45;
  let stride = .054;
  let distance = 0, walkPhase = null, sitProgress = settle ? 1 : 0;
  let destination = x, walkStart = x, walkEnds = 0;
  let seat = settle, turning = -1, interaction = 0;
  let action = "", actionBegan = 0, actionUntil = 0;
  let previousFacing;
  let installing = Boolean(installation);
  const spot = installation && installSpots[installation.slot];
  if (spot && installation.slot !== "outfit") {
    const centre = spot[0] / 850;
    facing = centre > .55 ? 1 : -1;
    x = Math.max(margin(), Math.min(1 - margin(), centre - facing * .115));
    facing = centre >= x ? 1 : -1;
    camera = cameraFor(centre - facing * .055);
  }

  // Object bounds in panorama pixels. Stand a little to the side to keep the item in view.
  const places = [
    ["window", "Посмотреть в окно", 621, 270, 255, 310, "watch"],
    ["books", "Раскрыть книги на верхней полке", 185, 218, 112, 98, "watch"],
    ["telescope", "Заглянуть в телескоп", 297, 218, 115, 98, "watch"],
    ["shelf", "Рассмотреть предмет на нижней полке", 190, 316, 220, 95, profile.shelf === "musicbox" ? "listen" : "watch"],
    ["lantern", "Зажечь гирлянду слева", 64, 259, 100, 146, "watch"],
    ["lantern", "Зажечь гирлянду у окна", 896, 183, 91, 135, "watch"],
    ["lantern", "Зажечь гирлянду справа", 1340, 259, 100, 146, "watch"],
    ["bed", "Отдохнуть у кровати", 145, 558, 375, 287, "nap"],
    ["rug", "Устроиться на коврике", 430, 799, 730, 190, "nest"],
    ["desk", profile.desk === "lamp" ? "Погреться у лампы" : "Рассмотреть предмет на столе", 1100, 450, 289, 211, profile.desk === "lamp" ? "warm" : "inspect"],
    ["picture", "Рассмотреть картину", 1155, 283, 170, 167, "watch"],
    ["equipment", "Проверить снаряжение", 1310, 675, 147, 160, "inspect"]
  ];
  if (profile.plant !== "empty") places.push(["plant", "Понюхать листочки", 447, 630, 133, 149, "sniff"]);
  if (profile.cushion !== "empty") places.push(["cushion", "Отдохнуть у подушки", 897, 675, 202, 138, "nap"]);
  if (profile.clock !== "empty") places.push(["clock", "Посмотреть на часы", 420, 242, 98, 158, "watch"]);
  if (profile.charm !== "empty") places.push(["charm", "Раскачать подвес", 968, 220, 116, 250, "watch"]);
  let goal, visiting, lastVisit;
  const taps = new Map();
  let lastTap, lastTapAt;
  function touch(item) {
    const now = performance.now();
    const repeat = item === lastTap && now - lastTapAt <= 800;
    item.count = repeat ? item.count + 1 : 1;
    lastTap = item.count === 3 ? null : item;
    lastTapAt = now;
    if (visiting && visiting !== item && visiting.id !== "lantern") taps.delete(visiting);
    item.approaching = visiting !== item;
    taps.set(item, time);
    animatePiece(item);
  }

  function animatePiece(item) {
    const piece = pieces[item.id];
    if (!piece || (item.id === "desk" && ["lamp", "telescope"].includes(profile.desk))) return;
    if (item.id === "shelf" && profile.shelf === "ceramicfox") {
      piece.getAnimations().forEach(animation => animation.cancel());
      const chase = item.count === 3;
      piece.animate({ transform: chase
        ? ["none", "rotate(-12deg)", "translate(-18%,-32%) rotate(-9deg)", "scale(1.09,.9)", "none"]
        : ["none", "rotate(-9deg)", "rotate(6deg)", "none"] },
        { duration: chase ? 1200 : 780, iterations: chase ? 3 : 1, easing: "ease-in-out" });
      return;
    }
    const swing = (item.id === "charm" ? 19 : item.id === "plant" ? 8 : 5)
      * [0, 1, -1.25, 1.5][item.count];
    const frames = item.id === "cushion" && item.count === 3
      ? ["none", "scale(1.16,.62)", "translateY(-46%) rotate(9deg)", "scale(1.1,.8)", "translateY(-14%) rotate(-5deg)", "none"]
      : item.id === "cushion"
      ? ["none", "scale(1.09,.75)", "scale(.96,1.1)", "scale(1.03,.96)", "none"]
      : [0, 1, -.73, .47, -.25, .1, 0].map(n => `rotate(${n * swing}deg)`);
    piece.getAnimations().forEach(animation => animation.cancel());
    piece.animate(frames.map(transform => ({ transform, easing: "ease-in-out" })),
      item.id === "charm" ? 2050 : item.id === "cushion" ? 660 : 1030);
  }
  const objects = [];
  let lanternIndex = 0;
  if (onInteract || replay) {
    for (const [id, label, left, top, width, height, gesture] of places) {
      const button = document.createElement("button");
      button.type = "button";
      button.dataset.furnishing = id;
      button.setAttribute("aria-label", label);
      button.style.cssText = `left:${left / 15}%;top:${top / 10}%;width:${width / 15}%;height:${height / 10}%`;
      const scene = id === "lantern" ? groups.lantern[lanternIndex++] : groups[id].find(entry => inRoom(entry, profile));
      button.dataset.opening = scene.key;
      const item = { id, gesture, scene, x: left + width / 2, y: top + height / 2, button };
      if (id === "shelf") item.x = profile.shelf === "empty" ? 350 : 368;
      if (id === "desk") item.y = 510;
      if (id === "lantern") [item.x, item.y] = [[114,339],[949,266],[1391,339]][lanternIndex-1];
      // Hold the original target even if the camera pans before release.
      let pressed = false;
      button.addEventListener("pointerdown", event => {
        if (!event.isPrimary || event.button !== 0) return;
        button.setPointerCapture(event.pointerId);
        pressed = !motion.matches;
        if (pressed) touch(item);
      });
      button.addEventListener("pointercancel", () => { pressed = false; });
      button.addEventListener("click", () => {
        if (motion.matches) {
          button.style.background = "radial-gradient(#ffeb9777, transparent 70%)";
          clearTimeout(item.highlight);
          item.highlight = setTimeout(() => button.style.background = "", 650);
          onDiscover(scene.key, 3, true);
          return;
        }
        if (!pressed) touch(item);
        pressed = false;
        onObserve();
        if (item.count > 1 && goal === item) return;
        if (visiting === item) { visit(item, true); return; }
        goal = item;
        seat = false;
        stopUntil = time;
        if (walkEnds) {
          // Finish the current step before responding to a new destination.
          const nextContact = Math.ceil(2 * distance / stride) * stride / 2;
          walkEnds = Math.min(walkEnds, nextContact);
        } else if (visiting) {
          const previousEnd = actionUntil;
          actionUntil = time + .35;
          actionBegan += actionUntil - previousEnd;
          stopUntil = actionUntil;
        } else if (action) stopUntil = actionUntil;
      });
      world.append(button);
      objects.push(item);
    }
  }

  if (replay) {
    const item = objects.find(item => item.scene.key === replay);
    const offset = item.id === "rug" ? .045 : item.id === "telescope" ? .14 : .099;
    facing = item.x < 750 && item.id !== "window" ? -1 : 1;
    x = Math.max(margin(), Math.min(1 - margin(), item.x / 1500 - facing * offset));
    camera = cameraFor(x);
    if (motion.matches) onDiscover(replay, 3, true);
    else {
      goal = item;
      item.count = profile.discoveries[replay] || 1;
      stopUntil = .22;
    }
  }

  function visit(item, requested = goal === item) {
    goal = null;
    visiting = lastVisit = item;
    const pose = requested ? item.scene.action : item.gesture;
    seat = ["nap","nest","rug"].includes(pose);
    avatar.dataset.furnishing = item.id;
    if (requested) {
      const size = avatar.clientWidth / stage.clientHeight * 1000;
      const approaching = item.approaching;
      item.approaching = false;
      item.contact = x * 1500 + facing * size * .29;
      item.hand = 840 - size * .37;
      avatar.dataset.discovery = item.id;
      if (approaching || replay) animatePiece(item);
      taps.set(item, time);
      onDiscover(item.scene.key, item.count, false);
    }
    react(pose, requested || seat ? 4.2 : 2.65);
    stopUntil = actionUntil + .3;
  }

  function approach() {
    const delta = goal.x / 1500 - x;
    const gap = goal.id === "rug" ? .02 : goal.id === "telescope" ? .14 : .099;
    const steps = Math.round((Math.abs(delta) - gap) / stride);
    const side = Math.sign(delta) || (x < .5 ? -1 : 1);
    // When the pet obscures an item, step away first and turn to look back at it.
    const direction = steps < 0 && goal.id !== "rug" ? -side : side;
    if (direction !== facing && (goal.id !== "rug" || steps > 0)) {
      turning = time;
      return;
    }
    const available = Math.max(0, facing > 0 ? 1 - margin() - x : x - margin());
    const cycles = character.readyToWalk() && (steps > 0 || goal.id !== "rug")
      ? Math.min(Math.floor(available / stride), Math.abs(steps)) : 0;
    if (!cycles) { visit(goal); return; }
    walkStart = x;
    distance = 0;
    walkEnds = cycles * stride;
    destination = x + facing * walkEnds;
  }

  function resizeWorld() {
    ratio = measure();
    world.style.width = `${ratio * 100}%`;
    stride = 2 * stepLength / 256 * Math.max(1, avatar.clientWidth) / Math.max(1, ratio * stage.clientWidth);
    if (motion.matches) {
      if (!installing) camera = cameraFor(x);
      draw(performance.now());
    }
  }

  function draw(now) {
    const dt = Math.min(.05, (now - last) / 1000);
    last = now;
    if (!motion.matches && !installing) {
      time += dt;
      if (turning >= 0) {
        const turn = time - turning;
        if (turn >= .23 && turn - dt < .23) facing *= -1;
        if (turn >= .46) turning = -1;
      }
      if (!walkEnds && time >= stopUntil && turning < 0 && goal) approach();
      else if (!walkEnds && time >= stopUntil && turning < 0 && character.readyToWalk()) {
        const edge = facing > 0 ? 1 - margin() : margin();
        const available = Math.max(0, (edge - x) * facing);
        const steps = Math.min(7, Math.floor(2 * available / stride));
        walkEnds = steps * stride / 2;
        if (!walkEnds) {
          turning = time;
          stopUntil = time + 1.35;
        } else {
          seat = false;
          walkStart = x;
          destination = x + facing * walkEnds;
          distance = 0;
        }
      }
      sitProgress = Math.max(0, Math.min(1, sitProgress + (seat ? dt / .58 : -dt / .48)));
      walkPhase = null;
      if (walkEnds && sitProgress === 0) {
        const ease = Math.min(1, .24 + 3.2 * Math.min(distance, walkEnds - distance) / stride);
        distance = Math.min(walkEnds, distance + dt * stride / cycle * ease * (goal ? 1.24 : 1));
        x = walkStart + Math.sign(destination - walkStart) * distance;
        if (distance < walkEnds) walkPhase = distance / stride;
        else {
          walkEnds = 0;
          stopUntil = goal ? time + .1 : time + 1.25;
          if (!goal) {
            const nearby = objects.find(item => {
              const ahead = (item.x / 1500 - x) * facing;
              const minimum = item.gesture === "nap" || item.gesture === "sniff" ? .048 : .012;
              return item.id !== "lantern" && item !== lastVisit && ahead > minimum && ahead < .1;
            });
            if (nearby) visit(nearby);
          }
        }
      }
      if (!stage.dataset.installed || !action) camera += (cameraFor(x) - camera) * (1 - Math.exp(-dt * 2.3));
    }

    for (const item of objects) {
      const position = (item.x / 1500 - camera) * ratio;
      const tabIndex = position > .03 && position < .97 ? 0 : -1;
      if (item.button.tabIndex !== tabIndex) item.button.tabIndex = tabIndex;
    }
    world.style.transform = `translateX(${-100 * camera}%)`;
    const center = (x - camera) * ratio * 100;
    avatar.style.left = shadow.style.left = `${center.toFixed(2)}%`;
    stage.style.setProperty("--speaker", center.toFixed(2));
    if (previousFacing !== facing) avatar.style.setProperty("--direction", facing);
    previousFacing = facing;
    if (action && time >= actionUntil) {
      action = "";
      visiting = null;
      delete avatar.dataset.discovery;
      delete avatar.dataset.furnishing;
      delete avatar.dataset.reaction;
    }
    const turn = turning < 0 ? 0 : Math.sin(Math.PI * Math.min(1, (time - turning) / .48));
    // Rig now handles body turn smoothly via smoothBodyTurn; only pass head anticipation during turn
    const look = turning >= 0 ? turn * 0.3 : 0;
    const elapsed = time - actionBegan;
    for (const [item, began] of taps) {
      if (time - began >= (item.approaching ? item.count === 3 ? 3.6 : 2.4 : 4.2)) taps.delete(item);
    }
    illuminate(time, visiting, elapsed, taps);
    const jumpTime = action === "bounce" ? elapsed - .84 : action === "crystal" ? elapsed - 2.02 : action === "hop" ? elapsed : 0;
    const airborne = Math.sin(Math.PI * Math.max(0, Math.min(1, (jumpTime - .12) / .42)));
    shadow.style.setProperty("--shadow-scale", 1 - airborne * .28);
    shadow.style.opacity = 1 - airborne * .31;
    const sit = sitProgress * sitProgress * (3 - 2 * sitProgress);
    character.draw({ time, walkPhase, walkLength: walkEnds / stride, sit, look, action, elapsed,
      scene: avatar.dataset.discovery, observing: Boolean(visiting) }, facing);
    if (!motion.matches) frame = requestAnimationFrame(draw);
  }

  function react(next, duration) {
    if (motion.matches) return;
    walkEnds = 0;
    walkPhase = null;
    action = next;
    actionBegan = time;
    actionUntil = time + duration;
    stopUntil = Math.max(stopUntil, actionUntil);
    if (next === "hop") avatar.dataset.reaction = "joy";
  }
  const restart = () => {
    cancelAnimationFrame(frame);
    if (motion.matches) {
      walkEnds = 0;
      walkPhase = null;
      taps.clear();
      lastTap = null;
      goal = visiting = null;
      for (const piece of Object.values(pieces)) piece.getAnimations().forEach(animation => animation.cancel());
      turning = -1;
      delete avatar.dataset.discovery;
      delete avatar.dataset.furnishing;
      delete avatar.dataset.reaction;
      action = "";
      seat = false;
    }
    camera = cameraFor(x);
    draw(performance.now());
  };
  const resize = new ResizeObserver(resizeWorld);
  resize.observe(stage);
  motion.addEventListener("change", restart);
  resizeWorld();
  if (!motion.matches) draw(start);
  if (celebrate) react("hop", 1.05);
  if (installation) { stage.inert = true; void completeInstallation(); }

  async function completeInstallation() {
    await ready;
    if (!stage.isConnected) return;
    const worldBox = world.getBoundingClientRect();
    const [spotX, spotY, pose] = spot;
    const bounds = avatar.getBoundingClientRect();
    const point = installation.slot === "outfit"
      ? { x:bounds.x + bounds.width/2, y:bounds.y + bounds.height*.57 }
      : { x:worldBox.x + worldBox.width*spotX/850, y:worldBox.y + worldBox.height*spotY/500 };
    await installation.fly(point);
    if (!stage.isConnected) return;
    if (installation.slot === "outfit") {
      character.destroy();
      avatar.innerHTML = meerkatArt(profile.outfit, mood, "", true);
      character = mountMeerkat(avatar.querySelector(".meerkat-rig"), mood);
    } else await paintBurrow(canvas, profile, pieces);
    if (!stage.isConnected) return;
    installing = false;
    stage.inert = false;
    const item = objects.find(entry => entry.id === installation.slot);
    if (item) {
      avatar.dataset.furnishing = item.id;
      if (!motion.matches) {
        item.count = 1;
        animatePiece(item);
      }
    }
    const next = installation.slot === "shelf" && profile.shelf !== "musicbox" ? "inspect" : pose;
    seat = next === "nap" || next === "rug";
    react(next, next === "hop" ? 1.12 : 2.8);
    stage.dataset.installed = installation.slot;
    installation.land();
    if (!motion.matches) {
      const room = stage.getBoundingClientRect();
      const seal = document.createElement("i");
      seal.setAttribute("aria-hidden", "true");
      seal.className = "craft-place-seal";
      seal.style.cssText = `left:${point.x-room.x}px;top:${point.y-room.y}px;color:${installation.color}`;
      stage.append(seal);
      sparkle(seal, installation.color, 72);
      seal.animate([
        { scale:.12, opacity:1 },
        { scale:1, opacity:.9, offset:.32 },
        { scale:1.75, opacity:0 }
      ], {duration:705,easing:"ease-out"}).onfinish = () => seal.remove();
    }
  }
  avatar.addEventListener("celebrate", () => react("hop", 1.05));
  avatar.addEventListener("click", () => {
    if (visiting && visiting.id !== "lantern") taps.delete(visiting);
    lastTap = goal = visiting = null;
    delete avatar.dataset.discovery;
    delete avatar.dataset.furnishing;
    const visit = interaction++;
    onInteract?.(visit);
    if (visit % 3 === 2) {
      seat = true;
      stopUntil = time + 4.8;
      react("perk", .74);
    } else {
      seat = false;
      stopUntil = time + 3.3;
      if (profile.outfit === "heisenberg" && visit % 3 === 0) react("crystal", 3.25);
      else react(visit % 3 === 0 ? "perk" : "hop", .78);
    }
  });
  return () => {
    for (const item of objects) clearTimeout(item.highlight);
    resize.disconnect();
    motion.removeEventListener("change", restart);
    cancelAnimationFrame(frame);
    character.destroy();
  };
}
