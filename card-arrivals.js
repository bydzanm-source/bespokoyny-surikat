import { cards, status } from "./cards.js?v=10";
import { saveProfile } from "./game.js?v=23";
import { sparkle } from "./effects.js?v=2";

// Store just the unseen delta. Copy totals and unlocks still belong to the game.
export function rememberArrival(profile, {card,amount}) {
  const pending = profile.chestArrivals ??= {};
  const total = (pending[card.id] || 0) + amount;
  delete pending[card.id];
  pending[card.id] = total;
}

function arrivals(profile) {
  return Object.keys(profile.chestArrivals || {}).map(id=>cards.find(c=>c.id===id)).filter(Boolean);
}

export function latestArrival(profile, group) {
  return arrivals(profile).reverse().find(card=>!group || card.group===group);
}

export function markArrivals(profile) {
  const pending = arrivals(profile);
  const tab = document.querySelector('#tabs [data-go="courses"]');
  tab.setAttribute("aria-label",pending.length ? "Коллекция, пополнений: "+pending.length : "Коллекция");
  const icon = tab.querySelector(".tab-icon");
  let badge = icon.querySelector(".arrival-badge");
  if (pending.length) {
    if (!badge) {
      badge = document.createElement("span");
      badge.className = "arrival-badge";
      badge.setAttribute("aria-hidden","true");
      icon.append(badge);
    }
    badge.textContent = pending.length;
  } else badge?.remove();
  document.querySelectorAll(".deck-groups button,.quiet-switch button").forEach(button=>{
    const {group,quietMode,trainingPage} = button.dataset;
    const unread = pending.some(card=>group ? card.group===group :
      quietMode ? card.group==="quiet" && card.stories===(quietMode==="stories") :
      card.group==="training" && Boolean(card.tasks)===(trainingPage==="0"));
    button.classList.toggle("has-arrivals",unread);
  });
}

function meter(label, need, count) {
  const track = document.createElement("span");
  track.className = "copy-track";
  track.setAttribute("aria-hidden","true");
  track.style.setProperty("--step",100/need+"%");
  label.append(track);
  const set = n => track.style.setProperty("--fill",Math.min(n/need,1)*100+"%");
  set(count);
  return set;
}

function sendSparks(tile,tag,label) {
  const box = tile.getBoundingClientRect();
  const end = label.getBoundingClientRect();
  const dx = end.x + end.width/2 - box.x - tag.offsetLeft;
  const dy = end.bottom - 5 - box.y - tag.offsetTop;
  const count = tile.dataset.rarity==="legendary" ? 9 : 5;
  for (let i=0;i<count;i++) {
    const spark = document.createElement("i");
    spark.className = "copy-spark";
    spark.style.left = tag.offsetLeft+"px";
    spark.style.top = tag.offsetTop+"px";
    tile.append(spark);
    const angle = 2.4*i;
    spark.animate([
      {transform:"scale(0)",opacity:0},
      {transform:`translate(${Math.cos(angle)*49}px,${Math.sin(angle)*32}px) rotate(90deg)`,opacity:1,offset:.36},
      {transform:`translate(${dx}px,${dy}px) rotate(220deg) scale(.35)`,opacity:.95}
    ],{duration:590,delay:125+i*56,easing:"ease-in",fill:"backwards"}).onfinish=()=>spark.remove();
  }
}

