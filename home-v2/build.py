# home-v2 생성기: python3 build.py  →  index.html, en/index.html
import json, html, pathlib
from content import CONTACT_LABEL, HISTORY, TAGS, FOUNDER, COSTUMES, COSTUME_GAME, FACES as FACE_LABELS, SEC
ROOT = pathlib.Path(__file__).parent
G = json.load(open(ROOT.parent / 'home-preview' / 'games.json'))
BASE = '/blanche-games/home-v2/'  # 자산 위치
SITE = '/blanche-games/'  # 공개 주소(루트)
ART = '/blanche-games/home-preview/art/'
TAG = {'gimbap-guardians': ('디펜스', 'DEFENSE'), 'sonmat-scrub-house': ('힐링', 'CHILL'),
       'office-paper-toss': ('아케이드', 'ARCADE'), 'bunsikjip': ('순발력', 'REFLEX'),
       'gyeokpawang': ('벽돌깨기', 'BREAKOUT'), 'kimchi-making': ('요리', 'COOKING'),
       'hotteok-flip': ('타이밍', 'TIMING'), 'jegi-champion': ('전통놀이', 'TRADITION'), 'hey-you-blocked-me': ('퍼즐', 'PUZZLE')}
T = {
 'ko': dict(lang='ko', other='EN', other_href=SITE + 'en/', title='한 입에 한 판 · Blanche Studio',
   desc='설치 없이, 무료로, 짧게 한 판. 김밥·호떡·목욕탕… 한국의 일상을 한 입 크기 게임으로 만드는 블랑체 스튜디오.',
   nav=['게임', '바비', '스튜디오', '걸어온 길'], play='게임',
   kicker='BLANCHE STUDIO — SEASON 01', h1a='한 입에', h1b='한 판.',
   sub='한국 일상으로 만든 무료 미니게임 9개, 설치 없이 바로.',
   cta='게임 9개 보기', cta2='야, 너 가렸어!', badge='무료 · 설치 없이 · 게임 9개 · ', strip_kick='블랑체가 만든 게임', strip_about='스튜디오 소개 · 문의',
   ticker=['무료', 'FREE TO PLAY', '설치 없이 바로', 'NO DOWNLOAD', '짧게 한 판', 'QUICK ROUNDS', '모바일 OK', 'TAP TO PLAY'],
   lineup='라인업', lineup_sub='손가락 하나면 충분해요. 마음에 드는 가게부터 들어가 보세요.',
   go='바로 플레이', next='다음 가게, 반죽 중', next_sub='바비가 자리 맡아 두는 중이에요.', page='itch 페이지', newest='최신',
   ch_kicker='MEET THE MASCOT', ch_title='김바비', ch_body='김밥의 ‘밥’에서 태어난 이름, 김바비. 친구들은 그냥 ‘바비’라고 불러요. 도시락 끝자리에 늘 남아 있는 김밥 한 조각인데, 풀린 김 끝으로 빈 칸을 슬쩍 밀어 주며 말해요.',
   ch_quote='“네 몫이야.”', ch_hint='바비를 다섯 번 눌러 보세요',
   st_kicker='THE STUDIO', st_title='작게, 진하게.',
   st_body='블랑체는 한 사람이 운영하는 게임 스튜디오예요. 퇴근길 지하철, 점심 먹고 남은 10분처럼 짧은 틈에 꺼내 먹는 게임을 만듭니다. 소재는 늘 우리 동네 — 분식집, 목욕탕, 김장하는 날.',
   stats=[('08', '출시한 게임'), ('0원', '플레이 가격'), ('1탭', '시작까지'), ('2', '지원 언어')],
   news='소식', news_items=[('2026.12.02', '호떡 굽기 출시', 'https://k-gamer.itch.io/hotteok-flip'), ('2026.12.02', '홈페이지 새 단장 미리보기', BASE)],
   press='프레스킷', privacy='개인정보처리방침', share='친구에게 보내기', copied='주소를 복사했어요', follow='블랑체 채널', card_alt='게임 장면',
   egg='네 몫이야.', egg_sub='도시락 끝자리, 남겨 둔 한 조각.', close='닫기', postcard='postcard-ko.png'),
 'en': dict(lang='en', other='KO', other_href=SITE, title='One Bite, One Round · Blanche Studio',
   desc='No install, free, quick rounds. Bite-sized games about everyday Korea — kimbap, hotteok, the neighborhood bathhouse.',
   nav=['Games', 'Babi', 'Studio', 'Story'], play='Games',
   kicker='BLANCHE STUDIO — SEASON 01', h1a='ONE BITE.', h1b='ONE ROUND.',
   sub='Nine free mini-games made from everyday Korea. No download, just play.',
   cta='See all 9 games', cta2='Hey, You Blocked Me!', badge='FREE · NO DOWNLOAD · 9 GAMES · ', strip_kick='Games by Blanche', strip_about='About the studio · Contact',
   ticker=['FREE TO PLAY', 'NO DOWNLOAD', 'QUICK ROUNDS', 'TAP TO PLAY', 'KOREAN STREET FLAVOR', 'MOBILE READY'],
   lineup='The Lineup', lineup_sub='One finger is all it takes. Walk into whichever shop looks good.',
   go='Play now', next='NEXT SHOP IN THE OVEN', next_sub='Babi is saving the spot.', page='itch page', newest='NEW',
   ch_kicker='MEET THE MASCOT', ch_title='KIM BABI', ch_body='Named after the “bap” (rice) in kimbap — friends just call it Babi. The last slice of kimbap that’s always left in the lunchbox corner. It nudges the empty spot your way with its loose nori flap and says:',
   ch_quote='“Saved you some.”', ch_hint='Tap Babi five times',
   st_kicker='THE STUDIO', st_title='SMALL. BOLD.',
   st_body='Blanche is a one-person game studio. We make games for the short gaps — the subway ride home, the ten minutes after lunch. The ingredients are always local: snack bars, bathhouses, kimchi-making day.',
   stats=[('08', 'games out'), ('$0', 'to play'), ('1 tap', 'to start'), ('2', 'languages')],
   news='News', news_items=[('2026.12.02', 'Hotteok Flip is out', 'https://k-gamer.itch.io/hotteok-flip'), ('2026.12.02', 'New homepage preview', BASE + 'en/')],
   press='Press kit', privacy='Privacy', share='Share', copied='Link copied', follow='Follow Blanche', card_alt='game scene',
   egg='Saved you some.', egg_sub='The lunchbox corner, kept just for you.', close='Close', postcard='postcard-en.png'),
}
e = html.escape
SOCIAL = [('YouTube', 'https://www.youtube.com/@%EB%B0%B1%EC%8A%B9%ED%97%8C-y8d'), ('Threads', 'https://www.threads.net/@blanchestudio0'), ('TikTok', 'https://www.tiktok.com/@blanchestudio0'), ('Instagram', 'https://www.instagram.com/blanche_k_gamer/')]

