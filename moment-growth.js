// The stills and the upgrade sequence share the same drawing at integer levels.
const colors = { seed: "#67dfff", affirmation: "#baff62", trunk: "#ce94ff", flower: "#ffcb62" };
const turn = Math.PI * 2;
const clamp = x => Math.max(0, Math.min(1, x));
function ease(x) {
  const t = clamp(x);
  return t * t * (3 - 2 * t);
}

function gradient(fill, stops) {
  stops.forEach((color, i) => fill.addColorStop(i / (stops.length - 1), color));
  return fill;
}

export function paintGrowth(canvas, id, level, time = 0) {
  const ctx = canvas.getContext("2d");
  ctx.setTransform(canvas.width / 320, 0, 0, canvas.height / 280, 0, 0);
  ctx.clearRect(0, 0, 320, 280);
  const light = colors[id];
  const pulse = Math.sin(Math.PI * time);
  const stage = n => ease(level - n + 1);
  const linear = (x, y, u, v, ...stops) => gradient(ctx.createLinearGradient(x, y, u, v), stops);
  function shape(d, fill, stroke, width = 1) {
    const path = new Path2D(d);
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill(path);
    }
    if (stroke) {
      ctx.lineWidth = width;
      ctx.strokeStyle = stroke;
      ctx.stroke(path);
    }
  }
  function oval(x, y, rx, ry, fill) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, turn);
    ctx.fillStyle = fill;
    ctx.fill();
  }
  function glow(x, y, r, color) {
    oval(x, y, r, r, gradient(ctx.createRadialGradient(x, y, 0, x, y, r), [color, color.slice(0, 7) + "00"]));
  }
  function star(x, y, size, color) {
    glow(x, y, size * 2, color + "84");
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(size, size);
    shape("M0 -1.5 Q.09 -.13 1 0 Q.09 .13 0 1.5 Q-.09 .13 -1 0 Q-.09 -.13 0 -1.5", "#fffada");
    ctx.restore();
  }

  // Draw each blade from its attachment point. Its width opens after the tip extends.
  function leaf(x, y, angle, length, width, growth = 1, dark = false) {
    if (growth <= 0) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle * (.45 + growth * .55));
    ctx.scale(width * growth * growth / 20, length * growth / 70);
    const top = dark ? ["#a4d168","#27885e","#123d45"] : ["#fbff96","#89ce37","#14744e"];
    shape("M0 0 C-35 -19 -15 -55 0 -70 C-3 -55 43 -29 0 0", linear(0,-68,12,0,...top), "#153d37", 2);
    shape("M0 -1 Q-6 -30 0 -68 C-2 -55 41 -29 0 -1", "#0a58394d");
    shape("M-12 -21 Q-22 -37 -1 -66 Q-13 -44 -12 -21", "#ffffc575");
    shape("M0 0 Q-6 -25 0 -65 M-2 -15 Q7 -29 13 -30 M-3 -30 L-13 -42 M-2 -40 L6 -48", null, "#edff9ba8", 1.8);
    ctx.restore();
  }

  function island() {
    oval(160,246,92,12,"#0908225c");
    shape("M62 222 L91 201 138 195 181 197 219 202 256 222 230 243 189 252 132 253 87 243Z",
      linear(0,202,0,254,"#ae7343","#553148","#211934"), "#141326",3);
    shape("M66 223 L100 226 119 247 88 241 M118 230 L153 229 138 250 M155 231 L197 229 173 250 M213 225 L250 221 221 240", "#8d5b5c");
    oval(159,216,89,20,linear(0,198,0,236,"#47313a","#9f6b46","#533747"));
    shape("M74 216 Q101 191 152 201 Q109 203 107 211 L90 210 96 216 85 214 89 224Z M197 201 Q241 204 250 224 L225 218 230 214 211 214Z", "#a7bd57");
    for (let i=0; i<27; i++) {
      const x = 160 + Math.sin(i * 19) * (62 + i % 5 * 5);
      const y = 214 + Math.cos(i * 19) * 13;
      const r = 2 + i % 5;
      oval(x,y,r * 1.4,r,"#493041");
      oval(x-1,y-2,r * 1.3,r * .8,i % 3 ? "#96654f" : "#c7945b");
      oval(x-2,y-3,r*.65,1.3,"#fbd9959e");
    }
    for (const side of [-1,1]) {
      for (let i=0; i<3; i++) leaf(160+side*64,214,side*(.4+i*.52),24-i*3,7,1,true);
    }
  }

  function seed() {
    const open = stage(3) + stage(4) + stage(5);
    const lift = 10 * stage(2) + 4 * open + 8 * stage(6) + 4 * pulse;
    ctx.save();
    ctx.translate(160, 148-lift);
    for (let i=-2; i<=2; i++) {
      const growth = stage(2 + Math.abs(i));
      if (!growth) continue;
      ctx.save();
      ctx.translate(0,34);
      ctx.scale(growth, growth * (1 + lift/55));
      const d = `M0 0 Q${i*7-12} 23 ${i*17} 27 T${i*31+4} 51`;
      shape(d, null, "#2278ab", 6);
      shape(d, null, "#b2ffff", 2.5);
      if (level > 4) shape(`M${i*17} 27 q-16 4 -19 14`,null,"#67dfff",2*stage(5));
      ctx.restore();
    }
    glow(0,-4,77+open*4,"#4cbfff80");
    oval(0,1,29,39,linear(-20,-30,10,35,"#c1ffff","#50dcff","#2958a2"));
    if (open) star(0,-9,open*6,light);
    ctx.save();
    ctx.rotate(.46*(1-stage(2)) + .1*(1-open/3));
    for (const sign of [-1,1]) {
      ctx.save();
      ctx.translate(sign*open*4,0);
      ctx.rotate(sign*open*.146);
      ctx.scale(sign,1);
      const shell = sign < 0 ? ["#fff7b2","#eda057","#a95330","#5d2b37"] : ["#ffc265","#ad552e","#733034","#361e35"];
      shape("M0 -68 C12 -49 63 -11 42 23 Q29 49 0 45 L0 22 5 10 0 4 0 -17 4 -29 0 -33Z",
        linear(24,-58,7,50,...shell), "#432035", 3);
      shape("M1 -62 Q54 -5 28 24 Q42 -3 1 -62 M0 -54 Q34 -2 14 29 Q25 -4 0 -54", "#ffcb7a95");
      shape("M2 -36 L6 -29 2 -17 2 4 7 11 2 22 2 43", null, stage(2) ? "#c2fcff" : "#ffd87e", 1.8+stage(2)*3);
      if (sign < 0) oval(30,-10,5,9,"#fff2bbbe");
      ctx.restore();
    }
    ctx.restore();
    if (level > 1) star(1,-17,9*stage(2),light);
    leaf(0,-23,-.83,65,21,stage(6));
    leaf(0,-22,.75,79,23,stage(7));
    ctx.restore();
    if (time) {
      const y = 18+ease(time/.36)*86;
      ctx.globalAlpha = 1-ease((time-.28)/.13);
      glow(160,y,28,"#55bfffca");
      shape(`M160 ${y-23} q-21 32 0 33 q21 -1 0 -33`, linear(149,y,171,y,"#dcffff","#37b3ff","#a3ffff"));
      ctx.globalAlpha = 1;
    }
  }

  function sprout() {
    const height = 76 + (level-1)*14;
    const sway = pulse * Math.sin(time*turn)*13;
    const stemX = t => 160 + 108*t*(1-t)*(1-2*t) + t*sway;
    const stemY = t => 220 - t*height;
    const stem = `M160 220 C${196+sway/3} ${220-height/3} ${124+sway*2/3} ${220-height*2/3} ${160+sway} ${220-height}`;
    shape(stem,null,"#133d3a",12);
    shape(stem,null,linear(145,0,171,0,"#548e37","#ccf06b","#52a33b"),8);
    for (let n=1; n<=7; n++) {
      const g = stage(n);
      if (!g) continue;
      const t = Math.min(1, (n+.35) / (level+.35));
      const side = n%2 ? -1 : 1;
      const angle = side*(.78+(1-t)*1.1 + .15*Math.sin(10*time+n)*pulse);
      leaf(stemX(t),stemY(t),angle,56+(1-t)*40,24+5*(1-t),g,n%3===0);
    }
    leaf(160+sway,220-height,.63*Math.cos((level-1)*Math.PI),39,16);
    for (let n=0; n<3; n++) {
      const g=stage(5+n);
      if (!g) continue;
      const t = (n+3.35)/(level+.35);
      const side = n%2 ? 1 : -1;
      const x=stemX(t)+side*33;
      const y=stemY(t)-14;
      glow(x,y,15*g,"#bfff6180");
      oval(x,y,6*g,7*g,linear(x-4,y-5,x+5,y+5,"#fcffda","#83eee3","#286074"));
      oval(x-1,y-3,2*g,2*g,"white");
    }
  }

  function tree() {
    ctx.save();
    ctx.translate(160,216);
    ctx.scale(.68+.052*level, .64+.047*level);
    const limbs = [[-55,-118], [48,-122],[-87,-79],[81,-87],[-32,-165],[29,-166],[0,-141]];
    limbs.forEach(([x,y],i) => {
      const grow = stage(Math.max(1,i));
      if (!grow) return;
      ctx.save();
      ctx.translate(-5,-52);
      ctx.scale(grow,grow);
      const fork = `M0 0 Q${x*.88} -7 ${x} ${y+52} m${-x*.27} ${-(y+52)*.64} l${x*.52} -19`;
      shape(fork,null,"#352138",14);
      shape(fork,null,"#9c5351",9);
      shape(fork,null,"#fabc74",3);
      ctx.restore();
    });
    ctx.translate(-160,-216);
    const wood = linear(132,0,182,0,"#311b37","#ba6851","#f5b765","#884241","#39203c");
    shape("M97 218 Q163 205 146 159 C124 121 173 108 143 65 Q186 96 164 129 C156 169 188 146 175 194 Q190 211 224 220 L178 214 187 225 154 217 132 226 136 215Z", wood,"#351e32",3);
    shape("M124 213 Q168 198 151 161 Q141 133 159 116 Q150 140 163 161 Q177 195 143 210 M158 214 Q182 199 168 175 Q189 204 158 214", "#ffcc7c");
    shape("M156 186 Q132 154 157 128 Q182 165 156 186", "#48203a","#e4975c",3);
    shape("M156 174 Q144 157 157 142 Q170 161 156 174", "#ec9fff");
    glow(157,157,24+8*pulse,"#ed68ff96");
    ctx.translate(160,216);
    leaf(-13,-144,-.68,25,11,1-stage(4));
    leaf(-14,-144,.76,22,10,1-stage(4));
    const crowns = [[-51,-118],[42,-112],[-87,-81],[78,-88],[-40,-160],[37,-157],[0,-139],[0,-177]];
    crowns.forEach(([x,y],i)=>{
      const growth = stage(Math.max(1,i));
      if (!growth) return;
      const r = (29 + 1.4*level)*growth;
      ctx.save();
      ctx.translate(x*growth+Math.sin(i+time*8)*pulse*4, -52+(y+52)*growth);
      ctx.scale(r/40,r/40);
      for (let j=0; j<12; j++) {
        const px = j<9 ? 25*Math.cos(j*turn/9) : (j-10)*12;
        const py = j<9 ? 19*Math.sin(j*turn/9) : -4;
        const shade = py>7 ? ["#a65cc1","#422455"] : ["#ee9dff","#7734ac"];
        oval(px,py,19,17,linear(px,py-15,px+5,py+13,...shade));
        shape(`M${px-13} ${py-6} q7 -15 21 -5 q-9 -4 -21 5`, "#ffe0fc80");
      }
      for (let j=0; j<23; j++) {
        const px = Math.cos(j*2.4)*Math.sqrt(j)*7;
        const py = Math.sin(j*2.4)*Math.sqrt(j)*5;
        ctx.save();
        ctx.translate(px,py);
        ctx.rotate(Math.sin(j*4.2));
        shape("M-7 0 Q-3 -9 7 -5 Q6 3 -7 0", py>4 ? "#5b278392" : "#ffbcff93");
        ctx.restore();
      }
      ctx.restore();
    });
    for (let k=0;k<8;k++) {
      const g=stage([4,4,5,6,6,7,5,7][k]);
      if (!g) continue;
      const [x,base] = [[-53,-108],[63,-94],[-97,-74],[16,-134],[44,-141],[-23,-136],[89,-87],[-66,-150]][k];
      const y = base + (12 + k%3*5)*g;
      shape(`M${x} ${base} V${y}`,null,"#f7d8a4",1.4);
      glow(x,y,18*g,"#ffbf3b99");
      oval(x,y,6*g,7*g,linear(x,y-6,x,y+7,"#fffdab","#ff872d","#ba394e"));
      oval(x-1,y-3,2*g,2*g,"#fffacf");
    }
    ctx.restore();
  }

  function flower() {
    const y = 134 - (level - 1)*5;
    const stem = `M160 223 Q180 170 160 ${y}`;
    shape(stem,null,"#1b4e43",12);
    shape(stem,null,"#b8d944",5);
    for (const side of [-1,1]) {
      leaf(163,218,side*1.25,79,22);
      leaf(163,220,side*1.67,58,18,1,true);
      leaf(166,198,side*.95,80,19,stage(3),true);
    }
    for (const side of [-1,1]) {
      const grow = stage(side < 0 ? 5 : 6);
      if (!grow) continue;
      ctx.save();
      ctx.translate(163,208);
      ctx.scale(side * grow,grow);
      shape("M0 0 Q70 6 94 -48",null,"#79bd5f",5);
      ctx.translate(94,-48);
      for (let k=0;k<8;k++) {
        ctx.rotate(turn/8);
        shape("M0 1 Q-16 -12 0 -29 Q17 -13 0 1",linear(0,-29,0,0,"#fff9b4","#ffb035","#b33148"),"#942535",1.4);
      }
      oval(0,0,7,7,"#ffec91");
      ctx.restore();
    }
    ctx.save();
    ctx.translate(160,y);
    ctx.rotate(.07*Math.sin(time*10)*pulse);
    // Outer whorls unfold first, each petal curving away from the centre.
    for (let row=0; row<3; row++) {
      const open = clamp((level-1-row*1.4)/2.8);
      const count = 10-row*2;
      for (let i=0; i<count; i++) {
        const side = i%2 ? 1 : -1;
        const angle = side * (i+1)*Math.PI/count;
        const spread = ease(open*(1.15-.15*Math.cos(i*3)));
        ctx.save();
        ctx.rotate(angle*(.16+.84*spread)+row*.13*spread);
        ctx.scale(.66+.34*spread, (1-.18*row)*(.61+spread*.39));
        const silk = row === 1 ? linear(-14,-85,8,-4,"#fff5b3","#ff9c45","#f04443","#93244c")
          : linear(-20,-81,14,-4,"#ffffdf","#ffde79","#ff9162","#a43258");
        shape("M0 5 C-9 -4 -41 -54 0 -88 C36 -62 20 -15 0 5",silk,"#8b3d3c",1.9);
        shape("M-2 -4 Q-34 -58 0 -87 Q-22 -53 -2 -4", "#fffed1");
        shape("M0 -8 Q-9 -49 0 -83 Q-4 -46 0 -8 M2 -5 Q20 -48 4 -81 Q30 -47 2 -5", "#fff9b76b");
        ctx.restore();
      }
    }
    for (const side of [-1,1]) leaf(0,10,side*(.36+stage(2)*1.5),61,17,1-stage(3),true);
    const heart=stage(3);
    glow(0,0,42*heart,"#ffb607d9");
    oval(0,0,21*heart,21*heart,"#9f3c27");
    for(let i=0;i<35;i++) {
      const radius = Math.sqrt(i)*3.1*heart;
      oval(radius*Math.cos(i*2.4),radius*Math.sin(i*2.4),3*heart,3*heart,i%2 ? "#fff6ac" : "#ffb62b");
    }
    if (level>6) {
      for (let i=0;i<8;i++) {
        ctx.rotate(turn/8);
        star(0,-96,stage(7)*6,"#fff694");
      }
      star(0,0,stage(7)*20,"#fff694");
    }
    ctx.restore();
  }

  ctx.lineCap="round";
  ctx.lineJoin="round";
  glow(160,135,118,light+"46");
  const halo = stage(5)*.4+stage(6)*.3+stage(7)*.3;
  if (halo) {
    ctx.save();
    ctx.translate(160,133);
    ctx.rotate(time*turn);
    ctx.globalAlpha = halo*.8;
    for (const radius of [108,114]) {
      ctx.beginPath();
      ctx.arc(0,0,radius,0,turn);
      ctx.strokeStyle=light;
      ctx.lineWidth=radius===108 ? 2 : 1;
      ctx.stroke();
    }
    for (let i=0; i<12; i++) {
      ctx.rotate(turn/12);
      star(0,-111,i%3 ? 3 : 7,light);
    }
    ctx.restore();
  }
  island();
  ({ seed, affirmation: sprout, trunk: tree, flower })[id]();

  for (let i=0; i<6+2*level; i++) {
    const x = 160+Math.sin(i*23.5)*(76+(i%6)*9);
    const y = 128+Math.cos(i*23.5)*(90+(i%3)*12);
    star(x,y, (i%4===0 ? 5 : 2) + pulse*2,light);
  }
  if (!time || time>=1) return;
  for (let i=0; i<32; i++) {
    const t=clamp((time-.03-i%5*.045)*1.35);
    const angle=i*2.4;
    ctx.globalAlpha = Math.sin(t*Math.PI);
    if (id==="seed") {
      const r = t*132;
      star(160+Math.cos(angle)*r,211+Math.sin(angle)*r*.29-90*t*t,4,light);
    } else if (id==="affirmation") {
      const a=angle+t*turn;
      const x=160+Math.cos(a)*(88-40*t);
      const y=213-t*199+Math.sin(a)*21;
      if (i%3) star(x,y,4,light);
      else leaf(x,y,a,20,7);
    } else if (id==="trunk") {
      const r=29+t*105;
      const x=160+Math.cos(angle)*r;
      const y=121+Math.sin(angle)*r*.76;
      glow(x,y,13,"#ffb784ac");
      oval(x,y,3,3,"#fff1c5");
    } else {
      ctx.save();
      ctx.translate(160+Math.cos(angle+t)*t*147,112+Math.sin(angle+t)*t*114+55*t*t);
      ctx.rotate(angle+t*6);
      ctx.scale(1,Math.cos(angle+t*8));
      shape("M0 -10 Q13 1 0 10 Q-11 0 0 -10",i%2 ? "#ffc55a" : "#fff3c8");
      ctx.restore();
    }
  }
  ctx.globalAlpha = 1;
}

export function animateGrowth(canvas, card, level) {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const start = performance.now();
  function frame(now) {
    if (!canvas.isConnected || !canvas.closest("dialog[open]")) return;
    const time = reduced.matches ? 1 : clamp((now-start)/2100);
    paintGrowth(canvas, card.id, level-1+ease((time-.14)/.67), time);
    if (time<1) requestAnimationFrame(frame);
  }
  frame(start);
}
