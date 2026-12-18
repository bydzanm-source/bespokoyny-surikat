import { practiceDone } from "./practice-completion.js?v=101";
import { animateMeerkat, meerkatArt } from "./meerkat.js?v=101";

export function rememberCardContent(profile, card, level) {
  const keys = card.tasks || card.group==="moments" ?
    Array.from({length:6},(_,i)=>(level-1)*6+i) :
    card.chapters ? [level-1, level+6] : [level];
  const pending = profile.newCardContent ??= {};
  pending[card.id] = [...new Set([...(pending[card.id] || []),...keys])];
}

export function readCardContent(profile,card,index) {
  const pending=profile.newCardContent?.[card.id];
  if (!pending?.includes(index)) return false;
  const rest=pending.filter(key=>key!==index);
  if(rest.length) profile.newCardContent[card.id]=rest;
  else delete profile.newCardContent[card.id];
  return true;
}

export function mountGuideContent(guide,card,profile) {
  if(card.id==="wild") return;
  const pending=profile.newCardContent?.[card.id] || [];
  const controls=[];
  const attach=(control,index)=>controls.push([control,index]);
  for(const row of guide.querySelectorAll(".phrase-level:not(.locked)")){
    const level=Number(row.dataset.levelDetail);
    if(card.group==="moments"){
      row.querySelectorAll("li").forEach((li,i)=>{
        const link=document.createElement("button");
        link.type="button";
        link.className="guide-phrase-link";
        const text=li.firstChild;
        link.append(text);
        li.prepend(link);
        const index=(level-1)*6+i;
        link.dataset.openPhrase=index;
        attach(link,index);
      });
    }else if(card.tasks || card.chapters){
      row.querySelectorAll("[data-sun-task],[data-episode]").forEach(button=>attach(button,Number(button.dataset.sunTask ?? button.dataset.episode)));
    }else if(card.course){
      const button=row.querySelector("[data-exercise]");
      if(button){
        delete button.dataset.exercise;
        button.removeAttribute("aria-label");
        button.dataset.openExercise=level;
        button.textContent="Открыть задание";
        attach(button,level);
      }
    }else{
      let button=row.querySelector("[data-start-card]");
      if(!button && (pending.includes(level) || practiceDone(profile,card,level))){
        button=document.createElement("button");
        button.type="button";
        button.className="level-play";
        button.dataset.startCard=level;
        button.textContent="Начать";
        row.firstElementChild.append(button);
      }
      if(button)attach(button,level);
    }
  }
  guide.querySelectorAll(".guide-content > [data-sun-task],.guide-content > [data-start-card]").forEach(button=>{
    const index=Number(button.dataset.sunTask ?? button.dataset.startCard);
    if(index || button.hasAttribute("data-sun-task"))attach(button,index);
  });
  for (const [button,index] of controls) {
    if(!card.tasks && !card.chapters && !card.course && practiceDone(profile,card,index)){
      const mark=document.createElement("span");
      mark.className="practice-done-check";
      mark.setAttribute("aria-label","Пройдено");
      mark.textContent="✓";
      button.append(mark);
    }
    if(!pending.includes(index))continue;
    const label=document.createElement("small");
    label.className="content-new";
    label.textContent="Новое";
    const indicator=button.querySelector("b");
    button.insertBefore(label,indicator);
  }
  for(const row of guide.querySelectorAll(".phrase-level:not(.locked):has(.content-new)")){
    const tile=guide.querySelector(`[data-preview-level="${row.dataset.levelDetail}"]`);
    if(!tile)continue;
    tile.dataset.newContent="";
    tile.setAttribute("aria-label",tile.getAttribute("aria-label")+", есть новое");
  }
}

export function welcomeToPractice(screen,profile,card) {
  const page=screen.firstElementChild;
  if (!page || matchMedia("(prefers-reduced-motion: reduce)").matches) return () => {};
  const transition=page.animate([{opacity:.55,translate:"0 9px"},{opacity:1,translate:"0 0"}],
    {duration:430,easing:"cubic-bezier(.15,.7,.25,1)"});
  const gleam=document.createElement("i");
  gleam.className="practice-entry-glint";
  gleam.setAttribute("aria-hidden","true");
  gleam.style.setProperty("--entry-color",["#91ddff","#a9efa6","#d9a2ff","#ffe098"][card.rank]);
  screen.append(gleam);
  const flash=gleam.animate([{opacity:0,translate:"-68% 0"},{opacity:.78,offset:.35},{opacity:0,translate:"60% 0"}],
    {duration:750,easing:"ease-out"});
  flash.onfinish=()=>gleam.remove();
  // Daily and oasis scenes already stage a different action for each prompt.
  if(page.querySelector(".meerkat-rig")) return ()=>{transition.cancel();flash.cancel();gleam.remove();};
  const box=document.createElement("span");
  box.className="practice-entry-pet";
  box.setAttribute("aria-hidden","true");
  box.innerHTML=meerkatArt(profile.outfit,"happy","");
  const panel=page.querySelector(".moment-panel") || page.querySelector("h1");
  if(!panel){transition.cancel();flash.cancel();gleam.remove();return ()=>{};}
  panel.insertAdjacentElement(panel.matches("h1")?"afterend":"afterbegin",box);
  const pet=animateMeerkat(box.querySelector(".meerkat-rig"),{mood:"happy",action:card.chapters?"listen":"perk"});
  pet.play(card.chapters?"listen":"perk",card.chapters?1800:800);
  let running=true;
  const stop=()=>{
    if(!running)return;
    running=false;
    pet.stop();
  };
  const hold=setTimeout(stop,3600);
  return ()=>{transition.cancel();flash.cancel();gleam.remove();clearTimeout(hold);stop();};
}
