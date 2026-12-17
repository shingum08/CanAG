"""포트폴리오 주제에서 새로 출발한 시안 6~10: 키캡 · 잡지 표지 · 도구 주기율표 · 간판 건물 · 제품 상자."""
import math, random
from base import *
from fresh_a import C7, icon

# ---------- 6. 키캡 ----------
def key(x, y, w, h, top, side, label, sub='', fs=22, fg='#1c1c1c', rot=0):
    return f'''<div class="abs kc" style="left:{x}px;top:{y}px;width:{w}px;height:{h}px;background:{side};transform:rotate({rot}deg)">
    <div class="kt" style="background:{top};color:{fg}"><div style="font-size:{fs}px">{label}</div><small>{sub}</small></div></div>'''

def f6():
    keys = ''
    xs = [70, 260, 450, 640, 830, 1020, 1210]
    for i, p in enumerate(P):
        top = '#f6f2e8' if i % 2 else C7[i]; side = '#d8d2c2' if i % 2 else shade(C7[i]); fg = C7[i] if i % 2 else '#fff'
        keys += key(xs[i], 360 + (i % 2) * 16, 175, 175, top, side, p['name'], p['en'], 22 if len(p['name']) < 6 else 17, fg)
    keys += key(70, 600, 950, 160, '#1c1c1c', '#000', NAME, '스페이스 — 소프트웨어 개발자', 44, '#f6f2e8')
    keys += key(1050, 600, 335, 160, '#e0435c', shade('#e0435c'), 'GitHub ↵', '엔터', 30, '#fff')
    body = f'''<div class="abs" style="left:70px;top:80px"><div class="k">키보드 한 줄로 보는 작업</div><div class="t">누르면 열리는<br>일곱 개의 키</div></div>
    <div class="abs i" style="right:70px;top:96px;text-align:right">{nl(INTRO)}</div>{keys}
    <div class="abs" style="left:70px;top:830px;right:70px;display:flex;justify-content:space-between;font:14px 'IBMPlexSansKR-Medium';color:#5a564d">{''.join(f'<span>{i+1} · {esc(p["ui"][1])}</span>' for i, p in enumerate(P))}</div>'''
    css = '''.kc{border-radius:18px;padding:10px 12px 26px;box-shadow:0 18px 26px rgba(40,30,20,.25)}
    .kt{height:100%;border-radius:12px;padding:14px 16px;font-family:'IBMPlexSansKR-Bold';display:flex;flex-direction:column;justify-content:space-between;box-shadow:inset 0 -3px 0 rgba(0,0,0,.08)}
    .kt small{font:13px 'SpaceGrotesk-W400';opacity:.75}
    .k{font:15px 'IBMPlexSansKR-Bold';color:#e0435c}.t{font:66px/1.1 'NotoSansKR-W900';letter-spacing:-.05em;color:#1c1c1c;margin-top:8px}.i{font:17px/1.6 'IBMPlexSansKR-Medium';color:#333}'''
    page('fresh-06-키캡', body + grain_layer(.4), css, '#e9e4d8')

def shade(h, f=.72):
    r, g, b = int(h[1:3], 16), int(h[3:5], 16), int(h[5:7], 16); return '#%02x%02x%02x' % (int(r * f), int(g * f), int(b * f))