def card(g, n, t, L):
    s = g['slug']; name, line = g[L]; kn = g['ko'][0]; en = g['en'][0]
    play = t['go']
    if s == 'jegi-champion':
        line, play = {
            'ko': ('제기가 발끝에 오면 톡! 땅에 떨어뜨리지 않고 몇 번 연속 찰 수 있을까요?', '제기차기 하러 가기'),
            'en': ('Tap when the jegi reaches your foot. How many kicks can you land before it drops?', 'Play Jegi Kick Champion'),
        }[L]
    tag = TAG[s][0 if L == 'ko' else 1]
    title = f'<h3 class="kt">{e(kn)}</h3><p class="et">{e(en.upper())}</p>' if L == 'ko' else f'<h3 class="et big">{e(en.upper())}</h3><p class="kt sm" lang="ko">{e(kn)}</p>'
    new = f'<span class="new">{t["newest"]}</span>' if n == len(G) else ''
    return f'''<article class="card{' feat' if n == len(G) else ''}" style="--d:{(len(G)-n)*60}ms">
<a class="media" href="{g['url']}" aria-label="{e(name)} · {t['go']}"><img loading="lazy" decoding="async" width="420" height="310" src="{ART}{s}-scene.webp" alt="{e(name)} {t['card_alt']}"><video muted playsinline loop preload="none" data-src="{ART}{s}-loop.mp4" aria-hidden="true"></video><span class="num">{n:02d}</span>{new}<span class="hov">▶ {t['go']}</span></a>
<div class="info"><div class="meta"><span>DROP {n:02d}</span><span class="tag">{e(tag)}</span></div>{title}<p class="line">{e(line)}</p>
<div class="acts"><a class="btn y" href="{g['url']}">▶ {e(play)}</a><button class="btn o share" type="button" data-title="{e(name)}">↗ {e(t['share'])}</button></div></div></article>'''

