import { syncProfile } from "./game.js?v=24";
import { sunlight } from "./training.js?v=7";
import { momentLevel, momentArt } from "./moments.js?v=9";
import { meerkatArt, mountMeerkat } from "./meerkat.js?v=11";
import { noteKeys, mountNote } from "./trainer-note.js?v=3";

export function localDate(now = new Date()) {
  return [now.getFullYear(), String(now.getMonth()+1).padStart(2,"0"), String(now.getDate()).padStart(2,"0")].join("-");
}

export function mountDaily(host, profile, open, journal) {
  const today = localDate();
  const key = "meerkat-sun-question";
  let preference="";
  try { preference=localStorage.getItem(key) || ""; } catch { /* Session-only when storage is disabled. */ }
  const [stamp, stored] = preference.split("|");
  let offset = stamp === today ? Number(stored) || 0 : 0;
  const pool = sunlight.flatMap(card => card.tasks.slice(0,6*momentLevel(profile,card)).map((task,index)=>({card,task,index})));
  const day = Math.floor(Date.parse(today+"T00:00:00Z")/86400000);
  function paint() {
    const {card,task,index} = pool[(day+Math.max(0,offset))%pool.length];
    host.innerHTML = `<article class="daily-sun" style="--art:url('${momentArt(card,momentLevel(profile,card))}')"><small>Сегодня · ${new Date().toLocaleDateString("ru",{day:"numeric",month:"long"})}</small>
      ${offset<0 ? '<h3>Вопрос на сегодня отложен</h3>' : `<h3>${task[0]}</h3><p>${task[2]}</p>`}
      <div>${offset<0 ? '<button data-next>Вернуть вопрос</button>' : '<button class="primary" data-answer>Ответить</button><button data-next>Другой вопрос</button><button data-skip>Пропустить</button>'}</div></article>
      <button class="secondary wide daily-journal" data-journal>Мои моменты</button>`;
    function change(next) {
      offset=next;
      try { localStorage.setItem(key,today+"|"+next); } catch { /* Keep the in-memory choice. */ }
      paint();
    }
    host.querySelector("[data-next]").onclick=()=>change(offset+1);
    if(offset>=0){
      host.querySelector("[data-answer]").onclick=()=>open(card.id,index);
      host.querySelector("[data-skip]").onclick=()=>change(-1);
    }
    host.querySelector("[data-journal]").onclick=journal;
  }
  paint();
}

export function mountDiary(screen, back, profile, saveProfile, arrival) {
  let disposed=false, closeEditor;
  screen.innerHTML='<section class="page courses deck moment-detail"><button class="deck-back">‹ Моменты</button><header class="moment-heading diary-cover"><h1>Мои моменты</h1><button class="secondary" data-cover></button><div data-cover-confirm hidden><p>Открыть обложку «Полярная ночь» за 2 кристалла?</p><button class="primary" data-buy>Купить за 2 ◆</button> <button class="secondary" data-cancel>Отмена</button></div><small role="status"></small></header><div class="diary-list" aria-live="polite">Открываем дневник…</div></section>';
  screen.querySelector(".deck-back").onclick=back;
  const list=screen.querySelector(".diary-list");
  const cover=screen.querySelector(".diary-cover");
  const coverButton=cover.querySelector("[data-cover]");
  const confirm=cover.querySelector("[data-cover-confirm]");
  const status=cover.querySelector("[role=status]");
  function updateCover(){
    const night=profile?.journalNightOwned && profile.journalNightActive;
    cover.classList.toggle("polar-night",!!night);
    coverButton.textContent=night ? "Вернуть обычную обложку" : profile?.journalNightOwned ? "Выбрать «Полярную ночь»" : "Обложка «Полярная ночь» · 2 ◆";
    confirm.hidden=true;
    coverButton.hidden=false;
  }
  coverButton.onclick=()=>{
    syncProfile(profile);
    status.textContent="";
    if(profile.journalNightOwned){
      profile.journalNightActive=!profile.journalNightActive;
      saveProfile(profile);
      updateCover();
    }else{
      confirm.hidden=false;
      coverButton.hidden=true;
      confirm.querySelector("[data-buy]").focus();
    }
  };
  confirm.querySelector("[data-cancel]").onclick=()=>{updateCover();coverButton.focus();};
  confirm.querySelector("[data-buy]").onclick=()=>{
    syncProfile(profile);
    if(!profile.journalNightOwned && profile.crystals<2){
      status.textContent="Для этой обложки нужно 2 кристалла.";
    }else{
      if(!profile.journalNightOwned)profile.crystals-=2;
      profile.journalNightOwned=profile.journalNightActive=true;
      saveProfile(profile);
      status.textContent="Обложка «Полярная ночь» открыта.";
    }
    updateCover();
    coverButton.focus();
  };
  updateCover();
  async function load() {
    try {
      const keys=await noteKeys();
      if(disposed)return;
      list.replaceChildren();
      keys.sort().reverse().sort((a,b)=>Number(b.includes("|"))-Number(a.includes("|")));
      for(const key of keys){
        const [date,id]=key.includes("|")?key.split("|"):["",key];
        const [tier,n]=id.split("-");
        const card=sunlight.find(c=>c.id===tier), task=card?.tasks[n];
        if(!task)continue;
        const row=document.createElement("details");
        row.innerHTML=`<summary><small>${date?new Date(date+"T12:00:00").toLocaleDateString("ru",{day:"numeric",month:"long",year:"numeric"}):"Ранние записи"} · ${card.title}</small><strong>${task[0]}</strong></summary><p>${task[2]}</p><div class="diary-editor"></div>`;
        list.append(row);
        const editor=row.querySelector(".diary-editor");
        const page=document.createElement("div");
        page.className="diary-leaf";
        const edit=document.createElement("button");
        edit.className="secondary diary-edit";
        edit.textContent="Редактировать";
        edit.setAttribute("aria-expanded","false");
        editor.before(page,edit);
        editor.hidden=true;
        edit.onclick=()=>{
          editor.hidden=!editor.hidden;
          edit.setAttribute("aria-expanded",String(!editor.hidden));
          edit.textContent=editor.hidden?"Редактировать":"Свернуть редактор";
          if(!editor.hidden)editor.querySelector("textarea")?.focus();
        };
        let release;
        row.ontoggle=()=>{
          if(disposed)return;
          if(row.open){
            closeEditor?.();
            let stopScene, stopReward;
            function show(note,fresh) {
              stopScene?.();
              stopReward?.();
              stopScene=diaryScene(page,profile,note,fresh);
              if(fresh && arrival?.key===key) {
                page.insertAdjacentHTML("beforeend",`<div class="moment-receipt">${arrival.receipt}</div>`);
                stopReward=arrival.mount?.(page.querySelector(".moment-receipt"));
                page.scrollIntoView({block:"start"});
                arrival=undefined;
              }
            }
            const unmount=mountNote(editor,key,note=>{
              editor.hidden=true;
              edit.textContent="Редактировать";
              edit.setAttribute("aria-expanded","false");
              show(note,true);
              page.scrollIntoView({block:"nearest"});
            },note=>show(note,arrival?.key===key));
            release=()=>{unmount();stopScene?.();stopReward?.();page.replaceChildren();editor.replaceChildren();
              editor.hidden=true;edit.textContent="Редактировать";edit.setAttribute("aria-expanded","false");};
            closeEditor=()=>{release?.();release=null;row.open=false;};
          } else if(release){release();release=null;closeEditor=null;}
        };
        if(key===arrival?.key){
          list.prepend(row);
          row.open=true;
        }
      }
      if(!list.children.length)list.textContent="Здесь появится твой первый сохранённый момент. Можно начать с пары слов, фото или голоса.";
    } catch { if(!disposed)list.textContent="Не удалось открыть дневник. Проверь доступ к данным сайта."; }
  }
  list.addEventListener("note-removed",event=>{
    const row=event.target.closest("details");
    closeEditor?.();closeEditor=null;row?.remove();
    if(!list.children.length)load();
  });
  load();
  return ()=>{disposed=true;closeEditor?.();};
}