export function watchArrivals(screen,dialog,profile,focus,chime) {
  const pending = arrivals(profile);
  const targets = new Map();
  for (const tile of screen.querySelectorAll(".moment-card[data-card],.joker-wallet")) {
    const wild = tile.classList.contains("joker-wallet");
    const id = wild ? "wild" : tile.dataset.card;
    const card = cards.find(c=>c.id===id);
    const {need,pieces} = status(profile,card);
    if (!need) continue;
    const label = tile.querySelector(wild ? "div:last-child b" : ".moment-copies");
    const fill = meter(label,need,pieces);
    if (pending.includes(card)) targets.set(tile,{id, label, fill, need, pieces, wild});
  }
  if (!targets.size) return () => {};

  const quiet = matchMedia("(prefers-reduced-motion: reduce)");
  const frames = new Set();
  const observer = new IntersectionObserver(entries=>{
    for (const entry of entries) {
      const tile = entry.target;
      if (entry.intersectionRatio < .65 || dialog.open || document.hidden || !targets.has(tile)) continue;
      observer.unobserve(tile);
      show(tile,targets.get(tile));
      targets.delete(tile);
    }
  },{root:screen,threshold:.65});

  function start() {
    if (dialog.open || document.hidden || !targets.size) return;
    if (focus) {
      const tiles = [...targets.keys()];
      const tile = pending.slice().reverse().map(c=>tiles.find(t=>targets.get(t).id===c.id)).find(Boolean);
      const r = tile.getBoundingClientRect(), box = screen.getBoundingClientRect();
      if (r.top<box.top+12 || r.bottom>box.bottom-12) screen.scrollTop += r.top-box.top-(box.height-r.height)/2;
      focus = false;
    }
    observer.disconnect();
    targets.forEach((entry,tile)=>observer.observe(tile));
  }

  function show(tile,{id,label,fill,need,pieces,wild}) {
    const amount = profile.chestArrivals[id];
    if (!amount) return;
    const text = label.firstChild;
    const final = text.nodeValue;
    const from = wild ? (pieces+amount)%2 : Math.max(0,pieces-amount);
    const to = from+amount;
    const assembled = wild && to>=need;
    const crossing = from<need && to>=need;
    const stock = wild && tile.querySelector("div:first-of-type b");
    const color = getComputedStyle(tile).getPropertyValue("--moment-rim").trim() || "#ffdc70";
    const tag = document.createElement("span");
    tag.className = "arrival-gain";
    tag.textContent = "+"+amount;
    tag.setAttribute("aria-hidden","true");
    tile.append(tag);
    tile.classList.add("receiving");
    if (crossing) tile.classList.add("charging");
    const clear = () => {
      tag.remove();
      tile.classList.remove("receiving");
    };
    if (quiet.matches) setTimeout(clear,1800);
    else {
      tag.addEventListener("animationend",clear,{once:true});
      tag.addEventListener("animationcancel",clear,{once:true});
      sendSparks(tile,tag,label);
    }
    if (assembled) stock.textContent = "×"+(profile.jokers-Math.floor(to/need));
    let frame, last = from;
    const begin = performance.now();
    function tick(now) {
      frames.delete(frame);
      const t = quiet.matches ? 1 : Math.max(0,Math.min(1,(now-begin-360)/(assembled ? 550 : 820)));
      const n = from+(to-from)*(1-(1-t)**2);
      const count = Math.floor(n);
      fill(wild ? Math.min(n,need) : n);
      if (t===0 || count!==last) text.nodeValue = (wild ? Math.min(count,need) : count)+" / "+need;
      if (!quiet.matches && count!==last) {
        chime(660+110*Math.min(count,need));
        last = count;
      }
      if (!quiet.matches && now-begin<1180) {
        frame = requestAnimationFrame(tick);
        frames.add(frame);
        return;
      }
      tile.classList.remove("charging");
      text.nodeValue = final;
      fill(pieces);
      if (assembled) stock.textContent = "×"+profile.jokers;
      if (!quiet.matches) {
        const hit = assembled ? stock : label;
        sparkle(hit, color, crossing ? 47 : 29);
        hit.animate([{}, {scale:"1.18",filter:"brightness(1.7)",offset:.34}, {}],360);
        if (crossing) chime(1568,.11);
      }
      if (profile.chestArrivals[id]===amount) {
        delete profile.chestArrivals[id];
        saveProfile(profile);
        markArrivals(profile);
      }
    }
    tick(begin);
  }
  const init = requestAnimationFrame(start);
  document.addEventListener("visibilitychange",start);
  dialog.addEventListener("close",start);
  return () => {
    cancelAnimationFrame(init);
    frames.forEach(cancelAnimationFrame);
    observer.disconnect();
    document.removeEventListener("visibilitychange",start);
    dialog.removeEventListener("close",start);
  };
}