TRY = {
 'ko': dict(kick='TRY IT HERE', title='첫 손님 받아 볼래요?', shop='분식집', guest='여행객 루', ask='매운 참치 김쌈 하나요!', order='주문표 · 매운 참치 김쌈',
            pick='재료를 골라 주세요', fish='어묵', tuna='매운 참치', retry='루는 매운 참치를 주문했어요', yum='맛있겠다.', dish='매운 참치 김쌈', done='한 접시 완성!', play='이어서 장사하기', direct='바로 장사하기'),
 'en': dict(kick='TRY IT HERE', title='Serve your first customer', shop='Korean Snack Bar', guest='Traveler Lou', ask='One spicy tuna wrap, please!', order='Order · Spicy Tuna Wrap',
            pick='Pick an ingredient', fish='Fish cake', tuna='Spicy tuna', retry='Lou ordered spicy tuna', yum='That looks good.', dish='Spicy Tuna Wrap', done='Ready to serve!', play='Keep serving', direct='Go straight to the game'),
}

def try_order(L):
    w = {k: e(v) for k, v in TRY[L].items()}; url = 'https://k-gamer.itch.io/bunsikjip'; art = BASE + 'art/try-'
    return f'''<section class="try" aria-labelledby="try-h"><div class="tryh"><p class="kick">{w['kick']}</p><h2 id="try-h">{w['title']}</h2></div>
<div class="trybox" data-retry="{w['retry']}" data-yum="{w['yum']}" data-dish="{w['dish']}" data-done="{w['done']}" data-wrap="{art}wrap.svg"><p class="tshop">{w['shop']}</p>
<div class="tguest"><img src="{art}lou.svg" width="64" height="64" alt=""><p><small>{w['guest']}</small><b class="task">{w['ask']}</b></p></div>
<figure><img class="tdish" src="{art}ticket.svg" width="110" height="88" alt=""><figcaption>{w['order']}</figcaption></figure>
<p class="tmsg" role="status">{w['pick']}</p>
<div class="tpick"><button class="btn o" type="button" data-pick="fish">{w['fish']}</button><button class="btn o" type="button" data-pick="tuna">{w['tuna']}</button></div>
<a class="tdirect" href="{url}" data-goatcounter-click="try-bunsik-direct-{L}">{w['direct']}</a>
<a class="btn y tplay" href="{url}" data-goatcounter-click="try-bunsik-play-{L}" hidden>▶ {w['play']}</a></div></section>'''

