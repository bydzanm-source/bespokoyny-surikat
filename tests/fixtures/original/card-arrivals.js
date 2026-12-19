import { burstUpgrade } from "./upgrade-effects.js?v=1";
import { cards, status, collectionGroup } from "./cards.js?v=23";
import { saveProfile, quantityOf } from "./game.js?v=24";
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
  return arrivals(profile).reverse().find(card=>!group || collectionGroup(card.group)===group);
}

export function markArrivals(profile) {
  const pending = arrivals(profile);
  const tab = document.querySelector('#tabs [data-go="courses"]');
  tab.setAttribute("aria-label",pending.length ? "Коллекция, пополнений: "+pending.length : "Коллекция");
  const icon = tab.querySelector(".tab-icon");
  const count = Object.keys(profile.itemArrivals || {}).length;
  if (count) tab.setAttribute("aria-label",tab.getAttribute("aria-label")+", новых вещей: "+count);
  for (const host of [icon,...document.querySelectorAll('#screen :is(.deck-switch button,.shop-collection,.text-button)[data-go="wardrobe"]')]) {
    let sign = host.querySelector(".item-badge");
    if (!count) { sign?.remove(); continue; }
    if (!sign) {
      sign = document.createElement("span");
      sign.className = "item-badge";
      sign.title = "Новые вещи";
      host.append(sign);
    }
    sign.textContent = count;
    sign.setAttribute("aria-label","Новых вещей: "+count);
  }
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
  document.querySelectorAll(".deck-groups button,.moment-section").forEach(element=>{
    const {group,momentSection} = element.dataset;
    const unread = pending.some(card=>group ? collectionGroup(card.group)===group :
      (card.group==="training" && !card.tasks ? "classic" : card.group)===momentSection);
    element.classList.toggle("has-arrivals",unread);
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

export function watchArrivals(screen,dialog,profile,focus,chime,upgrades) {
  const pending = arrivals(profile);
  const targets = new Map();
  for (const tile of screen.querySelectorAll(".moment-card[data-card],.joker-wallet")) {
    const wild = tile.classList.contains("joker-wallet");
    const id = wild ? "wild" : tile.dataset.card;
    const card = cards.find(c=>c.id===id);
    const {level,need,pieces} = status(profile,card);
    const upgrade = upgrades.get(id);
    if (!need && !upgrade) continue;
    const label = tile.querySelector(wild ? "div:last-child b" : ".moment-copies");
    const fill = meter(label,need || upgrade.need,pieces);
    if (upgrade || pending.includes(card)) targets.set(tile,{id,label,fill,need,pieces,wild,level,upgrade,rank:card.rank});
  }
  if (!targets.size) return () => {};

  const quiet = matchMedia("(prefers-reduced-motion: reduce)");
  const frames = new Set();
  const restores = new Set();
  const observer = new IntersectionObserver(entries=>{
    for (const entry of entries) {
      const tile = entry.target;
      if (entry.intersectionRatio < .65 || dialog.open || document.hidden || !targets.has(tile)) continue;
      observer.unobserve(tile);
      const target=targets.get(tile);
      targets.delete(tile);
      if (target.upgrade) showUpgrade(tile,target);
      else show(tile,target);
    }
  },{root:screen,threshold:.65});

  let focusUpgrade=true;
  function start() {
    if (dialog.open || document.hidden || !targets.size) return;
    const options=[...targets];
    const upgradeTile=focusUpgrade && [...upgrades.keys()].reverse()
      .map(id=>options.find(([,target])=>target.id===id)?.[0]).find(Boolean);
    const arrivalTile=focus && pending.slice().reverse()
      .map(card=>options.find(([,target])=>target.id===card.id)?.[0]).find(Boolean);
    const tile=upgradeTile || arrivalTile;
    if(tile){
      const r=tile.getBoundingClientRect(), box=screen.getBoundingClientRect();
      if (r.top<box.top+12 || r.bottom>box.bottom-12) screen.scrollTop += r.top-box.top-(box.height-r.height)/2;
    }
    focusUpgrade = focus = false;
    observer.disconnect();
    targets.forEach((entry,tile)=>observer.observe(tile));
  }

  function showUpgrade(tile,target) {
    const {id,label,fill,need,pieces,level,upgrade,rank}=target;
    const badge=tile.querySelector(".moment-level");
    if (!badge || level<=upgrade.level) {
      upgrades.delete(id);
      if (need && profile.chestArrivals?.[id]) show(tile,target);
      return;
    }
    const text=label.firstChild;
    const final=text.nodeValue;
    const newLevel=badge.textContent;
    const track=label.querySelector(".copy-track");
    let stopBurst, turn, frame, timeout;
    tile.classList.add("upgrade-return");
    tile.dataset.upgradeRank=rank;
    const seal=document.createElement("span");
    seal.className="upgrade-return-seal";
    seal.textContent="↑ +"+(level-upgrade.level);
    seal.setAttribute("aria-hidden","true");
    tile.append(seal);
    function cleanUpgrade(){
      cancelAnimationFrame(frame);
      clearTimeout(timeout);
      stopBurst?.();
      turn?.cancel();
      seal.remove();
      tile.classList.remove("upgrade-return");
      delete tile.dataset.upgradeRank;
      badge.textContent=newLevel;
      text.nodeValue=final;
      if(need)fill(pieces);else track.remove();
      restores.delete(cleanUpgrade);
    }
    restores.add(cleanUpgrade);
    function finish(){
      badge.textContent=newLevel;
      text.nodeValue=final;
      if(need)fill(pieces);else track.remove();
      upgrades.delete(id);
      if (need && profile.chestArrivals?.[id]) {
        cleanUpgrade();
        show(tile,target);
      } else timeout=setTimeout(cleanUpgrade,720);
    }
    if(quiet.matches){finish();return;}
    badge.textContent="Ур. "+upgrade.level;
    const duration=rank===3?1100:900;
    const begin=performance.now();
    const end=need ? Math.max(0,pieces-(profile.chestArrivals?.[id] || 0)) : 0;
    function update(now){
      const t=Math.max(0,Math.min(1,(now-begin)/duration));
      if(t>=.25 && !turn){
        badge.textContent=newLevel;
        turn=badge.animate([{opacity:.3,transform:"translateY(7px) scale(.8)"},
          {opacity:1,transform:"translateY(-2px) scale(1.19)",offset:.55},
          {opacity:1,transform:"none"}],{duration:480,easing:"ease-out"});
        stopBurst=burstUpgrade(tile.querySelector(".moment-art"),rank);
      }
      const p=Math.max(0,(t-.18)/.82);
      const n=end+(upgrade.pieces-end)*(1-p)**2;
      fill(n);
      text.nodeValue=Math.round(n)+" / "+(need || upgrade.need);
      if(t<1)frame=requestAnimationFrame(update);
      else finish();
    }
    update(begin);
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
    restores.forEach(restore=>restore());
    observer.disconnect();
    document.removeEventListener("visibilitychange",start);
    dialog.removeEventListener("close",start);
  };
}

export function rememberItems(profile,reward) {
  function add(item,n) {
    if (!item) return;
    const pending = profile.itemArrivals ??= {};
    pending[item.id] = (pending[item.id] || 0) + n;
  }
  if (reward.items) for (const [item,n] of reward.items) add(item,n);
  else add(reward.item,1);
  add(reward.bonusItem,1);
}

export function focusItem(screen,profile) {
  const tile = [...screen.querySelectorAll("[data-inventory-item]")].find(el=>profile.itemArrivals?.[el.dataset.inventoryItem]);
  if (!tile) return;
  const r = tile.getBoundingClientRect(), box = screen.getBoundingClientRect();
  if (r.top<box.top || r.bottom>box.bottom) screen.scrollTop += r.top-box.top-box.height*.23;
}

export function watchItems(screen,dialog,profile,focus,chime,upgrades) {
  const tiles = [...screen.querySelectorAll("[data-inventory-item]")].filter(el=>profile.itemArrivals?.[el.dataset.inventoryItem]);
  if (!tiles.length) return () => {};
  const quiet = matchMedia("(prefers-reduced-motion: reduce)");
  const running = new Map();
  function stop(tile) {
    cancelAnimationFrame(running.get(tile));
    running.delete(tile);
    tile.classList.remove("receiving");
    tile.querySelectorAll(".arrival-gain,.copy-spark").forEach(el=>el.remove());
    tile.querySelector(".inventory-qty").textContent = "×"+quantityOf(profile,tile.dataset.inventoryItem);
  }
  function show(tile,delay) {
    const id = tile.dataset.inventoryItem;
    const amount = profile.itemArrivals[id];
    const total = quantityOf(profile,id);
    const label = tile.querySelector(".inventory-qty");
    const start = performance.now() + delay;
    const tag = document.createElement("span");
    tag.className = "arrival-gain";
    tag.setAttribute("aria-hidden","true");
    tag.textContent = "+"+amount;
    function tick(now) {
      if (dialog.open || document.hidden) return stop(tile);
      const age = now-start;
      if (age >= 0 && !tag.isConnected) {
        tile.classList.add("receiving");
        tile.append(tag);
        if (!quiet.matches) sendSparks(tile,tag,label);
      }
      const t = quiet.matches ? 1 : Math.max(0,Math.min(1,(age-330)/700));
      label.textContent = "×"+(total-Math.round(amount*(1-t)**2));
      if (age < 1180) {
        running.set(tile,requestAnimationFrame(tick));
        return;
      }
      running.delete(tile);
      observer.unobserve(tile);
      if (!quiet.matches) {
        sparkle(label,getComputedStyle(tile).getPropertyValue("--rim-light").trim(),36);
        label.animate([{scale:1.55,filter:"brightness(2)"},{scale:1}],340);
        chime(784+delay);
      }
      setTimeout(()=>{ tag.remove();tile.classList.remove("receiving"); },650);
      if (profile.itemArrivals?.[id]===amount) {
        delete profile.itemArrivals[id];
        saveProfile(profile);
        markArrivals(profile);
      }
    }
    running.set(tile,requestAnimationFrame(tick));
  }
  const observer = new IntersectionObserver(entries=>{
    let delay = 0;
    for (const entry of entries) {
      const tile = entry.target;
      if (entry.intersectionRatio < .65) {
        if (running.has(tile)) stop(tile);
      } else if (!dialog.open && !document.hidden && !running.has(tile)) {
        show(tile,delay);
        delay += 95;
      }
    }
  },{root:screen,threshold:.65});
  function start() {
    if (document.hidden) {
      running.forEach((frame,tile)=>stop(tile));
      return;
    }
    if (dialog.open) return;
    if (focus) { focusItem(screen,profile); focus=false; }
    observer.disconnect();
    for (const tile of tiles) if (profile.itemArrivals?.[tile.dataset.inventoryItem]) observer.observe(tile);
  }
  const init = requestAnimationFrame(start);
  document.addEventListener("visibilitychange",start);
  dialog.addEventListener("close",start);
  return () => {
    cancelAnimationFrame(init);
    observer.disconnect();
    running.forEach((frame,tile)=>stop(tile));
    document.removeEventListener("visibilitychange",start);
    dialog.removeEventListener("close",start);
  };
}
