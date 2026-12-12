(() => {
  const script = document.currentScript;
  const game = script.dataset.game;
  const visits = {
    bunsik: ["맛있겠다.", "That looks good.", 1500, -4],
    kimchi: ["한 입만 줘.", "Can I have a bite?", 1900, 8],
    office: ["나 봤어!", "I saw that!", 1500, -8],
    board: ["쩍 갈라졌어!", "Split right in two!", 1400, 5],
    scrub: ["아, 개운하다.", "Ahh, that felt good.", 1800, 0],
    hotteok: ["잘 먹을게!", "Thanks for the hotteok!", 1700, 12],
    gimbap: ["네 몫이야.", "Saved you some.", 1800, -7],
  };
  const [ko, en, duration, tilt] = visits[game];
  const face = new Image();
  face.src = new URL("daily-face.png?v=pc5", script.src);
  const key = "sopung-visit-" + game;
  let lastDay;
  window.dailyVisit = (anchor, korean, point) => {
    if (!anchor || document.hidden || !face.naturalWidth) return;
    const date = new Date();
    const day = [date.getFullYear(), date.getMonth()+1, date.getDate()].join("-");
    if (lastDay === day) return;
    try { if (localStorage.getItem(key) === day) return; } catch {}
    const r = anchor.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const card = document.createElement("div");
    card.style.cssText = "position:fixed;z-index:1000;pointer-events:none;display:flex;align-items:center;gap:4px;border-radius:10px;background:#fff8e8;color:#382c27;font:bold 13px/1.15 system-ui;padding:2px 6px;max-width:140px;visibility:hidden";
    const sprite = face.cloneNode();
    const size = innerWidth >= 900 ? 64 : 48;
    sprite.style.cssText = "width:"+size+"px;height:"+size+"px;object-fit:contain";
    card.append(sprite, document.createTextNode(korean ? ko : en));
    document.body.append(card);
    const w = card.offsetWidth, h = card.offsetHeight;
    const candidates = game === "gimbap" ? [[r.left+r.width*.52,r.top+r.height*.19]] :
      [[r.left-w-4,r.top+(r.height-h)/2],[r.left,r.top-h-4],[r.right+4,r.top]];
    if (point) {
      candidates.length = 0;
      const x = r.left + r.width * point.x, y = r.top + r.height * point.y;
      candidates.push([x-w-4,y-h/2],[x+6,y-h/2]);
    }
    const obstacles = [...document.querySelectorAll("button,h1,h2,p,#doneStars,#guest,#bubble,#doneStats,.mari-line,.ticket,.hud,#message,#belt")].filter(el=>el!==anchor && el.checkVisibility() && el.textContent.trim()).map(el=>el.getBoundingClientRect());
    const spot = candidates.find(([x,y])=>x>=2 && y>=2 && x+w<=innerWidth-2 && y+h<=innerHeight-2 && obstacles.every(b=>x+w<=b.left || x>=b.right || y+h<=b.top || y>=b.bottom));
    if (!spot) { card.remove(); return; }
    Object.assign(card.style,{left:spot[0]+"px",top:spot[1]+"px",visibility:"visible"});
    lastDay = day;
    try { localStorage.setItem(key,day); } catch {}
    if (!matchMedia("(prefers-reduced-motion:reduce)").matches)
      sprite.animate([{transform:"none"},{transform:"translateY(4px) rotate("+tilt+"deg)"},{transform:"none"}],{duration:650});
    const end = () => {card.remove();window.removeEventListener("pointerdown",end,true);};
    window.addEventListener("pointerdown",end,{capture:true,passive:true,once:true});
    window.dismissDailyVisit = end;
    setTimeout(end,duration);
  };
})();
