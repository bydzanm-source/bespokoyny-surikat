const quiet = matchMedia("(prefers-reduced-motion: reduce)");

// Keep particles in the same top layer as their source, even inside a modal.
export function sparkle(
  source: Element | null,
  color = "#ffb52e",
  radius = 70,
  delay = 0,
  touch?: Pick<PointerEvent, "clientX" | "clientY">,
) {
  if (!source || quiet.matches) return;
  const host = source.closest("dialog") || document.body;
  const bounds = source.getBoundingClientRect();
  const layer = document.createElement("div");
  layer.className = "spark-layer";
  layer.setAttribute("aria-hidden", "true");
  if (host !== document.body) {
    layer.style.position = "absolute";
    layer.style.top = host.scrollTop + "px";
    layer.style.height = host.clientHeight + "px";
  }
  host.append(layer);
  const frame = layer.getBoundingClientRect();
  const x =
    (((touch?.clientX ?? bounds.x + bounds.width / 2) - frame.x) *
      layer.clientWidth) /
    frame.width;
  const y =
    (((touch?.clientY ?? bounds.y + bounds.height / 2) - frame.y) *
      layer.clientHeight) /
    frame.height;
  layer.style.color = color;
  const count = touch ? 5 : 14;
  for (let i = 0; i <= count; i++) {
    const spark = document.createElement("i");
    spark.style.left = x + "px";
    spark.style.top = y + "px";
    layer.append(spark);
    const angle = i * 2.4;
    const distance = radius * (0.64 + (0.36 * (i % 4)) / 3);
    const dx = Math.cos(angle) * distance;
    const dy = Math.sin(angle) * distance;
    const path = i
      ? [
          { transform: "scale(.1)", opacity: 0 },
          {
            transform: `translate(${dx * 0.58}px,${dy * 0.58}px) rotate(45deg) scale(${touch ? 0.54 : 1})`,
            opacity: 1,
            offset: 0.3,
          },
          {
            transform: `translate(${dx * 0.88}px,${dy * 0.88}px) rotate(90deg) scale(${touch ? 0.35 : 0.82})`,
            opacity: 0.95,
            offset: 0.66,
          },
          {
            transform: `translate(${dx}px,${dy + radius * 0.18}px) rotate(145deg) scale(.05)`,
            opacity: 0,
          },
        ]
      : [
          { transform: "scale(.06)", opacity: 0.9 },
          { transform: `scale(${radius / 22})`, opacity: 0 },
        ];
    const effect = spark.animate(path, {
      duration: (touch ? 270 : 490) + i * 12,
      delay,
      fill: "both",
      easing: "ease-out",
    });
    if (i === count) effect.onfinish = () => layer.remove();
  }
}

let pressed: Element | null = null;
function release(event: PointerEvent | FocusEvent) {
  if (event.type !== "blur" && !("isPrimary" in event && event.isPrimary))
    return;
  pressed?.classList.remove("is-pressed");
  pressed = null;
}
window.addEventListener("pointerup", release, true);
window.addEventListener("pointercancel", release, true);
window.addEventListener("blur", release);

document.addEventListener(
  "pointerdown",
  (event) => {
    if (
      !("isPrimary" in event && event.isPrimary) ||
      event.button !== 0 ||
      quiet.matches
    )
      return;
    const button = (event.target as Element | null)?.closest(
      "button:enabled:not(.room-pet,.chest-prop,[data-furnishing],.dig-cell)",
    );
    if (!button) return;
    release(event);
    pressed = button;
    button.classList.add("is-pressed");
    sparkle(button, "#ffda77", 33, 0, event);
  },
  true,
);

export function revealCards(stage: HTMLElement, source: DOMRect) {
  if (quiet.matches) return;
  const chest = stage.querySelector<HTMLElement>(".chest-prop")!;
  const dest = chest.getBoundingClientRect();
  const dx = source.x + source.width / 2 - dest.x - dest.width / 2;
  const dy = source.y + source.height / 2 - dest.y - dest.height / 2;
  const mouth = chest.querySelector(".chest-sparkles")!.getBoundingClientRect();
  if (dx || dy || source.width !== dest.width)
    chest.animate(
      [
        {
          transform: `translate(${dx}px,${dy}px) scale(${source.width / dest.width})`,
        },
        { transform: "translateY(-7px) scale(.97)", offset: 0.78 },
        { transform: "none" },
      ],
      { duration: 390, easing: "cubic-bezier(.22,.7,.35,1)" },
    );
  stage.querySelectorAll(".chest-card-grid li").forEach((card, index) => {
    const box = card.getBoundingClientRect();
    if (box.top >= window.innerHeight) return;
    const x = mouth.x - box.x - box.width / 2;
    const y = mouth.y - box.y - box.height / 2;
    card.animate(
      [
        {
          transform: `translate(${x}px,${y}px) rotate(${x / 8}deg) scale(.12)`,
          opacity: 0,
        },
        { transform: "translateY(5px) scale(1.06)", opacity: 1, offset: 0.8 },
        { transform: "none", opacity: 1 },
      ],
      {
        delay: 220 + index * 64,
        duration: 360,
        fill: "backwards",
        easing: "ease-out",
      },
    );
  });
}
