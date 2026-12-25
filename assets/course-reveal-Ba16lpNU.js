/* empty css               */import{S as c,V as p,al as h,au as g}from"./App-DFb9JWmh.js";import{a as $}from"./course-content-DQ9ijucr.js";function v(n,m,s,o,a){const i=!!a,t=c.filter(r=>{var e;return((e=r.requires)==null?void 0:e.includes(s.id))&&a&&p(a,r)}).map(r=>r.topic),u=t.length?"Теперь доступен курс «"+t.join("», «")+"».":"Все уроки пройдены. К ним можно вернуться в любое время.";n(i?"Курс пройден!":o===1?"Курс открыт!":o===h?"Мастер курса!":"Новый уровень!",`
    <div class="moment-growth mentor-reveal" data-rarity="${s.theme}">
      <canvas width="720" height="560" role="img" aria-label="${s.course.topic}, уровень ${o}"></canvas>
      <strong>${s.course.topic} · Ур. ${o}</strong>
    </div><p>${i?u:$[s.id][o-1]}</p>`,"Отлично"),g(m.querySelector("canvas"),s.id,o,i)}export{v as r};