function diaryScene(page,profile,note,fresh) {
  const blob=note.blob;
  const kind=blob ? (blob.type.startsWith("image/") ? "photo" : "voice") : "text";
  const action={text:"read",photo:"inspect",voice:"listen"}[kind];
  page.dataset.kind=kind;
  page.innerHTML=`<div class="diary-tableau">${meerkatArt(profile.outfit,"happy","Сурикат")}
    <div class="diary-keepsake"></div></div><div class="diary-answer"></div>`;
  const prop=page.querySelector(".diary-keepsake");
  const answer=page.querySelector(".diary-answer");
  let url, audio;
  if(blob)url=URL.createObjectURL(blob);
  if(kind==="photo"){
    const photo=new Image();
    photo.alt="Фотография из записи";
    photo.src=url;
    prop.append(photo);
  }else if(kind==="voice"){
    for(const height of [14,32,21,42,30,17,27]){
      const bar=document.createElement("i");
      bar.style.height=height+"px";
      prop.append(bar);
    }
    audio=document.createElement("audio");
    audio.controls=true;
    audio.preload="metadata";
    audio.src=url;
    audio.setAttribute("aria-label","Прослушать запись");
    answer.append(audio);
  }else{
    prop.innerHTML='<i></i><i></i><i></i>';
  }
  if(note.text){
    const words=document.createElement("p");
    words.textContent=note.text;
    answer.append(words);
  }
  page.classList.remove("ink-arrival");
  if(fresh){void page.offsetWidth;page.classList.add("ink-arrival");}
  const pet=mountMeerkat(page.querySelector(".meerkat-rig"),"happy");
  const reduced=matchMedia("(prefers-reduced-motion: reduce)");
  let start=performance.now(), frame;
  function draw(now){
    const elapsed=(now-start)/1000;
    const playing=audio && !audio.paused;
    pet.draw({time:now/1000,elapsed,action:playing || elapsed<3.6 ? action : null,
      observing:true,look:.6,sit:kind==="text" ? .45 : 0},1);
    if(!reduced.matches && (playing || elapsed<3.7))frame=requestAnimationFrame(draw);
  }
  function resume(){
    cancelAnimationFrame(frame);
    if(!document.hidden)draw(performance.now());
  }
  if(audio){
    audio.onplay=()=>{start=performance.now();page.classList.add("listening");resume();};
    audio.onpause=()=>{page.classList.remove("listening");resume();};
  }
  reduced.addEventListener("change",resume);
  document.addEventListener("visibilitychange",resume);
  resume();
  return ()=>{
    cancelAnimationFrame(frame);
    reduced.removeEventListener("change",resume);
    document.removeEventListener("visibilitychange",resume);
    pet.destroy();
    page.classList.remove("listening");
    if(audio){audio.onpause=null;audio.pause();}
    if(url)URL.revokeObjectURL(url);
  };
}