def toss_card(L):
    if L != 'ko': return ''  # 토스는 한국어 앱이라 한국어 페이지에만 (2026-12-18, 자연 유입 500명)
    return f'''<section class="toss" aria-labelledby="toss-h"><div class="tossh"><p class="kick">ALSO ON TOSS</p><h2 id="toss-h">토스에서도 김밥을 지켜 주세요</h2><p>김밥 가디언즈를 토스 앱에서 「김밥 지켜」라는 이름으로 바로 할 수 있어요. 설치 없이 검색만 하면 돼요.</p></div>
<figure class="tossbox"><img src="{BASE}art/toss-gimbap.jpg" width="720" height="509" loading="lazy" decoding="async" alt="양쪽에서 다가오는 개미와 돗자리 위 김밥 여덟 조각"><figcaption>토스 앱에서 <strong>김밥 지켜</strong>를 검색해 주세요</figcaption><!-- 공식 공유 링크를 받으면 여기에 추가 --></figure></section>'''

FACES = ['welcome', 'joy', 'proud', 'surprise', 'relief', 'sleepy']

def page(L):
    t = T[L]; hot = next(g for g in G if g['slug'] == 'hey-you-blocked-me')
    cards = '\n'.join(card(g, i + 1, t, L) for i, g in reversed(list(enumerate(G)))) + f'<article class="card next" aria-label="DROP 10"><img src="{BASE}art/sleepy.svg" width="200" height="200" alt="" loading="lazy"><p class="kick">NEXT — DROP 10</p><p class="nt">{e(t["next"])}</p><p class="ns">{e(t["next_sub"])}</p></article>'
    order = ['sonmat-scrub-house', 'hotteok-flip', 'gimbap-guardians', 'office-paper-toss', 'bunsikjip', 'gyeokpawang', 'kimchi-making', 'jegi-champion', 'hey-you-blocked-me']
    gs = {g['slug']: g for g in G}
    strip = ''.join(f'<a class="sg" href="{gs[s]["url"]}"><img src="{ART}{s}-scene.webp" width="420" height="310" alt="" loading="lazy">{"<span class=snew>NEW</span>" if s == "hey-you-blocked-me" else ""}<b>{e(gs[s][L][0])}</b></a>' for s in order)
    tick = ''.join(f'<span>{e(x)}</span><i>✳</i>' for x in t['ticker'])
    stats = ''.join(f'<li><b>{e(a)}</b><span>{e(b)}</span></li>' for a, b in t['stats'])
    s2 = SEC[L]; ko = L == 'ko'; gl = {g['slug']: g for g in G}
    faces = ''.join(f'<figure><img src="{BASE}art/{f}.svg" width="160" height="160" alt="" loading="lazy"><figcaption>{e(a if ko else b)}</figcaption></figure>' for f, a, b in FACE_LABELS)
    ward = ''.join(f'''<a class="fit" href="{gl[COSTUME_GAME[f]]['url']}" style="--d:{i*50}ms"><span class="fimg"><img src="{BASE}art/{f}" width="400" height="400" alt="" loading="lazy"></span><b>{e(kn if ko else en)}</b><span class="fl2">{e(kl if ko else el)}</span><span class="fg">{e(gl[COSTUME_GAME[f]][L][0])} ▶</span></a>''' for i, (f, kn, kl, en, el) in enumerate(COSTUMES))
    def hrow(h):
        d, tg, kt, kb, et, eb, href = h
        lab = TAGS[tg][0 if ko else 1]
        link = f'<a class="hgo" href="{href}">{s2["story_go"]} {"↓" if href.startswith("#") else "↗"}</a>' if href else ''
        return f'<li class="h-{tg.lower()}"><time>{d}</time><div><span class="htag">{e(lab)}</span><h3>{e(kt if ko else et)}</h3><p>{e(kb if ko else eb)}</p>{link}</div></li>'
    story = ''.join(hrow(h) for h in HISTORY)
    fd = FOUNDER[L]; founder = ''.join(f'<p>{e(x)}</p>' for x in fd['body'])
    ids = ['games', 'babi', 'studio', 'story']
    nav = ''.join(f'<a href="#{i}">{e(x)}</a>' for i, x in zip(ids, t['nav']))
    canon = 'https://qorrmdgjs-bot.github.io' + (SITE if L == 'ko' else SITE + 'en/')
    contact = f'<a href="mailto:qorrmdgjs@gmail.com">{CONTACT_LABEL[L]}: qorrmdgjs@gmail.com</a>'
    return f'''<!doctype html><html lang="{L}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{e(t['title'])}</title><meta name="description" content="{e(t['desc'])}"><meta name="theme-color" content="#0b0b0c">
<link rel="canonical" href="{canon}"><link rel="alternate" hreflang="ko" href="https://qorrmdgjs-bot.github.io{SITE}"><link rel="alternate" hreflang="en" href="https://qorrmdgjs-bot.github.io{SITE}en/">
<meta property="og:title" content="{e(t['title'])}"><meta property="og:description" content="{e(t['desc'])}"><meta property="og:image" content="https://qorrmdgjs-bot.github.io{ART}wide.webp"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="{BASE}art/joy.svg"><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="preload" as="image" href="{BASE}art/babi-lunchbox-640.webp?v=9" imagesrcset="{BASE}art/babi-lunchbox-640.webp?v=9 640w, {BASE}art/babi-lunchbox-1120.webp?v=9 1120w" imagesizes="(max-width:700px) 72vw, 40vw">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Anton&family=Black+Han+Sans&display=swap">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css">
<link rel="stylesheet" href="{BASE}style.css?v=1218"></head><body>
<a class="skip" href="#games">{t['nav'][0]}</a>
<header class="nav"><a class="logo" href="{SITE if L=='ko' else SITE+'en/'}" aria-label="Blanche Studio">BLANCHE<i>/</i><small>STUDIO</small></a>
<nav>{nav}</nav><div class="r"><a class="lang" href="{t['other_href']}" hreflang="{'en' if L=='ko' else 'ko'}">{t['other']}</a><a class="pill" href="#games">▶ {t['play']}</a></div></header>
<main>
<section class="hero"><div class="bgword" aria-hidden="true">BITE<br>SIZED</div>
<div class="htext"><p class="kick">{t['kicker']}</p><h1><span>{e(t['h1a'])}</span><span class="out">{e(t['h1b'])}</span></h1><p class="sub">{e(t['sub'])}</p>
<div class="ctas"><a class="btn big k" href="#games">▶ {e(t['cta'])} ↓</a><a class="btn big o" href="{hot['url']}"><span class="nw">NEW</span> {e(t['cta2'])}</a></div></div>
<div class="hart"><button class="mascot" type="button" aria-label="Kim Babi"><img src="{BASE}art/babi-lunchbox-640.webp?v=9" srcset="{BASE}art/babi-lunchbox-640.webp?v=9 640w, {BASE}art/babi-lunchbox-1120.webp?v=9 1120w" sizes="(max-width:700px) 72vw, 40vw" width="640" height="640" alt="" fetchpriority="high"></button>
<svg class="badge" viewBox="0 0 200 200" aria-hidden="true"><defs><path id="c" d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0"/></defs><text><textPath href="#c">{e(t['badge']*2)}</textPath></text></svg>
<span class="star" aria-hidden="true">✳</span></div></section>
<div class="tick" aria-hidden="true"><div>{tick}{tick}</div></div>
<nav class="strip" aria-label="{e(t['strip_kick'])}"><p class="kick">{e(t['strip_kick'])}</p><div class="srow">{strip}</div><p class="slinks"><a class="sabout" href="#studio">{e(t['strip_about'])} →</a><a class="sabout" href="/blanche-games/home-preview/{'en/' if L=='en' else ''}press/">{e(t['press'])} →</a></p></nav>
{try_order(L)}
{toss_card(L)}
<section id="games" class="lineup"><header class="sh"><p class="kick">THE LINEUP — 08 DROPS</p><h2>{e(t['lineup'])}</h2><p>{e(t['lineup_sub'])}</p></header>
<div class="grid">{cards}</div></section>
<section id="babi" class="char"><div class="cw"><div><p class="kick">{t['ch_kicker']}</p><h2>{e(t['ch_title'])}</h2><p class="cb">{e(t['ch_body'])}</p><p class="q">{e(t['ch_quote'])}</p><p class="hint">{e(t['ch_hint'])} ✳</p></div>
<div><img class="chero" src="{BASE}art/welcome.svg" width="400" height="400" alt="" loading="lazy"></div></div>
<div class="ward"><header><p class="kick">{s2['ward_kick']}</p><h3>{e(s2['ward'])}</h3><p>{e(s2['ward_sub'])}</p></header><div class="fits">{ward}</div></div>
<div class="facewrap"><p class="kick">{e(s2['faces'])} — 10 MOODS</p><div class="faces">{faces}</div></div><div class="bigname" aria-hidden="true">KIM BABI ✳ 김바비 ✳ BABI ✳ 바비 ✳ KIM BABI ✳ 김바비 ✳</div></section>
<section id="studio" class="studio"><p class="kick">{t['st_kicker']}</p><h2>{e(t['st_title'])}</h2><p class="sb">{e(t['st_body'])}</p><ul class="stats">{stats}</ul>
<figure class="founder"><div class="fq"><p class="kick">{fd['kicker']}</p><h3>{e(fd['title'])}</h3></div><blockquote>{founder}<p class="fsign">— {e(fd["sign"])}</p></blockquote></figure><p>{contact}</p></section>
<section id="story" class="story"><header class="sh"><p class="kick">{s2['story_kick']}</p><h2>{e(s2['story'])}</h2><p>{e(s2['story_sub'])}</p></header><ol class="tl">{story}</ol></section>
</main>
<footer><div class="fword" aria-hidden="true">BLANCHE</div><div class="fl"><span>© 2026 Blanche Studio</span>{contact}<a href="/blanche-games/home-preview/{'en/' if L=='en' else ''}press/">{t['press']}</a><a href="/blanche-games/privacy/">{t['privacy']}</a><a href="https://k-gamer.itch.io/">itch.io ↗</a></div><div class="fl fs" aria-label="{e(t['follow'])}">{''.join(f'<a href="{u}" rel="me noopener" target="_blank">{n} ↗</a>' for n, u in SOCIAL)}</div></footer>
<dialog class="egg"><img src="{ART}{t['postcard']}" width="1200" height="800" alt="" loading="lazy"><p class="et">{e(t['egg'])}</p><p>{e(t['egg_sub'])}</p><form method="dialog"><button class="btn k">{t['close']}</button></form></dialog>
<p class="toast" role="status" aria-live="polite" hidden data-copied="{e(t['copied'])}" data-url="{canon}?utm_source=homepage&amp;utm_medium=share"></p>
<script src="{BASE}site.js?v=1217" defer></script>
<script data-goatcounter="https://blanche.goatcounter.com/count" async src="//gc.zgo.at/count.js"></script></body></html>'''

PUB = ROOT.parent  # 대표 승인(2026-12-02 22:24 "올려줘")으로 루트에 게시
(PUB / 'index.html').write_text(page('ko'))
(PUB / 'en').mkdir(exist_ok=True); (PUB / 'en' / 'index.html').write_text(page('en'))
def moved(to): return f'<!doctype html><meta charset="utf-8"><meta http-equiv="refresh" content="0;url={to}"><link rel="canonical" href="https://qorrmdgjs-bot.github.io{to}"><title>Blanche Studio</title><a href="{to}">Blanche Studio</a>'
(ROOT / 'index.html').write_text(moved(SITE))
(ROOT / 'en').mkdir(exist_ok=True); (ROOT / 'en' / 'index.html').write_text(moved(SITE + 'en/'))
print('ok')
