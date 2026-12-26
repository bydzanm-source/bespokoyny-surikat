import{z as m1,A as b1,B as y1,C as L1,D as $1,E as Z1,F as w1,G as x1,H as H1,I as v1,J as a1,K as U,L as q1,m as V1,M as G1,N as C1,O as S1,P as j1,Q as T1,R as z1,S as B1}from"./App-L2Lxpiwn.js";import{f as G,o as D1,i as r1,j as u1,s as A1,g as K,b as I,d as B,c as I1,q as O1,m as _1,t as i1}from"./main-Cm3BEgpJ.js";import"./vendor-DA9KcuQA.js";import"./course-content-DQ9ijucr.js";import"./moment-content-BJbbTZPC.js";function A(t,l){return Array.from({length:t},(r,e)=>l(e)).join("")}const s1="M0-6Q1-1 5 0 1 1 0 6-1 1-5 0-1-1 0-6",E1={D01:A(3,t=>`<ellipse style="--i:${t}" rx="33" ry="15" cy="7" stroke="#adfff8" fill="none" stroke-width="2"/>`),D02:A(6,t=>`<g transform="rotate(${t*43-102})"><path style="--i:${t}" d="${s1}" fill="#fff5a9"/></g>`),D03:A(12,t=>`<g transform="rotate(${30*t})"><path d="M0 -16L3 -21 0 ${t%2?-28:-37} -3 -21Z" fill="${t%2?"#ffb737":"#fff4a8"}"/></g>`),D04:A(5,t=>`<path style="--i:${t};--drift:${[19,-22,5,-11,29][t]}px" d="M0 5C-14-4-3-9 0-4 3-9 14-4 0 5" fill="${t%2?"#ff6799":"#ffc9d5"}" stroke="#fff1df"/>`),D05:A(8,t=>`<g transform="rotate(${t*45})"><path style="--i:${t%3}" d="M0-10 4 0 0 10-4 0Z" fill="${t%2?"#d38cff":"#ffebff"}"/></g>`),D06:A(6,t=>`<g transform="rotate(${t*60})"><path style="--i:${t%3}" fill="${t%2?"#c1f87b":"#78f6c4"}" d="M0 6Q-8-4 4-9 7 3 0 6L2-4Z"/></g>`),D07:`<g stroke="#aeffff" stroke-width="2.1" fill="none" stroke-linecap="round">
    <circle r="20" stroke-dasharray="21.4 10"/><path d="M-26 0h9M26 0h-9M0-26v9M0 26v-9"/></g>`,D08:A(8,t=>`<g transform="rotate(${45*t})"><path style="--i:${t}" d="M-4 -23l3 3 6-7" stroke="#a4ffe9" stroke-width="2.6" stroke-linecap="round" fill="none"/></g>`),D09:`<path d="M-33 10l13-16 7 3 15-19 6 3 16-17" pathLength="1" stroke-dasharray="1" stroke-width="2" fill="none" stroke="#ffdfa1"/>
    <g transform="translate(24 -36)"><path d="${s1}" fill="#fff2ba"/></g>`};function N1(t){return`<svg class="petal-effect" viewBox="-42 -42 84 84" aria-hidden="true">${E1[t]}</svg>`}const P1=["Спокойствие","Сон","Настроение","Близость","Самооценка","Забота","Внимание","Привычки","Цели"],o1=t=>t*2*Math.PI/G.length-Math.PI/2,D=(t,l)=>[150+t*Math.cos(l),150+t*Math.sin(l)].map(r=>r.toFixed(2)).join(" ");function R1(t){const l=Math.PI/G.length;return`M ${D(51,t-l*.72)} Q ${D(107,t-l*1.14)} ${D(134,t-l*.68)}
    Q ${D(151,t)} ${D(134,t+l*.68)} Q ${D(107,t+l*1.14)} ${D(51,t+l*.72)}
    A 51 51 0 0 0 ${D(51,t-l*.72)} Z`}function F1(t,l,r,e,c){return`<div class="matrix-wheel${t?" revealed":""}${l.length?" rose-celebration":""}" role="group" aria-label="Роза ветров · девять направлений">
    <i class="matrix-halo" aria-hidden="true"></i>
    <svg class="matrix-geometry" viewBox="0 0 300 300" aria-hidden="true">
      <defs>${G.map((f,a)=>`<radialGradient id="glass-${a}" gradientUnits="userSpaceOnUse" cx="150" cy="150" r="143">
        <stop offset=".32" stop-color="#161330"/><stop offset=".63" stop-color="${f.color}" stop-opacity=".38"/>
        <stop offset=".93" stop-color="${f.color}" stop-opacity=".68"/><stop offset=".96" stop-color="${f.color}" stop-opacity=".84"/><stop offset="1" stop-color="${f.color}"/>
      </radialGradient>`).join("")}</defs>
      <circle cx="150" cy="150" r="143" fill="#141538" stroke="#67455c" stroke-width="4"/>
      <circle cx="150" cy="150" r="145" fill="none" stroke="#ffd994" stroke-width="1.4"/>
      <circle class="rose-orbit" cx="150" cy="150" r="148" fill="none" stroke="#ffe0a2" stroke-dasharray="1 5"/>
      ${G.map((f,a)=>`<g transform="rotate(${a*40+20} 150 150)">
        <path fill="#edb259" d="M150 0l4 8-4 30-4-30Z"/><path fill="#fffada" d="M150 2v22l-3-16Z"/>
      </g>`).join("")}
      <g class="rose-comet" aria-hidden="true">
        <path d="M150 2a148 148 0 0 0-35 4q13-4 35-6" fill="#ffb751"/>
        <path fill="#fff8b4" d="M150-6l2 6 6 2-6 2-2 6-2-6-6-2 6-2Z"/>
      </g>
      <circle cx="150" cy="150" r="48" stroke="#ffcd75" fill="#1e213d"/>
      <circle cx="150" cy="150" r="44" stroke="#fdd592" stroke-dasharray="1 4" fill="none"/>
      ${G.map((f,a)=>`<path data-sector="${f.id}" d="${R1(o1(a))}" style="--petal:${f.color};--glass:url(#glass-${a});--sector:${a};--reveal-order:${l.indexOf(f.id)}" class="glass-petal ${l.includes(f.id)?"just-updated":""} ${t===f.id?"is-active":""} ${r(f.id)||e(f.id)?"is-known":""}" />`).join("")}
    </svg>
    <div class="matrix-jewel">${m1("nav/matrix")}</div>
    ${G.map((f,a)=>{const h=r(f.id),g=e(f.id),m=h?"Есть отметки":g?"Выбрано":"Пока не изучено",L=33.5,M=o1(a);return`<button type="button" class="matrix-petal${c===f.id?" petal-tapped":""}${l.includes(f.id)?" matrix-recent":""}" data-known="${h||g}"
        style="--petal:${f.color};--x:${Math.cos(M)*L}%;--y:${Math.sin(M)*L}%;--reveal-order:${l.indexOf(f.id)}" data-direction="${f.id}" aria-expanded="${t===f.id}"
        aria-label="${f.name} · ${m}${l.includes(f.id)?" · Обновлено":""}" title="${f.name}"><b aria-hidden="true">${b1(f.id)}${c===f.id?N1(f.id):""}</b><span>${P1[a]}</span><small aria-hidden="true">${h?"●":g?"◉":"○"}</small></button>`}).join("")}</div>`}const U1=[[28,32],[44,12],[113,18],[129,43],[172,27],[195,9],[228,29],[277,16],[315,37],[338,10]].map(([t,l],r)=>`<path class="dwn-star" style="animation-delay:-${r*.6}s" transform="translate(${t} ${l}) scale(${.5+r%3*.24})" d="M0-6Q1-1 5 0Q1 1 0 6Q-1 1-5 0Q-1-1 0-6" fill="#fffbd2"/>`).join(""),W1=[[3,116,1.35],[34,94,.66],[57,112,1.06],[89,113,.53],[111,128,.87],[217,121,.54],[246,122,.78],[286,110,1.12],[318,96,.68],[353,115,1.54]].map(([t,l,r],e)=>`<g transform="translate(${t} ${l}) scale(${r}) rotate(${e%2?10:-11})"><use class="dwn-bloom" style="animation-delay:-${e*.42}s" href="#dwn-flower"/></g>`).join(""),K1={D01:`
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
    ${U1}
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
    ${W1}`},J1=[[12,56,1.3],[36,68,1],[58,52,.65],[89,76,.9],[75,96,1.2],[269,88,.8],[289,72,1.1],[317,87,.9],[343,65,1.5],[321,22,.86],[291,29,.6]],X1=[[3,116,1.8,12],[23,114,1.3,36],[51,110,1,-14],[68,108,.8,17],[86,107,.5,34],[269,106,.55,-21],[296,107,1.3,-24],[311,104,.82,8],[340,110,1.9,-6],[350,115,1.2,-42]],Y1={D04:`<defs>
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
  ${J1.map(([t,l,r])=>`<use href="#grn-flower" transform="translate(${t} ${l}) rotate(${t}) scale(${r})"/>`).join("")}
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
  ${X1.map(([t,l,r,e])=>`<use href="#grn-shard" transform="translate(${t} ${l}) rotate(${e}) scale(${r})"/>`).join("")}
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
  <g fill="#fffebb" class="grn-pollen"><circle cx="42" cy="51" r="2"/><circle cx="88" cy="78" r="3"/><circle cx="76" cy="39" r="1.5"/><circle cx="255" cy="76" r="2"/><circle cx="289" cy="46" r="3"/><circle cx="323" cy="72" r="2"/><circle cx="114" cy="99" r="2"/></g>`},t2={D07:`<defs>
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
      ${Array.from({length:12},(t,l)=>`<use href="#smt-spoke" transform="rotate(${l*30})"/>`).join("")}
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
  <path fill="#7478bb" d="M0 80 38 108l26-1 31 14-32-7-5 5-27-9 2 7Zm360 6-26 17-21-4-32 22 34-13 17 8-5-7 9 1Z"/>`};function z(t,l){return Array.from({length:t},(r,e)=>l(e)).join("")}const _="M0-6Q1-1 5 0Q1 1 0 6Q-1 1-5 0Q-1-1 0-6Z",l2=z(15,t=>`<path fill="#fff6ae" transform="translate(${(t*131+23)%360} ${(t*t*11+19)%76+4}) scale(${.35+t%3*.28})" d="${_}"/>`),d1=z(9,t=>`<path transform="translate(${t*8} 128) rotate(${-12+t*7}) scale(${1.4-t*.09})" d="M0 5Q-10-28 1-47Q10-24 0 5" fill="${["#173e55","#266772","#43928a"][t%3]}"/>`),f2=z(20,t=>`<ellipse cx="${(17+t*91)%360}" cy="${83+t*17%44}" rx="${4+t%6*3}" ry="1.3" fill="#ffead2" opacity=".45"/>`);function $(t,l,r,e="lake"){const[c,f,a]=l,h=Number(t)%2?286:66,g=26+Number(t)%4*9;return`<defs>
    <linearGradient id="v-${t}" x2="0" y2="1"><stop stop-color="${c}"/><stop offset="1" stop-color="${f}"/></linearGradient>
    <linearGradient id="pool-${t}" x2="0" y2="1"><stop stop-color="${f}"/><stop offset="1" stop-color="${a}"/></linearGradient>
  </defs>
  <path fill="url(#v-${t})" d="M0 0h360v100H0Z"/>
  <circle cx="${h}" cy="${g}" r="31" fill="#fff4b8" opacity=".25"/>
  <circle cx="${h}" cy="${g}" r="23" fill="#fff2b0"/>
  <path fill="${a}" opacity=".57" d="${e==="lake"?"M0 49 34 31 85 67 114 54 192 82 245 68 315 28 360 64V95H0Z":"M0 63Q60 28 127 72T277 59Q329 19 360 47V101H0Z"}"/>
  <path fill="${a}" d="M0 60Q57 53 130 82Q249 96 360 48V128H0Z"/>
  ${e==="lake"?`<path fill="url(#pool-${t})" d="M0 80h360v48H0Z"/>${f2}`:e==="grove"?`<path fill="#60ac79" d="M0 94Q132 60 360 105V128H0Z"/><path fill="#b9d26a" d="M34 128Q206 74 357 101V128Z"/>
    <path d="M0 0v67l16-34q43 5 62-33Zm360 0v77l-27-48q-45-4-48-29Z" fill="#235459"/>`:`<path fill="${f}" opacity=".64" d="M0 68q26-24 54 9 23-5 37 15l95 25 86-25q15-24 40-20 27-32 48-15v71H0Z"/>
    <path fill="${e==="night"?a:"#fff1e0"}" opacity=".8" d="M0 84q43-16 70 18 42-7 58 26H0Zm360 0q-50-14-73 19-38-11-56 25h129Z"/>`}
  <g class="vista-stars">${l2}</g>
  ${r}
  ${e==="lake"||e==="grove"?`<g>${d1}</g><g transform="translate(360 0) scale(-1 1)">${d1}</g>`:""}`}const c1='<path fill="#6ef4dc" d="M0 2q-15 9 0 30Q15 11 0 2Z"/><path fill="#4082c0" d="M0 5v27Q15 11 0 5Z"/><path stroke="#fff1ba" d="M0 0v32"/>',n1='<path stroke="#fff6d2" stroke-width="1.8" fill="none" d="M0 0v13m-7-17 7 4 7-4M-2-6l2 6 3-7"/><path fill="#ffe696" d="M0 12q-5 6 0 9 4-5 0-9"/>',e2='<path fill="#e24f42" d="M-21-19Q0-25 21-19L14 17Q0 23-14 17Z"/><path fill="#ffbc51" d="M-18-17H18L12 14H-12Z"/><path fill="#fff2a1" d="M-9-17H9L7 15H-7Z"/><ellipse cy="17" rx="14" ry="3" fill="#ffda59"/><ellipse cy="17" rx="7" ry="2" fill="#fffcbd"/>',r2='<path fill="#713ac3" stroke="#ffe3a2" stroke-width="2" d="M0-14 10 0 0 14-10 0Z"/><path fill="#fcb7ff" d="M0-12 8 0H-8Z"/><path fill="#d873ff" d="M0-12 8 0 0 12Z"/>',X=z(6,t=>`<ellipse transform="rotate(${t*60})" cy="-11" ry="12" rx="7" fill="${t%2?"#ff8b96":"#ffb79b"}"/>`)+'<circle r="8" fill="#ffde69"/>',a2={G01:$("01",["#28769a","#acf8db","#185681"],`
    <ellipse cx="198" cy="106" rx="82" ry="8" fill="#11495f" opacity=".5"/>
    <g class="vista-koi">
      <path fill="#ffd9ad" d="M218 65q30-42 63-24-30 6-26 22 17-3 29 15-37-4-66-13Z"/>
      <path fill="#ff8956" d="M120 59Q157 5 193 53L165 91Q134 111 120 59"/>
      <path fill="#fff2d6" d="M103 65Q130 20 191 48Q208 58 236 61Q167 105 107 77Z"/>
      <path fill="#ff6c36" d="M109 56q20-25 47-16l-10 20-22 10ZM184 46l28 12-15 19-26 6Z"/>
      <path fill="#ffc15d" d="M153 65q36 8 35 31-24-4-35-31"/><circle cx="121" cy="60" r="6" fill="#213052"/><circle cx="120" cy="58" r="2" fill="white"/>
    </g><g class="vista-bubbles" stroke="#edffff" fill="#d3fff75c"><circle cx="92" cy="57" r="6"/><circle cx="81" cy="41" r="3"/><circle cx="92" cy="30" r="4"/></g>`),G02:$("02",["#3a7cbc","#ffdf9f","#3c6986"],`
    <path d="M126 128Q154 89 132 55" stroke="#55815e" stroke-width="6" fill="none"/>
    <g transform="translate(132 51)">${z(24,t=>`<g transform="rotate(${15*t}) translate(0 -33)">${n1}</g>`)}<circle r="16" fill="#ffe79f"/></g>
    ${z(5,t=>`<g transform="translate(${175+t*24} ${27+t%3*19})"><g class="vista-seed" style="animation-delay:-${t*.78}s">${n1}</g></g>`)}`,"grove"),G03:$("03",["#101642","#9752ad","#383574"],`
    <g class="vista-dream"><path d="M180-10V18" stroke="#ffc37d" stroke-width="3"/>
    <g transform="translate(180 48)"><circle r="35" fill="#252664" stroke="#eba755" stroke-width="5"/><circle r="32" fill="none" stroke="#ffe997" stroke-width="2"/>
    ${z(8,t=>`<ellipse transform="rotate(${t*45})" cy="-12" rx="11" ry="19" fill="none" stroke="#b48aff"/>`)}
    <path d="${_}" transform="scale(2)" fill="#fff09f"/>
    ${[-1,0,1].map(t=>`<g transform="translate(${t*24} ${t?25:35}) rotate(${-t*10})">${c1}<circle r="4" fill="#ffc15d"/></g>`).join("")}</g></g>`,"night"),G04:$("04",["#379eac","#ffed9f","#225f62"],`
    <path d="M220 130q36-29 17-64" stroke="#136050" stroke-width="5" fill="none"/>
    <g transform="translate(238 65) scale(1.48)">${X}</g>
    <g class="vista-hover"><path fill="#174372" d="M152 72 88 95l22-18-11-8Z"/>
    <path fill="#209db6" d="M104 79Q157 18 184 45 180 89 104 79Z"/>
    <path fill="#b9ed74" d="M132 78q34 3 48-26l-18 2Z"/>
    <g class="vista-wing"><path fill="#227589" d="M143 66Q103 54 98 9Q143 24 143 66Z"/><path fill="#55efc0" d="M143 66Q123 47 98 9l42 19Z"/></g>
    <circle cx="175" cy="47" r="15" fill="#3ecb9e"/><circle cx="181" cy="45" r="5" fill="#102343"/><circle cx="182" cy="44" r="2" fill="white"/>
    <path fill="#20354b" d="M187 46l44 17-45-11Z"/></g>`,"grove"),G05:$("05",["#1e254e","#f59c9b","#342757"],`
    ${[[-1,30,.64],[0,48,1.3],[1,19,.72]].map(([t,l,r])=>`<g transform="translate(${180+t*80} ${l+15}) scale(${r})"><g class="vista-memory" style="animation-delay:${t-1}s"><circle r="40" fill="#ffab6538"/>${e2}</g></g>`).join("")}
    <path fill="#ffdaa3" d="m161 86 43 2-38 4 29 4-18 3 13 4h-28l-8-4 9-5-14-3Z"/>`),G06:$("06",["#3775bb","#ffdec2","#685282"],`
    <g class="vista-rainbow" fill="none" stroke-width="10">${["#fa7589","#ffad43","#ffe87a","#83e193","#53d5f3","#bfa4ff"].map((t,l)=>`<path stroke="${t}" d="M${91+l*9} 101a${89-l*9} ${89-l*9} 0 0 1 ${178-l*18} 0"/>`).join("")}</g>
    <path fill="#fff5ec" d="M26 112q-3-24 28-23 17-42 54-22 18 7 18 29 22-4 29 16ZM203 112q0-24 26-21 7-30 32-30 29-3 34 25 29 1 27 26Z"/>`,"clouds"),G07:$("07",["#9362a2","#ffc1aa","#85426d"],`
    <g class="vista-hug">
    <g fill="#c7743b" stroke="#773943" stroke-width="3"><circle cx="142" cy="33" r="17"/><circle cx="218" cy="33" r="17"/><ellipse cx="180" cy="103" rx="49" ry="39"/></g>
    <ellipse cx="180" cy="55" rx="49" ry="39" fill="#f4ad62"/>
    <ellipse cx="180" cy="66" rx="24" ry="16" fill="#fff1c8"/>
    <path stroke="#54303a" stroke-width="4" stroke-linecap="round" fill="none" d="M151 49q6 8 12 0m35 0q6 8 12 0m-36 20q6 7 12 0"/><ellipse cx="180" cy="60" rx="7" ry="5" fill="#492d3f"/>
    <path fill="#ffcc47" stroke="#fff1a7" stroke-width="3" d="m180 74 12 19 24 3-16 15 5 22-25-10-25 10 5-22-16-15 24-3Z"/>
    <g fill="#eb9553"><ellipse transform="rotate(32 147 99)" cx="147" cy="99" rx="22" ry="14"/><ellipse transform="rotate(-32 213 99)" cx="213" cy="99" rx="22" ry="14"/></g></g>`,"clouds"),G08:$("08",["#824b90","#ffd490","#245771"],`
    <path fill="none" stroke="#563755" stroke-width="17" d="M35 102Q180 2 325 102"/>
    <path fill="none" stroke="#f49262" stroke-width="8" d="M35 96Q180 0 325 96"/>
    ${z(9,t=>`<path stroke="#803947" stroke-width="6" d="M${52+32*t} ${51+2.25*(t-4)**2}v-31"/>`)}
    <path fill="none" stroke="#fbba72" stroke-width="5" d="M48 58Q180-20 312 58"/>
    <circle class="vista-crossing" r="6" fill="#fff6b8" stroke="#ffb346" stroke-width="3"/>`),G09:$("09",["#855fa2","#ffc692","#186654"],`
    <ellipse cx="180" cy="110" rx="68" ry="12" fill="#a16b4b"/><ellipse cx="180" cy="106" rx="68" ry="9" fill="#ffcf7e"/>
    <g class="vista-bell"><circle cx="180" cy="17" r="8" fill="#ffe198"/>
    <path fill="#a9fbff70" stroke="#caffff" stroke-width="3" d="M125 104V74a55 53 0 0 1 110 0v30Q180 116 125 104Z"/>
    <path d="M136 82Q135 45 162 36" stroke="white" fill="none" stroke-linecap="round" stroke-width="5"/></g>
    <path fill="#20875b" d="M178 108V74q-19-2-25 4 8 13 25 13l1-20 4 36v-14q21 0 27-16-20-4-27 12L181 66Z"/>
    <g transform="translate(180 63)">${X}</g>`,"grove"),G10:$("10",["#341368","#dd89ff","#463384"],`
    <g class="vista-crown"><path fill="#f3a12f" stroke="#ffe987" stroke-width="4" d="M111 39 150 62 180 19 210 62 249 39 233 99Q180 111 127 99Z"/>
    <path fill="#ffe176" d="m111 39 39 23 30-43v82l-52-4Zm99 23 39-23-32 56Z"/>
    ${[[-1,39],[0,19],[1,39]].map(([t,l])=>`<circle cx="${180+t*69}" cy="${l}" r="7" fill="#fff2a3"/><g transform="translate(${180+t*40} 76) scale(${t?.65:1.55})">${r2}</g>`).join("")}
    <path fill="none" stroke="#fff5a9" stroke-width="4" d="M126 93q54 9 108 0"/></g>`,"night"),G11:$("11",["#46328b","#e29bc7","#6954a0"],`
    <path fill="#e69b45" d="M174 35H186V99L218 113H142L174 99Z"/>
    <g class="vista-balance">
    ${[-1,1].map(t=>`<g transform="translate(${180+t*71} 39)"><path fill="none" stroke="#ffedb3" stroke-width="2" d="M-31 50L0 0 31 50"/><path fill="#ffc14a" stroke="#fff8b6" stroke-width="2" d="M-35 48H35Q0 90-35 48Z"/>
    ${t<0?`<g transform="translate(0 13) rotate(21)">${c1}</g>`:'<path fill="#ffee81" d="M0 16l5 11 12 1-9 9 3 10-11-6-11 6 3-10-9-9 12-1Z"/>'}</g>`).join("")}
    <path d="M98 39H262" stroke="#ffcc5d" stroke-width="7" stroke-linecap="round"/></g>
    <circle cx="180" cy="39" r="13" fill="#bd7931"/><circle cx="180" cy="38" r="9" fill="#ffef90"/>`,"night"),G12:$("12",["#2b3376","#fdaaaf","#532962"],`
    <g transform="rotate(12 180 64)">
    <path fill="#f4a54d" stroke="#ffe8ab" stroke-width="3" d="M175 76h10l4 38q-8 12-18 0Z"/>
    <ellipse cx="180" cy="51" rx="43" ry="44" stroke="#ffe47a" stroke-width="5" fill="#c37a3c"/>
    <ellipse cx="180" cy="50" rx="37" ry="38" fill="#7cd7fb"/>
    <path fill="#cbf6ff" d="M144 56Q144 10 187 13L152 73ZM161 82l46-58 6 10-39 52Z"/>
    <g class="vista-polish"><path transform="translate(180 47) scale(3)" fill="white" d="${_}"/><path transform="translate(196 62) scale(1.6)" fill="#fff8a0" d="${_}"/></g>
    </g>`,"clouds"),G13:$("13",["#4668a4","#ffe1b1","#327e88"],`
    <g class="vista-steam" stroke="#fff6e2" fill="none" stroke-width="6" stroke-linecap="round">
      <path d="M186 39c23-14-17-15 0-32M218 58c25-25-10-12 8-40M153 56c15-12-11-19 1-33"/>
    </g>
    ${[63,46,29].map((t,l)=>`<ellipse cx="${179+3*l}" cy="${99-23*l}" rx="${t}" ry="15" fill="${["#173859","#506599","#796792"][l]}"/><ellipse cx="${174+3*l}" cy="${94-23*l}" rx="${t*.9}" ry="10" fill="${["#38618a","#839ac4","#e7ac9f"][l]}"/>`).join("")}
    <g transform="translate(229 92) scale(.8)">${X}</g>`),G14:$("14",["#82d7e7","#fffaa4","#328071"],`
    <path fill="none" stroke="#ad5f2c" stroke-width="10" d="M127 80Q180-38 233 80"/>
    ${["#ffbe3e","#ff6951","#96c348","#ff9344","#ec4946"].map((t,l)=>`<g transform="translate(${128+l*26} ${59+l%2*10})"><circle r="20" fill="${t}"/><path fill="#397f51" d="M0-13q-4-20 18-15Q13-18 0-13Z"/><circle cx="-8" cy="-7" r="4" fill="#fff0b5"/></g>`).join("")}
    <path fill="#bf6e31" d="M105 75H255L234 115H126Z"/>
    <path stroke="#f7ad4d" stroke-width="5" d="M114 85H246M121 98H239M129 110H231"/>
    <path stroke="#ffe07d" stroke-width="9" stroke-linecap="round" d="M104 74H256"/>
    <path class="vista-harvest" fill="#a2e458" d="M97 29Q88 4 59 12 64 36 97 29Z"/>`,"grove"),G16:$("16",["#0c1753","#6445b2","#302754"],`
    <rect x="141" y="12" width="78" height="107" rx="13" fill="#13244c" stroke="#aeccfa" stroke-width="4"/>
    <rect x="147" y="21" width="66" height="85" rx="7" fill="#265a96"/><circle cx="180" cy="112" r="3" fill="#ffe687"/>
    <path d="M147 88l21-18 17 10 11-7 17 9v20h-66Z" fill="#62d1e4"/>
    <g class="vista-away"><path fill="#ffda76" d="M184 32a19 19 0 1 0 17 23q-23 4-17-23Z"/><path fill="white" d="${_}" transform="translate(197 39)"/></g>
    ${[0,1,2].map(t=>`<g transform="translate(${243+t*23} ${79-t*17})"><path fill="#fff3ab" opacity="${1-t*.25}" d="${_}" transform="scale(${2-t*.4})"/></g>`).join("")}`,"night"),G17:$("17",["#4d3272","#fca472","#802f5c"],`
    <g stroke="#ffca65" fill="none" stroke-width="5"><path d="M132 18V110M228 18V110"/>
    <path stroke="#e5eeff" fill="#93bdf785" stroke-width="3" d="M141 21H219C217 51 185 50 185 64S217 77 219 107H141C143 77 175 78 175 64S143 51 141 21Z"/></g>
    <path fill="#ffc667" d="M151 36H209L180 61ZM147 104L180 86 213 104Z"/>
    <path class="vista-sand" d="M180 54v41" stroke="#ffef87" stroke-width="4" stroke-dasharray="3 4"/>
    <path d="M124 17H236M124 111H236" stroke-linecap="round" stroke="#ffd774" stroke-width="11"/>`,"night"),G18:$("18",["#3476bc","#ffba93","#245383"],`
    <g transform="translate(180 64)"><circle r="55" fill="#df873c" stroke="#ffdd7d" stroke-width="4"/><circle r="47" fill="#163966" stroke="#ffebae" stroke-width="2"/>
    ${z(24,t=>`<path transform="rotate(${t*15})" fill="#fff3a7" d="M-2-44H2L0 ${t%6?-37:-28}Z"/>`)}
    <g class="vista-needle"><path fill="#8de1e0" d="M-10 0 0 39 10 0Z"/><path fill="#ff675c" d="M-10 0 0-39 10 0Z"/><path fill="#fffac6" d="M0-39 10 0 0 39Z"/></g><circle r="6" fill="#ffc459"/></g>`),G19:$("19",["#3577ae","#ffe59e","#164270"],`
    <g class="vista-sail">
      <path fill="#7d3434" d="M100 85H259Q240 114 137 108Z"/><path d="M109 88H253M181 13V90" stroke="#ed9144" stroke-width="5"/>
      <path fill="#fff1ce" d="M174 18Q150 37 121 78Q154 69 174 79ZM188 28Q234 47 244 81Q216 72 188 79Z"/>
      <path fill="#ff8464" d="M174 35 137 57 130 67 174 50ZM184 13h49l-17 8 18 7h-50Z"/>
    </g>
    <path fill="#75daea" d="M80 107q15-9 32 0t36 0q25 12 56 0 25-8 39 0t34 0q-50 24-197 0Z"/>`)},j=(t,l)=>Array.from({length:t},(r,e)=>l(e)).join("");function C(t,l,r,e,c,f,a){return`
    <defs>
      ${[["sky",l,r,e],["gold","#fff9ad","#ffbc51","#ee653a"],["rose","#ffce92","#ff7762","#c53764"],["ice","#fffced","#b6fff1","#4fbaca"],["deep","#69f3ce","#299aaf","#27396d"]].map(([h,g,m,L])=>`<linearGradient id="wv-${t}-${h}" x2="0" y2="1"><stop stop-color="${g}"/><stop offset=".48" stop-color="${m}"/><stop offset="1" stop-color="${L}"/></linearGradient>`).join("")}
      <radialGradient id="wv-${t}-glow"><stop stop-color="#fffbc1"/><stop offset="1" stop-color="#fff3ac" stop-opacity="0"/></radialGradient>
    </defs>
    <path d="M0 0H360V128H0Z" fill="url(#wv-sky)"/>
    <circle cx="${c}" cy="${f}" r="70" fill="url(#wv-glow)"/>
    <circle cx="${c}" cy="${f}" r="16" fill="#fff7c0"/>
    <path fill="${e}" opacity=".28" d="M0 94Q89 40 170 77T360 60V128H0Z"/>
    ${j(23,h=>`<g transform="translate(${(h*97+21)%360} ${(h*h*31+13)%76}) scale(${.23+h%4*.24})"><path class="wv-star" style="animation-delay:-${h*.3}s" fill="#fffdd5" d="M0-6Q1-1 5 0Q1 1 0 6Q-1 1-5 0Q-1-1 0-6"/></g>`)}
    ${a}
  `.replaceAll("url(#wv-",`url(#wv-${t}-`)}const Y=`
  <path fill="#336c88" d="M0 51Q77 97 195 88T360 41V128H0Z"/>
  <path fill="url(#wv-deep)" d="M0 106Q140 67 360 102V128H0Z"/>
  <path fill="#193758" d="M0 81Q49 87 101 128H0ZM360 87Q293 94 231 128H360Z"/>
  ${j(24,t=>`<g transform="translate(${t%2?360-t*5:t*5} ${89+t*1.7+t*7%12}) rotate(${t*37%85-45})">
    <path fill="${t%3?"#48d19c":"#24828a"}" d="M0 11Q-16-2-12-16Q1-9 0 11M0 9Q0-8 9-11Q11 2 0 9"/>
    <circle r="${t%4+1}" fill="${t%2?"#ffb573":"#fff7ab"}"/></g>`)}
`,p1='<path fill="#ffefdf" opacity=".65" d="M-5 46Q12 23 30 33C40 8 73 18 74 39Q89 34 106 46ZM266 60Q272 48 286 50Q298 25 316 39Q341 12 365 37V60Z"/>',t1=j(34,t=>`<ellipse cx="${t*113%360}" cy="${82+t*13%45}" rx="${2+t%8}" ry=".8" fill="#fffacd" opacity=".55"/>`),i2={S01:C("S01","#284999","#55c5cc","#ffdb87",89,53,`
    <path fill="#397994" d="M0 47L53 72L84 64L129 78H216L289 52L306 60L360 33V128H0Z"/>
    <path fill="url(#wv-deep)" d="M0 67Q66 95 138 69T278 68Q323 79 360 61V128H0Z"/>
    ${t1}
    <g class="wv-boat">
      <path fill="#f88556" d="M115 62L176 76L253 59L208 96H150Z"/>
      <path fill="url(#wv-ice)" d="M143 79L182 20L222 78Z"/>
      <path fill="#71cace" d="M182 20L188 77L223 80Z"/>
      <path fill="url(#wv-gold)" d="M115 62L223 84L208 96H150Z"/>
      <path fill="#fff5bf" d="M253 59L208 96H146Z"/>
      <path fill="#ff6a58" d="M181 22Q160 20 154 12L168 11L164 5L181 9Z"/>
    </g>
    <path stroke="#bffff1" stroke-width="2" fill="url(#wv-deep)" d="M-5 99Q39 73 99 90T221 91T365 100V140H-5Z"/>
    <path fill="#253b79" d="M0 103Q64 134 147 115T292 112T360 104V128H0Z"/>
    <ellipse cx="161" cy="110" rx="32" ry="1" fill="#acf8ef"/>`),S02:C("S02","#125473","#48b9a2","#fff698",220,49,`
    <path fill="#247883" d="M0 43Q29-14 68 55T123 58Q148 11 166 62T267 65Q321-39 360 41V128H0Z"/>
    <path fill="#164b62" d="M0 51Q75 134 181 92T360 50V128H0Z"/>
    ${[10,63,108,147,319,350].map((t,l)=>`<g transform="translate(${t} 131) rotate(${l>3?-20:8+l*4}) scale(${l%2?.87:1.28})">
      <g class="wv-bamboo" style="animation-delay:-${l*.33}s">
        ${j(5,r=>`<g transform="translate(0 ${-36*r})"><path fill="${l%2?"#228579":"#153c52"}" d="M-5 0Q-3-18-5-36H5Q3-16 5 0Z"/><path fill="#b4eb94" d="M-5 0V-35L-3-1H6V1H-6Z"/></g>`)}
        ${[-1,1].map(r=>`<g transform="translate(0 ${r===1?-71:-36}) scale(${r} 1)">
          <path stroke="#123b51" fill="none" stroke-width="2" d="M0 0Q20-31 63-24"/>
          <path fill="${l%2?"#153f51":"#76e195"}" d="M15-14Q31-39 17-57Q25-39 15-14M22-17Q19 2 42 13Q26-7 22-17M33-22Q47-25 66 0Q39-13 33-22M44-24Q64-53 77-46ZM52-25Q76-31 91-13Z"/>
        </g>`).join("")}
      </g></g>`).join("")}
    <path stroke="#fffacc" fill="none" opacity=".7" d="M99 77Q153 94 242 75Q270 65 254 62Q241 59 243 67M167 89L286 80"/>`),S03:C("S03","#50387f","#ba78ac","#ffe1a5",270,32,`
    ${Y}
    <path fill="#2c977b" d="M23 119Q134 70 321 111Q186 150 23 119"/>
    <path fill="#b4f699" d="M23 119Q134 70 321 111Q166 101 23 119"/>
    <g class="wv-snail">
      <path stroke="#ffcc72" stroke-width="4" fill="none" d="M221 75Q234 54 247 53M214 73Q216 57 209 48"/>
      <circle cx="247" cy="53" r="4" fill="#fff997"/><circle cx="209" cy="48" r="4" fill="#fff997"/>
      <path fill="url(#wv-gold)" d="M105 99Q150 85 180 89C202 95 195 65 219 65C243 66 233 94 213 99Q166 106 105 99"/>
      <circle cx="224" cy="76" r="2.4" fill="#542856"/><ellipse cx="216" cy="81" rx="4" ry="2" fill="#ef7458"/>
      <circle fill="url(#wv-rose)" cx="163" cy="57" r="41" stroke="#ffe59a" stroke-width="2"/>
      <path fill="none" stroke="#ffec99" stroke-width="5" stroke-linecap="round" d="M188 88A39 39 0 1 1 196 45C211 91 139 102 137 59C136 26 184 25 184 55C184 77 152 77 152 58Q154 46 165 51"/>
    </g>`),B13:C("B13","#172757","#466e9a","#89f6d2",85,34,`
    ${j(12,t=>`<path fill="${t%2?"#194365":"#29607c"}" transform="translate(${t*35} ${t*41%53})" d="M0 0L-13 36H-9L-22 65H-15L-28 91H28L14 65H22L8 36H13Z"/>`)}
    ${Y}
    <path fill="url(#wv-gold)" d="M172 94Q223 108 163 128H218Q242 102 189 94Z"/>
    <path fill="#ffe5ae" d="M150 49Q159 69 143 96Q184 105 221 95Q206 73 214 48Z"/>
    <ellipse cx="182" cy="51" rx="60" ry="12" fill="#903963"/>
    <path fill="url(#wv-rose)" d="M122 51Q147 7 181 9Q216 9 242 51Q187 42 122 51"/>
    <path fill="#fff3ba" d="M154 39a9 6-21 1 1 1 0M186 25a8 5 0 1 1 1 0M226 40a6 5 0 1 1 1 0M172 42a4 4 0 1 1 1 0"/>
    <path fill="#753351" d="M165 99V79A13 13 0 0 1 191 79V99Z"/>
    <path fill="#f19257" d="M168 99V79A10 10 0 0 1 188 79V99Z"/>
    <circle cx="184" cy="86" r="2" fill="#fff597"/>
    <circle cx="202" cy="76" r="9" fill="#9d4b52"/>
    <circle cx="202" cy="76" r="7" fill="#ffef80"/>
    <path stroke="#b3613c" stroke-width="2" d="M194 76H210M202 68V84"/>
    <circle class="wv-hearth" cx="202" cy="76" r="32" fill="url(#wv-glow)"/>`),B15:C("B15","#157fc0","#85e4e6","#ffe3ae",110,38,`
    ${p1}
    <path fill="#6898b1" d="M0 95L56 58L104 92L137 72L185 105L265 71L301 88L360 54V128H0Z"/>
    <path fill="#306e88" d="M0 70Q121 121 173 108T360 71V128H0Z"/>
    <path fill="url(#wv-deep)" d="M0 86Q87 97 143 128H0ZM360 87Q256 93 164 128H360Z"/>
    <path fill="none" stroke="#fff9cd" stroke-width="1.5" d="M43 130Q180 98 220 36"/>
    <g class="wv-kite">
      <path fill="none" stroke="#ff6452" stroke-width="2" d="M184 77C172 103 131 69 97 93"/>
      ${j(4,t=>`<path transform="translate(${115+t*19} ${85+t%2*2}) rotate(${t*15})" fill="${t%2?"#ffa445":"#ec5374"}" d="M-5-6L6 5L-6 7L6-6Z"/>`)}
      <path fill="url(#wv-rose)" d="M231 9L244 51L184 77L181 23Z"/>
      <path fill="url(#wv-gold)" d="M231 9L181 23L212 37L184 77L244 51L212 37Z"/>
      <path stroke="#fffedd" stroke-width="2" fill="none" d="M231 9L244 51L184 77L181 23ZM181 23L244 51M231 9L184 77"/>
    </g>`),S04:C("S04","#191a54","#5847a5","#fea4b2",85,39,`
    <circle cx="92" cy="34" r="15" fill="#564999"/>
    <g transform="translate(0 26)">${p1.replace("#ffefdf","#9884cf")}</g>
    <path fill="#a589dd" d="M0 105Q15 65 54 89Q92 56 125 86L264 87Q291 53 329 89L360 76V128H0Z"/>
    <path fill="#fff0eb" d="M88 96Q90 77 119 79Q132 55 170 79Q215 51 241 76Q273 67 280 97Z"/>
    <g class="wv-cat">
      <ellipse cx="200" cy="73" rx="49" ry="31" fill="url(#wv-gold)"/>
      <path fill="#df6448" d="M193 43Q196 72 202 43M209 43Q208 66 218 44M225 47Q217 69 233 50"/>
      <path fill="url(#wv-gold)" d="M127 75L123 32L145 44Q155 41 166 44L186 30L185 72Q176 108 137 89Z"/>
      <path fill="#ec7a62" d="M129 41L140 48L130 55ZM181 39L170 48L180 55Z"/>
      <ellipse cx="155" cy="78" rx="21" ry="12" fill="#ffedbe"/>
      <path stroke="#58274f" stroke-width="2.4" fill="none" stroke-linecap="round" d="M135 65Q140 72 146 65M164 65Q170 72 175 65"/>
      <path fill="#993846" d="M151 72H159Q155 80 151 72"/>
      <path stroke="#ef8448" stroke-width="17" stroke-linecap="round" fill="none" d="M238 65Q260 98 187 86"/>
      <path stroke="#ffebbc" stroke-width="17" stroke-linecap="round" d="M191 86L180 85"/>
    </g>
    <path fill="url(#wv-ice)" d="M0 127Q20 91 61 114Q72 81 110 96Q112 74 144 92Q159 83 180 94Q229 88 243 92Q282 72 295 102Q311 94 322 113Q349 97 360 112V128H0Z"/>`),S05:C("S05","#805485","#ff9973","#fff0ae",255,47,`
    <path fill="#b75776" d="M0 35L73 85L137 32L199 82L242 54L270 73L318 33L360 65V128H0Z"/>
    <path fill="#ffd7b1" d="M97 65L137 32L169 58L145 50L137 57L131 48ZM287 59L318 33L344 53L319 46L311 51L308 47Z"/>
    ${Y}
    <ellipse cx="168" cy="105" rx="63" ry="6" fill="#175369"/>
    <path stroke="#733858" stroke-width="7" fill="none" d="M157 39V24Q171 11 183 24V37M139 50Q105 67 138 97"/>
    <rect x="131" y="30" width="79" height="74" rx="17" fill="url(#wv-rose)"/>
    <rect x="143" y="69" width="53" height="28" rx="9" fill="#94365c"/>
    <path fill="url(#wv-gold)" d="M130 53Q127 29 144 29H196Q214 29 210 53Q181 75 130 53"/>
    <path fill="#8f4852" d="M151 32V71H159V32ZM181 32V71H189V32Z"/>
    <path stroke="#ffeb94" stroke-width="3" fill="none" d="M149 55H161V64H149ZM179 55H191V64H179Z"/>
    <path fill="#ff9566" d="M147 78H192V91Q169 95 147 91Z"/>
    <path fill="#fff8d3" d="M244 84Q263 81 253 97L243 98V94Q259 91 245 88Z"/>
    <path fill="url(#wv-ice)" d="M217 82H247L244 104H220Z"/>
    <ellipse cx="232" cy="82" rx="15" ry="3" fill="#833e4a"/>
    <path class="wv-brew" fill="none" stroke="#fff4d8" stroke-width="3" stroke-linecap="round" d="M230 75C247 66 214 62 232 49M240 73Q249 68 240 60"/>`),S06:C("S06","#304076","#7286c6","#fbb7be",95,55,`
    <path fill="#404880" d="M0 56L31 63V42L52 26L73 42V74L115 65L149 80L254 71L284 44L303 61V36L326 17L348 36V65H360V128H0Z"/>
    ${j(18,t=>`<path fill="#ffdd93" d="M${t%3*10+(t%2?313:41)} ${48+Math.floor(t/6)*13}h5v8h-5Z"/>`)}
    <path fill="#48548a" d="M0 86H360V128H0Z"/>
    ${t1}
    <g class="wv-rain" stroke="#bcfaff" stroke-linecap="round" opacity=".7">
      ${j(60,t=>`<path d="M${t*71%390} ${t*37%145-33}l-4 9"/>`)}
    </g>
    <ellipse cx="176" cy="107" rx="66" ry="7" fill="#938ac2" stroke="#bceff5"/>
    <g transform="rotate(-11 180 65)">
      <path fill="none" stroke="#ffdc8a" stroke-linecap="round" stroke-width="5" d="M180 15V95C180 110 201 107 199 95"/>
      <path fill="url(#wv-rose)" d="M104 71C129 2 228 2 256 71Q238 58 219 71Q180 56 141 71Q123 58 104 71"/>
      <path fill="url(#wv-gold)" d="M141 71Q151 26 180 19Q210 26 219 71Q180 56 141 71"/>
      <path fill="#fffab4" d="M113 56Q130 22 180 19Q142 24 113 56"/>
    </g>`),S18:C("S18","#544384","#ed8b9c","#ffc693",91,51,`
    <path fill="#924c80" d="M0 39Q84 98 180 74T360 31V128H0Z"/>
    <path fill="#523869" d="M0 53Q22 75 102 83L0 98ZM360 55Q302 66 242 86L360 99Z"/>
    <path fill="#ab6494" d="M0 89Q147 73 360 89V128H0Z"/>
    ${t1}
    <path fill="#ffd491" d="M67 83H118L78 88L109 90L82 93L100 97L70 99L96 95L62 92L86 87Z"/>
    <g class="wv-feather">
      <path fill="url(#wv-ice)" d="M152 83Q150 68 159 56L165 63L163 52Q174 37 187 35L185 42L194 31Q217 17 251 19Q242 43 226 55L211 56L222 59Q218 66 194 74L174 72L185 77Z"/>
      <path fill="#fffadd" d="M152 83Q195 41 251 19Q221 14 194 31L185 42L187 35Q174 37 163 52L165 63L159 56Q150 68 152 83"/>
      <path fill="none" stroke="#ffcf89" stroke-width="2.5" stroke-linecap="round" d="M129 103Q186 48 239 25"/>
    </g>
    <path fill="#3c2959" d="M0 94L30 116L16 90L44 121L46 106L66 125L94 128H0ZM360 82L332 120L335 93L309 124L304 111L267 128H360Z"/>`),S08:C("S08","#8b2858","#f86253","#ffcd77",74,50,`
    <path fill="#9b3357" d="M0 53Q90 106 133 77Q262 101 360 33V128H0Z"/>
    <path fill="#452148" d="M0 78Q160 117 360 66V128H0Z"/>
    <ellipse cx="179" cy="109" rx="85" ry="9" fill="#e45949"/>
    <path fill="none" stroke="#562046" stroke-width="10" d="M142 62C131-3 222-3 217 62"/>
    <path fill="url(#wv-gold)" d="M213 72Q229 78 244 44L266 45C246 52 260 94 205 92Z"/>
    <path fill="url(#wv-deep)" d="M154 45C118 53 114 99 152 106H211C241 95 233 55 206 45Z"/>
    <path fill="none" stroke="#ffde88" stroke-width="3" d="M130 77Q179 89 230 77M137 94Q179 104 224 94"/>
    <g class="wv-lid">
      <circle cx="181" cy="36" r="7" fill="#ffad44"/>
      <path fill="url(#wv-gold)" d="M145 48Q181 26 217 48Q181 55 145 48"/>
    </g>
    <path fill="#ffe59e" d="M180 77Q156 65 168 58Q174 54 180 61Q186 54 192 58Q204 65 180 77"/>
    <path class="wv-plume" fill="#ffebba" d="M250 41C272 23 222 29 258 5C238 21 281 29 250 41"/>`),B14:C("B14","#152964","#217fa0","#82e1c4",198,7,`
    <path fill="#d7ffe2" opacity=".14" d="M157 0L45 128H112L185 0ZM205 0L242 128H316L226 0Z"/>
    ${j(18,t=>`<circle fill="none" stroke="#bcfff3" opacity=".55" cx="${t*89%360}" cy="${t*43%98}" r="${2+t%5}"/>`)}
    <path fill="#16386a" d="M0 38Q96 113 162 89Q298 87 360 54V128H0Z"/>
    <path fill="url(#wv-deep)" d="M0 98Q157 78 360 103V128H0Z"/>
    ${j(12,t=>`<path transform="translate(${t%2?361-t*9:t*9} 129) scale(1 ${.35+t*7%11*.065})" fill="${t%3?"#19496d":"#2fae9a"}" d="M0 0C24-29-24-54 4-109C-5-51 37-41 22 0Z"/>`)}
    ${j(7,t=>`<path transform="rotate(${t*21-63} 180 94)" fill="url(#wv-rose)" stroke="#ffca99" stroke-width="1.5" d="M180 94L165 38C157 9 203 9 195 38Z"/>`)}
    <circle cx="180" cy="74" r="45" fill="url(#wv-glow)"/>
    <g class="wv-pearl">
      <circle cx="180" cy="74" r="19" fill="url(#wv-ice)" stroke="#fffacc" stroke-width="2"/>
      <circle cx="173" cy="67" r="5" fill="white"/>
    </g>
    <path fill="url(#wv-rose)" stroke="#ffe0a2" stroke-width="2" d="M114 81Q180 99 246 81Q183 146 114 81"/>
    <path fill="none" stroke="#ffcd9c" stroke-width="2" d="M138 89Q180 131 222 89M158 92Q180 130 202 92"/>`)},s2=[[14,22],[38,68],[79,34],[97,86],[113,16],[138,51],[215,15],[247,68],[273,21],[296,50],[327,16],[345,75]],P=`<path fill="url(#bd-water)" d="M0 81Q144 76 360 82V128H0Z"/>
  <path fill="none" stroke="#fff9cd" stroke-linecap="round" opacity=".6" stroke-width="2" d="M32 89h27m8 0h8M117 119h64m9 0h23M290 92h53M65 108h22m170 2h44m9 0h5"/>
  <ellipse cx="180" cy="104" rx="91" ry="9" fill="#401664" opacity=".3"/>`,l1='<path fill="#fff5ec" opacity=".68" d="M0 37Q8 25 21 29C31 4 63 13 65 29Q78 22 91 33L130 38L0 43ZM248 61L274 56Q286 41 300 48C306 31 336 28 340 48L360 45V63Z"/>',h1=`<path fill="#412052" d="M0 59Q106 116 245 92Q289 84 310 55Q296 78 281 85L360 64V77Q157 149 0 81Z"/>
  <path fill="none" stroke="#b65570" stroke-width="3" d="M18 72Q103 109 197 102M65 91Q45 74 40 56M269 95Q293 86 323 93"/>`;function b(t,l,r){return`<g transform="translate(${t} ${l}) scale(${r})">
    ${[0,72,144,216,288].map(e=>`<ellipse cy="-6" rx="5" ry="8" transform="rotate(${e})" fill="url(#bd-rose)"/>`).join("")}
    <circle r="4" fill="#ffda63"/><circle r="2" fill="#fff7bd" cy="-1"/></g>`}function q(t,l,r,e){const[c,f,a,h]=l.split(" "),g=M=>`<g fill="${h}">${M}<g transform="translate(360 10) scale(-.84 .95)">${M}</g></g>`;let m=`  <use href="#bd-sprig" transform="translate(21 134) scale(1.34)"/><use href="#bd-sprig" transform="translate(67 141) rotate(-23) scale(.8)"/>
  <use href="#bd-sprig" transform="translate(348 135) scale(-1.5 1.5)"/><use href="#bd-sprig" transform="translate(292 143) scale(-.72 .72)"/>
  ${b(19,111,1.2)}${b(50,121,.68)}${b(323,119,1)}${b(346,92,.64)}
`;r.includes(P)?m=g(`<path d="M0 128V80Q15 89 21 117Q15 82 23 48L29 118Q33 96 61 78Q44 98 37 120Q55 109 88 114Q59 116 52 128Z"/>
      <path d="M12 128Q26 75 44 66" stroke="${h}" stroke-width="3" fill="none"/>
      <path d="M40 71L51 53" stroke="url(#bd-gold)" stroke-width="8" stroke-linecap="round"/>`):t==="gem"?m=g('<path d="M0 128V46L29 72L41 49L55 103L78 91L122 128Z"/><path fill="url(#bd-iris)" d="M0 46L29 72L12 122ZM41 49L55 103L33 113ZM78 91L122 128L71 120Z"/>'):t==="weathervane"?m=g('<path d="M0 128V97L36 54L93 116H71V128Z"/><path fill="url(#bd-rose)" d="M0 91L35 48L93 116L71 105L35 66L0 109Z"/><circle fill="#ffda77" cx="35" cy="96" r="9"/>'):(t==="owl"||t==="nest")&&(m=g(`<use href="#bd-sprig" transform="translate(30 -10) rotate(169) scale(1.6)"/><use href="#bd-sprig" transform="translate(24 136) rotate(26) scale(1.4)"/>${b(40,23,.9)}`));const L=(M,Z,R,F)=>`<linearGradient id="bd-${M}" x2=".12" y2="1"><stop stop-color="${Z}"/><stop offset=".52" stop-color="${R}"/><stop offset="1" stop-color="${F}"/></linearGradient>`;return`<defs>
    ${L("sky",c,f,"#ffe7a4")}
    ${L("water",f,a,c)}
    ${L("rose","#fff2cb","#ff8996","#d43168")}
    ${L("gold","#fffbad","#ffbc38","#e5612a")}
    ${L("aqua","#acffe4","#23bebf","#295395")}
    ${L("iris","#efc5ff","#9a71d8","#4c358d")}
    ${L("silk","#ffffee","#fff0d6","#ff96a1")}
    <radialGradient id="bd-glow"><stop stop-color="#fffad5"/><stop offset="1" stop-color="#fff194" stop-opacity="0"/></radialGradient>
    <g id="bd-sprig">
      <path fill="${h}" d="M0 0Q-53-1-57-32Q-21-30 0 0M-8 0Q-36-26-18-54Q3-31-8 0M-3 0Q5-35 33-37Q32-4-3 0"/>
      <path fill="none" stroke="${f}" opacity=".36" d="M-45-24L-7-2L-15-41M0 0L24-29"/>
    </g>
  </defs>
  <rect width="360" height="128" fill="url(#bd-sky)"/>
  <circle cx="${e}" cy="48" r="95" fill="url(#bd-glow)"/>
  <circle cx="${e}" cy="48" r="27" fill="#fffbd3" opacity=".86"/>
  <path fill="${a}" opacity=".68" d="M0 52Q26 32 67 62T149 76Q169 54 201 70T282 62Q327 32 360 49V128H0Z"/>
  <path fill="${h}" opacity=".62" d="M0 54Q26 49 34 71Q51 56 70 76Q95 69 119 89L247 92Q264 70 290 76Q310 55 326 64Q337 43 360 50V128H0Z"/>
  ${r}
  ${m}
  <g class="bd-stars" fill="#fffed5">${s2.map(([M,Z])=>`<path transform="translate(${M} ${Z}) scale(${.38+M%4*.19})" d="M0-8Q1 0 6 0Q1 1 0 8Q-1 1-6 0Q-1 0 0-8"/><circle cx="${M+8}" cy="${Z+9}" r="1.2"/>`).join("")}</g>`.replaceAll("#bd-",`#bd-${t}-`).replaceAll('id="bd-',`id="bd-${t}-`)}const O='<circle r="7" fill="#351936"/><circle cx="-2" cy="-3" r="2.6" fill="white"/><circle cx="3" cy="2" r="1" fill="#ffcd88"/>',M1=`<path fill="url(#bd-silk)" stroke="#ffedd9" stroke-width="1.6" d="M-11 38C-22 32-29 48-17 63C11 93-38 118-76 90L-98 67Q-73 77-51 70Q-32 64-24 79C-18 71-52 47-27 28Q-11 17-4 34Z"/>
  <path fill="url(#bd-rose)" d="M-29 85Q-46 67-64 75L-87 78Q-65 100-39 93L-50 91Q-38 92-29 85"/>
  <path fill="#fff2db" d="M-37 84Q-50 72-77 80Q-63 87-48 85L-56 88Q-43 90-37 84"/>
  <path fill="#ff8f2f" d="M-9 32Q-2 34 0 43L-12 38"/><circle cx="-16" cy="32" r="2.4" fill="#322347"/>`,o2={S07:q("owl","#1d1b60 #806adc #5648a3 #282462",`${h1}
    <use href="#bd-sprig" transform="translate(87 91) rotate(-29)"/>${b(69,83,1)}
    <ellipse cx="176" cy="75" rx="30" ry="28" fill="url(#bd-iris)"/>
    <ellipse cx="176" cy="77" rx="20" ry="23" fill="url(#bd-silk)"/>
    <path fill="none" stroke="#e97884" stroke-width="3" d="M165 78q4 6 8 0m5 0q4 6 8 0m-15 9q4 6 8 0"/>
    <g class="bd-owl">
      <path fill="url(#bd-iris)" stroke="#ffe0bf" stroke-width="2" d="M142 16L161 25Q175 20 191 25L210 14L206 36C229 88 122 90 146 36Z"/>
      <path fill="#fff5d5" d="M176 41C131 6 138 70 176 69C213 68 223 9 176 41"/>
      <g transform="translate(164 49)">${O}</g><g transform="translate(191 49)">${O}</g>
      <path fill="#ffa833" d="M171 56Q176 52 182 56L176 65Z"/>
    </g>
    <path stroke="#ffb132" stroke-width="4" stroke-linecap="round" d="M163 98l-2 5m7-5-1 5m17-5 1 5m4-5 2 5"/>`,246),B01:q("letter","#a83678 #fb899c #c74372 #75245e",`
    <g transform="rotate(-8 180 65)">
      <path fill="#a72653" stroke="#ffd484" stroke-width="3" d="M117 49L180 9L243 49V108H117Z"/>
      <g class="bd-letter">
        <rect x="131" y="24" width="98" height="72" rx="6" fill="url(#bd-silk)"/>
        <path fill="url(#bd-rose)" stroke="#cb3954" d="M180 63C130 34 174 23 180 41C194 18 226 41 180 63"/>
      </g>
      <path fill="url(#bd-gold)" d="M117 48L180 82L243 48V108H117Z"/>
      <path fill="url(#bd-rose)" stroke="#fff3ba" stroke-width="2" d="M118 108L180 69L242 108Z"/>
      <circle cx="180" cy="82" r="11" fill="#bb2d51" stroke="#fdd370" stroke-width="3"/>
      ${b(180,82,.6)}
    </g>${b(106,102,1.6)}${b(258,85,1.1)}`,124),B02:q("boat","#4153b6 #ff9cb0 #b9629b #473877",`${l1}${P}
    <path fill="#672e54" d="M253 79H360V89H253ZM263 66H277V111H263ZM311 66H325V111H311Z"/>
    <path stroke="#ffb675" stroke-width="4" d="M252 79H360M263 66H277M311 66H325"/>
    <g class="bd-boat">
      <path stroke="#743657" stroke-width="5" d="M162 15V87"/>
      <path fill="url(#bd-silk)" d="M157 22Q146 60 157 74L104 78Q140 54 157 22"/>
      <path fill="url(#bd-rose)" stroke="#ffebba" stroke-width="2" d="M168 24Q204 36 221 74Q192 68 168 75Z"/>
      <path fill="#ffd569" d="M169 40Q196 43 210 56L215 63Q193 53 169 56ZM162 12L135 18L162 23Z"/>
      <path fill="url(#bd-gold)" stroke="#fff5c3" stroke-width="2" d="M88 79Q168 90 233 76L212 102H112Z"/>
      <path fill="none" stroke="#7d384d" stroke-width="3" d="M104 91Q161 99 223 87M229 80Q248 100 269 72"/>
      <circle cx="191" cy="90" r="10" stroke="#e0494f" stroke-width="6" fill="none"/><path stroke="#fff3ca" stroke-width="6" d="M191 77V83M191 97V103M178 90H184M198 90H204"/>
    </g>`,255),S09:q("swans","#633592 #ffab8b #c25f9b #52255e",`${P}
    <g transform="translate(180 0)"><g class="bd-swans">${M1}</g></g>
    <g transform="translate(180 0) scale(-1 1)"><g class="bd-swans">${M1}</g></g>
    <path fill="none" stroke="#fff8d8" stroke-width="2" d="M95 101H156M204 101H260M128 106H166M194 106H232"/>`,180),B06:q("turtle","#136485 #64dabc #317b8a #204763",`${P}
    <path fill="url(#bd-aqua)" d="M75 100Q165 80 273 105Q214 128 75 100"/>
    <g class="bd-turtle">
      <path fill="url(#bd-aqua)" stroke="#ffedb9" stroke-width="1.5" d="M186 77Q203 77 207 57C213 18 261 33 255 61Q249 81 222 78L199 95Z"/>
      <g transform="translate(234 51) scale(.86)">${O}</g>
      <ellipse cx="227" cy="63" rx="8" ry="4" fill="#ffae91"/>
      <path stroke="#36345d" fill="none" stroke-width="2" d="M240 65Q246 69 253 65"/>
    </g>
    <path fill="url(#bd-aqua)" d="M114 75L83 73Q101 88 122 90Q105 110 139 102L148 93H171Q177 109 201 104L194 85Z"/>
    <path fill="url(#bd-gold)" stroke="#fff4b1" stroke-width="2" d="M100 81C102 7 200 4 211 81Q161 106 100 81"/>
    <path fill="url(#bd-aqua)" stroke="#fff4aa" stroke-width="2" d="M105 78L112 55L126 47L134 65L125 82ZM129 44L141 32L166 31L177 43L160 60L138 61ZM139 65L160 64L171 85L134 86ZM165 62L180 45L195 54L205 76L178 84Z"/>
    ${b(121,43,.93)}`,156),B07:q("guest","#953590 #ffaf8a #ce546d #713262",`
    <path stroke="#35515d" fill="none" stroke-width="5" d="M207 128Q206 94 231 63M104 128L82 81M276 128L309 67"/>
    <use href="#bd-sprig" transform="translate(206 126) rotate(25)"/>
    ${b(231,66,2.4)}${b(83,83,1.3)}${b(307,65,1.1)}
    <g class="bd-guest">
      <path fill="url(#bd-aqua)" stroke="#fff6ae" stroke-width="2" d="M169 64C159-14 228 9 177 62C221 51 185 108 166 75C130 115 104 65 144 62C51 11 151-12 169 64"/>
      <path fill="#43316d" d="M157 57Q108 34 119 27Q135 16 157 57M176 49Q182 19 192 24Q202 35 176 49M155 70Q131 71 137 81Q143 88 155 70"/>
      <circle cx="130" cy="34" r="6" fill="#ffd667"/><circle cx="188" cy="32" r="4" fill="#ffc766"/>
      <path fill="none" stroke="#45204b" stroke-width="2" d="M170 58Q163 33 152 39M172 58Q175 37 189 42"/>
      <ellipse cx="167" cy="67" rx="5" ry="17" fill="#582456" transform="rotate(18 167 67)"/>
    </g>`,154),B08:q("fan","#292660 #fc8fb6 #723484 #351846",`
    <g class="bd-fan">
      ${Array.from({length:15},(t,l)=>`<g transform="translate(180 102) rotate(${(l-7)*12})">
        <path fill="url(#bd-aqua)" stroke="#bafab9" d="M0 0C-6-44-31-80 0-96C31-80 6-44 0 0Z"/>
        <ellipse cy="-72" rx="10" ry="14" fill="url(#bd-gold)"/><ellipse cy="-69" rx="7" ry="10" fill="#422482"/><circle cy="-65" r="4" fill="#6efcda"/>
        <path stroke="#ffef9a" d="M0-54V-7"/>
      </g>`).join("")}
    </g>
    <path fill="url(#bd-iris)" stroke="#fff1ce" stroke-width="2" d="M170 58C145 36 201 23 199 49Q199 60 187 61C176 68 214 94 192 107C151 121 152 90 170 58"/>
    <path fill="none" stroke="#ffcf66" stroke-width="3" stroke-linecap="round" d="M179 37L173 25M181 36L182 22M185 37L191 26"/>
    <path fill="#ffbc47" d="M194 49L207 53L194 57"/>
    <g transform="translate(187 47) scale(.6)">${O}</g>
    <path fill="url(#bd-aqua)" d="M173 69Q141 77 151 107Q184 91 173 69"/>
    ${b(134,111,1)}${b(226,111,.8)}`,180),B09:q("can","#288aab #ffc484 #ba675d #68485a",`${l1}
    <path fill="none" stroke="#314c55" stroke-width="5" d="M223 128L241 86M261 128L285 77"/>
    <use href="#bd-sprig" transform="translate(257 129)"/>
    ${b(239,88,1.63)}${b(285,73,2)}
    <g class="bd-can">
      <path fill="none" stroke="#ffcd69" stroke-width="10" d="M122 44C65-2 60 76 114 77"/>
      <path fill="url(#bd-gold)" stroke="#fff5c3" stroke-width="2" d="M151 62L211 21L216 29L160 90Z"/>
      <path fill="url(#bd-aqua)" stroke="#fff6d8" stroke-width="2" d="M106 36H175L182 91Q144 104 99 91Z"/>
      <path fill="url(#bd-gold)" d="M101 31H180V42H101ZM99 88H183V95H99ZM201 25L214 9L231 35L208 36Z"/>
      ${b(141,65,1.35)}
    </g>
    <path class="bd-drops" stroke="#cefffd" stroke-linecap="round" stroke-width="3.5" d="M231 40l3 5M240 49l2 5M224 48l1 6M242 37l4 4M253 47l3 4"/>`,93),B10:q("weathervane","#5353ab #ffb771 #995290 #432a65",`${l1}
    <path fill="url(#bd-rose)" stroke="#ffbc78" stroke-width="2" d="M63 130L180 94L297 130Z"/>
    <path stroke="#703752" stroke-width="5" d="M180 63V100"/>
    <g class="bd-vane">
      <path fill="url(#bd-gold)" stroke="#ffef9e" stroke-width="1.5" d="M111 75L96 63H125L136 75H241V66L269 79L241 92V82H136L125 94H96L111 82Z"/>
      <path fill="url(#bd-aqua)" stroke="#fff2b0" stroke-width="2" d="M152 53Q115 26 111 60C97 22 136 18 148 34Q122 4 108 25Q129-6 164 37Q150 4 129 11Q167-3 171 43Q188 41 191 27Q202 13 212 29Q217 40 207 43C209 82 158 76 152 53Z"/>
      <path fill="url(#bd-rose)" d="M192 25Q185 12 197 17Q201 5 205 17Q220 12 211 26ZM205 38Q217 55 203 51Q197 51 205 38"/>
      <path fill="url(#bd-gold)" d="M211 30L225 36L211 38ZM191 45Q182 75 154 42Q174 52 191 45"/>
      <circle cx="204" cy="30" r="3" fill="#3b1640"/>
    </g><circle cx="180" cy="79" r="8" fill="url(#bd-rose)" stroke="#ffe182" stroke-width="3"/>`,183),S10:q("nest","#9052aa #ffbf78 #ae5662 #552048",`${h1}
    <use href="#bd-sprig" transform="translate(136 98) rotate(-17)"/>
    <use href="#bd-sprig" transform="translate(228 98) scale(-1 1)"/>
    <ellipse cx="180" cy="79" rx="71" ry="17" fill="#822c46" stroke="#fdad53" stroke-width="6"/>
    <g class="bd-chick">
      <path fill="url(#bd-gold)" stroke="#fff8d2" stroke-width="2" d="M142 81Q141 67 151 60Q143 31 173 25Q167 13 158 15Q171 9 181 22Q182 11 193 11Q185 18 187 26Q217 32 207 60Q222 79 208 87Z"/>
      <g transform="translate(165 47) scale(.8)">${O}</g><g transform="translate(195 47) scale(.8)">${O}</g>
      <path fill="#ec6438" d="M170 56Q180 47 190 56L180 63Z"/>
      <path fill="url(#bd-silk)" d="M156 85Q177 45 204 85Z"/>
      <path fill="#ff9770" stroke-linecap="round" stroke="#ff9770" stroke-width="6" d="M155 57h7M198 57h7"/>
    </g>
    <path fill="url(#bd-gold)" d="M104 72Q176 93 256 72Q237 116 180 113Q125 112 104 72Z"/>
    <path fill="none" stroke="#b75b3e" stroke-width="4" stroke-linecap="round" d="M113 82Q167 114 244 83M127 96Q199 111 254 80M117 92Q152 96 186 85M174 109Q217 103 240 96"/>
    ${b(120,88,1.3)}${b(242,86,.88)}`,232),B03:q("gem","#272066 #af74e8 #593595 #372254",`
    <path fill="url(#bd-iris)" d="M43 112L71 77L118 71L159 109L137 123ZM192 109L243 65L272 72L309 115Z"/>
    <path fill="#614998" d="M43 112L71 77L98 91L118 71L129 112ZM225 109L243 65L267 89L272 72L309 115Z"/>
    <ellipse cx="180" cy="110" rx="65" ry="10" fill="#2c1f56"/>
    <g class="bd-gem">
      <circle cx="180" cy="60" r="79" fill="url(#bd-glow)"/>
      <path fill="url(#bd-aqua)" stroke="#fff9d6" stroke-width="2" d="M118 47L146 20H216L242 47L180 103Z"/>
      <path fill="#eaffed" d="M119 47L146 20L155 47L180 20L206 47L216 20L242 47Z"/>
      <path fill="#3454c4" d="M119 47L155 47L180 103ZM206 47L242 47L180 103Z"/>
      <path fill="#66ffde" d="M155 47H206L180 103Z"/>
      <path fill="#28aac1" d="M155 47L180 103V65ZM206 47L180 65V47Z"/>
      <path fill="#fffdd5" d="M143 12Q145 37 166 37Q145 39 143 59Q141 39 120 37Q141 36 143 12"/>
    </g>`,180),B12:q("lotus","#313481 #8cb4f5 #5755b3 #272558",`${P}
    <path class="bd-rain" fill="none" stroke="#cefdff" stroke-width="2" stroke-linecap="round" d="M29 12l-3 9M91 33l-4 12M160 4l-3 8M213 21l-4 13M278 40l-4 12M323 1l-3 8M341 56l-4 11M70 58l-3 8M247 5l-3 8M141 23l-3 8"/>
    <path fill="url(#bd-aqua)" d="M180 96C296 61 354 112 194 114L152 105L169 115C17 114 61 70 180 96"/>
    <g class="bd-lotus">
      ${[-68,68,-39,39,0].map(t=>`<path fill="url(#bd-rose)" stroke="#fff8cd" stroke-width="1.5" transform="rotate(${t} 180 98)" d="M180 98Q137 77 180 21Q223 77 180 98"/>`).join("")}
      <ellipse cx="180" cy="83" rx="20" ry="12" fill="url(#bd-gold)"/>
      <path fill="url(#bd-silk)" stroke="#fff3cd" stroke-width="1.5" d="M180 100Q148 102 130 69Q152 65 180 90Q201 65 230 69Q207 102 180 100"/>
      <path fill="url(#bd-rose)" stroke="#fff9e4" stroke-width="1.5" d="M180 101Q149 92 180 59Q211 92 180 101"/>
    </g>`,102)},d2=t=>Array.from({length:19},(l,r)=>`<path transform="translate(${(r*101+t*37)%345+6} ${(r*r*9+t*17)%85+7}) scale(${.25+r%4*.18})" d="M0-6Q1 0 5 0Q0 1 0 6Q-1 0-5 0Q0-1 0-6"/>`).join("");function V(t,l,r){return`<defs>${l.map((c,f)=>{const a=c.split(" ");return`<linearGradient id="pk-${t}-${f}" x2=".18" y2="1">${a.map((h,g)=>`<stop offset="${g/(a.length-1)}" stop-color="#${h}"/>`).join("")}</linearGradient>`}).join("")}
    <radialGradient id="pk-${t}-glow"><stop stop-color="#fff5a2"/><stop offset="1" stop-color="#fff5a2" stop-opacity="0"/></radialGradient>
  </defs>
  <path fill="url(#pk-${t}-0)" d="M0 0h360v128H0z"/>
  <g fill="#fffdca" class="pk-glints">${d2(Number(t.slice(1)))}</g>
  <g stroke-linecap="round" stroke-linejoin="round">${r.replaceAll("url(#pk-",`url(#pk-${t}-`)}</g>`}const T=`<path fill="url(#pk-1)" opacity=".55" d="M0 43Q57 44 125 82T282 62Q331 30 360 35V128H0Z"/>
  <path fill="url(#pk-1)" d="M0 60Q32 61 75 82C155 119 231 63 286 70Q327 76 360 53V128H0Z"/>`,S=`<path fill="url(#pk-1)" d="M0 128V72q26 10 34 39-2-29 17-44 4 25-11 45 21-24 47-17-10 15-35 22 32-9 48 11Z"/>
  <path fill="#82ffbb" opacity=".6" d="M6 85q19 10 24 27Zm31 24L49 75q-14 11-12 34m14 0 25-12q-19 0-25 12"/>`,f1=`<path fill="url(#pk-1)" d="M0 86Q48 82 90 87T180 86T270 86T360 86V128H0Z"/>
  <path fill="#a5fff0" opacity=".75" d="m25 94 77-2-55 5zm65 10 62-4-25 5zm143-12 97-1-68 4zm54 21 54-7-21 6z"/>`,e1=`<path fill="url(#pk-3)" d="M0 0Q13-19 36-4L49-15Q47 0 50 12L36 5Q15 19 0 0Z"/>
  <path fill="#fff3ac" d="M14-9Q22 0 16 10L23 10Q28 1 21-10Zm13 0 4 16 4-2-4-12Z"/>
  <circle cx="9" r="2" fill="#352248"/>`,Q1=`<path fill="#703149" d="M-39 14q-40-8-30-31 13-9 30 31"/>
  <path fill="url(#pk-2)" d="M-46 17Q-54-21-19-24Q11-18 4 16Z"/>
  <circle r="8" cx="-29" cy="-35" fill="#713148" stroke="#f69d53" stroke-width="4"/>
  <path fill="url(#pk-2)" d="M-35-16Q-36-41-14-40 3-39 5-24 19-16 7-5-23 7-35-16"/>
  <path fill="#ffe1a0" d="M-27-4Q-9-13-7-21L8-17Q13-8-2-5L-9 9Z"/>
  <path fill="white" d="M0-11H8V-3H0Z"/><circle cx="-8" cy="-25" r="4" fill="#321737"/><circle cx="-7" cy="-26" r="1.5" fill="white"/>
  <ellipse cx="8" cy="-19" rx="6" ry="4" fill="#321737"/><ellipse cx="-18" cy="-17" rx="5" ry="3" fill="#ff9b72"/>`,c2={B04:V("B04",["4152bb f589ae ffd583","fff9db fcaac1 8f63bc","ffffef ffd361"],`
    <circle cx="256" cy="48" r="68" fill="url(#pk-glow)"/><circle cx="256" cy="48" r="26" fill="#fff9cd"/>
    <path fill="#ffdfbc" d="M0 37Q24 15 42 46Q64 39 75 53L0 56ZM360 31Q325 14 313 38Q296 33 288 44H360Z"/>
    <path fill="url(#pk-1)" d="M0 78Q41 44 73 84Q104 71 116 96Q137 92 149 108Q178 95 203 107Q210 78 248 86Q274 54 310 70Q326 47 360 53V128H0Z"/>
    <path fill="#fff0d6" d="M0 100Q45 74 66 103Q110 94 128 128H0ZM360 91Q313 67 292 101Q265 98 257 117L211 128H360Z"/>
    <path stroke="#fffadf" stroke-width="2" stroke-dasharray="4 6" fill="none" d="M26 88C121 96 107 34 84 54S107 97 149 68"/>
    <g class="pk-glide">
      <path fill="url(#pk-2)" d="M102 39L237 24 189 89 153 64Z"/>
      <path fill="#f07753" d="M136 56L237 24 153 64 144 87Z"/>
      <path fill="#9e425f" d="M144 87L153 64 165 73Z"/>
      <path fill="#fff" d="M102 39L237 24 127 40 136 56Z"/>
      <path fill="#ff7949" d="M167 74L237 24 174 79Z"/>
    </g>`),B11:V("B11",["6b387e e78795 ffd888","64c5b5 273766","fff5be 4de8d1 2362a6"],`
    ${T}${S}
    <path fill="#763858" d="M0 113Q173 82 360 106V128H0Z"/>
    <path fill="#f39465" d="M0 113Q173 82 360 106Q136 97 0 113"/>
    <ellipse cx="181" cy="107" rx="61" ry="8" fill="#542856"/>
    <g class="pk-sprig">
      <path stroke="#2b5b69" fill="none" stroke-width="3" d="M177 53Q190 15 231 22M181 44Q176 26 148 18"/>
      <path fill="#93fa9f" d="M206 24Q215 2 234 9Q225 24 206 24M174 32Q149 37 140 24Q165 21 174 32"/>
      <path fill="#fff6a4" d="M224 22q3-17 13-5 12-6 10 7 9 10-6 10-6 11-13-2-14 1-4-10"/>
      <circle cx="234" cy="25" r="6" fill="#ff9751"/>
    </g>
    <path fill="url(#pk-2)" stroke="#ffe199" stroke-width="2" d="M159 40Q174 46 198 38C191 66 227 53 214 93Q201 115 159 106C124 95 142 69 155 63Q166 56 159 40Z"/>
    <path fill="none" stroke="#216199" stroke-width="5" d="M163 53Q178 57 198 49M148 96Q172 104 212 94"/>
    <path fill="#fff193" d="M166 78Q148 56 172 67Q182 49 186 70Q211 65 193 82Q201 99 180 89Q164 101 165 87Q146 86 166 78"/>
    <circle cx="178" cy="79" r="8" fill="#ff8250"/>
    <path stroke="#ffdf66" stroke-width="3" fill="none" d="M200 58L194 71 204 75 197 84 201 104M197 85L187 89"/>
    <path fill="#ffd867" d="M74 111q16-14 34 0-13 9-34 0m168-7q13-19 31-9-11 15-31 9"/>`),S20:V("S20",["66dace dfffca fba1ae","44d7c5 23628a","fffaa4 ffb439 f07e40"],`
    <circle cx="117" cy="48" r="30" fill="#ffffcd"/>${T}${f1}
    <defs><g id="pk-duck">
      <path fill="url(#pk-2)" d="M206 64C225 45 212 21 191 20L176 13 179 22 166 19 170 27Q155 36 165 51Q143 62 120 47Q121 91 169 90Q201 91 206 64"/>
      <path fill="#fff3a7" d="M133 57Q147 67 165 57C194 45 200 86 158 80Q142 77 133 57"/>
      <path fill="#ff8646" d="M206 53Q215 51 228 64Q224 73 202 63Z"/>
      <circle cx="198" cy="47" r="5" fill="#422445"/><circle cx="199" cy="45" r="2" fill="#fff"/>
      <ellipse cx="187" cy="58" rx="8" ry="4" fill="#ff965f"/>
    </g></defs>
    <use href="#pk-duck"/>
    <g transform="translate(0 128) scale(1 -.42)" opacity=".55"><use href="#pk-duck" class="pk-reflect"/></g>
    <path stroke="#e8ffff" stroke-width="2" d="M112 88h38m37 1h34m-67 13h43m-10 14h41"/>
    ${S}
    <path fill="#288569" d="M239 100q42-21 94 1l-46 6z"/><path fill="#ff90b3" d="M284 99Q265 98 261 82L277 89 284 75 293 89 309 81Q303 100 284 99"/>
    <path fill="#fff7c0" d="M284 98Q273 91 284 83Q295 92 284 98"/>`),S13:V("S13",["23184c 5759a6 87dfdb","247485 191738","ffc05a f97432 ba364a","ffd161 f85890 953973"],`
    <circle cx="247" cy="32" r="44" fill="url(#pk-glow)"/><path fill="#fff9bd" d="M250 10a20 20 0 1 0 16 32q-26-2-16-32"/>
    ${T}
    <path fill="#201738" d="M0 0H43L78 25 65 0H80L90 37 66 128H0ZM360 0H300L287 31 263 18 287 45 299 128H360Z"/>
    <path fill="#41738b" d="M22 0Q52 0 66 24Q37 27 22 0M360 0Q329 37 301 29Q313 2 360 0"/>
    <path stroke="#ffe8b4" stroke-width="2" fill="none" d="M72 30L113 69M299 29L244 74"/>
    <g class="pk-nap">
      <path fill="url(#pk-2)" d="M123 71Q161 22 204 58L213 32 226 53Q257 83 227 91L164 103Z"/>
      <path fill="url(#pk-2)" d="M127 76L120 32 147 47Q163 42 177 47L201 32 191 75Z"/>
      <path fill="#78264b" d="M128 43L142 52 131 58ZM181 52L193 43 190 58Z"/>
      <path fill="#fff1ce" d="M124 66Q141 55 162 74Q175 56 196 65Q179 97 148 87Z"/>
      <path stroke="#431d41" stroke-width="3" fill="none" d="M139 61q5 6 10 0m22 0q5 6 10 0"/><path fill="#431d41" d="M155 72h12q-6 10-12 0"/>
    </g>
    <path fill="url(#pk-3)" stroke="#ffda87" stroke-width="3" d="M96 54Q165 112 265 58Q185 162 96 54Z"/>
    <path stroke="#ffd476" stroke-width="2" fill="none" d="M139 81l9 12 10-7 11 13 11-11 13 10 10-13 9 5 9-9"/>
    ${S}<g transform="translate(360) scale(-1 1)">${S}</g>`),S19:V("S19",["902955 f68058 ffdf9c","589486 202d4d","cefff0 21a9ae 274579","fff68e ffa93d e95529"],`
    <path fill="#ffdb87" d="M27 0h67v77H27zM256 0h75v77h-75z"/>${T}
    <path stroke="#8f3650" stroke-width="5" d="M63 0v86M292 0v86M27 41h67m162 0h75"/>
    <path fill="#f3a561" d="M0 87H360V128H0Z"/><path fill="#fff2b3" d="M29 128L97 87H257L328 128Z"/>
    <ellipse cx="176" cy="107" rx="82" ry="11" fill="#d76648"/>
    <path fill="url(#pk-2)" d="M109 60Q117 115 176 112Q234 112 244 60Z"/>
    <path fill="none" stroke="#fff9ac" stroke-width="4" stroke-dasharray="2 9" d="M125 84Q174 108 229 84"/>
    <ellipse cx="176" cy="61" rx="65" ry="16" stroke="#fffbe0" stroke-width="6" fill="url(#pk-3)"/>
    <path fill="#fff5aa" d="M133 61l16-9 9 7-15 9zm44-6 10-4 9 7-11 5z"/>
    <path fill="#4a9755" d="M164 65q-1-16 15-24 0 18-15 24-21-9-17-20 13 0 17 20"/>
    <path stroke="#964346" stroke-width="11" d="M209 58L261 22"/><path stroke="#ffc366" stroke-width="6" d="M209 56L261 20"/>
    <path class="pk-steam" stroke="#fff8d2" stroke-width="4" fill="none" d="M143 43c10-12-17-13-3-26m27 20c14-16-15-13 1-30m21 37c12-12-12-14 3-27"/>
    <path fill="#dd4935" d="M266 107q-8-28 25-26t20 27q-17 19-45-1"/><path fill="#467340" d="M288 89l-16-5 12-1-1-13 9 11 12-4z"/>
    <ellipse cx="278" cy="93" rx="6" ry="3" fill="#ffb57d" transform="rotate(-27 278 93)"/>
    ${S}`),S11:V("S11",["181345 383aa2 f278bb","62378e 181535","fff59e ffad35 af4358","54fdf5 1166b3 142555"],`
    <path fill="#b992ff" opacity=".22" d="M0 16Q146 85 360 6Q146 113 0 23Z"/>
    <path fill="none" stroke="#ddaaff" d="M46 35L99 19 113 38 86 55 46 35M305 59L329 21 349 34"/>
    <path fill="#fffacf" d="M45 29l6 6-6 6-6-6zM99 15l4 4-4 4-4-4zM113 33l5 5-5 5-5-5z"/>
    <circle cx="275" cy="25" r="43" fill="url(#pk-glow)"/>
    <path fill="#fffbd0" d="M275 6L279 20 293 25 279 29 275 45 270 29 256 25 270 20Z"/>
    <path fill="url(#pk-1)" d="M0 46L55 99 84 78 187 107 224 92 245 96 310 61 360 88V128H0Z"/>
    <path fill="#171739" d="M0 116Q199 92 360 116V128H0Z"/>
    <path stroke="#ffa23c" stroke-width="6" fill="none" d="M138 112L169 66 200 112M169 66V117"/>
    <g class="pk-aim">
      <g transform="rotate(-23 169 63)">
        <path fill="url(#pk-2)" d="M106 57H165V69H106ZM129 52H193V74H129Z"/>
        <path fill="url(#pk-3)" d="M151 48L222 43V83L151 78Z"/>
        <path fill="url(#pk-2)" d="M151 46H160V80H151ZM208 42H221V84H208ZM102 53H113V73H102Z"/>
        <ellipse cx="221" cy="63" rx="8" ry="20" fill="#53e7fa" stroke="#ffde6f" stroke-width="3"/>
        <path stroke="white" stroke-width="3" d="M219 52L218 61M167 53L197 51"/>
      </g>
    </g>
    <circle cx="169" cy="69" r="10" fill="#433763" stroke="#ffc85a" stroke-width="4"/>`),S12:V("S12",["151845 066ba7 50e4c4","428fb1 171546","a4ffea 299bda 292e84","fff48e ff8745 f94276"],`
    <path fill="#48faf4" opacity=".19" d="M66 0H224L78 123H39ZM246 0H301L129 128Z"/>
    ${T}
    <circle cx="185" cy="61" r="73" fill="url(#pk-glow)"/>
    <g transform="rotate(-12 135 65)">
      <rect x="104" y="12" width="62" height="103" rx="12" fill="#171739" stroke="#b19afa" stroke-width="3"/>
      <rect x="110" y="18" width="50" height="89" rx="8" fill="url(#pk-2)"/>
      <path stroke="#171739" stroke-width="6" d="M127 20h15"/><path stroke="white" stroke-width="2" d="M128 102h14"/>
      <path fill="#51e9cd" d="M116 95Q127 85 115 65Q130 69 132 89Q135 71 151 70L145 95Z"/>
    </g>
    <g class="pk-swim">
      <g transform="translate(217 59) scale(-1.5 1.5)">${e1}</g>
      <g transform="translate(261 32) scale(-.84 .84)">${e1}</g>
      <g transform="translate(258 83) scale(-.65 .65)">${e1}</g>
    </g>
    <g fill="none" stroke="#afffff" stroke-width="2"><circle cx="260" cy="57" r="6"/><circle cx="282" cy="41" r="4"/><circle cx="88" cy="48" r="7"/><circle cx="191" cy="23" r="3"/></g>
    ${S}<g transform="translate(360) scale(-1 1)">${S}</g>`),S14:V("S14",["7753c8 ff858e ffd988","33e6df 1880bb 203173","90f6ff 3d9cd6 31327f"],`
    <circle cx="219" cy="67" r="65" fill="url(#pk-glow)"/><circle cx="219" cy="67" r="38" fill="#fff9ba"/>
    <path fill="#935985" d="M0 56L42 61 74 78 90 76 129 94H0ZM360 55L288 74 268 88H360Z"/>
    ${f1}
    <g class="pk-jump">
      <path fill="url(#pk-2)" stroke="#224384" stroke-width="1.5" d="M119 78Q132 38 158 31Q155 20 141 17Q170 9 180 29Q217 25 230 51Q258 62 237 64L221 62Q205 65 193 59Q192 72 169 76L178 54Q148 48 124 81Q129 91 113 99L113 84 93 86Q101 72 119 78Z"/>
      <path fill="#d2fff9" d="M125 79Q148 42 178 54Q153 46 125 79M193 59Q207 66 221 62L237 64Q241 64 242 62Q212 60 196 51Z"/>
      <circle cx="214" cy="46" r="4" fill="#181e46"/><circle cx="215" cy="45" r="1.5" fill="white"/>
      <path stroke="#f6ffef" stroke-width="2" fill="none" d="M153 37Q171 30 190 33"/>
    </g>
    <path fill="#b9fff4" d="M57 99Q89 98 99 104Q92 82 73 79Q99 75 110 101Q114 84 139 80L121 102 160 99 109 111Z"/>
    <path fill="#185ca4" d="M0 94Q59 99 88 115T219 112T360 94V128H0Z"/>
    <path stroke="#fffeda" stroke-width="3" d="M83 69l3 2m10-8 3 6m35 16 6-7"/>`),S15:V("S15",["25356c 9862ad ffc896","7062a8 27204e","ffbd7d f95283 962469"],`
    <circle cx="71" cy="38" r="36" fill="url(#pk-glow)"/>
    <path fill="#fff3ba" d="M77 12a22 22 0 1 0 13 40Q65 48 77 12"/>
    ${T}
    <path fill="#69335d" d="M0 92Q179 84 360 95V128H0Z"/>
    <path fill="#bd6172" d="M0 98L136 94 0 106ZM360 112L207 98 360 101Z"/>
    <ellipse cx="145" cy="107" rx="68" ry="9" fill="#431d47"/>
    <path stroke="#ffc367" stroke-width="4" d="M167 83L224 20M151 91L192 15"/>
    <g fill="#fff295"><circle cx="224" cy="20" r="6"/><circle cx="192" cy="15" r="6"/></g>
    <path stroke="#ff6c95" stroke-width="4" fill="none" d="M157 95C232 121 254 62 217 77S281 129 293 89S250 79 277 99Q309 122 343 94"/>
    <g class="pk-roll">
      <circle cx="141" cy="66" r="44" fill="url(#pk-2)"/>
      <g stroke="#ffcf90" stroke-width="3" fill="none">
        <path d="M104 44Q154 42 165 101M113 35Q164 41 173 92M125 28Q169 36 179 82M140 25Q176 36 183 66"/>
        <path d="M141 55Q120 84 102 81M147 61Q130 88 106 90M153 69Q141 91 114 98M102 57L121 73M101 68L110 77M101 49L127 67M116 48L132 60"/>
      </g>
      <path fill="#fff39d" d="M122 102Q150 96 157 78Q155 111 122 102"/>
    </g>`),S16:V("S16",["4684b4 83e7ce fff7b5","489980 133952","ffdf80 d07843 813550"],`
    <circle cx="180" cy="61" r="58" fill="url(#pk-glow)"/>
    ${T}
    <path fill="#143a4f" d="M0 0H42L68 42 56 0H70L89 87 70 128H0ZM360 0H320L306 29 301 0H284L292 54 277 102 360 128Z"/>
    <path fill="#24857d" d="M0 0H122Q115 26 84 20Q78 33 60 30Q28 51 0 33ZM360 0H254Q264 24 288 17Q299 38 330 26Q341 48 360 44Z"/>
    <path fill="#f3cb74" d="M94 128Q187 102 97 76Q171 88 183 99Q201 87 273 72Q210 90 201 104L255 128Z"/>
    <path fill="#924249" d="M177 22l6-6 7 7-2 79h-12z"/>
    <g class="pk-sign">
      <path fill="url(#pk-2)" stroke="#ffeb90" stroke-width="2" d="M124 23H203V46H124L107 35ZM157 55L234 49 252 61 236 74 159 78Z"/>
      <path fill="#fff7bf" d="M134 27V33H185V37H134V43L122 35ZM224 56L238 62 225 71V65L174 69V64L224 60Z"/>
    </g>
    ${S}<g transform="translate(360) scale(-1 1)">${S}</g>
    <path fill="#ffb952" d="M82 112q-14 3-7-7-2-9 7-5 9-5 7 4 9 9-7 8M268 94q-9-3-3-8 1-7 7-3 10-1 6 6 1 7-10 5"/><circle cx="82" cy="106" r="3" fill="#fffdb1"/><circle cx="271" cy="88" r="3" fill="#fffdb1"/>`),S17:V("S17",["8061b3 f4858b ffd36d","a56073 351b50","fff060 ff9c26 e13949","96f4a8 1f9678"],`
    <circle cx="260" cy="54" r="28" fill="#fff8b6"/>${T}
    <path fill="url(#pk-3)" d="M166 71Q104 90 113 61Q67 54 108 35Q109 8 145 22Q164-4 198 21L185 68Z"/>
    <path fill="url(#pk-2)" d="M167 64Q138 53 162 33Q155 9 189 16Q223-2 234 28Q282 28 255 54Q271 79 231 75Q199 92 167 64Z"/>
    <path fill="#51214b" d="M136 114Q169 107 166 75L126 47 166 66 166 38 181 71 214 34 199 62 240 52 190 78Q182 106 223 113L180 108Z"/>
    <path fill="#ffd550" d="M212 53q6-19 29-20-4 14-29 20m-16-16q-14-6-10-17 11 1 10 17m21 34q12-14 28-10-6 13-28 10"/>
    <path fill="#d2fb85" d="M138 47q-5-14-23-15 0 15 23 15m5 5q-7-10 4-23 6 14-4 23m-12 9q-12-9-24-2 10 12 24 2"/>
    <path class="pk-fall" fill="#ff772d" stroke="#ffdf51" d="M257 53Q259 34 276 35Q278 51 257 53Z"/>
    <path fill="#ffbb45" d="M53 107Q83 90 108 108Q66 113 53 107M214 120Q230 103 252 110Q232 124 214 120M282 101Q291 84 307 91Q299 102 282 101"/>`),B05:V("B05",["135679 70d2bc fff594","4296a4 212758","ffb362 b65942 713148"],`
    <circle cx="178" cy="46" r="54" fill="url(#pk-glow)"/>${T}${f1}
    <g class="pk-raft">
      <g transform="translate(156 78)">${Q1}</g>
      <g transform="translate(205 74) scale(-1.12 1.12)">${Q1}</g>
      <path fill="none" stroke="#ffcb71" stroke-width="8" d="M93 89Q174 99 263 84L284 68M253 85L283 86"/>
      <path fill="#94f980" d="M272 75Q265 46 288 44Q286 62 272 75M277 74Q294 57 309 63Q300 74 277 74"/>
      <path fill="#743048" d="M119 72Q128 68 142 86Q151 106 134 99Q110 82 119 72M244 70Q239 66 219 85Q211 106 228 97Q251 80 244 70"/>
    </g>
    <path fill="#8affee" d="M44 102Q92 96 145 104Q112 109 44 102M196 105L301 97Q262 107 196 105M129 117L211 113 166 120Z"/>
    ${S}<g transform="translate(360) scale(-1 1)">${S}</g>`)};function k1(t,l){if(t.step===1)return G.map(({id:f,name:a})=>[f,a]);if(t.step===4)return u1.map((f,a)=>[String(a+1),f]);const r=G.find(f=>f.id===t.direction);if(t.step===2)return r.groups.map(({id:f,name:a})=>[f,a]);const e=r.groups.filter(f=>{var a;return(a=l.groups)==null?void 0:a.includes(f.id)});return(e.length?e:r.groups).flatMap(f=>[...f.topics]).map(({id:f,phrase:a})=>[f,a])}function n2(t,l,r){var c;return`<div class="matrix-question"><h3 tabindex="-1">${["В чём тебе сейчас хотелось бы немного поддержки?","Что из этого ближе к тому, что происходит сейчас?","Что из этого тебе знакомо?","Насколько это мешало тебе в последние семь дней?"][t.step-1]}</h3>
    ${t.step===1?"<p>Можно выбрать до двух направлений. Ответы хранятся в этом браузере.</p>":""}
    ${t.step===4?`<p>${((c=r1.find(f=>f.id===t.topic))==null?void 0:c.phrase)??""}</p>`:""}
    <div class="matrix-choices">${k1(t,l).map(([f,a])=>`<button type="button" data-choice="${f}" aria-pressed="${r.has(f)}">${a}</button>`).join("")}</div>
    <div class="matrix-actions"><button class="primary" data-answer="save" type="button" ${r.size?"":"disabled"}>Сохранить</button>
    ${t.step!==4?`<button type="button" class="secondary" data-answer="none">${t.step===1?"Пока ни в чём":"Ничего из этого"}</button>`:""}
    <button type="button" class="matrix-link" data-answer="skip">${t.step===4?"Не хочу отвечать":"Пропустить"}</button></div></div>`}function p2(t,l,r){l.has(r)?l.delete(r):t.step===4?(l.clear(),l.add(r)):(t.step!==1||l.size<2)&&l.add(r)}function h2(t,l,r,e,c){var h,g,m,L;const f=k1(l,t).map(([M])=>M),a=[...r].filter(M=>f.includes(M));if(l.step===1){e!=="skip"&&D1(t,a,e==="none");return}if(t.queue=(t.queue??[]).filter(M=>M.step!==l.step||(M.step===4?l.step!==4||M.topic!==l.topic:l.step===4||M.direction!==l.direction)),!(e!=="save"||!a.length))if(l.step===2)A1(t,l.direction,a),t.queue.unshift({direction:l.direction,step:3});else if(l.step===3)for(const M of a)K(t,M,c,(g=(h=t.topics)==null?void 0:h[M])==null?void 0:g.impact),(L=(m=t.topics)==null?void 0:m[M])!=null&&L.impact||t.queue.push({topic:M,step:4});else l.step===4&&K(t,l.topic,c,Number(a[0]))}const M2={...K1,...Y1,...t2,...a2,...i2,...o2,...c2},g1=new WeakMap,Q2=new Intl.DateTimeFormat("ru",{day:"numeric",month:"short",timeZone:"UTC"}),W=t=>Number.isInteger(t)&&Math.abs(t)<1e8?Q2.format(t*864e5):"";function y2(t){const l=I1();let r=t.knowledgeHighlights;t.knowledgeHighlights=[];const e=r.length?{}:g1.get(t)??{};g1.set(t,e);let c="tree";const f=y1(t.profile);let a={step:1},h=!1,g=new Set,m=r.length?"Обновлены направления: "+G.filter(u=>r.includes(u.id)).map(u=>u.name).join(", ")+".":"";if((I(l).declined??0)>=2)try{B(l,u=>{u.declined=0})}catch{}function L(){const u=I(l);if(c==="urgent"||c==="support")return`<div class="matrix-detail matrix-safety">
      <h2 tabindex="-1">${c==="urgent"?S1:"Когда хочется поддержки человека"}</h2>
      ${c==="urgent"?j1:`<p>Можно попросить человека, которому доверяешь, побыть рядом. Если состояние повторяется или мешает повседневной жизни, можно обратиться к психологу или врачу.</p>
      <button type="button" class="secondary" data-matrix="urgent">Есть опасность сейчас</button>`}
      <button type="button" class="secondary" data-matrix="tree">К матрице</button></div>`;if(c==="erase")return`<div class="matrix-detail"><h2 tabindex="-1">Очистить мои отметки?</h2>
      <p>Ответы, отметки и история Матрицы будут удалены из этого браузера.</p><div class="matrix-actions">
      <button type="button" class="primary" data-matrix="confirm-erase">Очистить</button>
      <button type="button" class="secondary" data-matrix="tree">Отмена</button></div></div>`;if(c==="question")return`<div class="matrix-detail">${n2(a,u,g)}
      <button class="matrix-link" type="button" data-matrix="tree">К матрице</button></div>`;const k=G.find(s=>s.id===e.direction);if(!k)return"";const o=_1.find(s=>s.id===e.group),d=r1.find(s=>s.id===e.topic),x=(d==null?void 0:d.name)??(o==null?void 0:o.name)??k.name,n=(d==null?void 0:d.id)??(o&&o.id!=="G15"?o.id:k.id),y=n===k.id,v=y?"Все направления":d?o==null?void 0:o.name:k.name;return`<div class="matrix-detail matrix-branch" style="--petal:${k.color}">
      <div class="branch-landscape${y?"":" branch-inner"}" data-landscape="${n}" aria-hidden="true">
        <svg viewBox="0 0 360 128">${M2[n]}</svg>
      </div>
      <div class="branch-heading">
        <button type="button" class="matrix-link matrix-back" data-matrix="back" aria-label="${v}" title="${v}">‹</button>
        <h2 tabindex="-1">${x}</h2>
      </div>
      ${d?M(d.id):o?`<div class="matrix-choices">${o.topics.map(s=>{var w;return`<button data-topic-id="${s.id}" type="button">${s.phrase}<small>${(w=u.topics)!=null&&w[s.id]?"Есть отметки":"Пока не изучено"}</small></button>`}).join("")}</div>`:`<div class="matrix-choices">${k.groups.map(s=>`<button data-group-id="${s.id}" type="button">${s.name}<small>${s.topics.length} ${s.topics.length===1?"тема":"темы"}</small></button>`).join("")}</div>`}
    </div>`}function M(u){var v;const k=I(l),o=(v=k.topics)==null?void 0:v[u],d=r1.find(s=>s.id===u),x=(k.history??[]).filter(s=>s.topic===u&&s.day>=t.day-6&&s.day<=t.day).sort((s,w)=>w.day-s.day),n=o&&k.consent?["affirmation","positive","gratitude","lesson"].flatMap(s=>T1({version:k.version,consent:!0,topics:{[u]:o},excluded:k.excluded},s,t.day,w=>z1(t.profile,s,w)).map(w=>({slot:s,...w}))).sort((s,w)=>w.score-s.score)[0]:void 0,y=n&&B1(t.profile,t.day,n.slot,n.id);return`<p>${d.phrase}</p>
      <p>${o?`Ты отметил(а) эту тему ${W(o.day)}.`:"Пока не изучено. Если это тебе знакомо, можешь отметить тему для подбора поддержки."}</p>
      ${x.length?`<h3>Последние 7 дней</h3><ul class="matrix-history">${x.map(s=>`<li><time>${W(s.day)}</time><span>${s.impact?u1[s.impact-1]??"Отметка темы":"Отметка темы"}</span></li>`).join("")}</ul>`:""}
      ${(o==null?void 0:o.impact)===4?'<p class="matrix-observation">Если это сильно мешает повседневной жизни, можно обсудить это с квалифицированным специалистом. <button class="matrix-link" type="button" data-matrix="support">Мне нужна поддержка</button></p>':""}
      ${y&&(o==null?void 0:o.impact)!==4?`<p class="matrix-recommendation-note"><strong>Подходящий материал</strong><br>${y.title}</p>`:""}
      ${`<div class="matrix-actions">
      <button class="primary" type="button" data-matrix="edit">${o?"Изменить отметку":"Отметить"}</button>
      ${o||x.length?'<button class="secondary" type="button" data-matrix="forget">Удалить отметки темы</button>':""}
      </div>`}`}function Z(u,k){var v,s,w,E;const o=(v=t.screen.querySelector(".matrix-wheel"))==null?void 0:v.getBoundingClientRect(),d=I(l),x=c==="tree";L1(t.screen,`<section class="page happiness-matrix">
      ${$1}<header class="matrix-hero"><h1>Матрица счастья</h1>
      <p>Выбери, чему хочется уделить внимание. Ответы видны только в этом браузере.</p>
      <button type="button" class="matrix-link matrix-help-entry" data-matrix="urgent">Срочная помощь</button></header>
      ${x?`<div class="matrix-composition">
      ${F1(e.direction,r,Q=>{var i;return Object.keys(d.topics??{}).some(p=>{var H;return((H=i1(p))==null?void 0:H.id)===Q})||!!((i=d.history)!=null&&i.some(p=>{var H;return((H=i1(p.topic))==null?void 0:H.id)===Q}))},Q=>{var i;return!!((i=d.directions)!=null&&i.includes(Q))},k)}
      ${L()}</div><p class="matrix-progress">Пройдено вопросов · ${Z1({...d,survey:w1(d)})} из 50</p>
      ${(s=d.survey)!=null&&s.answered.length&&!x1(d)?'<p class="matrix-progress">Первичное знакомство завершено.</p>':""}`:L()}
      ${x&&d.legacy?`<details class="matrix-legacy"><summary>История предыдущей матрицы</summary>
      ${Array.isArray(d.legacy.marks)?`<ul class="matrix-history">${d.legacy.marks.slice(-7).reverse().filter(Q=>Q&&W(Q.day)).map(Q=>`<li><time>${W(Q.day)}</time><span>${Q.direction==="focus"?"Внимание и привычки":"Отметка прежней матрицы"}</span></li>`).join("")}</ul>`:""}</details>`:""}
      <p aria-live="polite" class="matrix-status">${m}</p>
      ${x?`<footer class="matrix-footer">
      <button type="button" class="secondary" data-matrix="start">Выбрать темы поддержки</button>
      ${(w=d.queue)!=null&&w.length?'<button type="button" class="matrix-link" data-matrix="continue">Продолжить вопросы</button>':""}
      <button type="button" class="matrix-link" data-matrix="support">Мне нужна поддержка</button>
      ${(E=d.excluded)!=null&&E.length?`<details class="matrix-exclusions"><summary>Исключённые материалы</summary><ul>${d.excluded.map(Q=>{const i=H1.find(H=>H.id===Q),p=i&&v1(i.slot,Q);return i&&p?`<li>${p}<button type="button" class="matrix-link" data-restore-material="${i.id}">Вернуть в подбор</button></li>`:""}).join("")}</ul></details>`:""}
      ${d.consent||d.legacy?'<button type="button" class="matrix-link" data-matrix="erase">Очистить мои отметки</button>':""}
      ${a1()?`<details class="matrix-exclusions" data-pilot-controls><summary>Статистика пилота</summary>
      <p>По желанию можно отправлять общие счётчики использования. Ответы, выбранные темы и данные аккаунта в них не входят.</p>
      <button type="button" class="secondary" data-matrix="pilot-toggle" aria-pressed="${U()}">${U()?"Выключить общую статистику":"Включить общую статистику"}</button>
      ${U()&&d.consent?'<p>Тебе полезен подбор хотелок?</p><button type="button" class="matrix-link" data-matrix="pilot-helpful">Да, полезен</button><button type="button" class="matrix-link" data-matrix="pilot-not-helpful">Пока нет</button>':""}
      </details>`:""}</footer>`:""}
    </section>`);const n=t.screen.querySelector(".matrix-wheel");if(n&&o&&!matchMedia("(prefers-reduced-motion: reduce)").matches){const Q=n.getBoundingClientRect();Q.width&&Math.abs(Q.width-o.width)>2&&n.animate([{transformOrigin:"0 0",transform:`translate(${o.x-Q.x}px,${o.y-Q.y}px) scale(${o.width/Q.width})`},{transformOrigin:"0 0",transform:"none"}],{duration:300,easing:"cubic-bezier(.22,.7,.25,1)"})}const y=u?t.screen.querySelector(u):null;if(y==null||y.focus({preventScroll:!0}),y!=null&&y.closest(".matrix-detail")){const Q=k&&t.screen.clientHeight>=430&&t.screen.clientHeight<680?y.closest(".matrix-composition"):null,i=y.closest(".matrix-branch"),p=i!=null&&i.querySelector(".branch-inner")?i:null;(Q||p||y).scrollIntoView({block:Q||p?"start":"nearest",behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth"})}}function R(u,k=!1){var d,x;a=u,c="question",h=k;const o=I(l);g=new Set(u.step===1?o.directions??[]:u.step===4&&((x=(d=o.topics)==null?void 0:d[u.topic])!=null&&x.impact)?[String(o.topics[u.topic].impact)]:[]),Z(".matrix-question h3")}function F(u){var E,Q;const k=u.target.closest(".happiness-matrix button, .matrix-geometry [data-sector]");if(!k)return;const{direction:o=k.dataset.sector,groupId:d,topicId:x,matrix:n,choice:y,answer:v,restoreMaterial:s}=k.dataset;if(n==="support"&&f&&k instanceof HTMLButtonElement)return f.open(k);const w=I(l);m="",r=[];try{if(n==="pilot-toggle"&&a1()){const i=!U();q1(i,t.day,V1(t.profile,t.day)),m=i?"Общая статистика включена.":"Общая статистика выключена.",Z("[data-pilot-controls] summary"),t.screen.querySelector("[data-pilot-controls]").open=!0;return}else{if(n==="pilot-helpful"||n==="pilot-not-helpful")return G1(t.day,n==="pilot-helpful"),m="Спасибо за отзыв.",Z("[data-pilot-controls] summary");if(s)return B(l,i=>{var p;i.excluded=(p=i.excluded)==null?void 0:p.filter(H=>H!==s)}),m="Материал возвращён в будущий подбор.",Z(".matrix-exclusions summary");if(o){const i=G.find(p=>p.id===o);return e.direction=i.id,e.group=i.groups.length===1?i.groups[0].id:void 0,e.topic=void 0,Z(".matrix-detail h2",i.id)}else if(d)e.group=d,e.topic=void 0;else if(x)e.topic=x;else{if(y)return p2(a,g,y),Z(`[data-choice="${y}"]`);if(v){if(h&&a.step===4){const i=a.topic;v==="save"?B(l,p=>K(p,i,t.day,Number([...g][0]))):(E=w.topics)!=null&&E[i]||B(l,p=>K(p,i,t.day))}else B(l,i=>h2(i,a,g,v,t.day));h||C1(v==="save"?"step_completed":"step_skipped"),m=v==="save"?"Отметка сохранена.":"",c="tree"}else if(n==="back"){if(e.topic){const p=e.topic;return e.topic=void 0,Z(`[data-topic-id="${p}"]`)}const i=G.find(p=>p.id===e.direction);if(e.group&&i.groups.length>1){const p=e.group;return e.group=void 0,Z(`[data-group-id="${p}"]`)}return e.direction=e.group=void 0,Z(`[data-direction="${i.id}"]`)}else{if(n==="edit"&&e.topic)return R({topic:e.topic,step:4},!0);if(n==="forget"&&e.topic){const i=e.topic;B(l,p=>O1(p,i)),m="Отметки темы удалены."}else if(n==="confirm-erase")B(l,i=>{const{day:p,started:H,assignments:J}=i;for(const N of Object.keys(i))N!=="version"&&delete i[N];p===t.day&&(H!=null&&H.length)&&(i.day=p,i.started=H,i.assignments=Object.fromEntries(H.map(N=>[N,(J==null?void 0:J[N])??null])))}),c="tree",m="Матрица очищена.";else{if(n==="start"||n==="continue")return B(l,i=>{i.declined=0}),R(n==="continue"?((Q=w.queue)==null?void 0:Q[0])??{step:1}:{step:1});(n==="tree"||n==="urgent"||n==="support"||n==="erase")&&(c=n)}}}}}catch{m="Не удалось сохранить ответ в этом браузере."}Z(e.direction||c!=="tree"?".matrix-detail h2":".matrix-help-entry")}return Z(),t.screen.addEventListener("click",F),()=>{f==null||f.dispose(),t.screen.removeEventListener("click",F)}}export{y2 as mountHappinessMatrix};