# ---------- 7. 잡지 표지 ----------
def f7():
    star = f'''<svg class="abs" style="left:470px;top:220px" width="540" height="490" viewBox="0 0 64 58">
      <ellipse cx="32" cy="55" rx="26" ry="2.5" fill="#000" opacity=".15"/>
      <path d="M2 14 h60 l-8 10 h-10 v14 h8 v12 h-40 v-12 h8 v-14 h-18z" fill="#3b3b45"/><path d="M2 14 h60 l-2 2.4 h-56.4z" fill="#fff" opacity=".18"/>
      <circle cx="24" cy="20" r="2.6" fill="#fff"/><circle cx="40" cy="20" r="2.6" fill="#fff"/><path d="M28 26 q4 3.4 8 0" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round"/>
      <circle cx="19" cy="24" r="2.2" fill="#ff8fab" opacity=".7"/><circle cx="45" cy="24" r="2.2" fill="#ff8fab" opacity=".7"/></svg>'''
    lines_l = ''.join(f'<div class="cl"><b style="color:{C7[i]}">{P[i]["name"]}</b>{esc(P[i]["ui"][1])}</div>' for i in [0, 1, 2])
    lines_r = ''.join(f'<div class="cl r"><b style="color:{C7[i]}">{P[i]["name"]}</b>{esc(P[i]["ui"][1])}</div>' for i in [3, 4, 6])
    body = f'''<div class="abs mast" style="left:0;width:100%;top:20px;text-align:center">월간 도구</div>
    <div class="abs meta" style="left:60px;top:40px">2026 · 12월호<br>통권 7호</div><div class="abs meta" style="right:60px;top:40px;text-align:right">개발자 {NAME}<br>특집호</div>
    {star}<div class="abs cover" style="left:0;width:100%;top:740px;text-align:center"><span>이달의 얼굴</span> 모루, “오늘은 뭐 할까?”</div>
    <div class="abs" style="left:60px;top:300px;width:330px">{lines_l}</div><div class="abs" style="right:60px;top:300px;width:330px">{lines_r}</div>
    <div class="abs ed" style="left:60px;top:830px;width:560px">{NAME}이 만든 일곱 가지 도구, 생활 속에서 써 보았습니다.</div>
    <div class="abs bc" style="right:60px;top:830px"></div>'''
    css = '''.mast{font:200px/1 'BlackHanSans-Regular';color:#e0435c;letter-spacing:-.02em}.meta{font:15px/1.5 'IBMPlexSansKR-Bold';color:#1c1c1c}
    .cl{font:30px/1.15 'NotoSerifKR-W900';color:#1c1c1c;margin-bottom:34px;letter-spacing:-.02em}.cl b{display:block;font:15px 'IBMPlexSansKR-Bold';letter-spacing:.02em;margin-bottom:6px}.cl.r{text-align:right}
    .cover{font:40px 'NotoSerifKR-W900';color:#1c1c1c}.cover span{font:16px 'IBMPlexSansKR-Bold';background:#1c1c1c;color:#f8e45c;padding:4px 10px;vertical-align:middle;margin-right:10px}
    .ed{font:18px/1.6 'GowunBatang-Bold';color:#1c1c1c}
    .bc{width:180px;height:70px;background:repeating-linear-gradient(90deg,#1c1c1c 0 2px,transparent 2px 4px,#1c1c1c 4px 7px,transparent 7px 9px,#1c1c1c 9px 10px,transparent 10px 13px);border:8px solid #fff;outline:1px solid #ccc}'''
    page('fresh-07-잡지표지', body + grain_layer(.5), css, '#f8e45c')

