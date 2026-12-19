const themes = [
  ["#8ee5ff", "#e7faff", 16, 1, 900],
  ["#8ef5ac", "#efffa9", 23, 1, 1050],
  ["#c18cff", "#ffe4ff", 29, 2, 1190],
  ["#ffc64a", "#fff3b1", 42, 2, 1550]
];
const clamp = t => Math.max(0, Math.min(1, t));
const point = (r, bounds) => ({
  x: Math.max(bounds.left+12, Math.min(bounds.right-12, r.left+r.width/2)),
  y: Math.max(bounds.top+10, Math.min(bounds.bottom-10, r.top+r.height/2))
});

function effect(parent, duration, draw, done) {
  const canvas = document.createElement("canvas");
  canvas.className = "upgrade-effects";
  canvas.setAttribute("aria-hidden", "true");
  parent.append(canvas);
  const c = canvas.getContext("2d");
  let frame;
  const start = performance.now();
  function tick(now) {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    const dpr = Math.min(2, devicePixelRatio);
    const width = Math.round(w*dpr), height = Math.round(h*dpr);
    if (canvas.width!==width || canvas.height!==height) {
      canvas.width=width;
      canvas.height=height;
    }
    c.setTransform(dpr,0,0,dpr,0,0);
    c.clearRect(0,0,w,h);
    const t = clamp((now-start)/duration);
    draw(c,t,w,h);
    if (t<1) frame=requestAnimationFrame(tick);
    else {canvas.remove();done?.();}
  }
  frame=requestAnimationFrame(tick);
  return () => {cancelAnimationFrame(frame);canvas.remove();};
}

function light(c,x,y,r,inner,outer) {
  const fill=c.createRadialGradient(x,y,0,x,y,r);
  fill.addColorStop(0,inner);
  fill.addColorStop(.33,outer);
  fill.addColorStop(1,"transparent");
  c.fillStyle=fill;
  c.fillRect(x-r,y-r,2*r,2*r);
}
function star(c,x,y,r,color) {
  c.fillStyle=color;
  c.beginPath();
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4, size=i%2?r*.24:r;
    c.lineTo(x+Math.cos(a)*size,y+Math.sin(a)*size);
  }
  c.fill();
}

export function gatherUpgrade(guide, card, art, copies, stars, onImpact) {
  const screen=guide.closest("#screen");
  const portrait=guide.querySelector(".guide-portrait");
  const old=new Image();
  old.className="upgrade-old-art";
  old.alt="";
  old.src=art;
  portrait.append(old);
  screen.scrollTop=0;
  const [color,white]=themes[card.rank];
  const flight=effect(document.body, 860, (c,t,w,h)=>{
    const from=[point(copies,screen.getBoundingClientRect()),point(stars,{left:0,top:0,right:w,bottom:h})];
    const end=point(portrait.getBoundingClientRect(),screen.getBoundingClientRect());
    for(let i=0;i<12;i++){
      const isCard=i<4, start=from[isCard?0:1];
      const p=clamp((t-(isCard?i*.047:.13+(i-4)*.024))/.67);
      if(!p || p===1)continue;
      const at=q=>({
        x:start.x+(end.x-start.x)*q+Math.sin(Math.PI*q)*(isCard?-1:1)*(39+i*5),
        y:start.y+(end.y-start.y)*q-Math.sin(Math.PI*q)*(isCard?28:10)
      });
      const {x,y}=at(p), tint=isCard?color:"#ffce55";
      c.globalAlpha=Math.min(1,p*9,(1-p)*9);
      for(let j=7;j>0;j--){
        const xy=at(Math.max(0,p-j*.022));
        light(c,xy.x,xy.y,10-j*.6,white,tint+"55");
      }
      light(c,x,y,18,white,tint+"66");
      if(isCard){
        c.save();c.translate(x,y);c.rotate((i-1.5)*.24*(1-p)+p*.47);
        c.fillStyle="#221c3c";c.strokeStyle=tint;c.lineWidth=2;
        c.fillRect(-10,-13,20,26);c.strokeRect(-10,-13,20,26);
        if(old.complete && old.naturalWidth)c.drawImage(old,-9,-11,18,22);
        c.restore();
      }else star(c,x,y,8,"#fff2a1");
    }
    c.globalAlpha=clamp((t-.7)/.3);
    light(c,end.x,end.y,48+38*t,white,color+"88");
    c.globalAlpha=1;
  },onImpact);
  return () => {flight();old.remove();};
}

export function burstUpgrade(portrait, rank) {
  const [color,white,count,waves,duration]=themes[rank];
  return effect(portrait,duration,(c,t,w,h)=>{
    const x=w/2,y=h*.49,r=Math.min(w,h)*.47;
    c.globalAlpha=(1-t)**3*.85;
    light(c,x,y,r*(.68+t*.75),white,color+"b0");
    for(let i=0;i<waves;i++){
      const p=clamp((t-i*.22)/.69);
      if(!p || p===1)continue;
      c.globalAlpha=(1-p)*.67;
      c.strokeStyle=i?white:color;c.lineWidth=3*(1-p)+1;
      c.beginPath();c.ellipse(x,y,r*(.13+p),r*(.09+p*.72),0,0,Math.PI*2);c.stroke();
    }
    for(let i=0;i<count;i++){
      const a=i*2.399963, depth=.42+(i%7)*.078;
      const distance=r*depth*(.12+Math.sin(t*Math.PI/2)*1.13);
      const px=x+Math.cos(a+t*(rank===1?1.6:0))*distance;
      const py=y+Math.sin(a+t*(rank===1?1.6:0))*distance*.79;
      c.globalAlpha=(1-t)**.8;
      if(rank===1){
        c.fillStyle=i%2?color:white;
        c.beginPath();c.ellipse(px,py,4,2,a+t*3,0,Math.PI*2);c.fill();
      }else star(c,px,py,(i%4+2)*(rank>=2?1.65:1),i%3?color:white);
    }
    if(rank===2){
      c.globalAlpha=Math.sin(Math.PI*t)*.72;
      c.strokeStyle=white;c.lineWidth=1.6;
      for(let i=0;i<6;i++){
        const a=i*Math.PI/3+t*.72, d=r*(.32+t*.72);
        const dx=x+Math.cos(a)*d,dy=y+Math.sin(a)*d*.73;
        const height=11*(1-t), width=height*.55;
        c.beginPath();c.moveTo(dx,dy-height);c.lineTo(dx+width,dy);
        c.lineTo(dx,dy+height);c.lineTo(dx-width,dy);c.closePath();c.stroke();
      }
    }
    if(rank===3){
      const crown=clamp(t/.21), cy=y-r*.72;
      c.globalAlpha=Math.sin(Math.PI*t)*.94;
      c.lineWidth=2.3;c.strokeStyle=white;c.shadowColor=color;c.shadowBlur=14;
      c.beginPath();
      for(const [dx,dy] of [[-.48,0],[-.62,-.28],[-.30,-.13],[0,-.43],[.30,-.13],[.62,-.28],[.48,0],[-.48,0]])
        c.lineTo(x+dx*r*crown,cy+dy*r*crown);
      c.stroke();
      for(let i=0;i<5;i++)star(c,x+(i-2)*r*.24,cy-r*(.2+.22*(1-Math.abs(i-2)/2)),7,white);
      c.shadowBlur=0;
    }
    c.globalAlpha=1;
  });
}
