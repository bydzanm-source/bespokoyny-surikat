import { renderMarkup } from "../../shared/ui/markup";
import { sparkle } from "../shared/effects";
function envelope(
  document: Document,
  art: string,
  tint: string,
  stamp: string,
) {
  const box = document.createElement("span");
  box.className = "postal-envelope";
  box.setAttribute("aria-hidden", "true");
  box.style.setProperty("--postal-ink", tint);
  renderMarkup(
    box,
    '<i class="postal-back"></i><img class="postal-paper" alt=""><i class="postal-pocket"></i><i class="postal-flap"></i><i class="postal-seal"></i>',
  );
  box.querySelector("img")!.src = art;
  box.querySelector(".postal-seal")!.textContent = stamp;
  return box;
}
export function dispatchPostcard(
  stage: HTMLElement,
  target: HTMLElement,
  art: string,
  tint: string,
  stamp: string,
  finishSeal: () => void,
  finishFlight: () => void,
) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
    finishFlight();
    return () => {};
  }
  const parcel = envelope(document, art, tint, stamp);
  parcel.classList.add("postal-packing");
  stage.replaceChildren(parcel);
  stage.hidden = false;
  let flight: Animation | undefined, clone: HTMLElement | undefined;
  const seal = setTimeout(() => {
    finishSeal();
    sparkle(parcel.querySelector(".postal-seal"), "#ffce7b", 42);
  }, 580);
  const launch = setTimeout(() => {
    if (!stage.isConnected) return;
    const rect = parcel.getBoundingClientRect();
    const aim = target.getBoundingClientRect();
    const flying = parcel.cloneNode(true) as HTMLElement;
    clone = flying;
    clone.className = "postal-envelope postal-ship";
    Object.assign(clone.style, {
      left: rect.left + "px",
      top: rect.top + "px",
      width: rect.width + "px",
      height: rect.height + "px",
    });
    document.body.append(clone);
    parcel.style.visibility = "hidden";
    const dx = aim.left + aim.width * 0.5 - rect.left - rect.width * 0.5;
    const dy = aim.top + aim.height * 0.5 - rect.top - rect.height * 0.5;
    flight = clone.animate(
      [
        { translate: "0 0", rotate: "0deg", scale: 1, opacity: 1 },
        {
          translate: `${dx * 0.35 + 55}px ${dy * 0.33 - 46}px`,
          rotate: "-17deg",
          scale: 0.84,
          opacity: 1,
          offset: 0.46,
        },
        {
          translate: `${dx}px ${dy}px`,
          rotate: "12deg",
          scale: 0.15,
          opacity: 0.8,
        },
      ],
      { duration: 690, easing: "cubic-bezier(.27,.34,.32,1)", fill: "both" },
    );
    flight.onfinish = () => {
      flying.remove();
      stage.hidden = true;
      finishFlight();
      target.animate(
        [
          { filter: "brightness(1.7)", scale: "1.045" },
          { filter: "none", scale: "1" },
        ],
        { duration: 390 },
      );
      sparkle(target, "#ffd992", 48);
    };
  }, 930);
  return () => {
    clearTimeout(seal);
    clearTimeout(launch);
    flight?.cancel();
    clone?.remove();
    stage.hidden = true;
  };
}
export function unfoldPostcard(
  stage: HTMLElement,
  art: string,
  tint: string,
  stamp: string,
  read: () => void,
) {
  const quiet = matchMedia("(prefers-reduced-motion: reduce)");
  const parcel = envelope(document, art, tint, stamp);
  const preview = stage.querySelector(".postal-arrival-card");
  let done = false,
    timer: ReturnType<typeof setTimeout> | undefined;
  stage.prepend(parcel);
  function open() {
    observer.disconnect();
    if (quiet.matches) {
      parcel.remove();
      read();
      return;
    }
    stage.classList.add("postal-unfolding");
    parcel.classList.add("postal-opening");
    timer = setTimeout(() => {
      if (done || !stage.isConnected) return;
      sparkle(preview, "#ffcf74", 48);
      read();
      stage.classList.remove("postal-unfolding");
      parcel.remove();
    }, 940);
  }
  const observer = new IntersectionObserver(
    (entries) => {
      if (entries.some((entry) => entry.intersectionRatio >= 0.3)) open();
    },
    { root: stage.closest("#screen"), threshold: 0.3 },
  );
  observer.observe(stage);
  return () => {
    done = true;
    clearTimeout(timer);
    observer.disconnect();
  };
}
