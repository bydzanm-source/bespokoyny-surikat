// Fixed-size metalwork and jewels, anchored to the edges of cards of any height.
const metal = (
  id: string,
  colors: string,
) => `<linearGradient id="frame-${id}" x2=".18" y2="1">
  ${colors
    .split(" ")
    .map((c, i) => `<stop offset="${i / 5}" stop-color="#${c}"/>`)
    .join("")}</linearGradient>`;
const gem = (
  id: string,
  light: string,
  base: string,
  dark: string,
) => `<g id="frame-${id}">
  <path d="M-7 -2L-3 -7H3L7 -2 0 8Z" fill="${dark}" stroke="#24132c" stroke-width="1.6"/>
  <path d="M-7 -2L-3 -7H3L7 -2 0 0Z" fill="${light}"/>
  <path d="M-7 -2L0 0V8Z" fill="${base}"/>
  <path d="M-3 -2L0 -6 4 -2 0 5Z" fill="${base}"/>
  <path d="M-6 -2L-3 -6H1L-2 -2Z" fill="#ffffed"/>
  <path d="M0 5L4 -2 0 0Z" fill="${light}"/>
</g>`;
const definitions = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
  ${metal("silver", "ffffff c3eeff 5380ae 234575 b3f9ff 547fb0")}
  ${metal("bronze", "fffcd8 f4c978 865120 ffee94 c17628 774421")}
  ${metal("violet", "fff9ff ecadff 8d45de 4b226c d29bff 6431ab")}
  ${metal("gold", "ffffca ffe469 ff9c17 a14207 ffd350 fff3af")}
  ${gem("ice", "#bcffff", "#279bff", "#0b3693")}
  ${gem("leaf", "#cdff8e", "#40d766", "#026854")}
  ${gem("amethyst", "#ffdfff", "#cc57ff", "#53148f")}
  ${gem("ruby", "#ffb65c", "#ff4530", "#9e112d")}
  <radialGradient id="frame-burst">
    <stop stop-color="#fffdd5" stop-opacity=".95"/><stop offset=".35" stop-color="#ffe441" stop-opacity=".67"/>
    <stop offset="1" stop-color="#ffac00" stop-opacity="0"/>
  </radialGradient>
  <path id="frame-star" d="M0 -8L1.5 -1.6 7 0 1.5 1.6 0 8 -1.5 1.6 -7 0 -1.5 -1.6Z" fill="#fffde1"/>
  <g id="frame-common">
    <path d="M1 22V12Q1 1 13 1H23L18 5H13Q5 5 5 13V18Z" stroke="#142841" fill="url(#frame-silver)"/>
    <circle cx="6" cy="6" r="2" fill="#ebffff" stroke="#2b4d79"/>
  </g>
  <g id="frame-rare" stroke="#193826" stroke-linejoin="round">
    <path d="M1 31Q-6 10 5 5Q14 -4 30 1L21 5Q6 4 5 20Z" fill="url(#frame-bronze)"/>
    <path d="M3 9Q9 -5 23 0Q18 7 3 9M6 9Q-3 10 1 25Q7 21 6 9" fill="#36ce73"/>
    <path d="M6 7L18 1M4 13L2 21" stroke="#eaff8e" fill="none"/>
    <circle cx="5" cy="7" r="2.6" fill="#fff3a0"/>
  </g>
  <g id="frame-epic" stroke="#251235" stroke-linejoin="round">
    <path d="M2 32L-2 13 3 4 15 -2 33 2 22 6 12 5 5 11 6 22Z" fill="url(#frame-violet)"/>
    <path d="M-3 17L0 3 15 -3 10 4 4 7Z" fill="url(#frame-silver)"/>
    <path d="M0 15L1 6 7 4 4 11Z" fill="#be52ff"/><path d="M1 8L5 5" stroke="white"/>
  </g>
  <g id="frame-legendary" stroke="#562217" stroke-linejoin="round">
    <path d="M0 38L-3 20 1 10 -2 2 8 3 21 -3 35 1 25 6 14 5 6 13 6 24Z" fill="url(#frame-gold)" stroke-width="1.6"/>
    <path d="M2 26L0 18 2 12 4 16ZM11 4L20 0 28 1 20 4Z" fill="#fff8b6" stroke="none"/>
    <path d="M-1 0L13 4 5 13Z" fill="url(#frame-gold)"/>
    <path d="M2 3L9 5 5 9Z" fill="#ff8031"/><path d="M2 3L6 4" stroke="#fff9ce"/>
  </g>
  <g id="frame-laurel" stroke="#163524" stroke-linejoin="round">
    <path d="M-1 8Q-21 7 -25 -4Q-7 -6 -1 8Z" fill="#238050"/>
    <path d="M-3 7Q-16 -5 -25 -4Q-15 2 -3 7" fill="#9cf47c" stroke="none"/>
    <path d="M-8 7Q-21 11 -29 2Q-22 2 -8 7Z" fill="#52ca6a"/>
    <path d="M-8 6L-23 4" stroke="#efff84"/>
  </g>
  <g id="frame-shard" stroke="#29163d" stroke-linejoin="round">
    <path d="M0 12L-17 8 -28 -3 -12 -1 -7 -8Z" fill="url(#frame-violet)"/>
    <path d="M-9 5L-24 -1 -17 5Z" fill="#fff3ff" stroke="none"/>
    <path d="M-2 10L-12 0 -16 -8 -7 -5Z" fill="#b351ff"/>
    <path d="M-2 10L-12 0 -15 -7" fill="none" stroke="#ffdbff"/>
  </g>
  <g id="frame-wing" stroke="#61230a" stroke-linejoin="round" stroke-width="1.4">
    <path d="M-4 12Q-28 15 -33 6L-23 7Q-38 4 -41 -4Q-24 0 -10 -3Z" fill="url(#frame-gold)"/>
    <path d="M-38 -2L-20 1 -11 -1 -13 3 -29 2Z" fill="#fffabc" stroke="none"/>
    <path d="M-12 7L-29 5 -19 9Z" fill="#a2440a" stroke="none"/>
    <path d="M-13 9L-19 9 -26 11 -17 12Z" fill="#ffeb72" stroke="none"/>
  </g>
  <g id="frame-crown" stroke="#5c230c" stroke-width="1.6" stroke-linejoin="round">
    <path d="M-10 10L-16 -6 -7 -1 0 -11 7 -1 16 -6 10 10 0 16Z" fill="url(#frame-gold)"/>
    <path d="M-14 -4L-8 6 -6 0 -10 2ZM14 -4L8 6 6 0 10 2Z" fill="#fff9bb" stroke="none"/>
    <path d="M-10 9L0 14 10 9 10 6 0 10 -10 6Z" fill="#ffe372"/>
    <path d="M-7 0L0 -7 7 0 0 11Z" fill="#ffffa6"/>
    <path d="M-6 0L0 -6 6 0 0 9Z" fill="#0b615c" stroke="#712912" stroke-width="1"/>
    <path d="M-5 0L0 -5 5 0 0 2Z" fill="#f3ffdb" stroke="none"/>
    <path d="M-5 0L0 2V8Z" fill="#28e9d8" stroke="none"/>
    <path d="M0 -4L4 0 0 5 -2 0Z" fill="#90ffe7" stroke="none"/>
  </g>
  <g id="frame-orbit" fill="none" stroke="#ffeaff">
    <ellipse rx="7" ry="15" stroke-width="1.5" stroke-dasharray="14 8 3 6"/>
    <path d="M0 -19L4 -14 0 -9 -4 -14Z" fill="#fd9bff"/>
  </g>
  <path id="frame-lightning" d="M0 0L-5 12 2 17 -8 31 -2 28 -5 42 3 57 -1 65 -9 60 0 79 -4 93 1 100" fill="none" stroke-linejoin="bevel" vector-effect="non-scaling-stroke"/>
