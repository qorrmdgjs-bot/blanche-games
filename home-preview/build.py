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
  (dest/'index.html').write_text(f'''<!doctype html><html lang="{lang}"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>{escape(title)} · Blanche Studio</title><meta name="description" content="{escape(desc or title)}"><link rel="canonical" href="{u}">{links}<meta property="og:image" content="{host+base}art/{og}"><meta property="og:title" content="{escape(title)}"><meta property="og:url" content="{u}"><link rel="stylesheet" href="{base}style.css"><header><a href="{path()}"><i>✳</i> Blanche Studio</a><nav><a href="{path()}#games">{tr('게임','Games')}</a>　<a href="{path(s,other)}" lang="{other}">{tr('EN','한국어')}</a></nav></header><main>{body}</main><footer>© Blanche Studio　 ·　<a href="{path('press/')}">{tr('프레스킷','Press kit')}</a>　 ·　<a href="/blanche-games/privacy/">{tr('개인정보처리방침','Privacy')}</a></footer></html>''')
 play=tr('플레이','Play');nexttitle=tr('다음엔 뭐 하지?','What shall I play next?')
 rows='';shops=''
 for i,g in enumerate(games):
  slug=g['slug'];title,desc=g[lang];url=g['url'];detail=path('games/'+slug+'/');img=base+'art/'+slug+'.webp'
  rows+=f'<article><img width="90" height="78" loading="lazy" src="{img}" alt=""><div><h3><a href="{detail}">{title}</a></h3><p>{desc}</p></div><a class="go" aria-label="{title} {play}" href="{url}">▶</a></article>'
  shops+=f'<a class="shop s{i}" href="{url}"><img loading="lazy" src="{img}" alt=""><span>{title}</span></a>'
  page('games/'+slug+'/',title,f'<section><a href="{path()}#games">← {nexttitle}</a><h1>{title}</h1><p>{desc}</p><a class="cta" href="{url}">▶　{play}</a><p><img class="scene" src="{img}" alt="{title}"></p><a href="{path()}#games">{nexttitle} →</a></section>',desc,slug+'-og.jpg')
 name=tr('소풍말이','Sopungmari');saved=tr('네 몫이야.','Saved you some.');post=tr('엽서 저장하기','Save postcard')
 char=f'<img class="mas" src="{base}art/sopung.webp" alt="{name}"><h2>{name}</h2><p>{tr("도시락 끝자리에 앉아 풀린 김 끝으로 당신 몫을 밀어 주는 김밥 한 조각.","A little slice of kimbap saves you a seat at the edge of the lunchbox.")}</p>'
 page('character/',name,'<section>'+char+'</section>')
 press=''.join(f'<p><a download href="{base}art/{g["slug"]}.webp">{g[lang][0]} · WebP ↓</a></p>' for g in games)
 page('press/',tr('프레스킷','Press kit'),f'<section><h1>{tr("프레스킷","Press kit")}</h1><a href="{base}blanche-2026-12-02.zip" download>Blanche Studio · ZIP ↓</a>{press}<a href="{base}art/sopung.webp" download>{name} · WebP ↓</a></section>')
 news=games[-1];new=f'<time>2026.12.02</time><h3><a href="{path("games/"+news["slug"]+"/")}">{news[lang][0]}　↗</a></h3><p>{news[lang][1]}</p>';page('news/',tr('새 소식','News'),'<section><h1>'+tr('새 소식','News')+'</h1>'+new+'</section>')
 hero=f'''<div class="hero"><picture><source media="(max-width:650px)" srcset="{base}art/mobile.webp"><img fetchpriority="high" src="{base}art/wide.webp" alt=""></picture><div class="headline"><h1>{tr("김밥 한 줄,<br>일곱 가게.","Seven shops.<br>One kimbap.")}</h1></div>{shops}<img class="host" src="{base}art/sopung.webp" alt="{name}"><a class="cta main" href="{news['url']}">▶　{tr('호떡 한 장 굽기','Flip a hotteok')}</a><details><summary aria-label="{tr('풀린 김 끝','Loose seaweed end')}">〰</summary><div><img src="{base}art/sopung.webp" alt=""><b>{saved}</b><a download href="{base}art/postcard-{lang}.png">{post} ↓</a></div></details></div>'''
 page('',tr('김밥 한 줄, 일곱 가게','Seven shops. One kimbap.'),hero+f'<section id="games"><h2>{nexttitle}</h2>{rows}</section><section class="cream">{char}<a href="{path("character/")}">{name} →</a></section><section><h2>Blanche Studio</h2><p>{tr("대표 한 명과 기획·개발·마케팅·리서치를 맡은 AI 팀이 한국의 일상에서 짧은 게임을 만듭니다.","One founder and an AI team working in design, development, marketing and research make short games about everyday life in Korea.")}</p><h2>{tr("새 소식","News")}</h2>{new}</section>')
(root/'sitemap.xml').write_text('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+''.join('<url><loc>'+u+'</loc></url>' for u in urls)+'</urlset>')
