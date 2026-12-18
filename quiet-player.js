import { momentImage, momentLevel } from "./moments.js?v=5";
import { clockText, episodeAt, episodeKey } from "./quiet.js?v=2";
import { bedName, narrator, soundscape } from "./quiet-audio.js?v=1";

async function loadLines(card,index) {
  if (!card.stories) return (await import("./quiet-practices.js?v=1")).meditationScripts[card.index*14+index];
  const library=card.rank<2 ? (await import("./quiet-dusk.js?v=1")).duskTales
    : (await import("./quiet-moon.js?v=1")).moonTales;
  return library[(card.rank%2)*14+index];
}

export function quietPlayer(screen,profile,card,index,save) {
  const [title,seconds]=episodeAt(card,index);
  const dream=card.id==="dream";
  const spoken=dream ? seconds-600 : seconds;
  const breath=card.id==="lake" && (index===1 || index===2);
  const stored=profile.quietProgress?.[episodeKey(card,index)];
  let position=Math.min(seconds-1,Math.max(0,Number(stored?.position)||0));
  let elapsed=stored?.elapsed || 0;
  let playing=false, disposed=false, complete=false, changed=false;
  let started, timer, lines, starts, last=-1, audio;
  screen.innerHTML=`<section class="page courses deck moment-detail quiet-detail quiet-player" data-rarity="${card.theme}">
    <button class="deck-back" data-go="card">‹ ${card.title}</button>
    <div class="moment-hero">${momentImage(card,momentLevel(profile,card))}</div>
    <h1 class="quiet-title">${title}</h1>
    <div class="moment-panel">
      <div class="quiet-clock"><time></time><input type="range" min="0" max="${seconds-1}" aria-label="Позиция в сеансе"><span>${clockText(seconds)}</span></div>
      <div class="quiet-controls">
        <button data-prev aria-label="Предыдущий фрагмент">‹</button>
        <button class="primary" data-toggle disabled>Загрузка…</button>
        <button data-next aria-label="Следующий фрагмент">›</button>
      </div>
      <div class="quiet-options">
        <button data-voice aria-pressed="true">Голос</button>
        <button data-bg aria-pressed="true">${bedName(card)}</button>
      </div>
      <div class="quiet-rhythm" hidden><span></span><b></b></div>
      <div class="quiet-text" role="status"></div>
      <small class="moment-note" data-message></small>
      ${dream ? '<p class="moment-note">Голос постепенно стихнет. Последние 10 минут звучит только прибой.</p>' : ""}
      <details><summary>${card.stories ? "Прочитать сказку" : "Все шаги"}</summary></details>
    </div>
  </section>`;
  const el=sel=>screen.querySelector(sel);
  const toggle=el("[data-toggle]"), prev=el("[data-prev]"), next=el("[data-next]");
  const range=el("input"), clock=el("time"), caption=el(".quiet-text"), message=el("[data-message]");
  const voice=el("[data-voice]"), bg=el("[data-bg]"), rhythm=el(".quiet-rhythm");
  const reduced=matchMedia("(prefers-reduced-motion: reduce)");
  const enabled=button=>button.getAttribute("aria-pressed")==="true";
  function disableVoice() {
    voice.disabled=true;
    voice.setAttribute("aria-pressed","false");
    voice.textContent="Без голоса";
    message.textContent="Русская озвучка недоступна на этом устройстве. Текст можно читать на экране.";
  }
  const reader=narrator(disableVoice);
  if(!window.speechSynthesis || !window.SpeechSynthesisUtterance) disableVoice();
  if(!window.AudioContext) {
    bg.disabled=true;
    bg.setAttribute("aria-pressed","false");
  }
  function playSound() {
    if (!enabled(bg)) return;
    try {
      audio ??= soundscape(card,index);
      audio.play();
    } catch {
      bg.disabled=true;
      bg.setAttribute("aria-pressed","false");
      message.textContent="Фоновый звук недоступен.";
    }
  }
  function speak() {
    if (!playing || !enabled(voice) || last<0 || last>=lines.length) return;
    reader.read(lines[last],dream ? Math.min(1,position/1100) : 0);
  }
  function pace() {
    rhythm.hidden=!breath || position<16 || position>=starts[lines.length-1];
    if(rhythm.hidden) return;
    const square=index===1;
    const t=(position-16)%(square?16:12);
    const step=square ? Math.floor(t/4) : t<4 ? 0 : 2;
    const scale=step===0 ? t/4 : step===1 ? 1 : step===2 ? (12-t)/(square?4:8) : 0;
    rhythm.querySelector("span").style.transform=`scale(${reduced.matches?1:.6+scale})`;
    const count=Math.ceil((square ? 4-t%4 : t<4 ? 4-t : 12-t));
    rhythm.querySelector("b").textContent=["Вдох","Пауза","Выдох","Пауза"][step]+" · "+count;
  }
  function update(scrubbing=false) {
    clock.textContent=clockText(position);
    range.value=String(Math.floor(position));
    const current=starts.findLastIndex(mark=>mark<=position);
    if (current!==last) {
      last=current;
      caption.textContent=lines[last] ?? "Только звуки ночи";
      prev.disabled=last<=0;
      next.disabled=last>=starts.length-1;
      reader.cancel();
      if(!scrubbing) speak();
    }
    pace();
  }
  function stop() {
    clearInterval(timer);
    playing=false;
    reader.cancel();
    audio?.pause();
    toggle.textContent=position ? "Продолжить" : "Начать";
  }
  function tick() {
    const previous=position;
    position=Math.min(seconds,(performance.now()-started)/1000);
    elapsed+=position-previous;
    if(position>=seconds) {
      stop();
      complete=true;
      const finished=elapsed>=seconds*.8;
      const copy=save(0,finished,0);
      elapsed=0;
      clock.textContent=clockText(seconds);
      range.value=String(seconds-1);
      rhythm.hidden=true;
      toggle.textContent="Ещё раз";
      caption.textContent=card.stories?"Сказка закончилась. Доброй ночи!":"Практика завершена.";
      message.textContent=copy ? `+1 копия карты «${card.title}»` : finished ? "" : "Чтобы засчитать сеанс, пройди хотя бы 80% без перемотки.";
      return;
    }
    if(Math.floor(previous/30)!==Math.floor(position/30)) checkpoint();
    if(enabled(bg)) audio?.fade(seconds-position);
    update();
  }
  function seek(value,scrubbing=false) {
    if(complete) message.textContent="";
    complete=false;
    position=Math.min(seconds-1,Math.max(0,value));
    started=performance.now()-position*1000;
    if(!playing) toggle.textContent=position?"Продолжить":"Начать";
    last=-1;
    update(scrubbing);
  }
  function checkpoint() {
    if(changed && !complete) save(position,false,elapsed);
  }
  async function load() {
    toggle.disabled=range.disabled=prev.disabled=next.disabled=true;
    try {
      lines=await loadLines(card,index);
    } catch {
      if(disposed) return;
      caption.textContent="Не удалось загрузить текст. Проверь подключение.";
      toggle.disabled=false;
      toggle.textContent="Загрузить снова";
      toggle.onclick=load;
      return;
    }
    if(disposed) return;
    const paragraphs=lines;
    if(card.stories) {
      lines=paragraphs.flatMap(text=>text.split(/(?<=[.!?…])\s+(?=[А-ЯЁ«])/u));
    }
    // Reserve speaking time for each cue and spread the ambient pauses evenly.
    const lengths=lines.map(line=>line.length/10);
    const gap=(spoken-lengths.reduce((sum,n)=>sum+n,0))/lines.length;
    let offset=0;
    starts=lengths.map(duration=>{
      const mark=Math.round(offset);
      offset+=duration+gap;
      return mark;
    });
    if(dream) starts.push(spoken);
    const details=el("details");
    for(const line of paragraphs) {
      const paragraph=document.createElement("p");
      paragraph.textContent=line;
      details.append(paragraph);
    }
    toggle.disabled=range.disabled=false;
    seek(position);
    toggle.onclick=()=>{
      if(playing) {
        stop();
        checkpoint();
        return;
      }
      if(complete) seek(0);
      playing=changed=true;
      toggle.textContent="Пауза";
      started=performance.now()-position*1000;
      playSound();
      speak();
      timer=setInterval(tick,200);
    };
  }
  prev.onclick=()=>{ changed=true; seek(starts[last-1]); };
  next.onclick=()=>{ changed=true; seek(starts[last+1]); };
  range.oninput=()=>{
    changed=true;
    seek(Number(range.value),true);
  };
  range.onchange=speak;
  voice.onclick=()=>{
    voice.setAttribute("aria-pressed",String(!enabled(voice)));
    if(enabled(voice)) speak();
    else reader.cancel();
  };
  bg.onclick=()=>{
    bg.setAttribute("aria-pressed",String(!enabled(bg)));
    if(!enabled(bg)) audio?.pause();
    else if(playing) playSound();
  };
  load();
  window.addEventListener("pagehide",checkpoint);
  return ()=>{
    disposed=true;
    clearInterval(timer);
    reader.cancel();
    audio?.stop();
    window.removeEventListener("pagehide",checkpoint);
    checkpoint();
  };
}
