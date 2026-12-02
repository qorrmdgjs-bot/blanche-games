# 소풍말이 게임별 의상 SVG 생성: python3 tools/costumes.py
import re, pathlib
A = pathlib.Path(__file__).resolve().parent.parent / 'art'
L = '#243833'  # 먹선
def inner(face):
    s = (A / f'{face}.svg').read_text()
    return re.sub(r'^<svg[^>]*>|</svg>$', '', s.strip())
def st(w=3): return f'stroke="{L}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"'
C = {}
# 목욕탕: 양머리 수건 + 초록 때밀이 타월 + 김
C['bath'] = ('sleepy', f'''
<g opacity=".55" fill="none" stroke="#9fb8b2" stroke-width="2.4" stroke-linecap="round"><path d="M100 14q-4-5 0-10t0-10"/><path d="M110 22q-4-5 0-10t0-10"/></g>''', f'''
<path d="M16 38Q54 6 92 38" fill="none" stroke="{L}" stroke-width="15" stroke-linecap="round"/><path d="M16 38Q54 6 92 38" fill="none" stroke="#f7d3d6" stroke-width="10" stroke-linecap="round"/><path d="M30 26q24-12 48 0" fill="none" stroke="#e7a7ae" stroke-width="1.6" stroke-dasharray="3 4"/>
<circle cx="24" cy="24" r="14" fill="#f7d3d6" {st()}/><path d="M24 24m-7 0a6 6 0 1 0 6-6a3.5 3.5 0 1 1-3 3.5" fill="none" stroke="#e7a7ae" stroke-width="2.2" stroke-linecap="round"/>
<circle cx="84" cy="24" r="14" fill="#f7d3d6" {st()}/><path d="M84 24m7 0a6 6 0 1 1-6-6a3.5 3.5 0 1 0 3 3.5" fill="none" stroke="#e7a7ae" stroke-width="2.2" stroke-linecap="round"/>
<g transform="rotate(-18 10 84)"><rect x="-3" y="70" width="24" height="30" rx="7" fill="#3f9a6a" {st()}/><path d="M1 78h16M1 84h16M1 90h16M5 73v24M11 73v24M17 73v24" stroke="#7cc59a" stroke-width="1.3"/></g>''')
# 소풍: 밀짚모자 + 체크 돗자리
C['picnic'] = ('joy', f'''
<ellipse cx="62" cy="109" rx="62" ry="11" fill="#fff" {st()}/>
<clipPath id="m"><ellipse cx="62" cy="109" rx="60.5" ry="9.5"/></clipPath><g clip-path="url(#m)" fill="#e6534a" opacity=".85">{''.join(f'<rect x="{x}" y="98" width="7" height="22"/>' for x in range(0,128,14))}{''.join(f'<rect x="0" y="{y}" width="128" height="3.5" opacity=".7"/>' for y in (102,109,116))}</g>''', f'''
<ellipse cx="54" cy="21" rx="36" ry="7.5" fill="#f2cf7d" {st()}/>
<path d="M33 20q2-16 21-16t21 16q-21 5-42 0z" fill="#f6dc96" {st()}/>
<path d="M34 17q20 5 40 0" fill="none" stroke="#e6534a" stroke-width="3.6" stroke-linecap="round"/>''')
# 격파왕: 빨간 머리띠 + 부러진 송판
C['break'] = ('proud', '', f'''
<path d="M13 40q41-20 82 0l-1 7q-40-18-80 0z" fill="#e63b2e" {st(2.6)}/>
<path d="M15 44q-9-3-14 4q8-1 12 3M15 45q-11 4-11 13q5-6 13-7" fill="#e63b2e" {st(2.4)}/>
<g transform="translate(100 98) rotate(-24)"><path d="M-22 -6h19l-3 5 4 4-3 4h-17z" fill="#e9c08a" {st(2.4)}/><path d="M4 -8l3 5-4 4 4 4-2 4h18v-17z" fill="#e9c08a" {st(2.4)}/><path d="M-18 -1h10M10 0h8" stroke="#c9975c" stroke-width="1.6"/></g>
<g stroke="#e63b2e" stroke-width="2.4" stroke-linecap="round"><path d="M98 76l-5-6M106 74l1-8M112 80l7-4"/></g>''')
# 김장: 빨간 고무장갑 + 배추 + 고춧가루
C['kimchi'] = ('joy', '', f'''
<g transform="rotate(-14 16 80)"><path d="M4 92v-20q0-6 4-6v-8q0-4 3-4t3 4v6h1v-9q0-4 3-4t3 4v9h1v-7q0-4 3-4t3 4v12l3-4q3-3 5 0t-1 6l-5 8v9z" fill="#e8475a" {st(2.4)}/><path d="M3 92h24v8h-24z" fill="#f07a85" {st(2.4)}/></g>
<g transform="translate(104 100) rotate(18) scale(1.35)"><path d="M-12 8q-4-20 4-30q8 4 10 0q8 10 10 30q-12 6-24 0z" fill="#cfe8a4" {st(2.4)}/><path d="M-11 -10q11-10 22 0q-6-14-11-12q-5-2-11 12z" fill="#7cbf5a" {st(2.4)}/><path d="M0 -14v22M-6 -4l6 4 6-4" fill="none" stroke="#a6cc78" stroke-width="1.6"/><g fill="#e63b2e"><circle cx="-4" cy="2" r="1.6"/><circle cx="5" cy="-2" r="1.4"/><circle cx="2" cy="6" r="1.5"/></g></g>''')
# 칼퇴: 풀린 넥타이 + 날아가는 종이 뭉치
C['office'] = ('relief', '', f'''
<path d="M47 92l7 4 7-4-3 6 6 18-10 9-10-9 6-18z" fill="#3b5bdb" {st(2.4)} transform="rotate(8 54 100)"/>
<path d="M49 106l9 3M48 112l11 4" stroke="#7d95f0" stroke-width="2" transform="rotate(8 54 100)"/>
<g transform="translate(110 22)"><path d="M-9 -2l4-7 7 1 6-3 3 6-2 7 3 5-6 4-7-2-6 3-3-6z" fill="#fff" {st(2.4)}/><path d="M-4 -3l5 3 4-4M-2 4l4-2" fill="none" stroke="#b9b9b9" stroke-width="1.4"/></g>
<g stroke="{L}" stroke-width="2" stroke-linecap="round" opacity=".5"><path d="M93 34l-8 5M96 41l-9 3"/></g>''')
# 분식집: 떡꼬치 + 어묵 국물 김
C['snack'] = ('surprise', '', f'''
<g transform="rotate(32 14 70)"><path d="M14 34v62" stroke="#c9975c" stroke-width="3.2" stroke-linecap="round"/>{''.join(f'<rect x="6" y="{y}" width="16" height="11" rx="5" fill="#e6402f" {st(2.4)}/><path d="M9 {y+3}q4-2 8 0" fill="none" stroke="#ff8a6e" stroke-width="1.8" stroke-linecap="round"/>' for y in (40,52,64))}</g>''')
def make(key):
    face, back, front = C[key]
    svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-6 -8 140 140" width="1024" height="1024">{back}{inner(face)}{front}</svg>'
    (A / f'sp-{key}.svg').write_text(svg)
for k in C: make(k)
print('ok', list(C))
