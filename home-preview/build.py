from pathlib import Path
import json
from html import escape
root=Path(__file__).resolve().parent
games=json.loads((root/'games.json').read_text())
base='/blanche-games/home-preview/'
host='https://qorrmdgjs-bot.github.io'
urls=[]
for lang in ['ko','en']:
 en=lang=='en'
 def tr(k,e):return e if en else k
 def path(s='',l=lang):return base+('en/' if l=='en' else '')+s
 def page(s,title,body,desc='',og='wide.webp'):
  dest=root/path(s).removeprefix(base);dest.mkdir(exist_ok=True,parents=True);u=host+path(s);urls.append(u)
  other='ko' if en else 'en';links=''.join(f'<link rel="alternate" hreflang="{l}" href="{host+path(s,l)}">' for l in ['ko','en'])
  (dest/'index.html').write_text(f'''<!doctype html><html lang="{lang}"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>{escape(title)} · Blanche Studio</title><meta name="description" content="{escape(desc or title)}"><link rel="canonical" href="{u}">{links}<meta property="og:image" content="{host+base}art/{og}"><meta property="og:title" content="{escape(title)}"><meta property="og:url" content="{u}"><link rel="stylesheet" href="{base}style.css"><header><a href="{path()}"><i>✳</i> Blanche Studio</a><nav><a href="{path()}#games">{tr('게임','Games')}</a>　<a href="{path(s,other)}" lang="{other}">{tr('EN','한국어')}</a></nav></header><main>{body}</main><footer>© Blanche Studio　 ·　<a href="{path('press/')}">{tr('프레스킷','Press kit')}</a>　 ·　<a href="/blanche-games/privacy/">{tr('개인정보처리방침','Privacy')}</a></footer><script data-goatcounter="https://blanche.goatcounter.com/count" async src="//gc.zgo.at/count.js"></script></html>''')
 play=tr('플레이','Play');nexttitle=tr('다음엔 뭐 하지?','What shall I play next?')
 rows='';shops=''
 for i,g in enumerate(games):
  slug=g['slug'];title,desc=g[lang];url=g['url'];detail=path('games/'+slug+'/');img=base+'art/'+slug+'.webp'
  scene=base+'art/'+slug+'-scene.webp'
  rows+=f'<article><a href="{detail}" aria-label="{title}"><img loading="lazy" width="420" height="310" src="{scene}" alt=""></a><div><h3><a href="{detail}">{title}</a></h3><p>{desc}</p></div><a class="go" href="{g["launch"]}">▶　{play}</a></article>'
  shops+=f'<a class="shop" style="--i:{i}" aria-label="{title} · {play}" href="{g["launch"]}"><video playsinline muted loop preload="none" data-src="{base}art/{slug}-loop.mp4"></video><span class="label">{title}</span><span class="action">▶ {play}</span></a>'
  page('games/'+slug+'/',title,f'<section><a href="{path()}#games">← {nexttitle}</a><h1>{title}</h1><p>{desc}</p><a class="cta" href="{url}">▶　{play}</a><p><img class="scene" src="{img}" alt="{title}"></p><a href="{path()}#games">{nexttitle} →</a></section>',desc,slug+'-og.jpg')
 name=tr('소풍말이','Sopungmari');saved=tr('네 몫이야.','Saved you some.');post=tr('엽서 저장하기','Save postcard')
 char=f'<img class="mas" src="{base}art/sopung.webp" alt="{name}"><h2>{name}</h2><p>{tr("도시락 끝자리에 앉아 풀린 김 끝으로 당신 몫을 밀어 주는 김밥 한 조각.","A little slice of kimbap saves you a seat at the edge of the lunchbox.")}</p>'
 page('character/',name,'<section>'+char+'</section>')
 press=''.join(f'<p><a download href="{base}art/{g["slug"]}.webp">{g[lang][0]} · WebP ↓</a></p>' for g in games)
 page('press/',tr('프레스킷','Press kit'),f'<section><h1>{tr("프레스킷","Press kit")}</h1><a href="{base}blanche-2026-12-02.zip" download>Blanche Studio · ZIP ↓</a>{press}<a href="{base}art/sopung.webp" download>{name} · WebP ↓</a></section>')
 news=games[-1];new=f'<time>2026.12.02</time><h3><a href="{path("games/"+news["slug"]+"/")}">{news[lang][0]}　↗</a></h3><p>{news[lang][1]}</p>';page('news/',tr('새 소식','News'),'<section><h1>'+tr('새 소식','News')+'</h1>'+new+'</section>')
 hero=f'''<div class="hero"><picture><source type="image/avif" media="(max-width:650px)" sizes="100vw" srcset="{base}art/portrait-480.avif 480w, {base}art/portrait-800.avif 800w"><source media="(max-width:650px)" sizes="100vw" srcset="{base}art/portrait-480.webp 480w, {base}art/portrait-800.webp 800w"><source type="image/avif" media="(min-width:651px)" sizes="100vw" srcset="{base}art/market-960.avif 960w, {base}art/market-1600.avif 1600w, {base}art/market-2400.avif 2400w"><img fetchpriority="high" sizes="100vw" srcset="{base}art/market-960.webp 960w, {base}art/market-1600.webp 1600w, {base}art/market-2400.webp 2400w" src="{base}art/market-960.webp" alt=""></picture><div class="headline"><h1>{tr("김밥 한 줄,<br>일곱 가게.","Seven shops.<br>One kimbap.")}</h1></div>{shops}<div class="counter-host"><img src="{base}art/serve.webp" alt="{name}"><a class="cta" href="{news['launch']}">▶　{tr('호떡 한 장 굽기','Flip a hotteok')}</a></div><details><summary aria-label="{tr('풀린 김 끝','Loose seaweed end')}">〰</summary><div><img src="{base}art/sopung.webp" alt=""><b>{saved}</b><a download href="{base}art/postcard-{lang}.png">{post} ↓</a></div></details></div>'''
 page('',tr('김밥 한 줄, 일곱 가게','Seven shops. One kimbap.'),hero+f'<script type="module" src="{base}market.js"></script><section id="games"><h2>{nexttitle}</h2><div class="cards">{rows}</div></section><section class="cream">{char}<a href="{path("character/")}">{name} →</a></section><section><h2>Blanche Studio</h2><p>{tr("대표 한 명과 기획·개발·마케팅·리서치를 맡은 AI 팀이 한국의 일상에서 짧은 게임을 만듭니다.","One founder and an AI team working in design, development, marketing and research make short games about everyday life in Korea.")}</p><h2>{tr("새 소식","News")}</h2>{new}</section>')
(root/'sitemap.xml').write_text('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+''.join('<url><loc>'+u+'</loc></url>' for u in urls)+'</urlset>')
