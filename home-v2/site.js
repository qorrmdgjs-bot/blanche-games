(()=>{const rm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const cards=document.querySelectorAll('.card');
const io=new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}}),{rootMargin:'0px 0px -8% 0px'});
cards.forEach(c=>rm?c.classList.add('in'):io.observe(c));
if(rm)return;
const start=m=>{const v=m.querySelector('video');if(!v)return;if(!v.src)v.src=v.dataset.src;v.play().then(()=>m.classList.add('play')).catch(()=>{})};
const stop=m=>{const v=m.querySelector('video');if(v&&v.src){v.pause();m.classList.remove('play')}};
const medias=document.querySelectorAll('.media');
if(matchMedia('(hover:hover)').matches){medias.forEach(m=>{const c=m.closest('.card');c.addEventListener('mouseenter',()=>start(m));c.addEventListener('mouseleave',()=>stop(m))})}
else{const vo=new IntersectionObserver(es=>es.forEach(x=>x.isIntersecting?start(x.target):stop(x.target)),{threshold:.75});medias.forEach(m=>vo.observe(m))}
})();
(()=>{const b=document.querySelector('.mascot'),d=document.querySelector('.egg');if(!b||!d)return;let n=0,t;
b.addEventListener('click',()=>{n++;clearTimeout(t);t=setTimeout(()=>n=0,2500);b.classList.remove('hop');void b.offsetWidth;b.classList.add('hop');
if(n>=5){n=0;d.showModal?d.showModal():d.setAttribute('open','')}});
d.addEventListener('click',e=>{if(e.target===d)d.close()})})();
(()=>{const t=document.querySelector('.toast');if(!t)return;const url=t.dataset.url;let h;
const show=m=>{t.textContent=m;t.hidden=false;clearTimeout(h);h=setTimeout(()=>t.hidden=true,2000)};
const copy=async()=>{try{await navigator.clipboard.writeText(url);show(t.dataset.copied)}catch{const a=document.createElement('textarea');a.value=url;a.setAttribute('readonly','');a.style.cssText='position:fixed;opacity:0';document.body.append(a);a.select();try{document.execCommand('copy');show(t.dataset.copied)}catch{show(url)}a.remove()}};
document.querySelectorAll('.share').forEach(b=>b.addEventListener('click',async()=>{const title=document.title,text=b.dataset.title+' · '+title;
if(navigator.share&&matchMedia('(pointer:coarse)').matches){try{await navigator.share({title,text,url});return}catch(e){if(e&&e.name==='AbortError')return}}copy()}))})();
(()=>{const b=document.querySelector('.trybox');if(!b)return;const q=s=>b.querySelector(s),d=b.dataset,m=q('.tmsg');let first=true;
const hit=n=>{try{window.goatcounter&&goatcounter.count&&goatcounter.count({path:n+'-'+document.documentElement.lang,title:n,event:true})}catch{}};
b.querySelectorAll('[data-pick]').forEach(x=>x.addEventListener('click',()=>{if(first){first=false;hit('try-bunsik-start')}
if(x.dataset.pick!=='tuna'){m.textContent=d.retry;m.classList.add('no');return}
m.classList.remove('no');m.textContent=d.done;q('.task').textContent=d.yum;q('figcaption').textContent=d.dish;q('.tdish').src=d.wrap;
q('.tpick').hidden=true;q('.tdirect').hidden=true;const p=q('.tplay');p.hidden=false;p.focus({preventScroll:true});b.classList.add('ok');hit('try-bunsik-done')}))})();