# ---------- 8. 도구 주기율표 ----------
def f8():
    SYM = ['On', 'Ct', 'Cf', 'Tl', 'Ts', 'Mo', 'Cl']
    PLAT = ['AI', '웹', '웹', '웹', 'AI', '데스크톱', '웹']
    grid = [(0, 0), (1, 1), (2, 1), (3, 1), (1, 0), (4, 2), (5, 1)]
    cell, gap, x0, y0 = 150, 12, 470, 230; tiles = ''
    for r in range(3):
        for c in range(6):
            if (c, r) not in grid: tiles += f'<div class="abs tl ghost" style="left:{x0 + c*(cell+gap)}px;top:{y0 + r*(cell+gap)}px"></div>'
    for i, (c, r) in enumerate(grid):
        p = P[i]
        tiles += f'''<div class="abs tl" style="left:{x0 + c*(cell+gap)}px;top:{y0 + r*(cell+gap)}px;background:{C7[i]}"><div class="no">{i+1}</div><div class="sy">{SYM[i]}</div>
        <div class="nm">{p['name']}</div><div class="pl">{PLAT[i]} · {p['ko']}</div></div>'''
    rows = ''.join(f'<div class="abs rl" style="left:{x0-80}px;top:{y0 + r*(cell+gap) + 60}px">{t}</div>' for r, t in enumerate(['AI', '웹', '데스크톱']))
    body = f'''<div class="abs" style="left:70px;top:70px;width:340px"><div class="k">도구 주기율표</div><div class="t">{NAME}</div><div class="s">소프트웨어 개발자</div>
    <div class="i">{nl(INTRO)}<br><br>빈칸은 앞으로 채울 자리예요.</div></div>{rows}{tiles}
    <div class="abs big" style="left:70px;top:650px"><div class="tl" style="position:relative;width:300px;height:240px;background:{C7[5]}"><div class="no">6</div><div class="sy" style="font-size:96px">Mo</div><div class="nm" style="font-size:24px">모루</div><div class="pl">데스크톱 펫 · “오늘은 뭐 할까?”</div></div></div>
    <div class="abs" style="left:470px;top:760px;font:14px/1.7 'IBMPlexSansKR-Medium';color:#666">AI 2 · 웹 4 · 데스크톱 1 &nbsp; | &nbsp; 숫자는 만든 순서가 아니라 소개 순서예요 · GitHub</div>'''
    css = '''.tl{width:150px;height:150px;border-radius:6px;padding:10px 12px;color:#fff;font-family:'IBMPlexSansKR-Bold'}.tl.ghost{background:transparent;border:1.5px dashed #c8c2b4}
    .no{font:14px 'SpaceGrotesk-W700';opacity:.85}.sy{font:58px/1 'SpaceGrotesk-W700';margin:4px 0 6px;letter-spacing:-.02em}.nm{font:16px 'IBMPlexSansKR-Bold';white-space:nowrap}.pl{font:11.5px 'IBMPlexSansKR-Medium';opacity:.85;margin-top:2px}
    .rl{font:14px 'IBMPlexSansKR-Bold';color:#888;width:70px;text-align:right}
    .k{font:15px 'IBMPlexSansKR-Bold';color:#e0435c}.t{font:76px 'NotoSansKR-W900';letter-spacing:-.05em;color:#1c1c1c}.s{font:18px 'IBMPlexSansKR-Bold';color:#1c1c1c}.i{font:15px/1.7 'IBMPlexSansKR-Regular';color:#444;margin-top:16px}'''
    page('fresh-08-주기율표', body, css, '#f5f3ee')

