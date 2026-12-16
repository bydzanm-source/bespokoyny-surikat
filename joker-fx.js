import { paintCast } from "./joker-cast.js?v=1";
import { paintJoker } from "./joker-art.js?v=1";

const clamp=n=>Math.min(1,Math.max(0,n));
const ease=t=>t*t*(3-2*t);
const pitch={courses:493.88, training:587.33, positive:659.25, quiet:392};
export const shardArt=assembled=>`<span aria-hidden="true" class="joker-shard${assembled?" is-whole":""}"><i></i><i></i></span>`;

function animate(dialog,duration,paint,mask,chime){
  const reduced=matchMedia("(prefers-reduced-motion: reduce)");
  dialog.scrollTop=0;
  const canvas=dialog.querySelector("canvas");
  const start=performance.now();
  const base=pitch[mask.id];
  let struck=false;
  function frame(now){
    if(!canvas.isConnected || !dialog.open)return;
    const t=reduced.matches?1:clamp((now-start)/duration);
    paint(canvas,t);
    if(!struck && t>=.42){
      struck=true;
      chime(base*1.5);
      chime(base*2,.12);
    }
    if(t<1)requestAnimationFrame(frame);
  }
  if(!reduced.matches)chime(base);
  frame(start);
}

const scene=(mask,title)=>`<div class="moment-growth joker-show" data-rarity="${mask.theme}">
  <canvas width="720" height="560" role="img" aria-label="${title}"></canvas><strong>${title}</strong></div>`;

export function revealMask(showDialog,dialog,mask,{level,assembled},chime){
  showDialog(level===7?"Высшая маска!":"Маска улучшена!",
    scene(mask,mask.title+" · Ур. "+level)+`
    <div class="joker-bonus">${shardArt(assembled)}<b>${assembled?"Джокер собран! +1":"Обрывок джокера · 1 / 2"}</b></div>`,"Отлично");
  animate(dialog,2450,(canvas,t)=>{
    paintJoker(canvas,mask.id,level-1+ease(clamp((t-.1)/.74)),t*3,t);
  },mask,chime);
}

export function paintTransfer(canvas,mask,rank,card,level,paint,t,source,target) {
  const grow=clamp((t-.38)/.56);
  if(t<.5)paintJoker(source,mask.id,rank,t*4);
  if(t>=.35)paint(target,card.id,level-1+ease(grow),t*3.2,grow);
  paintCast(canvas,mask.id,source,target,t);
}

export function castJoker(showDialog,dialog,mask,rank,card,level,paint,chime,fromMask){
  const source=document.createElement("canvas");
  source.width=540;
  source.height=420;
  const target=source.cloneNode();
  if(card.group==="quiet")target.height=360;
  const title=(card.course?.mentor || card.title)+" · Ур. "+level;
  showDialog("Джокер применён!",scene(mask,title)+`
    <p>${mask.title} · Ур. ${rank}</p>
    ${fromMask ? `<button class="joker-link" data-reward-card="${card.id}">К улучшенной карте ›</button>` : ""}`,"Отлично");
  animate(dialog,3200,(canvas,t)=>paintTransfer(canvas,mask,rank,card,level,paint,t,source,target),mask,chime);
}
