import { prettyCount } from "./adventure_ui.js?v=39";
import { sparkle } from "./effects.js?v=2";

const clamp = t => Math.max(0, Math.min(1, t));
const colors = { common:"#7fdcff", rare:"#83ffad", epic:"#da95ff", legendary:"#ffcf53" };

// The reward is already persisted. Only the displayed digits wait for the arrivals.
export function collectLoot(dialog, stage, cards, reward, chime) {
  const scene = stage.parentElement;
  stage.inert = true;
  scene.querySelector("footer").inert = true;
  stage.querySelectorAll(".chest-card-grid li").forEach(tile => tile.getAnimations().forEach(a => a.finish()));
  scene.classList.add("collecting");
  const canvas = document.createElement("canvas");
  canvas.className = "loot-trails";
  canvas.setAttribute("aria-hidden", "true");
  scene.append(canvas);
  const box = canvas.getBoundingClientRect();
  const dpr = Math.min(2, devicePixelRatio);
  canvas.width = box.width*dpr;
  canvas.height = box.height*dpr;
  const ctx = canvas.getContext("2d");
  ctx.scale(dpr,dpr);
  ctx.lineCap = "round";
  const center = el => {
    const r = el.getBoundingClientRect();
    return { x:r.left+r.width/2-box.left, y:r.top+r.height/2-box.top };
  };
  const visible = selector => {
    const el = document.querySelector(selector);
    if (!el) return null;
    const r = el.getBoundingClientRect();
    const screen = document.querySelector("#screen").getBoundingClientRect();
    return r.width && r.top >= screen.top && r.bottom <= screen.bottom ? el : null;
  };
  const book = document.querySelector('#tabs [data-go="courses"] img');
  const inventory = visible('#screen [data-go="wardrobe"]') || book;
  const vitality = visible('[data-stat="vitality"] img') ||
    document.querySelector('#tabs:not([hidden]) [data-go="home"] img, #cave-return:not([hidden]) img');
  const flights = [];
  const restore = [];
  let frameId, items = 0, drops = 0;

  function impact(target, color, note, radius) {
    target.animate([{}, {scale:"1.24", filter:"brightness(1.7)", offset:.28}, {}], 240);
    if (radius) sparkle(target, color, radius);
    if (note) chime(note);
  }

  stage.querySelectorAll(".chest-card-grid .chest-card-art").forEach((art,index) => {
    const {currency, balance, drop, tone} = cards[index];
    // For a long haul, animate the leading rows together rather than queuing dozens of flights.
    if (reward.drops && index >= 9) {
      art.style.visibility = "hidden";
      return;
    }
    const start = center(art);
    if (currency) {
      const digits = document.querySelector(`#player-bar:not([hidden]) [data-balance="${currency}"], .room-wallet [data-balance="${currency}"]`);
      const target = digits.parentElement.querySelector("img");
      const end = center(target);
      const format = digits.closest(".room-wallet") ? String : prettyCount;
      const amount = reward[currency];
      const gem = currency === "crystals";
      const color = gem ? "#ef99ff" : "#ffd258";
      const total = Math.min(amount, gem ? 7 : 13);
      digits.style.minWidth = digits.offsetWidth+"px";
      digits.textContent = format(balance-amount);
      restore.push(() => {
        digits.textContent = format(balance);
        digits.style.minWidth = "";
      });
      const delay = gem ? 185 : 0;
      art.animate([{}, {scale:"1.1", offset:.36}, {scale:".35",opacity:0}], {duration:230, delay, fill:"forwards"});
      for (let i=0; i<total; i++) {
        const token = art.querySelector("img").cloneNode();
        token.className = "loot-token";
        token.style.left = start.x+"px";
        token.style.top = start.y+"px";
        token.hidden = true;
        scene.append(token);
        const angle = 2.4*i;
        const spread = Math.min(box.width*.16,start.x*.63,68);
        const sx = spread*Math.cos(angle), sy = spread*Math.sin(angle);
        flights.push({el:token, start, end, color, delay:delay+i*(gem ? 62 : 34), duration:gem ? 835 : 740,
          pose(t) {
            const fan = Math.sin(Math.PI*Math.min(1,t*1.35));
            const wave = Math.sin(Math.PI*t);
            const u = t*t;
            const x = sx*fan + wave*(gem ? box.width*.31 : -start.x*.19);
            const y = sy*fan - wave*(gem ? 38 : 65);
            const turn = gem ? `rotate(${(i%2 ? -1 : 1)*wave*52}deg)` : `rotateY(${t*720}deg)`;
            return [u,x,y,turn,(.48+.65*wave)*clamp(t*9)];
          },
          land() {
            const last = i === total-1;
            digits.textContent = format(balance-amount+Math.round(amount*(i+1)/total));
            if (last || i%(gem ? 2 : 4) === 0) {
              impact(target,color,(gem ? 1047 : 660)*2**(i/total),last ? 47 : 0);
            }
          }
        });
      }
      return;
    }
    const energy = tone === "mint";
    const target = drop ? book : energy ? vitality : inventory;
    const end = center(target);
    const stat = energy && target.closest('[data-stat="vitality"]');
    if (stat && reward.vitality) {
      const percent = stat.querySelector("strong");
      const fill = stat.querySelector(".meter span");
      percent.textContent = balance-reward.vitality+"%";
      fill.style.width = percent.textContent;
      restore.push(() => {
        percent.textContent = balance+"%";
        fill.style.width = percent.textContent;
      });
    }
    const color = drop ? colors[drop] : energy ? "#70faff" : getComputedStyle(art).getPropertyValue("--card-color").trim();
    const delay = drop ? 410 + drops++ * 30 : energy ? 330 : 145 + items++ * (reward.drops ? 68 : 130);
    flights.push({el:art, start, end, color, delay, drop, duration:drop ? 1110 : energy ? 715 : 805,
      pose(t) {
        const wave = Math.sin(Math.PI*t);
        const u = t*t*t;
        if (drop) {
          const pull = clamp((t-.38)/.62)**2;
          const lift = (1-pull)*Math.sin(Math.PI*.5*clamp(t/.42));
          const tilt = Math.sin(t*Math.PI*2);
          return [pull,(box.width*.5-start.x)*lift,-box.height*.14*lift,
            `perspective(460px) rotateY(${tilt*32}deg) rotate(${tilt*13}deg)`, 1+.6*lift-.84*pull];
        }
        if (energy) return [t*t, wave*Math.sin(t*15)*29,-wave*53,`rotate(${wave*24}deg)`,1-.85*t*t];
        return [t*t,-wave*box.width*.12,-wave*45,`rotate(${-wave*22}deg)`,1+.12*wave-.83*u];
      },
      land() {
        impact(target,color,drop ? 1319 : energy ? 988 : 523,drop ? 78 : 42);
        if (drop) chime(1976,.09);
        if (stat && reward.vitality) {
          const fill = stat.querySelector(".meter span");
          stat.querySelector("strong").textContent = balance+"%";
          fill.animate([{width:fill.style.width},{width:balance+"%"}],{duration:380,easing:"ease-out"});
          fill.style.width = balance+"%";
        }
      }
    });
  });

  function cleanup() {
    cancelAnimationFrame(frameId);
    restore.forEach(reset => reset());
    canvas.remove();
    scene.querySelectorAll(".loot-token").forEach(el => el.remove());
    window.removeEventListener("resize",finish);
    dialog.removeEventListener("close",cleanup);
    dialog.removeEventListener("cancel",cleanup);
  }
  function finish() {
    cleanup();
    if (scene.isConnected) dialog.close();
  }
  function draw(now) {
    if (!dialog.open || !scene.isConnected) return cleanup();
    const elapsed = now-startTime;
    ctx.clearRect(0,0,box.width,box.height);
    for (const f of flights) {
      if (f.done || elapsed < f.delay) continue;
      const t = clamp((elapsed-f.delay)/f.duration);
      const [u,x,y,turn,size] = f.pose(t);
      const dx = (f.end.x-f.start.x)*u+x;
      const dy = (f.end.y-f.start.y)*u+y;
      if (f.el.hidden) f.el.hidden = false;
      f.el.style.transform = `translate(${dx}px,${dy}px) ${turn} scale(${size})`;
      const px = f.start.x+dx, py = f.start.y+dy;
      // Sample by time so the trail stays smooth even when a frame is skipped.
      ctx.strokeStyle = ctx.shadowColor = f.color;
      ctx.shadowBlur = 6;
      let ax = px, ay = py;
      for (let i=1;i<=5;i++) {
        const [v,sx,sy] = f.pose(Math.max(0,t-i*.021));
        const bx = f.start.x+(f.end.x-f.start.x)*v+sx;
        const by = f.start.y+(f.end.y-f.start.y)*v+sy;
        ctx.globalAlpha = (6-i)*.14;
        ctx.lineWidth = (6-i)*(f.drop ? 1.65 : .85);
        ctx.beginPath();
        ctx.moveTo(ax,ay);
        ctx.lineTo(bx,by);
        ctx.stroke();
        ax = bx;
        ay = by;
      }
      if (f.drop && t < .9) {
        const glow = Math.sin(t*Math.PI/.9);
        const r = 95*glow;
        const light = ctx.createRadialGradient(px,py,0,px,py,r*1.5);
        light.addColorStop(0,f.color);
        light.addColorStop(1,f.color+"00");
        ctx.globalAlpha = glow*.65;
        ctx.fillStyle = light;
        ctx.fillRect(px-150,py-150,300,300);
        ctx.fillStyle = "#fffbe1";
        ctx.globalAlpha = glow;
        const count = f.drop === "legendary" ? 22 : 10;
        for (let i=0;i<count;i++) {
          const a = i*2.4+t*3;
          const x = px + Math.cos(a)*r*(.8+i%4*.13);
          const y = py + Math.sin(a)*r*.9;
          const s = 2+3*Math.sin(a*4)**2;
          ctx.fillRect(x-s,y-1,s*2,2);
          ctx.fillRect(x-1,y-s,2,s*2);
        }
      }
      if (t===1) {
        f.done = true;
        f.el.style.opacity = "0";
        f.land();
      }
    }
    if (elapsed >= 1820) finish();
    else frameId = requestAnimationFrame(draw);
  }
  dialog.addEventListener("close",cleanup,{once:true});
  dialog.addEventListener("cancel",cleanup,{once:true});
  window.addEventListener("resize",finish,{once:true});
  const startTime = performance.now();
  frameId = requestAnimationFrame(draw);
}