</defs></svg>`;

const mirror = (id: string) =>
  `<use href="#frame-${id}"/><use href="#frame-${id}" transform="scale(-1 1)"/>`;
const crests: Record<string, string> = {
  common: `<path d="M-13 0H13L8 6 0 10 -8 6Z" fill="url(#frame-silver)" stroke="#172443"/>
    <use href="#frame-ice" transform="translate(0 3) scale(.66)"/>`,
  rare: `${mirror("laurel")}<path d="M-9 2L0 -7 9 2 0 13Z" fill="url(#frame-bronze)" stroke="#43240c"/>
    <use href="#frame-leaf" transform="translate(0 3) scale(.86)"/>`,
  epic: `${mirror("shard")}<path d="M-10 1L0 -10 10 1 0 16Z" fill="url(#frame-silver)" stroke="#29153b"/>
    <use href="#frame-amethyst" transform="translate(0 2) scale(1 1.32)"/>`,
  legendary: `<ellipse class="rim-sun" rx="54" ry="25" fill="url(#frame-burst)"/>${mirror("wing")}<use href="#frame-crown"/>`,
};

const frameType = (theme: string = "common") =>
  theme === "jade" ? "rare" : theme === "flame" ? "epic" : theme;
const foot = (rank: string) =>
  `<svg y="100%" class="rim-foot"><use href="#frame-${rank}" transform="scale(.68 -.68)"/></svg>`;

function side(rank: string, right: boolean) {
  const magic = rank === "epic" || rank === "legendary";
  const bolt =
    rank === "legendary"
      ? `<svg class="rim-bolt" y="11%" height="78%" width="12" viewBox="0 0 12 100" preserveAspectRatio="none">
    <path d="M1 22L10 28 9 23 22 37 12 33 16 42M0 84L11 71 11 76 22 65" fill="none" stroke="#fff390" vector-effect="non-scaling-stroke" stroke-width="1.4"/>
    <use href="#frame-lightning" stroke="#ff9805" stroke-width="7" opacity=".34"/>
    <use href="#frame-lightning" stroke="#ff8b09" stroke-width="4"/><use href="#frame-lightning" stroke="#fffea3" stroke-width="1.6"/></svg>`
      : "";
  return `<svg x="${right ? "100%" : "0"}" class="rim-side${right ? " opposite" : ""}">
    <g transform="scale(${right ? -1 : 1} 1)">
      <use href="#frame-${rank}"/>
      ${foot(rank)}
      ${bolt}
      ${
        rank === "legendary"
          ? `<g class="rim-sparks">
        <circle cx="7" cy="33%" r="1.7" fill="#fff49e"/><circle cx="11" cy="49%" r="1.1" fill="#fff6ae"/>
        <circle cx="-2" cy="72%" r="1.6" fill="#ffc440"/><circle cx="10" cy="81%" r="1" fill="#fffec1"/>
      </g>`
          : ""
      }
      ${
        magic
          ? `<svg class="rim-jewel" y="50%"><path d="M1 -20L6 0 1 20 -4 0Z" fill="url(#frame-${rank === "epic" ? "violet" : "gold"})" stroke="#381627"/>
        <use href="#frame-${rank === "epic" ? "amethyst" : "ruby"}" transform="translate(1 0) scale(.54 .92)"/>
        ${rank === "epic" ? '<use class="rim-orbit" href="#frame-orbit"/>' : ""}</svg>`
          : ""
      }
      ${rank === "common" ? "" : `<use href="#frame-star" class="rim-mote" x="3" y="66%"/>`}
    </g></svg>`;
}

export function extendFrame(actions: Element, theme: string) {
  const corner = foot(frameType(theme));
  actions.insertAdjacentHTML(
    "beforeend",
    `<svg class="card-trim" aria-hidden="true">
    ${corner}<svg x="100%" class="rim-side"><g transform="scale(-1 1)">${corner}</g></svg>
  </svg>`,
  );
}

export function mountFrames(screen: HTMLElement) {
  if (!document.getElementById("frame-silver"))
    document.body.insertAdjacentHTML("afterbegin", definitions);
  screen.querySelectorAll<HTMLElement>(".moment-card").forEach((tile, i) => {
    const rank = frameType(tile.dataset.rarity);
    tile.style.setProperty("--rim-delay", -i * 0.73 + "s");
    tile.insertAdjacentHTML(
      "beforeend",
      `<svg class="card-trim" aria-hidden="true" focusable="false">
      ${side(rank, false)}${side(rank, true)}
      <svg x="50%"><g class="rim-crest">${crests[rank]}</g><use class="rim-flare" href="#frame-star" x="-2" y="0"/></svg>
    </svg>`,
    );
  });
}
