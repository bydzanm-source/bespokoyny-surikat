import{z as U,A as W,B as K,C as J,D as X,E as Y,F as t1,G as e1,H as l1,I as r1,J as A,K as T,L as a1,m as i1,M as o1,N as s1,O as f1,P as c1,Q as n1,R as d1,S as p1}from"./App-COtI1Vdm.js";import{f as w,o as h1,i as I,j as F,s as u1,g as z,b as V,d as H,c as m1,q as g1,m as y1,t as E}from"./main-D4-ezs12.js";import"./vendor-DA9KcuQA.js";import"./course-content-DQ9ijucr.js";import"./moment-content-BJbbTZPC.js";function G(t,e){return Array.from({length:t},(s,r)=>e(r)).join("")}const P="M0-6Q1-1 5 0 1 1 0 6-1 1-5 0-1-1 0-6",M1={D01:G(3,t=>`<ellipse style="--i:${t}" rx="33" ry="15" cy="7" stroke="#adfff8" fill="none" stroke-width="2"/>`),D02:G(6,t=>`<g transform="rotate(${t*43-102})"><path style="--i:${t}" d="${P}" fill="#fff5a9"/></g>`),D03:G(12,t=>`<g transform="rotate(${30*t})"><path d="M0 -16L3 -21 0 ${t%2?-28:-37} -3 -21Z" fill="${t%2?"#ffb737":"#fff4a8"}"/></g>`),D04:G(5,t=>`<path style="--i:${t};--drift:${[19,-22,5,-11,29][t]}px" d="M0 5C-14-4-3-9 0-4 3-9 14-4 0 5" fill="${t%2?"#ff6799":"#ffc9d5"}" stroke="#fff1df"/>`),D05:G(8,t=>`<g transform="rotate(${t*45})"><path style="--i:${t%3}" d="M0-10 4 0 0 10-4 0Z" fill="${t%2?"#d38cff":"#ffebff"}"/></g>`),D06:G(6,t=>`<g transform="rotate(${t*60})"><path style="--i:${t%3}" fill="${t%2?"#c1f87b":"#78f6c4"}" d="M0 6Q-8-4 4-9 7 3 0 6L2-4Z"/></g>`),D07:`<g stroke="#aeffff" stroke-width="2.1" fill="none" stroke-linecap="round">
    <circle r="20" stroke-dasharray="21.4 10"/><path d="M-26 0h9M26 0h-9M0-26v9M0 26v-9"/></g>`,D08:G(8,t=>`<g transform="rotate(${45*t})"><path style="--i:${t}" d="M-4 -23l3 3 6-7" stroke="#a4ffe9" stroke-width="2.6" stroke-linecap="round" fill="none"/></g>`),D09:`<path d="M-33 10l13-16 7 3 15-19 6 3 16-17" pathLength="1" stroke-dasharray="1" stroke-width="2" fill="none" stroke="#ffdfa1"/>
    <g transform="translate(24 -36)"><path d="${P}" fill="#fff2ba"/></g>`};function b1(t){return`<svg class="petal-effect" viewBox="-42 -42 84 84" aria-hidden="true">${M1[t]}</svg>`}const x1=["Спокойствие","Сон","Настроение","Близость","Самооценка","Забота","Внимание","Привычки","Цели"],R=t=>t*2*Math.PI/w.length-Math.PI/2,q=(t,e)=>[150+t*Math.cos(e),150+t*Math.sin(e)].map(s=>s.toFixed(2)).join(" ");function Q1(t){const e=Math.PI/w.length;return`M ${q(51,t-e*.72)} Q ${q(107,t-e*1.14)} ${q(134,t-e*.68)}
    Q ${q(151,t)} ${q(134,t+e*.68)} Q ${q(107,t+e*1.14)} ${q(51,t+e*.72)}
    A 51 51 0 0 0 ${q(51,t-e*.72)} Z`}function Z1(t,e,s,r,g){return`<div class="matrix-wheel${t?" revealed":""}${e.length?" rose-celebration":""}" role="group" aria-label="Роза ветров · девять направлений">
    <i class="matrix-halo" aria-hidden="true"></i>
    <svg class="matrix-geometry" viewBox="0 0 300 300" aria-hidden="true">
      <defs>${w.map((l,i)=>`<radialGradient id="glass-${i}" gradientUnits="userSpaceOnUse" cx="150" cy="150" r="143">
        <stop offset=".32" stop-color="#161330"/><stop offset=".63" stop-color="${l.color}" stop-opacity=".38"/>
        <stop offset=".93" stop-color="${l.color}" stop-opacity=".68"/><stop offset=".96" stop-color="${l.color}" stop-opacity=".84"/><stop offset="1" stop-color="${l.color}"/>
      </radialGradient>`).join("")}</defs>
      <circle cx="150" cy="150" r="143" fill="#141538" stroke="#67455c" stroke-width="4"/>
      <circle cx="150" cy="150" r="145" fill="none" stroke="#ffd994" stroke-width="1.4"/>
      <circle class="rose-orbit" cx="150" cy="150" r="148" fill="none" stroke="#ffe0a2" stroke-dasharray="1 5"/>
      ${w.map((l,i)=>`<g transform="rotate(${i*40+20} 150 150)">
        <path fill="#edb259" d="M150 0l4 8-4 30-4-30Z"/><path fill="#fffada" d="M150 2v22l-3-16Z"/>
      </g>`).join("")}
      <g class="rose-comet" aria-hidden="true">
        <path d="M150 2a148 148 0 0 0-35 4q13-4 35-6" fill="#ffb751"/>
        <path fill="#fff8b4" d="M150-6l2 6 6 2-6 2-2 6-2-6-6-2 6-2Z"/>
      </g>
      <circle cx="150" cy="150" r="48" stroke="#ffcd75" fill="#1e213d"/>
      <circle cx="150" cy="150" r="44" stroke="#fdd592" stroke-dasharray="1 4" fill="none"/>
      ${w.map((l,i)=>`<path data-sector="${l.id}" d="${Q1(R(i))}" style="--petal:${l.color};--glass:url(#glass-${i});--sector:${i};--reveal-order:${e.indexOf(l.id)}" class="glass-petal ${e.includes(l.id)?"just-updated":""} ${t===l.id?"is-active":""} ${s(l.id)||r(l.id)?"is-known":""}" />`).join("")}
    </svg>
    <div class="matrix-jewel">${U("nav/matrix")}</div>
    ${w.map((l,i)=>{const L=s(l.id),k=r(l.id),x=L?"Есть отметки":k?"Выбрано":"Пока не изучено",v=33.5,y=R(i);return`<button type="button" class="matrix-petal${g===l.id?" petal-tapped":""}${e.includes(l.id)?" matrix-recent":""}" data-known="${L||k}"
        style="--petal:${l.color};--x:${Math.cos(y)*v}%;--y:${Math.sin(y)*v}%;--reveal-order:${e.indexOf(l.id)}" data-direction="${l.id}" aria-expanded="${t===l.id}"
        aria-label="${l.name} · ${x}${e.includes(l.id)?" · Обновлено":""}" title="${l.name}"><b aria-hidden="true">${W(l.id)}${g===l.id?b1(l.id):""}</b><span>${x1[i]}</span><small aria-hidden="true">${L?"●":k?"◉":"○"}</small></button>`}).join("")}</div>`}const k1=[[28,32],[44,12],[113,18],[129,43],[172,27],[195,9],[228,29],[277,16],[315,37],[338,10]].map(([t,e],s)=>`<path class="dwn-star" style="animation-delay:-${s*.6}s" transform="translate(${t} ${e}) scale(${.5+s%3*.24})" d="M0-6Q1-1 5 0Q1 1 0 6Q-1 1-5 0Q-1-1 0-6" fill="#fffbd2"/>`).join(""),w1=[[3,116,1.35],[34,94,.66],[57,112,1.06],[89,113,.53],[111,128,.87],[217,121,.54],[246,122,.78],[286,110,1.12],[318,96,.68],[353,115,1.54]].map(([t,e,s],r)=>`<g transform="translate(${t} ${e}) scale(${s}) rotate(${r%2?10:-11})"><use class="dwn-bloom" style="animation-delay:-${r*.42}s" href="#dwn-flower"/></g>`).join(""),$1={D01:`
    <defs>
      <linearGradient id="dwn-sky" x2="0" y2="1"><stop stop-color="#214299"/><stop offset=".47" stop-color="#8489da"/><stop offset=".72" stop-color="#ffbf94"/></linearGradient>
      <linearGradient id="dwn-sea" x2="0" y2="1"><stop stop-color="#a3fcef"/><stop offset=".32" stop-color="#28cbd0"/><stop offset="1" stop-color="#12548d"/></linearGradient>
      <linearGradient id="dwn-surf" x2=".28" y2="1"><stop stop-color="#9affdc"/><stop offset=".52" stop-color="#10b3bd"/><stop offset="1" stop-color="#163575"/></linearGradient>
      <linearGradient id="dwn-light"><stop stop-color="#fff5ac" stop-opacity="0"/><stop offset="1" stop-color="#fff5ac" stop-opacity=".85"/></linearGradient>
      <radialGradient id="dwn-flare"><stop stop-color="#fffee6"/><stop offset="1" stop-color="#ffe187" stop-opacity="0"/></radialGradient>
    </defs>
    <path fill="url(#dwn-sky)" d="M0 0H360V128H0Z"/>
    <circle cx="182" cy="82" r="73" fill="url(#dwn-flare)"/><circle cx="182" cy="82" r="25" fill="#fffbc5"/>
    <path fill="#ffc5bc" d="M0 49q9-18 25-12 18-21 34 4 15-2 22 8Zm277 3q8-11 20-8 9-16 25-10 15-25 38-17v35Z"/>
    <path fill="#7269ac" d="m0 65 43-12 47 17 20-9 47 21h49l56-15 30 3 48-18 20 7v42H0Z"/>
    <path fill="url(#dwn-sea)" d="M0 81H360V128H0Z"/>
    <path fill="#fff5a8" d="M146 82h68l-36 3 23 2-38 2 24 2-35 3 20-5-14-2 15-2Z"/>
    <g class="dwn-beam"><path fill="url(#dwn-light)" d="M248 33 93 9l-5 37Z"/><circle cx="248" cy="33" r="36" fill="url(#dwn-flare)"/></g>
    <path fill="#213369" d="m241 39-1-12 8-7 8 7-1 12h6l-4 5h-18l-4-5Z"/>
    <path fill="#ff674e" d="m237 28 11-9 11 9Z"/><path fill="#fff6a2" d="M243 30h10v8h-10Z"/>
    <path fill="#fff2cf" d="M240 44h16l6 36h-28Z"/>
    <path fill="#f45346" d="M239 50h18l2 10h-22Zm-3 17h24l2 11h-28Z"/>
    <path fill="#412c69" opacity=".37" d="M251 44h5l6 36h-11Z"/><path fill="#263369" d="M245 80V70a3 3 0 0 1 6 0v10Zm1-29h4v6h-4Z"/>
    <path fill="#175369" d="m278 77 5-12h-3l7-15 7 15h-3l6 12 4-9h-3l6-12 10 24Z"/>
    <path fill="#283268" d="m196 94 17-11 12-1 6-7 36-1 13-5 26 6 27 19Z"/>
    <path fill="#54c19c" d="m211 85 17-11 31 1 18-7 29 7 8 7-32-6-10 5-42-2Z"/>
    <path fill="#715782" d="m230 79 15 1-10 8-21 2Zm51-3 24 5 12 10-29-7Z"/>
    <path fill="none" stroke="#382f6a" stroke-width="2.2" stroke-linecap="round" class="dwn-gulls" d="M127 33q7-2 10 4 2-7 10-8m8-11q4-1 7 3 1-5 6-6m-65 6q6-1 8 4 1-5 5-6"/>
    <path fill="#0778a6" d="M0 93Q80 49 160 93T367 80v55H0Z"/>
    <g class="dwn-wave">
      <path fill="url(#dwn-surf)" d="M-20 99C51 95 52 33 106 40Q137 43 135 73C120 51 84 85 138 100Q162 109 197 99Q259 78 381 103V139H-20Z"/>
      <path fill="#55efdb" d="M-14 102C65 105 53 54 106 50Q82 59 84 84Q70 72 33 99Q73 79 95 91Q69 90 43 108Z"/>
      <path fill="#e1fff6" d="M16 91C52 78 63 36 96 39Q105 29 115 39Q130 35 133 50Q148 56 135 73Q132 60 118 63Q108 66 111 78Q99 69 112 57Q119 52 127 56Q121 44 106 49Q86 39 61 66Q38 88 16 91Z"/>
      <path fill="none" stroke="#98ffef" stroke-width="2" stroke-linecap="round" d="M100 58Q76 86 122 101M4 109Q19 111 32 107M131 106Q167 115 207 99M226 97h22m13 4h26"/>
      <g fill="#edfff8"><circle cx="79" cy="34" r="3"/><circle cx="67" cy="42" r="2"/><circle cx="144" cy="45" r="3"/><circle cx="150" cy="54" r="2"/><circle cx="131" cy="80" r="3"/></g>
    </g>
    <path fill="#123565" d="M0 120Q52 108 101 119T231 114T360 110V128H0Z"/>
    <path fill="#67e8d9" d="M159 124Q218 117 261 101L243 111Q292 95 342 106Q279 103 240 118L248 112Q212 124 159 124Z"/>`,D02:`
    <defs>
      <linearGradient id="dwn-night" x2="0" y2="1"><stop stop-color="#16134e"/><stop offset=".54" stop-color="#584899"/><stop offset="1" stop-color="#ec85ae"/></linearGradient>
      <radialGradient id="dwn-halo"><stop stop-color="#fff5a9" stop-opacity=".62"/><stop offset="1" stop-color="#ebacff" stop-opacity="0"/></radialGradient>
      <linearGradient id="dwn-fur" x2=".28" y2="1"><stop stop-color="#ffe17b"/><stop offset=".34" stop-color="#ff9234"/><stop offset="1" stop-color="#c33532"/></linearGradient>
      <path id="dwn-fir" d="M0 0-9 24l5-2-10 22 7-3-13 25h40L7 41l7 3L4 22l5 2Z"/>
    </defs>
    <path fill="url(#dwn-night)" d="M0 0H360V128H0Z"/>
    <circle cx="80" cy="38" r="63" fill="url(#dwn-halo)"/>
    <path fill="#fff4af" d="M81 12A25 25 0 1 0 106 44Q70 48 81 12Z"/>
    ${k1}
    <path class="dwn-comet" fill="#ffffcd" d="m285 33 41-20-39 23-5 1Z"/>
    <path fill="#7562b2" d="M0 67Q51 49 103 77T236 70T360 62V128H0Z"/>
    <g fill="#453782"><use href="#dwn-fir" x="48" y="52"/><use href="#dwn-fir" x="80" y="69"/><use href="#dwn-fir" x="257" y="43"/><use href="#dwn-fir" x="293" y="36"/><use href="#dwn-fir" x="317" y="47"/></g>
    <g fill="#202159"><use href="#dwn-fir" transform="translate(9 9) scale(1.7)"/><use href="#dwn-fir" x="38" y="49"/><use href="#dwn-fir" transform="translate(346 8) scale(1.7)"/><use href="#dwn-fir" x="316" y="61"/></g>
    <path fill="#343271" d="M0 79Q69 99 133 85T272 91Q315 103 360 70V128H0Z"/>
    <ellipse cx="187" cy="108" rx="113" ry="15" fill="#1e1648"/>
    <g class="dwn-sleep">
      <path fill="url(#dwn-fur)" d="M122 95C130 42 204 29 241 55Q277 83 234 104H123Z"/>
      <path fill="#db4727" d="M206 60Q231 57 238 78Q191 91 206 60Z"/>
      <path fill="url(#dwn-fur)" d="M120 69Q110 58 112 31Q127 32 141 49Q155 44 168 48Q182 31 200 30Q204 47 196 65L204 81Q186 109 155 108Q119 105 109 80Z"/>
      <path fill="#632338" d="M124 62Q117 48 118 39Q127 43 135 54ZM175 52Q184 41 195 37Q195 51 190 59Z"/>
      <path fill="#ff9881" d="m125 58-4-13 11 10Zm55-6 12-10-4 14Z"/>
      <path fill="#fff2cd" d="M109 80Q125 72 146 84L156 89Q183 69 204 81L198 85L202 86Q182 109 155 108Q127 104 111 86L116 85Z"/>
      <path stroke="#451e39" fill="none" stroke-width="3" stroke-linecap="round" d="M126 72q6 8 14 2m31 0q8 6 14-2"/>
      <path fill="#451e39" d="M150 86q5-4 11 0-5 11-11 0Z"/>
      <path fill="#ffd18a" d="M148 53l6 8 2-9 3 6 5-7Z"/>
      <path fill="url(#dwn-fur)" d="M233 58C275 70 269 115 207 116Q120 121 101 95Q124 100 139 94C171 84 247 113 233 58Z"/>
      <path fill="#fff3cd" d="M101 95Q124 100 139 94Q165 90 181 94L163 100L177 102L157 108L169 115Q119 115 101 95Z"/>
      <path fill="#ffbd5b" d="M179 94Q239 98 235 69Q249 100 179 94Z"/>
    </g>
    <path fill="#171943" d="M0 102Q22 101 45 119Q39 105 30 98Q55 103 59 120Q73 104 89 106L78 118Q132 132 193 124T285 113Q288 99 305 93L297 111Q321 95 335 101L316 111L360 94V128H0Z"/>
    <path fill="#9c87f9" d="M65 118q-9-18-5-25 9 10 5 25m3-4q5-15 17-17-4 10-17 17m247 5q0-13 11-15-2 12-11 15m-4-2q-15-3-14-12 11 1 14 12"/>
    <g class="dwn-fireflies" fill="#fff7a4"><circle cx="87" cy="84" r="2"/><circle cx="54" cy="77" r="1.5"/><circle cx="278" cy="92" r="2"/><circle cx="308" cy="68" r="1.5"/></g>`,D03:`
    <defs>
      <linearGradient id="dwn-morning" x2="0" y2="1"><stop stop-color="#586fce"/><stop offset=".44" stop-color="#ffaaa2"/><stop offset=".78" stop-color="#ffe975"/></linearGradient>
      <linearGradient id="dwn-sun" x2="0" y2="1"><stop stop-color="#fffcb4"/><stop offset="1" stop-color="#ffb331"/></linearGradient>
      <linearGradient id="dwn-silk" x2=".3" y2="1"><stop stop-color="#ffb877"/><stop offset=".4" stop-color="#ff5951"/><stop offset="1" stop-color="#ac194f"/></linearGradient>
      <linearGradient id="dwn-hill" x2="0" y2="1"><stop stop-color="#a8c94e"/><stop offset="1" stop-color="#135257"/></linearGradient>
      <g id="dwn-flower">
        <path stroke="#194949" stroke-width="3" d="M0 0V48"/>
        <path fill="#6ba73a" d="M0 30Q-21 29-20 13Q-4 14 0 30M0 24Q4 10 18 11Q16 24 0 24"/>
        <circle r="13" stroke="#ff9a19" stroke-width="13" stroke-dasharray="1 9.21" stroke-linecap="round"/>
        <circle r="11" stroke="#ffde35" stroke-width="12" stroke-dasharray="0.5 8.14" stroke-dashoffset="4" stroke-linecap="round"/>
        <circle r="10" fill="#79302c"/><circle r="7" stroke="#e77e2d" stroke-width="2.5" stroke-dasharray="2 2" fill="#562536"/>
      </g>
    </defs>
    <path fill="url(#dwn-morning)" d="M0 0H360V128H0Z"/>
    <g class="dwn-clouds" fill="#ffdfc6"><path d="M-25 47q7-15 21-14 16-25 36-1 16-4 22 8 17-1 20 7ZM144 60q5-12 18-11 9-21 29-12 11 3 14 14 15-1 20 9Zm139-23q4-9 16-8 9-17 25-11 12-20 28-14 10 3 13 16h27v17Z"/></g>
    <circle class="dwn-rays" cx="104" cy="54" r="38" stroke="#fff499" stroke-width="12" stroke-dasharray="6 8.92" fill="none"/>
    <circle cx="104" cy="54" r="32" fill="url(#dwn-sun)" stroke="#fff8a4" stroke-width="3"/>
    <path stroke="#913827" stroke-width="3.2" stroke-linecap="round" fill="none" d="M87 52q4-8 9 0m16 0q4-8 9 0m-25 9q8 9 16 0"/>
    <path stroke="#ff8c43" stroke-width="5" stroke-linecap="round" d="M84 59h4m32 0h4"/>
    <path fill="#bc6581" d="M0 88Q46 58 101 84T193 81T271 77T360 64V128H0Z"/>
    <path fill="#fcb731" d="M0 87Q42 69 114 87Q163 98 229 84T360 87V128H0Z"/>
    <g class="dwn-balloon">
      <path fill="url(#dwn-silk)" d="M243 68C240 59 220 50 220 31C220-2 278-2 278 31C278 50 258 59 255 68Z"/>
      <path fill="url(#dwn-sun)" d="M249 6C226 12 226 39 245 67H243Q204 13 249 6C294 13 272 51 255 67H253Q273 12 249 6Z"/>
      <path fill="#ffdb78" d="M249 6Q236 21 248 68H251Q261 18 249 6Z"/>
      <path fill="#fff5bc" d="M222 36q5 5 10 0 6 7 11 1 6 7 12 0 6 6 11-1 5 5 10 0-4 11-10 5-6 7-11 1-6 7-12 0-5 6-11-1-6 6-10-5"/>
      <path stroke="#713551" fill="none" d="m243 67 2 7h8l2-7"/>
      <path fill="#853649" d="M243 72h12l-2 8h-8Z"/><path fill="#fb9347" d="M244 73h8l-1 5h-6Z"/>
    </g>
    <path fill="url(#dwn-hill)" d="M0 84Q53 74 168 103Q295 71 360 88V128H0Z"/>
    <path fill="#ffe36c" d="M122 128Q149 108 197 99Q228 92 191 89Q249 93 201 104Q162 116 171 128Z"/>
    <path fill="none" stroke="#ffd647" stroke-linecap="round" stroke-width="4" stroke-dasharray="1 10" d="M0 88Q62 81 167 105M233 99Q307 83 360 91M65 97l60 11m135-4 82-8"/>
    ${w1}`},L1=[[12,56,1.3],[36,68,1],[58,52,.65],[89,76,.9],[75,96,1.2],[269,88,.8],[289,72,1.1],[317,87,.9],[343,65,1.5],[321,22,.86],[291,29,.6]],v1=[[3,116,1.8,12],[23,114,1.3,36],[51,110,1,-14],[68,108,.8,17],[86,107,.5,34],[269,106,.55,-21],[296,107,1.3,-24],[311,104,.82,8],[340,110,1.9,-6],[350,115,1.2,-42]],H1={D04:`<defs>
    <linearGradient id="grn-sunset" x2="0" y2="1"><stop stop-color="#90458c"/><stop offset=".36" stop-color="#fa8198"/><stop offset=".73" stop-color="#ffcd8b"/><stop offset="1" stop-color="#f88289"/></linearGradient>
    <radialGradient id="grn-dusk"><stop stop-color="#fffdd5"/><stop offset="1" stop-color="#ffdb92" stop-opacity="0"/></radialGradient>
    <linearGradient id="grn-feather" x2=".15" y2="1"><stop stop-color="#ffdb96"/><stop offset=".42" stop-color="#ff8976"/><stop offset="1" stop-color="#cc385f"/></linearGradient>
    <linearGradient id="grn-blue" x2=".15" y2="1"><stop stop-color="#addfff"/><stop offset=".38" stop-color="#798de2"/><stop offset="1" stop-color="#57378e"/></linearGradient>
    <g id="grn-bird">
      <path d="M-50 72Q-61 80-82 83Q-80 94-65 90Q-69 99-59 96L-33 82Z"/>
      <path d="M-59 65Q-58 34-40 29Q-47 26-46 21Q-36 21-32 26Q-36 19-30 17Q-27 21-22 25C3 23 12 55 6 76C1 108-61 104-59 65Z" stroke="#fff1bc" stroke-width="1.5"/>
      <path fill="#ffe4ce" d="M-35 60C-39 41-15 33 0 49Q8 54 6 75Q3 95-22 97Q-47 93-35 60"/>
      <path fill="#fff5da" d="M-29 63Q-37 45-16 43Q3 42 5 61Q3 84-17 84Q-30 82-29 63"/>
      <path fill="#ffb135" d="M-8 56Q2 54 4 60L-7 64Z"/><path fill="#ce5a33" d="M-7 60H4L-7 64Z"/>
      <ellipse cx="-24" cy="63" rx="7" ry="3.7" fill="#ff9d9a"/>
      <path d="M-27 53q6 8 12 -1" stroke="#48254d" stroke-width="3" stroke-linecap="round" fill="none"/>
      <path d="M-32 67Q-47 58-59 71L-69 82Q-63 87-57 83Q-57 89-50 86Q-32 82-32 67" stroke="#51204d" stroke-opacity=".22"/>
      <path fill="none" stroke="#fff5da" stroke-width="2" stroke-linecap="round" opacity=".66" d="M-52 46q3-9 10-11m-14 40q6 0 11-5m-6 10 5-2"/>
    </g>
    <g id="grn-flower">
      <path fill="#ffb8ca" d="M0-3C-10-17 10-17 3-3C15-12 17 6 4 2C14 14-3 15 0 4C-8 16-15 2-4 1C-18 2-10-12 0-3"/>
      <path fill="#ff6495" d="M0-7L2-2L7-3L3 1L5 6L0 3L-5 6L-3 1L-7-3L-2-2Z"/><circle r="2.6" fill="#fff5b0"/>
    </g>
  </defs>
  <rect width="360" height="128" fill="url(#grn-sunset)"/><circle cx="185" cy="67" r="118" fill="url(#grn-dusk)"/><circle cx="184" cy="67" r="58" fill="#fff2b6"/>
  <path fill="#ffd7c3" opacity=".62" d="M0 39Q13 38 24 30T52 31Q68 27 82 39L120 42L0 46ZM228 59L256 55Q265 44 274 48Q293 29 310 51L360 55V61Z"/>
  <path fill="#dc6885" d="M0 53Q22 45 81 82L124 74L190 95Q249 82 270 72T360 43V128H0Z"/>
  <path fill="#993f75" d="M0 68Q60 82 96 101T215 112Q253 99 309 84L360 58V128H0Z"/>
  <path fill="#532655" d="M0 53Q60 87 108 90Q220 108 295 77L360 47V68Q267 101 225 106Q106 119 0 75ZM360 0Q331 26 256 32Q315 31 360 17Z"/>
  <path stroke="#b95261" fill="none" stroke-width="3" d="M0 55Q100 109 233 94L304 73M93 89Q60 65 56 46M255 90Q292 89 335 92"/>
  <g transform="translate(178 0)"><g class="grn-snuggle" fill="url(#grn-blue)"><use href="#grn-bird"/></g></g>
  <g transform="translate(183 7) scale(-.91 .91)"><g class="grn-snuggle grn-late" fill="url(#grn-feather)"><use href="#grn-bird"/></g></g>
  <path stroke="#ffac59" stroke-width="4" stroke-linecap="round" d="M141 95l-2 5m9-4-1 5m63-5 1 4m5-5 2 4"/>
  <path fill="#722b5c" d="M66 74Q40 48 28 51Q36 68 66 74M73 87Q42 83 36 105Q60 103 73 87M284 78Q283 51 310 48Q303 71 284 78M311 84Q346 81 348 101Q322 102 311 84M314 20Q289 21 281 6Q308 4 314 20"/>
  ${L1.map(([t,e,s])=>`<use href="#grn-flower" transform="translate(${t} ${e}) rotate(${t}) scale(${s})"/>`).join("")}
  <path class="grn-petals" fill="#ffd2e0" d="M54 10q8-1 9 7-8 1-9-7M246 23q4-8 11-6-4 8-11 6M102 57q1-8 10-6-3 8-10 6M296 100q9 0 11 8-11 0-11-8"/>
  <path class="grn-heart" fill="#fc4367" stroke="#fff2cc" stroke-width="1.4" d="M180 31Q163 18 174 15Q178 14 180 19Q187 10 190 19Q191 24 180 31Z"/>`,D05:`<defs>
    <radialGradient id="grn-grotto"><stop stop-color="#f8a4ff"/><stop offset=".47" stop-color="#8758da"/><stop offset="1" stop-color="#25205c"/></radialGradient>
    <linearGradient id="grn-water" x2="0" y2="1"><stop stop-color="#8f77ec"/><stop offset="1" stop-color="#252263"/></linearGradient>
    <linearGradient id="grn-facet" x2=".28" y2="1"><stop stop-color="#fff5ff"/><stop offset=".38" stop-color="#e594ff"/><stop offset="1" stop-color="#7023c2"/></linearGradient>
    <g id="grn-shard">
      <path fill="#7764f3" d="M-10 0L-10-37L1-56L13-42L10 0Z"/>
      <path fill="#aea0ff" d="M-10-37L1-56L2-34L-6 0Z"/><path fill="#65eaff" d="M1-56L13-42L2-34Z"/>
      <path fill="#4730b2" d="M2-34L13-42L10 0H-6Z"/><path stroke="#bdffff" fill="none" d="M1-56L2-34L13-42L10 0"/>
    </g>
    <g id="grn-jewel" stroke="#ffe8ff" stroke-width="1" stroke-linejoin="round">
      <path fill="#c557ec" d="M128 42L149 16H211L232 42L180 92Z"/>
      <path fill="#fcbcff" d="M128 42L149 16L160 42ZM180 16L211 16L201 42Z"/>
      <path fill="url(#grn-facet)" d="M160 42L180 16L201 42L180 92Z"/>
      <path fill="#8535da" d="M128 42L160 42L180 92Z"/>
      <path fill="#5615a9" d="M180 92L201 42H232Z"/>
      <path fill="#ffa8ff" stroke="none" opacity=".58" d="M131 43H159L178 89ZM202 43L218 55L182 89Z"/>
      <path fill="#fff" opacity=".57" d="M150 17H179L166 25H155ZM182 17H210L206 25H189Z"/>
      <path stroke-width="2" d="M128 42H232"/>
    </g>
    <path id="grn-star" fill="white" d="M0-12Q1-1 10 0Q1 1 0 12Q-1 1-10 0Q-1-1 0-12"/>
  </defs>
  <rect width="360" height="128" fill="url(#grn-grotto)"/>
  <path fill="#433386" d="M0 0H140L115 10L109 32L101 12L87 29L77 25L67 65L52 41L32 80L0 95ZM230 0H360V94L317 74L302 40L281 57L267 16L252 37L246 10Z"/>
  <path fill="#191646" d="M0 0H108L72 14L60 42L50 22L33 60L0 79ZM270 0H360V83L331 66L322 34L304 45L295 14Z"/>
  <path fill="#b995ff" opacity=".26" d="M136 0H155L97 96H52ZM231 0H237L208 96H184Z"/>
  <path fill="url(#grn-water)" d="M0 94H360V128H0Z"/>
  <ellipse cx="180" cy="99" rx="76" ry="4" fill="#e1aeff" opacity=".65"/>
  <use href="#grn-jewel" transform="translate(0 154) scale(1 -.6)" opacity=".46"/>
  <g class="grn-ripple" fill="none" stroke="#eacbff" stroke-width="1.5" stroke-linecap="round">
    <path d="M111 104h33m-16 8h46m9-7h30m-7 11h34m-82 6h27m59-21h17"/>
    <ellipse cx="180" cy="99" rx="54" ry="4"/>
  </g>
  ${v1.map(([t,e,s,r])=>`<use href="#grn-shard" transform="translate(${t} ${e}) rotate(${r}) scale(${s})"/>`).join("")}
  <path fill="#19183f" d="M0 95L32 105L47 100L97 109L112 118L72 120L53 128H0ZM360 89L327 108L299 101L254 112L247 118L295 120L326 128H360Z"/>
  <path fill="#6554b1" d="M32 105L47 100L97 109L58 108L51 114ZM254 112L299 101L327 108L298 106L280 114Z"/>
  <g class="grn-float">
    <use href="#grn-jewel"/>
    <g class="grn-glint"><use href="#grn-star" x="150" y="18"/><use href="#grn-star" x="214" y="57"/></g>
    <g class="grn-glint grn-late"><use href="#grn-star" x="200" y="42"/><use href="#grn-star" x="135" y="47"/></g>
  </g>
  <g fill="#e6fbff" class="grn-glint"><circle cx="87" cy="45" r="2"/><circle cx="248" cy="61" r="1.8"/><circle cx="118" cy="70" r="2"/><circle cx="221" cy="12" r="1.6"/><use href="#grn-star" x="61" y="64"/><use href="#grn-star" x="308" y="53"/></g>`,D06:`<defs>
    <radialGradient id="grn-sun" cx=".49" cy=".35"><stop stop-color="#fffdd5"/><stop offset=".45" stop-color="#ffdf83"/><stop offset="1" stop-color="#579d72"/></radialGradient>
    <linearGradient id="grn-leaf" x2=".15" y2="1"><stop stop-color="#edff62"/><stop offset=".45" stop-color="#8ae63a"/><stop offset="1" stop-color="#109055"/></linearGradient>
    <linearGradient id="grn-moss" x2="0" y2="1"><stop stop-color="#bdec5b"/><stop offset="1" stop-color="#196c50"/></linearGradient>
    <linearGradient id="grn-dew" x2="0" y2="1"><stop stop-color="#0689a4"/><stop offset=".65" stop-color="#75fafa"/><stop offset="1" stop-color="#fffdd3"/></linearGradient>
    <g id="grn-drop"><circle cy="1" r="6" fill="#11673d" opacity=".52"/><circle r="5.6" fill="url(#grn-dew)" stroke="#d8ffff"/><circle cx="-1" cy="-2" r="2" fill="white"/></g>
    <g id="grn-woods">
      <path fill="#438465" d="M0 0H120Q85 17 96 87L78 95L77 50L55 22L67 82L0 110Z"/>
      <path fill="#235655" d="M0 0H83Q31 20 57 77L85 105H0Z"/>
      <path fill="#347957" d="M0 72Q23 50 42 74Q64 54 84 78Q99 59 125 82L151 97L0 122Z"/>
      <path fill="#76ae46" d="M0 89Q18 69 60 88Q77 73 95 92Q125 76 162 95L0 120Z"/>
      <path fill="#18564c" d="M0 0H142Q131 18 105 13Q98 31 65 24Q52 55 31 42Q22 65 0 59Z"/>
      <path fill="#609b43" d="M66 20Q89 2 103 11Q94 29 66 20M99 5Q125 -6 136 1Q125 14 99 5M41 39Q47 21 65 24Q64 38 41 39"/>
    </g>
    <path id="grn-grass" d="M0 128V84Q22 91 23 119Q19 89 40 77Q32 95 36 109Q44 91 63 94Q44 100 44 121Q61 105 87 108L64 128Z"/>
  </defs>
  <rect width="360" height="128" fill="url(#grn-sun)"/>
  <use href="#grn-woods"/><use href="#grn-woods" transform="translate(360 -7) scale(-.91 1.1)"/>
  <path fill="#fffdb1" opacity=".29" d="M140 0H163L92 122H27ZM178 0H188L142 108H111ZM251 0H259L222 114H193Z"/>
  <path fill="url(#grn-moss)" d="M0 122Q169 59 360 118V128H0Z"/>
  <ellipse cx="176" cy="111" rx="66" ry="6" fill="#1a7251" opacity=".52"/>
  <g class="grn-sway">
    <path fill="#267b47" d="M173 109Q179 77 161 61Q180 68 180 81Q183 55 207 42Q180 67 183 109Z"/>
    <path fill="url(#grn-leaf)" stroke="#31764b" stroke-width="2" d="M179 83Q121 94 102 39Q165 25 179 83ZM184 66Q166 8 250 14Q242 76 184 66Z"/>
    <path fill="#167e47" opacity=".56" d="M179 83Q122 92 103 40Q144 49 179 83ZM184 66Q243 74 250 14Q212 30 184 66Z"/>
    <path stroke="#efff89" stroke-width="2.5" stroke-linecap="round" fill="none" d="M177 106Q181 64 235 24M177 84Q157 59 114 44M201 51L204 32M212 42L230 42M146 59L143 46M158 68L136 70"/>
    <use href="#grn-drop" x="133" y="59"/><use href="#grn-drop" transform="translate(218 30) scale(1.38)"/><use href="#grn-drop" transform="translate(230 23) scale(.59)"/>
    <path class="grn-dewdrop" fill="url(#grn-dew)" stroke="white" d="M220 61Q211 72 220 73Q229 72 220 61"/>
  </g>
  <path fill="#664039" d="M121 113L135 105L152 104Q161 93 178 103Q193 96 201 104L214 106L226 114Z"/>
  <path fill="#c17d47" d="M135 105L152 104Q161 93 178 103L159 102L148 109ZM181 105Q193 96 201 104L193 103Z"/>
  <g fill="#164b49"><use href="#grn-grass"/><use href="#grn-grass" transform="translate(360 0) scale(-1 1)"/></g>
  <g fill="#9fe34a"><use href="#grn-grass" transform="translate(58 58) scale(.55)"/><use href="#grn-grass" transform="translate(311 40) scale(-.7 .7)"/></g>
  <g fill="#fffebb" class="grn-pollen"><circle cx="42" cy="51" r="2"/><circle cx="88" cy="78" r="3"/><circle cx="76" cy="39" r="1.5"/><circle cx="255" cy="76" r="2"/><circle cx="289" cy="46" r="3"/><circle cx="323" cy="72" r="2"/><circle cx="114" cy="99" r="2"/></g>`},q1={D07:`<defs>
    <linearGradient id="smt-night" x2="0" y2="1"><stop stop-color="#16174e"/><stop offset=".54" stop-color="#385ea3"/><stop offset="1" stop-color="#45ded7"/></linearGradient>
    <radialGradient id="smt-light"><stop stop-color="#ffff9f"/><stop offset=".3" stop-color="#daff60" stop-opacity=".55"/><stop offset="1" stop-color="#cdff4d" stop-opacity="0"/></radialGradient>
    <linearGradient id="smt-down" x2=".8" y2="1"><stop stop-color="#ffc16a"/><stop offset=".55" stop-color="#be624b"/><stop offset="1" stop-color="#572d56"/></linearGradient>
    <path id="smt-fir" d="M0 0Q-5 18-12 25l7-1-12 16 10-2-15 18 21-4v24h4V52l18 4L9 38l8 2L5 24l7 1Z"/>
    <g id="smt-eye">
      <circle r="14" fill="#482545"/><circle r="12" fill="#ffb222"/><circle r="10" cy="2" fill="#ffe875"/>
      <g class="smt-look"><circle cx="3" r="8.6" fill="#180f36"/><circle cx="6" cy="-4" r="3" fill="white"/><circle cy="3" r="1.4" fill="#8affed"/></g>
    </g>
  </defs>
  <path fill="url(#smt-night)" d="M0 0h360v128H0z"/>
  <circle cx="270" cy="31" r="39" fill="#adebff" opacity=".09"/><circle cx="270" cy="31" r="25" fill="#c2fbff" opacity=".14"/>
  <path fill="#fffac4" d="M278 12a20 20 0 1 0 11 28 19 19 0 0 1-11-28"/>
  <path fill="#d2ffff" d="m88 22 1 4 4 1-4 1-1 4-1-4-4-1 4-1zm125-11 1 5 5 1-5 1-1 5-1-5-5-1 5-1zm77 42 1 3 3 1-3 1-1 3-1-3-3-1 3-1zM70 46h2v2h-2zm120-11h2v2h-2zm50-12h2v2h-2zm58-8h2v2h-2z"/>
  <g fill="#23467c"><use href="#smt-fir" x="85" y="46"/><use href="#smt-fir" x="187" y="54"/><use href="#smt-fir" x="264" y="61"/><use href="#smt-fir" x="303" y="39"/></g>
  <path fill="#163461" d="M0 35Q73 125 210 97T360 37v91H0Z"/>
  <g fill="#101c47"><use href="#smt-fir" transform="translate(58 18) scale(1.6)"/><use href="#smt-fir" transform="translate(321 9) scale(1.7)"/>
    <path d="M0 0h45L33 17 61 4l29-4H0m0 0h35L23 43l18 49 90 12 96-6 28-14-22 19-90 11-68-2-42 16H0ZM360 0h-26l9 23-45-21 39 30-10 60-47 15-12-11 6 14-50 18h136Z"/></g>
  <path fill="#487995" d="m38 89 92 12 91-4-80 11-75-6Z"/>
  <path fill="#197b89" d="M44 97Q17 84 19 69q21 4 25 28-3-22 14-31 6 14-14 31m249 18q-19-10-15-28 15 7 15 28 4-25 23-32-3 20-23 32m-21 13q10-16 38-9l-12 9"/>
  <path fill="url(#smt-down)" stroke="#251738" stroke-width="2" d="M105 91Q95 74 119 48h39q20 23 10 41l10 11-18-3q-18 17-44 1l-20 5Z"/>
  <ellipse cx="139" cy="81" rx="23" ry="21" fill="#ffce8b"/>
  <path fill="#c67246" d="m124 78 5 2 5-2-5 6zm17 0 5 2 5-2-5 6zm-8 9 5 2 5-2-5 6z"/>
  <path stroke="#ffaf35" stroke-width="4" stroke-linecap="round" d="m122 99-2 6m8-6-1 6m22-6-1 6m7-6v6"/>
  <g class="smt-owl">
    <path fill="url(#smt-down)" stroke="#311b40" stroke-width="2" d="M104 35 99 10l21 11q21-8 39 0l22-12-6 27Q190 73 140 76 90 74 104 35Z"/>
    <path fill="#ffe5ae" d="M140 40Q120 21 109 33q-16 26 31 33 46-5 31-33-10-12-31 7Z"/>
    <g class="smt-blink"><use href="#smt-eye" x="124" y="46"/><use href="#smt-eye" x="156" y="46"/></g>
    <path fill="#ffaf29" stroke="#9e462b" d="M134 57q6-8 12 0l-6 10Z"/>
    <path fill="#fff1bc" d="M106 20q11 6 20 6l14 11 14-11q10 0 21-6-6 10-20 11l-15 10-15-10q-13-2-19-11Z"/>
  </g>
  <g fill="#eaff88"><circle cx="78" cy="69" r="2"/><circle cx="200" cy="85" r="1.5"/><circle cx="271" cy="76" r="2"/><circle cx="62" cy="110" r="2"/></g>
  <g class="smt-bug"><circle class="smt-glow" cx="223" cy="58" r="38" fill="url(#smt-light)"/>
    <path fill="#d9ffff" d="M220 56q-19-3-13-9 5-4 13 9-5-19 3-14 4 3-3 14"/>
    <circle cx="218" cy="56" r="4" fill="#48274a"/><circle cx="224" cy="59" r="5" fill="#ffffbf" stroke="#edff29" stroke-width="2"/>
  </g>`,D08:`<defs>
    <linearGradient id="smt-day" x2="0" y2="1"><stop stop-color="#4a8cc7"/><stop offset=".63" stop-color="#ffedac"/></linearGradient>
    <linearGradient id="smt-river" x2="0" y2="1"><stop stop-color="#156088"/><stop offset="1" stop-color="#62efe0"/></linearGradient>
    <linearGradient id="smt-tree" x2=".3" y2="1"><stop stop-color="#ffda50"/><stop offset=".6" stop-color="#ed8820"/><stop offset="1" stop-color="#bf4930"/></linearGradient>
    <g id="smt-maple"><path fill="url(#smt-tree)" d="M-19 8Q-29-8-16-13q-2-15 10-16 12-15 19 6 13 0 9 15 13 21-14 23l-22 1Z"/><path fill="#71303a" d="M-4 38 0 5-11-8 1 1l2-20L5 3l11-9L5 8l2 30Z"/></g>
    <g id="smt-spoke"><path fill="#9e4626" stroke="#572332" stroke-width="2" d="M-2 0v-29h-4v-5H5v5H2V0"/><path stroke="#ffbf5b" d="M-1 0v-29m-4-4h9"/></g>
  </defs>
  <path fill="url(#smt-day)" d="M0 0h360v128H0z"/>
  <g class="smt-cloud" fill="#fff6d7"><path d="M20 33q7-7 21-7 11-27 35-6 15-3 21 9l21 4ZM193 24q10-8 24-7 10-21 27-4 14-6 23 7l21 4Z"/></g>
  <path fill="#699696" d="M0 46Q25 23 82 53T209 54Q301 14 360 44v56H0Z"/>
  <path fill="#317068" d="M0 60Q48 38 127 72T256 66q56-30 104-18v55H0Z"/>
  <use href="#smt-maple" x="48" y="52"/><use href="#smt-maple" x="262" y="57"/><use href="#smt-maple" transform="translate(307 43) scale(1.5)"/>
  <path fill="#86ac42" d="M0 62Q113 98 213 77L360 65v44H0Z"/>
  <path fill="url(#smt-river)" d="M0 100Q147 83 360 85v43H0Z"/>
  <path fill="#305648" d="M0 77 181 85l5 13L0 117Zm360-10-99 15-9 10 108 3Z"/>
  <path fill="#733442" d="M78 95V47l30-26h63l25 24v45Z"/>
  <path fill="#ffdb8d" stroke="#643039" stroke-width="3" d="M78 95V48l32-29 31 30v44Z"/>
  <path fill="#cd7240" stroke="#63293a" stroke-width="3" d="M154 31V11h13v20M151 10h19v6h-19Z"/>
  <path fill="#c7442a" stroke="#642436" stroke-width="3" stroke-linejoin="round" d="m67 53 42-41 68 3 35 35h-69l-33-28-36 33Z"/>
  <path fill="#ff9950" d="m68 52 41-40 68 3 4 4-70-2Zm58-29 57 1 4 4Zm10 10h57l5 5Zm12 11 53-2 4 4Z"/>
  <path fill="#813936" d="M80 55h60v5H80zm6 38V71q9-12 18 0v22Zm32-24h16v16h-16Zm-9-33a8 8 0 1 1-.1 0Z"/>
  <path fill="#ffe957" d="M121 71h10v11h-10Z"/><circle cx="109" cy="44" r="5" fill="#fff795"/>
  <path stroke="#813936" stroke-width="2" d="M126 70v13m-7-7h14m-24-38v12m-6-6h12"/>
  <path fill="#3ecbd3" d="M219 95V73q3-10 13-10h48v7h-44l6 25Z"/>
  <path fill="#93402c" stroke="#522637" stroke-width="2" d="M228 66h61v7h-9v12h-6V73h-46Z"/>
  <path fill="none" stroke="#e0fff7" stroke-width="3" d="M281 63h-48Q221 63 223 84m6-11 3 14"/>
  <g transform="translate(195 66)">
    <circle r="30" fill="#421f36" opacity=".65"/>
    <g class="smt-wheel">
      ${Array.from({length:12},(t,e)=>`<use href="#smt-spoke" transform="rotate(${e*30})"/>`).join("")}
      <circle r="27" fill="none" stroke="#58233a" stroke-width="8"/><circle r="27" fill="none" stroke="#d56d32" stroke-width="4"/>
      <circle r="25" fill="none" stroke="#ffce72" stroke-width="2"/>
      <circle r="7" fill="#fcb143" stroke="#56283a" stroke-width="3"/><circle r="3" fill="#672e34"/>
    </g>
  </g>
  <g fill="#e1fff6"><path d="M156 100q6-7 14-5 5-8 16 1l21 1q8-11 16-6 9-9 15 0 12-4 14 5Z"/>
    <path class="smt-flow" d="m115 110 75-3-39 4zm86-4 67-4-35 5zm-44 15 62-4-40 5zm93-6 38-3-20 4Z"/>
    <path class="smt-splash" d="M218 90q-10-12-3-11 4 1 3 11m19-1q6-16 10-9 1 4-10 9m-68 5q-15-9-10-12 4-1 10 12"/>
  </g>
  <path fill="#173f45" d="M0 128V80q32 5 41 30l-5-21 16 19q17-13 30 3 23-5 51 17Zm360 0h-98q41-9 49-20l-5-12 13 8 7-14 2 12 32-16Z"/>
  <path fill="#ffac29" d="m34 111-13-15 13 4 4-14 5 15 12-7-8 16Zm254 10 12-13 2 10 12-3-10 10Z"/>`,D09:`<defs>
    <linearGradient id="smt-dawn" x2="0" y2="1"><stop stop-color="#8055ae"/><stop offset=".38" stop-color="#ff8573"/><stop offset=".7" stop-color="#ffe599"/></linearGradient>
    <linearGradient id="smt-ice" x2=".35" y2="1"><stop stop-color="#8f8de2"/><stop offset="1" stop-color="#242655"/></linearGradient>
    <linearGradient id="smt-banner"><stop stop-color="#ff4b21"/><stop offset=".3" stop-color="#ff7257"/><stop offset=".55" stop-color="#d20a32"/><stop offset=".8" stop-color="#ff3a2a"/></linearGradient>
  </defs>
  <path fill="url(#smt-dawn)" d="M0 0h360v128H0z"/>
  <g fill="#ffdb8d"><circle cx="92" cy="67" r="57" opacity=".15"/><circle cx="92" cy="67" r="41" opacity=".32"/><circle cx="92" cy="67" r="28" fill="#ffffbf"/></g>
  <path class="smt-haze" fill="#ffe2ab" d="M-20 40 10 34l39 3 35 5Zm97-11 38-5 21 3 24 3Zm135 17 53-6 69 4 41 2ZM11 57l51-4 40 3Z"/>
  <path fill="#ad6891" d="M0 57 25 48l19 14 9-5 34 22 44-27 21 12 21-5 73 25 49-33 11 4 16-11 38 25v59H0Z"/>
  <path fill="#ffbe9d" d="m109 66 22-14 21 12-17-5 4 7-11-6-4 5 1-5Zm157 5 29-20 11 4 16-11 28 18-22-9 3 8-11-10-18 15 1-7-8-3 1 11-7-8Z"/>
  <path fill="#724d87" d="m0 49 37 25 9-6 39 22 26-9 62 24 90-37 33 12 44-22 20 5v65H0Z"/>
  <path fill="#ffb987" d="M0 94q36-7 81 0l82 7-106 5Zm258-6 67-8 35 3-72 9Z"/>
  <path stroke="#48254a" stroke-width="3" d="M196 55V10"/><circle cx="196" cy="9" r="3" fill="#ffe970" stroke="#8b4536"/>
  <g class="smt-flag">
    <path fill="url(#smt-banner)" stroke="#a0173a" stroke-width="1.5" d="M197 12c21-14 34 12 63 0l-11 14 9 10c-27 11-42-15-61 0Z"/>
    <path fill="#ffab61" d="M197 12c21-14 34 12 63 0-23 17-44-11-63 4Z"/>
    <path fill="#bb0937" d="M218 29q8-2 15 1l-2 6Z"/>
  </g>
  <path fill="url(#smt-ice)" d="m35 128 47-22 21-5 32-27 14 2 43-29 12 2 46 36 15-3 61 46Z"/>
  <path fill="#ffad86" d="m35 128 47-22 21-5 32-27 14 2 43-29-26 39-27 16-15 26Z"/>
  <path fill="#ba6579" d="m68 128 46-22 23-25-10 26 37-24-25 19-15 26Z"/>
  <path fill="#a2c6fc" d="m192 47 12 2 46 36 15-3 37 29-39-21-9 8-22-17 3 20-20-24-2 10-13-24-18 12Z"/>
  <path fill="#fff5d5" d="m100 105 35-31 14 2 43-29 12 2 28 22-30-14 4 12-15-10-15 22 1-15-26 24 3-9-11 3-8-4Z"/>
  <path fill="#7fa3ec" d="m139 128 23-22 23-23-8 22 22-7-25 19 41 4 13 7Zm87-37 25 23-8-12 40 26h-22Z"/>
  <path fill="#fff7c7" d="M191 56q-5 8 3 13 14 7-10 14-17 5 12 9 40 7 11 17l-39 19h-35q21-13 65-23 24-6-10-10-27-6-7-14 21-6 11-12-7-5-1-13"/>
  <g class="smt-eagle" fill="#33203b">
    <path d="M74 41 55 25l13 2-5-5 17 4 16 13 12-2 17-14 23-5-9 6 8-1-10 7 4 1-24 8-10 7-12 1-10 6-7-5 10-4Z"/>
    <path fill="#fff2cd" d="M103 39q6-6 12 1l-8 4Z"/><path fill="#ff9c26" d="m113 38 5 4-6-1Z"/>
  </g>
  <path fill="#171c45" d="M0 80 38 108l26-1 48 21H0Zm360 6-26 17-21-4-42 29h89Z"/>
  <path fill="#7478bb" d="M0 80 38 108l26-1 31 14-32-7-5 5-27-9 2 7Zm360 6-26 17-21-4-32 22 34-13 17 8-5-7 9 1Z"/>`};function N(t,e){if(t.step===1)return w.map(({id:l,name:i})=>[l,i]);if(t.step===4)return F.map((l,i)=>[String(i+1),l]);const s=w.find(l=>l.id===t.direction);if(t.step===2)return s.groups.map(({id:l,name:i})=>[l,i]);const r=s.groups.filter(l=>{var i;return(i=e.groups)==null?void 0:i.includes(l.id)});return(r.length?r:s.groups).flatMap(l=>[...l.topics]).map(({id:l,phrase:i})=>[l,i])}function G1(t,e,s){var g;return`<div class="matrix-question"><h3 tabindex="-1">${["В чём тебе сейчас хотелось бы немного поддержки?","Что из этого ближе к тому, что происходит сейчас?","Что из этого тебе знакомо?","Насколько это мешало тебе в последние семь дней?"][t.step-1]}</h3>
    ${t.step===1?"<p>Можно выбрать до двух направлений. Ответы хранятся в этом браузере.</p>":""}
    ${t.step===4?`<p>${((g=I.find(l=>l.id===t.topic))==null?void 0:g.phrase)??""}</p>`:""}
    <div class="matrix-choices">${N(t,e).map(([l,i])=>`<button type="button" data-choice="${l}" aria-pressed="${s.has(l)}">${i}</button>`).join("")}</div>
    <div class="matrix-actions"><button class="primary" data-answer="save" type="button" ${s.size?"":"disabled"}>Сохранить</button>
    ${t.step!==4?`<button type="button" class="secondary" data-answer="none">${t.step===1?"Пока ни в чём":"Ничего из этого"}</button>`:""}
    <button type="button" class="matrix-link" data-answer="skip">${t.step===4?"Не хочу отвечать":"Пропустить"}</button></div></div>`}function V1(t,e,s){e.has(s)?e.delete(s):t.step===4?(e.clear(),e.add(s)):(t.step!==1||e.size<2)&&e.add(s)}function j1(t,e,s,r,g){var L,k,x,v;const l=N(e,t).map(([y])=>y),i=[...s].filter(y=>l.includes(y));if(e.step===1){r!=="skip"&&h1(t,i,r==="none");return}if(t.queue=(t.queue??[]).filter(y=>y.step!==e.step||(y.step===4?e.step!==4||y.topic!==e.topic:e.step===4||y.direction!==e.direction)),!(r!=="save"||!i.length))if(e.step===2)u1(t,e.direction,i),t.queue.unshift({direction:e.direction,step:3});else if(e.step===3)for(const y of i)z(t,y,g,(k=(L=t.topics)==null?void 0:L[y])==null?void 0:k.impact),(v=(x=t.topics)==null?void 0:x[y])!=null&&v.impact||t.queue.push({topic:y,step:4});else e.step===4&&z(t,e.topic,g,Number(i[0]))}const C1={...$1,...H1,...q1},_=new WeakMap,T1=new Intl.DateTimeFormat("ru",{day:"numeric",month:"short",timeZone:"UTC"}),D=t=>Number.isInteger(t)&&Math.abs(t)<1e8?T1.format(t*864e5):"";function B1(t){const e=m1();let s=t.knowledgeHighlights;t.knowledgeHighlights=[];const r=s.length?{}:_.get(t)??{};_.set(t,r);let g="tree";const l=K(t.profile);let i={step:1},L=!1,k=new Set,x=s.length?"Обновлены направления: "+w.filter(u=>s.includes(u.id)).map(u=>u.name).join(", ")+".":"";if((V(e).declined??0)>=2)try{H(e,u=>{u.declined=0})}catch{}function v(){const u=V(e);if(g==="urgent"||g==="support")return`<div class="matrix-detail matrix-safety">
      <h2 tabindex="-1">${g==="urgent"?f1:"Когда хочется поддержки человека"}</h2>
      ${g==="urgent"?c1:`<p>Можно попросить человека, которому доверяешь, побыть рядом. Если состояние повторяется или мешает повседневной жизни, можно обратиться к психологу или врачу.</p>
      <button type="button" class="secondary" data-matrix="urgent">Есть опасность сейчас</button>`}
      <button type="button" class="secondary" data-matrix="tree">К матрице</button></div>`;if(g==="erase")return`<div class="matrix-detail"><h2 tabindex="-1">Очистить мои отметки?</h2>
      <p>Ответы, отметки и история Матрицы будут удалены из этого браузера.</p><div class="matrix-actions">
      <button type="button" class="primary" data-matrix="confirm-erase">Очистить</button>
      <button type="button" class="secondary" data-matrix="tree">Отмена</button></div></div>`;if(g==="question")return`<div class="matrix-detail">${G1(i,u,k)}
      <button class="matrix-link" type="button" data-matrix="tree">К матрице</button></div>`;const p=w.find(c=>c.id===r.direction);if(!p)return"";const o=y1.find(c=>c.id===r.group),f=I.find(c=>c.id===r.topic),M=(f==null?void 0:f.name)??(o==null?void 0:o.name)??p.name,n=!f&&(!o||p.groups.length===1);return`<div class="matrix-detail matrix-branch" style="--petal:${p.color}">
      ${n?`<div class="branch-landscape" data-landscape="${p.id}" aria-hidden="true">
        <svg viewBox="0 0 360 128">${C1[p.id]}</svg>
      </div>`:""}
      <div class="branch-heading">
        <button type="button" class="matrix-link matrix-back" data-matrix="back" ${n?'aria-label="Все направления" title="Все направления"':""}>‹${n?"":` ${f?o==null?void 0:o.name:p.name}`}</button>
        <h2 tabindex="-1">${M}</h2>
      </div>
      ${f?y(f.id):o?`<div class="matrix-choices">${o.topics.map(c=>{var Q;return`<button data-topic-id="${c.id}" type="button">${c.phrase}<small>${(Q=u.topics)!=null&&Q[c.id]?"Есть отметки":"Пока не изучено"}</small></button>`}).join("")}</div>`:`<div class="matrix-choices">${p.groups.map(c=>`<button data-group-id="${c.id}" type="button">${c.name}<small>${c.topics.length} ${c.topics.length===1?"тема":"темы"}</small></button>`).join("")}</div>`}
    </div>`}function y(u){var Q;const p=V(e),o=(Q=p.topics)==null?void 0:Q[u],f=I.find(m=>m.id===u),M=(p.history??[]).filter(m=>m.topic===u&&m.day>=t.day-6&&m.day<=t.day).sort((m,Z)=>Z.day-m.day),n=o&&p.consent?["affirmation","positive","gratitude","lesson"].flatMap(m=>n1({version:p.version,consent:!0,topics:{[u]:o},excluded:p.excluded},m,t.day,Z=>d1(t.profile,m,Z)).map(Z=>({slot:m,...Z}))).sort((m,Z)=>Z.score-m.score)[0]:void 0,c=n&&p1(t.profile,t.day,n.slot,n.id);return`<p>${f.phrase}</p>
      <p>${o?`Ты отметил(а) эту тему ${D(o.day)}.`:"Пока не изучено. Если это тебе знакомо, можешь отметить тему для подбора поддержки."}</p>
      ${M.length?`<h3>Последние 7 дней</h3><ul class="matrix-history">${M.map(m=>`<li><time>${D(m.day)}</time><span>${m.impact?F[m.impact-1]??"Отметка темы":"Отметка темы"}</span></li>`).join("")}</ul>`:""}
      ${(o==null?void 0:o.impact)===4?'<p class="matrix-observation">Если это сильно мешает повседневной жизни, можно обсудить это с квалифицированным специалистом. <button class="matrix-link" type="button" data-matrix="support">Мне нужна поддержка</button></p>':""}
      ${c&&(o==null?void 0:o.impact)!==4?`<p class="matrix-recommendation-note"><strong>Подходящий материал</strong><br>${c.title}</p>`:""}
      ${`<div class="matrix-actions">
      <button class="primary" type="button" data-matrix="edit">${o?"Изменить отметку":"Отметить"}</button>
      ${o||M.length?'<button class="secondary" type="button" data-matrix="forget">Удалить отметки темы</button>':""}
      </div>`}`}function $(u,p){var Q,m,Z,j;const o=(Q=t.screen.querySelector(".matrix-wheel"))==null?void 0:Q.getBoundingClientRect(),f=V(e),M=g==="tree";J(t.screen,`<section class="page happiness-matrix">
      ${X}<header class="matrix-hero"><h1>Матрица счастья</h1>
      <p>Выбери, чему хочется уделить внимание. Ответы видны только в этом браузере.</p>
      <button type="button" class="matrix-link matrix-help-entry" data-matrix="urgent">Срочная помощь</button></header>
      ${M?`<div class="matrix-composition">
      ${Z1(r.direction,s,h=>{var a;return Object.keys(f.topics??{}).some(d=>{var b;return((b=E(d))==null?void 0:b.id)===h})||!!((a=f.history)!=null&&a.some(d=>{var b;return((b=E(d.topic))==null?void 0:b.id)===h}))},h=>{var a;return!!((a=f.directions)!=null&&a.includes(h))},p)}
      ${v()}</div><p class="matrix-progress">Пройдено вопросов · ${Y({...f,survey:t1(f)})} из 50</p>
      ${(m=f.survey)!=null&&m.answered.length&&!e1(f)?'<p class="matrix-progress">Первичное знакомство завершено.</p>':""}`:v()}
      ${M&&f.legacy?`<details class="matrix-legacy"><summary>История предыдущей матрицы</summary>
      ${Array.isArray(f.legacy.marks)?`<ul class="matrix-history">${f.legacy.marks.slice(-7).reverse().filter(h=>h&&D(h.day)).map(h=>`<li><time>${D(h.day)}</time><span>${h.direction==="focus"?"Внимание и привычки":"Отметка прежней матрицы"}</span></li>`).join("")}</ul>`:""}</details>`:""}
      <p aria-live="polite" class="matrix-status">${x}</p>
      ${M?`<footer class="matrix-footer">
      <button type="button" class="secondary" data-matrix="start">Выбрать темы поддержки</button>
      ${(Z=f.queue)!=null&&Z.length?'<button type="button" class="matrix-link" data-matrix="continue">Продолжить вопросы</button>':""}
      <button type="button" class="matrix-link" data-matrix="support">Мне нужна поддержка</button>
      ${(j=f.excluded)!=null&&j.length?`<details class="matrix-exclusions"><summary>Исключённые материалы</summary><ul>${f.excluded.map(h=>{const a=l1.find(b=>b.id===h),d=a&&r1(a.slot,h);return a&&d?`<li>${d}<button type="button" class="matrix-link" data-restore-material="${a.id}">Вернуть в подбор</button></li>`:""}).join("")}</ul></details>`:""}
      ${f.consent||f.legacy?'<button type="button" class="matrix-link" data-matrix="erase">Очистить мои отметки</button>':""}
      ${A()?`<details class="matrix-exclusions" data-pilot-controls><summary>Статистика пилота</summary>
      <p>По желанию можно отправлять общие счётчики использования. Ответы, выбранные темы и данные аккаунта в них не входят.</p>
      <button type="button" class="secondary" data-matrix="pilot-toggle" aria-pressed="${T()}">${T()?"Выключить общую статистику":"Включить общую статистику"}</button>
      ${T()&&f.consent?'<p>Тебе полезен подбор хотелок?</p><button type="button" class="matrix-link" data-matrix="pilot-helpful">Да, полезен</button><button type="button" class="matrix-link" data-matrix="pilot-not-helpful">Пока нет</button>':""}
      </details>`:""}</footer>`:""}
    </section>`);const n=t.screen.querySelector(".matrix-wheel");if(n&&o&&!matchMedia("(prefers-reduced-motion: reduce)").matches){const h=n.getBoundingClientRect();h.width&&Math.abs(h.width-o.width)>2&&n.animate([{transformOrigin:"0 0",transform:`translate(${o.x-h.x}px,${o.y-h.y}px) scale(${o.width/h.width})`},{transformOrigin:"0 0",transform:"none"}],{duration:300,easing:"cubic-bezier(.22,.7,.25,1)"})}const c=u?t.screen.querySelector(u):null;if(c==null||c.focus({preventScroll:!0}),c!=null&&c.closest(".matrix-detail")){const h=p&&t.screen.clientHeight>=430&&t.screen.clientHeight<680?c.closest(".matrix-composition"):null;(h||c).scrollIntoView({block:h?"start":"nearest",behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth"})}}function O(u,p=!1){var f,M;i=u,g="question",L=p;const o=V(e);k=new Set(u.step===1?o.directions??[]:u.step===4&&((M=(f=o.topics)==null?void 0:f[u.topic])!=null&&M.impact)?[String(o.topics[u.topic].impact)]:[]),$(".matrix-question h3")}function B(u){var j,h;const p=u.target.closest(".happiness-matrix button, .matrix-geometry [data-sector]");if(!p)return;const{direction:o=p.dataset.sector,groupId:f,topicId:M,matrix:n,choice:c,answer:Q,restoreMaterial:m}=p.dataset;if(n==="support"&&l&&p instanceof HTMLButtonElement)return l.open(p);const Z=V(e);x="",s=[];try{if(n==="pilot-toggle"&&A()){const a=!T();a1(a,t.day,i1(t.profile,t.day)),x=a?"Общая статистика включена.":"Общая статистика выключена.",$("[data-pilot-controls] summary"),t.screen.querySelector("[data-pilot-controls]").open=!0;return}else{if(n==="pilot-helpful"||n==="pilot-not-helpful")return o1(t.day,n==="pilot-helpful"),x="Спасибо за отзыв.",$("[data-pilot-controls] summary");if(m)return H(e,a=>{var d;a.excluded=(d=a.excluded)==null?void 0:d.filter(b=>b!==m)}),x="Материал возвращён в будущий подбор.",$(".matrix-exclusions summary");if(o){const a=w.find(d=>d.id===o);return r.direction=a.id,r.group=a.groups.length===1?a.groups[0].id:void 0,r.topic=void 0,$(".matrix-detail h2",a.id)}else if(f)r.group=f,r.topic=void 0;else if(M)r.topic=M;else{if(c)return V1(i,k,c),$(`[data-choice="${c}"]`);if(Q){if(L&&i.step===4){const a=i.topic;Q==="save"?H(e,d=>z(d,a,t.day,Number([...k][0]))):(j=Z.topics)!=null&&j[a]||H(e,d=>z(d,a,t.day))}else H(e,a=>j1(a,i,k,Q,t.day));L||s1(Q==="save"?"step_completed":"step_skipped"),x=Q==="save"?"Отметка сохранена.":"",g="tree"}else if(n==="back"){if(r.topic){const d=r.topic;return r.topic=void 0,$(`[data-topic-id="${d}"]`)}const a=w.find(d=>d.id===r.direction);if(r.group&&a.groups.length>1){const d=r.group;return r.group=void 0,$(`[data-group-id="${d}"]`)}return r.direction=r.group=void 0,$(`[data-direction="${a.id}"]`)}else{if(n==="edit"&&r.topic)return O({topic:r.topic,step:4},!0);if(n==="forget"&&r.topic){const a=r.topic;H(e,d=>g1(d,a)),x="Отметки темы удалены."}else if(n==="confirm-erase")H(e,a=>{const{day:d,started:b,assignments:S}=a;for(const C of Object.keys(a))C!=="version"&&delete a[C];d===t.day&&(b!=null&&b.length)&&(a.day=d,a.started=b,a.assignments=Object.fromEntries(b.map(C=>[C,(S==null?void 0:S[C])??null])))}),g="tree",x="Матрица очищена.";else{if(n==="start"||n==="continue")return H(e,a=>{a.declined=0}),O(n==="continue"?((h=Z.queue)==null?void 0:h[0])??{step:1}:{step:1});(n==="tree"||n==="urgent"||n==="support"||n==="erase")&&(g=n)}}}}}catch{x="Не удалось сохранить ответ в этом браузере."}$(r.direction||g!=="tree"?".matrix-detail h2":".matrix-help-entry")}return $(),t.screen.addEventListener("click",B),()=>{l==null||l.dispose(),t.screen.removeEventListener("click",B)}}export{B1 as mountHappinessMatrix};