# ---------- 9. 간판 건물 ----------
def f9():
    floors = [  # (층 이름, 프로젝트, 간판 스타일)
        ('7F', 6, 'chan'), ('6F', 4, 'box'), ('5F', 3, 'script'), ('4F', 2, 'clinic'), ('3F', 1, 'serif'), ('2F', 5, 'neon'), ('1F', 0, 'bank')]
    bx, bw, fh, top = 360, 720, 104, 150
    body = f'<div class="abs bld" style="left:{bx}px;top:{top-70}px;width:{bw}px;height:{fh*7+70}px"></div><div class="abs roof" style="left:{bx}px;top:{top-70}px;width:{bw}px">{NAME} 빌딩</div>'
    for k, (fl, i, st) in enumerate(floors):
        y = top + k * fh; p = P[i]
        win = ''.join(f'<i style="left:{x}px"></i>' for x in range(420, 700, 70))
        sign = {'chan': f'<div class="sg chan" style="color:{C7[i]}">{p["name"]}</div>',
                'box': f'<div class="sg box" style="background:{C7[i]}">{p["name"]}<small>{esc(p["ui"][1])}</small></div>',
                'script': f'<div class="sg script" style="background:#f7eefc;color:{C7[i]}">{p["name"]}<small>{esc(p["ui"][0])}</small></div>',
                'clinic': f'<div class="sg clinic"><span style="background:{C7[i]}">+</span>{p["name"]}<small>{esc(p["ui"][1])} · {esc(p["ui"][2])}</small></div>',
                'serif': f'<div class="sg serif">{p["name"]}<small>{esc(p["ui"][0])}</small></div>',
                'neon': f'<div class="sg neon">{p["name"]}<small>{esc(p["ui"][1])}</small></div>',
                'bank': f'<div class="sg bank" style="background:{C7[i]}">{p["name"]}<small>{esc(p["ui"][1])} {esc(p["ui"][2])}</small></div>'}[st]
        body += f'<div class="abs fl" style="left:{bx}px;top:{y}px;width:{bw}px;height:{fh}px"><b>{fl}</b>{sign}<div class="wn">{win}</div></div>'
    body += f'''<div class="abs" style="left:60px;top:150px;width:270px"><div class="k">층별 안내</div><div class="t">{NAME}<br>빌딩</div><div class="i">{nl(INTRO)}<br><br>한 층에 한 가지 도구가 들어 있어요. 1층부터 올라가 보세요.</div></div>
    <div class="abs dir" style="left:1120px;top:150px">{''.join(f'<div><b>{fl}</b>{P[i]["name"]}</div>' for fl, i, _ in floors)}<div style="opacity:.6"><b>8F</b>임대 문의 · GitHub</div></div>
    <div class="abs ground" style="left:0;top:{top+fh*7}px;width:{W}px;height:{H-top-fh*7}px"></div>'''
    css = '''.bld{background:#d9d3c7}.roof{height:62px;background:#2b2b2b;color:#f3eee2;font:26px 'GothicA1-Black';display:grid;place-items:center;letter-spacing:.1em}
    .fl{border-top:3px solid #b9b2a4;display:flex;align-items:center;gap:14px;padding:0 18px}.fl b{font:13px 'SpaceMono-Bold';color:#7a7368;width:28px}
    .wn{position:absolute;inset:0;pointer-events:none}.wn i{position:absolute;top:24px;width:48px;height:56px;background:#9fb2bc;opacity:.35;display:none}
    .sg{font-family:'GothicA1-Black';line-height:1;white-space:nowrap}.sg small{display:block;font:13px 'GothicA1-Bold';margin-top:6px;opacity:.85}
    .chan{font-size:56px;text-shadow:0 3px 0 rgba(0,0,0,.18)}.box{color:#fff;font-size:38px;padding:12px 22px}.script{font:40px 'NanumPenScript-Regular';font-size:50px;padding:6px 18px;border:3px solid currentColor;border-radius:40px}
    .clinic{font-size:36px;color:#16382b;background:#fff;padding:10px 18px;display:flex;align-items:center;gap:12px;border:2px solid #1f9e7a}.clinic span{color:#fff;width:40px;height:40px;display:grid;place-items:center;border-radius:4px}.clinic small{margin:0 0 0 10px}
    .serif{font:44px 'NotoSerifKR-W900';color:#6b4a1e;background:#f3e6c8;padding:8px 22px;border:4px double #6b4a1e}
    .neon{font:44px 'GothicA1-Black';color:#fff;background:#1b1b22;padding:10px 20px;text-shadow:0 0 8px #a7a7ff,0 0 18px #6b6bff;border-radius:6px}.neon small{color:#c9c9ff;text-shadow:none}
    .bank{color:#fff;font-size:46px;padding:12px 26px;width:100%}
    .ground{background:#3b3b3b}.k{font:15px 'GothicA1-Bold';color:#e0435c}.t{font:62px/1.05 'GothicA1-Black';color:#1c1c1c;margin:8px 0 16px;letter-spacing:-.04em}.i{font:15px/1.7 'GothicA1-Regular';color:#444}
    .dir{width:260px;background:#2b2b2b;color:#f3eee2;padding:16px 18px;font:15px/2.05 'GothicA1-Bold'}.dir b{font:13px 'SpaceMono-Bold';color:#f2b632;margin-right:12px}'''
    page('fresh-09-간판건물', body + grain_layer(.5), css, '#eae6dc')

