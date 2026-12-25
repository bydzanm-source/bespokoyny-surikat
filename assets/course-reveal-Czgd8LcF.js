/* empty css               */import{a4 as u,a6 as p,ay as h,aH as g}from"./App-DmIsQXXr.js";import{a as $}from"./course-content-DQ9ijucr.js";function v(n,m,s,a,r){const i=!!r,t=u.filter(o=>{var e;return((e=o.requires)==null?void 0:e.includes(s.id))&&r&&p(r,o)}).map(o=>o.topic),c=t.length?"Теперь доступен курс «"+t.join("», «")+"».":"Все уроки пройдены. К ним можно вернуться в любое время.";n(i?"Курс пройден!":a===1?"Курс открыт!":a===h?"Мастер курса!":"Новый уровень!",`
    <div class="moment-growth mentor-reveal" data-rarity="${s.theme}">
      <canvas width="720" height="560" role="img" aria-label="${s.course.topic}, уровень ${a}"></canvas>
      <strong>${s.course.topic} · Ур. ${a}</strong>
    </div><p>${i?c:$[s.id][a-1]}</p>`,"Отлично"),g(m.querySelector("canvas"),s.id,a,i)}export{v as r};
