/* empty css               */import{Z as u,$ as p,ar as h,aA as $}from"./App-C3r1Rxk0.js";import{a as g}from"./course-content-DQ9ijucr.js";function v(n,m,s,r,a){const i=!!a,t=u.filter(o=>{var e;return((e=o.requires)==null?void 0:e.includes(s.id))&&a&&p(a,o)}).map(o=>o.topic),c=t.length?"Теперь доступен курс «"+t.join("», «")+"».":"Все уроки пройдены. К ним можно вернуться в любое время.";n(i?"Курс пройден!":r===1?"Курс открыт!":r===h?"Мастер курса!":"Новый уровень!",`
    <div class="moment-growth mentor-reveal" data-rarity="${s.theme}">
      <canvas width="720" height="560" role="img" aria-label="${s.course.topic}, уровень ${r}"></canvas>
      <strong>${s.course.topic} · Ур. ${r}</strong>
    </div><p>${i?c:g[s.id][r-1]}</p>`,"Отлично"),$(m.querySelector("canvas"),s.id,r,i)}export{v as r};