# ---------- 10. 제품 상자 ----------
def f10():
    specs = [(70, 330, 210, 300), (300, 250, 170, 380), (490, 360, 230, 270), (740, 290, 180, 340), (940, 390, 150, 240), (1110, 300, 160, 330), (1290, 340, 110, 290)]
    boxes = ''
    for i, (x, y, w, h) in enumerate(specs):
        p = P[i]; c = C7[i]; y = 730 - h
        boxes += f'''<div class="abs bx" style="left:{x}px;top:{y}px;width:{w}px;height:{h}px;background:{c}">
        <div class="side" style="background:{shade(c, .78)};height:{h}px"></div><div class="lid" style="background:{shade(c, 1.12) if False else c};filter:brightness(1.15)"></div>
        <div class="ic">{icon(i, min(64, w-40))}</div><div class="bn" style="font-size:{min(30, int(w/len(p['name'])*1.1))}px">{p['name']}</div>
        <div class="bt">{esc(p['ui'][1])}</div><div class="bm">{p['en']}<br>내용물: 도구 1개</div></div>'''
    body = f'''<div class="abs" style="left:70px;top:60px;width:700px"><div class="k">{NAME} 제품 목록</div><div class="t">상자째 드립니다</div></div>
    <div class="abs i" style="right:70px;top:80px;text-align:right">{nl(INTRO)}<br><b>소프트웨어 개발자 {NAME}</b></div>{boxes}
    <div class="abs shelf" style="left:0;top:730px;width:{W}px;height:330px"></div>
    <div class="abs" style="left:70px;top:770px;right:70px;display:grid;grid-template-columns:repeat(7,1fr);gap:16px">{''.join(f'<div class="pt"><b>{i+1:02d}</b> {p["name"]}<br><span>{p["ko"]}</span></div>' for i, p in enumerate(P))}</div>
    <div class="abs" style="left:70px;bottom:40px;font:13px 'IBMPlexSansKR-Medium';color:#bdb6a6">상자를 누르면 프로젝트 소개가 열려요 · GitHub</div>'''
    css = '''.bx{color:#fff;padding:16px 14px;box-shadow:0 14px 20px rgba(0,0,0,.22)}
    .side{position:absolute;right:-26px;top:-14px;width:26px;transform:skewY(-28deg);transform-origin:0 100%}
    .lid{position:absolute;left:13px;right:-26px;top:-14px;height:14px;transform:skewX(-62deg);transform-origin:0 100%}
    .ic{margin-bottom:12px}.bn{font-family:'NotoSansKR-W900';letter-spacing:-.04em;line-height:1.1}.bt{font:13px/1.4 'IBMPlexSansKR-Bold';margin-top:8px;opacity:.9}
    .bm{position:absolute;left:14px;bottom:12px;font:10.5px/1.5 'SpaceMono-Regular';opacity:.8}
    .shelf{background:#3a3631;box-shadow:inset 0 10px 0 #4b463f}.pt{font:15px 'IBMPlexSansKR-Bold';color:#f1ece2;border-top:1px solid #6a645b;padding-top:10px}.pt b{color:#f2b632;font-family:'SpaceMono-Bold'}.pt span{font:12.5px 'IBMPlexSansKR-Regular';color:#bdb6a6}
    .k{font:15px 'IBMPlexSansKR-Bold';color:#e0435c}.t{font:72px 'NotoSansKR-W900';letter-spacing:-.05em;color:#1c1c1c}.i{font:17px/1.6 'IBMPlexSansKR-Medium';color:#333}.i b{font-family:'IBMPlexSansKR-Bold'}'''
    page('fresh-10-제품상자', body + grain_layer(.4), css, '#efe9dd')

if __name__ == '__main__':
    f6(); f7(); f8(); f9(); f10()
