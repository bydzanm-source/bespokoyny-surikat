/* empty css               */import{bo as v,bs as y,bt as f,bu as x,av as w,aQ as k,aw as C}from"./App-C3r1Rxk0.js";import{a as L,c as T}from"./course-content-DQ9ijucr.js";import"./vendor-DA9KcuQA.js";import"./main-B7eaJZc4.js";import"./moment-content-BJbbTZPC.js";const j=L,h=T,B=["Базовые","Редкие","Эпические","Легендарные","Классика"],b=(t,s)=>s.lessons.filter(i=>v(t,i)).length;function W(t,s){return`<div class="moment-hero mentor-hero" data-rarity="${["common","rare","epic","legendary"][s.rank]}">
    ${w({id:s.id,group:"courses"},k(t,s))}</div>`}function q(t,s,i){return B.map((p,l)=>{const n=s.filter(e=>e.course.classic?l===4:e.rank===l);if(!n.length)return"";const m=n[0].course.lessons.length;return`<section class="mentor-row" data-rarity="${n[0].theme}">
      <div class="mentor-head"><h2>${p}</h2><span>${l===4?"3–5 уроков":m+" дней"}</span></div>
      <div class="moment-grid">${n.map(e=>{const d=e.course,{level:a,locked:g,need:u,pieces:$,ready:o}=i(t,e);if(g)return f(e);const c=b(t,d),r=d.lessons.length;return`<button data-card="${e.id}" data-rarity="${e.theme}" class="moment-card mentor-tile ${o?"is-ready":""}">
          <span class="moment-art">${x(e,a)}
            <span class="moment-level">${"Ур. "+a}</span>
            <span class="moment-copies">${u?o?"↑ "+$:$+" / "+u:"Макс."}</span>
          </span>
          <strong>${d.topic}</strong>
          <small>${c===r?"✓ Курс пройден":c?"Пройдено "+c+" из "+r:r+" уроков"}</small>
          <progress aria-label="Пройдено уроков" value="${c}" max="${r}"></progress>
        </button>`}).join("")}</div></section>`}).join("")}function z(t,s,{level:i,locked:p,pieces:l}){var $;const n=s.course,m=b(t,n),e=j[s.id],d=C(i,l),a=n.lessons.find(o=>!v(t,o)),g=`${a?`<button class="primary wide" data-read="${a.id}">${m||t.lessonProgress[a.id]?"Продолжить":"Начать"} · Урок ${m+1}</button>`:""}
    <button class="secondary wide" data-start-card>${a?"Все уроки":"✓ Курс пройден · Повторить"} · ${m} / ${n.lessons.length}</button>`,u=(($=t.courseExercises)==null?void 0:$[s.id])||[];return`<div class="guide-course-actions${s.id==="sleepy"&&!p?" sleep-course-actions":""}">${g}</div><div class="course-extra">
    <h2>Задания · ${u.length} из ${e.length}</h2>
    <p class="level-note">Каждый уровень карты открывает задание к курсу. Уроки можно проходить без улучшений.</p>
    ${y(s,p?0:i,(o,c)=>{const r=`<h4>${h[s.id][o-1]}</h4>`;return c?r:`${r}<p>${e[o-1]}</p>
        ${u.includes(o)?`<strong data-finished="${o}">✓ Выполнено</strong>`:`<button class="level-play" data-exercise="${o}" aria-label="Выполнено · ${h[s.id][o-1]}">Выполнено${d?" · +1 копия":""}</button>`}`})}</div>`}export{z as courseDetails,q as courseGrid,W as coursePortrait};
