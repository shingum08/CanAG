"""정원(꽃) 컨셉 5장: 표본 시트 · 씨앗 봉투 · 리소 꽃밭 · 식물도감 판화 · 꽃집 양동이."""
import random, math
from base import *
from flora import head, stem, leaf

FL = [('daisy', '#2f5bd3'), ('poppy', '#ef5a24'), ('sunflower', '#e9a81c'), ('aster', '#8a5cc7'), ('anemone', '#ef6f93'), ('cosmos', '#d2322a'), ('daisy', '#2c8c86')]
LATIN = ['Onkyeolia argentea', 'Contractus diligens', 'Curaflos vernalis', 'Syringa capsula', 'Toksnipia minima', 'Morus domestica', 'Classis viva']

def plant(cx, base, top, R, i, seed, color=None, stroke=None, sw=1.2, leafc='#4a6b3a', stemc='#3f5c32', squash=1.0, rot=0, vein=None, fill_op=1, cc=None):
    sp, c = FL[i]; r = random.Random(seed)
    s = stem(cx + r.uniform(-20, 20), base, cx, top, r.uniform(-40, 40), stemc, max(2, R * .06), leaves=[.25, .45, .62][: 2 + seed % 2], seed=seed, leaf_color=leafc, stroke=stroke, vein=vein)
    return s + head(cx, top, R, sp, color or c, seed, stroke, sw, rot=rot, squash=squash, cc=cc, fill_op=fill_op)

# ---------- 1. 표본 시트 ----------
def g1():
    def sheet(x, y, w, h, i, big=False, tilt=0):
        p = P[i]; R = w * (.24 if big else .26); cx = w * .46; top = h * (.3 if big else .32)
        svg = f'<svg width="{w}" height="{h}" style="position:absolute;left:0;top:0;mix-blend-mode:multiply;opacity:.88">{plant(cx, h*.78, top, R, i, 30+i, stemc="#56653f", leafc="#6f7f4f", vein="#e8e2cf", squash=.92, rot=8)}</svg>'
        tapes = ''.join(f'<div class="tape" style="left:{tx}px;top:{ty}px;transform:rotate({ta}deg)"></div>' for tx, ty, ta in [(cx - 34, h * .62, -8), (cx + 10, h * .48, 12)])
        lw = 210 if big else 150
        label = f'''<div class="label" style="width:{lw}px;{'font-size:13px' if big else ''}"><div class="lno">No. {p['no']:02d}</div><div class="lname" style="font-size:{22 if big else 16}px">{p['name']}</div>
        <div class="llat">{LATIN[i]}</div><div class="lmemo">{p['ko']} · {esc(p['ui'][1])}</div></div>'''
        return f'<div class="sheet" style="left:{x}px;top:{y}px;width:{w}px;height:{h}px;transform:rotate({tilt}deg)">{svg}{tapes}{label}</div>'
    body = sheet(60, 160, 500, 740, 3, True, -1.2)
    k = 0
    for i in [0, 1, 2, 4, 5, 6]:
        cx, cy = 620 + (k % 3) * 262, 52 + (k // 3) * 418; body += sheet(cx, cy, 238, 392, i, tilt=[.8, -.6, .4, -.9, .7, -.3][k]); k += 1
    body += f'''<div class="abs" style="left:64px;top:44px"><div class="kick">이장훈 표본집 · 일곱 가지 도구를 말려 두었습니다</div>
    <div class="ttl">프로젝트 표본집</div></div>
    <div class="abs foot" style="left:620px;top:900px;width:760px"><span>{NAME} — 소프트웨어 개발자</span><span>AI · 웹 · 데스크톱</span><span>GitHub</span></div>'''
    css = '''.sheet{position:absolute;background:#faf7ee;box-shadow:0 1px 0 #d8d0bc,0 8px 18px rgba(60,50,30,.16)}
    .tape{position:absolute;width:64px;height:18px;background:rgba(236,226,196,.82);box-shadow:0 0 0 1px rgba(200,190,160,.25)}
    .label{position:absolute;right:12px;bottom:12px;border:1px solid #3a3a32;padding:8px 10px 9px;background:#fdfbf5;font-family:'CourierPrime-Regular';font-size:11px;color:#2c2c26;line-height:1.35}
    .lno{font-family:'CourierPrime-Bold';letter-spacing:.04em}.lname{font-family:'GowunBatang-Bold';margin:2px 0 1px;color:#1d1d18}
    .llat{font-family:'InstrumentSerif-Italic';font-size:15px;color:#4b4b40}.lmemo{font-family:'GowunBatang-Regular';font-size:12px;margin-top:3px;border-top:1px dashed #9a968a;padding-top:4px}
    .kick{font-family:'GowunBatang-Regular';font-size:15px;color:#5a5446}.ttl{font-family:'Hahmlet-W800';font-size:62px;color:#23281c;letter-spacing:-.02em;margin-top:2px}
    .foot{display:flex;justify-content:space-between;font-family:'GowunBatang-Bold';font-size:15px;color:#3b3a30;border-top:1px solid #3b3a30;padding-top:10px}'''
    page('garden-1-표본', body + grain_layer(.9), css, '#e8e1cf')

# ---------- 2. 씨앗 봉투 ----------
def g2():
    ink = ['#2f5bd3', '#e0472a', '#d99a10', '#7a4fc0', '#e8608a', '#c8282a', '#1f7f7a']
    def packet(x, y, i, tilt):
        p = P[i]; w, h = 236, 340; sp, _ = FL[i]
        art = f'<svg width="204" height="170" style="position:absolute;left:16px;top:56px">'\
              f'<rect width="204" height="170" fill="{ink[i]}" opacity=".16"/>' + \
              f'<g style="mix-blend-mode:multiply">{plant(102, 190, 70, 46, i, 50+i, stemc="#2f4a2a", leafc="#557a3c")}</g>' + \
              f'<g transform="translate(3,2)" opacity=".5" style="mix-blend-mode:multiply">{head(102, 70, 46, sp, ink[i], 50+i, center=False)}</g></svg>'
        return f'''<div class="pk" style="left:{x}px;top:{y}px;transform:rotate({tilt}deg)"><div class="flap"></div>
        <div class="pno">씨앗 {p['no']:02d}호</div>{art}
        <div class="pname" style="font-size:{18 if len(p['name']) > 8 else 23}px;top:{240 if len(p['name']) > 8 else 236}px">{p['name']}</div><div class="pen">{p['en']}</div>
        <div class="pinfo"><b>꽃말</b> {esc(p['ui'][1])}<br><b>피는 모습</b> {esc(p['ui'][2])}</div></div>'''
    body = ''
    pos = [(430, 70), (686, 92), (942, 64), (1198, 88), (558, 476), (814, 452), (1070, 480)]
    for i, (x, y) in enumerate(pos): body += packet(x, y, i, [-2, 1.5, -1, 2, 1, -1.8, .8][i])
    body += f'''<div class="abs" style="left:64px;top:70px;width:320px"><div class="sm">{NAME}의</div><div class="big">씨앗<br>일곱<br>봉지</div>
    <div class="intro">{nl(INTRO)}<br>봉투마다 한 가지 도구가 들어 있어요.</div></div>
    <div class="abs" style="left:64px;bottom:44px;color:#e9dcbf;font:14px 'IBMPlexSansKR-Medium'">소프트웨어 개발자 {NAME} · GitHub</div>'''
    css = '''.pk{position:absolute;width:236px;height:340px;background:#e7d3ac;box-shadow:0 10px 22px rgba(0,0,0,.28);border-radius:2px}
    .flap{position:absolute;left:0;top:0;width:100%;height:40px;background:#d8bf92;clip-path:polygon(0 0,100% 0,100% 60%,50% 100%,0 60%)}
    .pno{position:absolute;left:16px;top:10px;font:13px 'IBMPlexSansKR-Bold';color:#5b4527;letter-spacing:.06em}
    .pname{position:absolute;left:16px;top:236px;font:23px 'NotoSerifKR-W900';color:#2a2116}
    .pen{position:absolute;right:16px;top:218px;font:15px 'InstrumentSerif-Italic';color:#6b5333}
    .pinfo{position:absolute;left:16px;right:16px;top:278px;border-top:1px solid #9c8058;padding-top:6px;font:12px/1.55 'IBMPlexSansKR-Regular';color:#4a3a24}
    .pinfo b{font-family:'IBMPlexSansKR-Bold';margin-right:4px}
    .sm{font:22px 'GowunBatang-Bold';color:#e9dcbf}.big{font:96px/1.02 'NotoSerifKR-W900';color:#f1e4c6;margin:6px 0 26px;letter-spacing:-.03em}
    .intro{font:16px/1.7 'IBMPlexSansKR-Regular';color:#cfdcc8}'''
    page('garden-2-씨앗봉투', body + grain_layer(.8), css, '#1f3d2a')

# ---------- 3. 리소 꽃밭 ----------
def g3():
    PINK, BLUE, YEL = '#ff48b0', '#0078bf', '#ffe800'
    heights = [520, 360, 600, 300, 470, 640, 400]; xs = [150, 330, 520, 700, 880, 1080, 1270]; R = [96, 120, 110, 84, 104, 118, 92]
    def layer(color, part, dx=0, dy=0):
        g = f'<g transform="translate({dx},{dy})" style="mix-blend-mode:multiply">'
        for i in range(7):
            sp, _ = FL[i]; top = 960 - heights[i]
            if part == 'stem': g += stem(xs[i] + 30, 980, xs[i], top, [-50, 40, -30, 60, -40, 30, -60][i], color, 7, leaves=[.3, .55], seed=i, leaf_color=color, leaf_size=.6)
            else: g += head(xs[i], top, R[i], sp, color if part == 'head' else YEL, 70 + i, center=(part == 'center'))
        return g + '</g>'
    flowers = layer(BLUE, 'stem', 3, 2) + layer([PINK, BLUE][0], 'head') + layer(YEL, 'center')
    # 꽃 머리 색을 프로젝트마다 핑크/파랑/겹침으로 다르게
    heads = '<g style="mix-blend-mode:multiply">'
    for i in range(7):
        sp, _ = FL[i]; top = 960 - heights[i]; col = [PINK, BLUE, PINK, BLUE, PINK, PINK, BLUE][i]
        heads += head(xs[i], top, R[i], sp, col, 70 + i, center=False)
        if i in (2, 5): heads += f'<g transform="translate(5,4)">{head(xs[i], top, R[i]*.7, sp, BLUE, 90 + i, center=False)}</g>'
        heads += f'<circle cx="{xs[i]}" cy="{top}" r="{R[i]*.2:.0f}" fill="{YEL}"/>'
    heads += '</g>'
    tags = ''.join(f'<div class="tag" style="left:{xs[i]-60}px;top:{960-heights[i]+R[i]+18}px"><b>{i+1:02d}</b> {P[i]["name"]}</div>' for i in range(7))
    svg = f'<svg class="abs" style="left:0;top:0" width="{W}" height="{H}"><g filter="url(#riso)">{layer(BLUE, "stem", 3, 2)}{heads}</g></svg>'
    body = f'''<div class="abs ttl" style="left:52px;top:28px">프로젝트<br>정원</div>
    <div class="abs ttl2" style="left:57px;top:31px">프로젝트<br>정원</div>{svg}{tags}
    <div class="abs intro" style="right:60px;top:52px;text-align:right">{NAME} — 소프트웨어 개발자<br>{nl(INTRO)}</div>'''
    css = f'''.ttl{{font:190px/0.95 'BlackHanSans-Regular';color:{PINK};mix-blend-mode:multiply;letter-spacing:-.02em;filter:url(#riso)}}
    .ttl2{{font:190px/0.95 'BlackHanSans-Regular';color:transparent;-webkit-text-stroke:1.5px {BLUE};mix-blend-mode:multiply;letter-spacing:-.02em}}
    .tag{{position:absolute;width:120px;text-align:center;font:17px/1.3 'GothicA1-Black';color:{BLUE};background:#f4efe6;padding:3px 0;mix-blend-mode:multiply}}.tag b{{font-family:'SpaceMono-Bold';display:block;font-size:11px}}
    .intro{{font:17px/1.6 'GothicA1-Bold';color:{BLUE};mix-blend-mode:multiply}}'''
    page('garden-3-리소꽃밭', body + grain_layer(1), css, '#f4efe6')

# ---------- 4. 식물도감 판화 ----------
def g4():
    INK = '#2d3a2c'; cx0, base = 470, 900
    tips = [(250, 300), (360, 190), (470, 330), (575, 160), (690, 270), (330, 470), (630, 470)]; R = [52, 60, 66, 58, 50, 46, 48]
    g = ''
    for i, (x, y) in enumerate(tips):
        g += stem(cx0 + (i - 3) * 6, base - 120, x, y, [-30, -20, 10, 20, 40, -40, 30][i], INK, 1.6, leaves=[.35, .6], seed=200 + i, leaf_color='#e3d6b6', stroke=INK, vein=INK)
    for i, (x, y) in enumerate(tips):
        sp, c = FL[i]; g += head(x, y, R[i], sp, c, 300 + i, INK, 1.3, fill_op=.18, cc='#e3d6b6')
    g += f'<path d="M{cx0-34},{base-150} q34,22 68,0 l-6,26 q-28,14 -56,0z" fill="#b0452e" opacity=".85"/>'
    for i in range(7): g += f'<path d="M{cx0+(i-3)*6},{base-120} L{cx0+(i-3)*14},{base-20}" stroke="{INK}" stroke-width="1.6"/>'
    nums = ''
    for i, (x, y) in enumerate(tips):
        lx, ly = x + R[i] * .9, y - R[i] * .9
        nums += f'<line x1="{x+R[i]*.5}" y1="{y-R[i]*.5}" x2="{lx}" y2="{ly}" stroke="{INK}" stroke-width=".8"/><text x="{lx+4}" y="{ly-2}" font-family="InstrumentSerif-Italic" font-size="22" fill="{INK}">{i+1}</text>'
    svg = f'<svg class="abs" style="left:0;top:0" width="{W}" height="{H}"><g filter="url(#rough)">{g}{nums}</g></svg>'
    legend = ''.join(f'''<div class="it"><span class="n">{i+1}.</span><div><div class="nm">{p['name']} <i>{LATIN[i]}</i></div>
        <div class="ds">{p['ko']} — {esc(p['ui'][1])}, {esc(p['ui'][2])}</div></div></div>''' for i, p in enumerate(P))
    body = f'''<div class="frame"></div><div class="frame2"></div>
    <div class="abs plate" style="left:0;width:940px;top:62px;text-align:center">Plate VII · 일곱 가지 도구</div>{svg}
    <div class="abs" style="left:960px;top:96px;width:400px"><div class="ttl">{NAME}<br>식물지</div><div class="sub">{nl(INTRO)}</div>{legend}</div>
    <div class="abs plate" style="left:0;width:940px;top:886px;text-align:center">소프트웨어 개발자 {NAME} 그림 · 채집 · 정리</div>'''
    css = f'''.frame{{position:absolute;inset:28px;border:1.5px solid {INK}}}.frame2{{position:absolute;inset:36px;border:.6px solid {INK}}}
    .plate{{font:16px 'CormorantGaramond-W500';letter-spacing:.18em;color:{INK}}}
    .ttl{{font:54px/1.08 'NotoSerifKR-W900';color:{INK};letter-spacing:-.02em}}.sub{{font:15px/1.65 'GowunBatang-Regular';color:#4a5244;margin:16px 0 22px}}
    .it{{display:flex;gap:10px;padding:8px 0;border-top:.6px solid #8d8f7a}}.n{{font:20px 'InstrumentSerif-Italic';color:#b0452e;width:22px}}
    .nm{{font:17px 'GowunBatang-Bold';color:{INK}}}.nm i{{font:16px 'InstrumentSerif-Italic';color:#6a6d5c;margin-left:4px}}.ds{{font:13px 'GowunBatang-Regular';color:#5b5f51;margin-top:2px}}'''
    page('garden-4-식물도감', body + grain_layer(1), css, '#f1e9d6')

# ---------- 5. 꽃집 양동이 ----------
def g5():
    floor = 800; buckets = [(120, 150, 130), (310, 120, 110), (480, 170, 150), (700, 130, 120), (890, 160, 140), (1100, 125, 115), (1290, 140, 125)]
    g = ''
    for i, (bx, bw, bh) in enumerate(buckets):
        sp, c = FL[i]; r = random.Random(400 + i); top = floor - bh
        for k in range(4 if bw > 140 else 3):
            hx = bx + r.uniform(-bw * .35, bw * .35); hy = top - r.uniform(210, 430)
            g += stem(bx + r.uniform(-bw * .25, bw * .25), top + 10, hx, hy, r.uniform(-30, 30), '#4b6b34', 4, leaves=[.3], seed=500 + i * 10 + k, leaf_color='#5f8442')
        for k in range(4 if bw > 140 else 3):
            r2 = random.Random(500 + i * 10 + k); r2.random()
        rr = random.Random(400 + i)
        for k in range(4 if bw > 140 else 3):
            hx = bx + rr.uniform(-bw * .35, bw * .35); hy = top - rr.uniform(210, 430); g += head(hx, hy, rr.uniform(34, 48), sp, c, 600 + i * 10 + k, rot=rr.uniform(0, 40))
        g += f'<path d="M{bx-bw/2},{top} L{bx+bw/2},{top} L{bx+bw*.4},{floor} L{bx-bw*.4},{floor}Z" fill="#a9afb2"/>'\
             f'<path d="M{bx-bw/2},{top} L{bx+bw/2},{top}" stroke="#7d8488" stroke-width="7" stroke-linecap="round"/>'\
             f'<path d="M{bx-bw*.46},{top+bh*.35} L{bx+bw*.46},{top+bh*.35}" stroke="#949a9e" stroke-width="3"/>'\
             f'<path d="M{bx+bw*.15},{top+4} L{bx+bw*.32},{floor-4}" stroke="#c7ccce" stroke-width="8" opacity=".6"/>'
    svg = f'<svg class="abs" style="left:0;top:0" width="{W}" height="{H}">{g}</svg>'
    tags = ''
    for i, (bx, bw, bh) in enumerate(buckets):
        p = P[i]; tx, ty = bx - 62 + (i % 2) * 18, floor - bh * .55
        tags += f'''<div class="tg" style="left:{tx}px;top:{ty}px;transform:rotate({[-6,4,-3,7,-5,3,-4][i]}deg)"><div class="hole"></div>
        <div class="tn">{p['name']}</div><div class="tp">{esc(p['ui'][1])}</div><div class="tk">{p['ko']}</div></div>'''
    body = f'''<div class="abs sign" style="left:60px;top:44px">오늘 들어온<br>프로젝트</div>
    <div class="abs" style="right:64px;top:58px;text-align:right" ><div class="who">{NAME} 꽃집</div><div class="intro">{nl(INTRO)}</div></div>
    {svg}<div class="abs shelf" style="left:0;top:{floor}px;width:{W}px;height:{H-floor}px"></div>{tags}
    <div class="abs" style="left:60px;top:{floor+70}px;font:15px 'GothicA1-Bold';color:#f0e2c8">소프트웨어 개발자 {NAME} · 일곱 다발 · GitHub</div>'''
    css = '''.sign{font:84px/1.05 'YeonSung-Regular';color:#2c3a2a}.who{font:28px 'YeonSung-Regular';color:#b23a24}.intro{font:16px/1.6 'GothicA1-Bold';color:#3d4436;margin-top:6px}
    .shelf{background:#5e4330;box-shadow:inset 0 6px 0 #775640}
    .tg{position:absolute;width:150px;padding:14px 12px 10px 26px;background:#d9be8c;clip-path:polygon(16px 0,100% 0,100% 100%,16px 100%,0 50%);box-shadow:0 3px 6px rgba(0,0,0,.15)}
    .hole{position:absolute;left:10px;top:calc(50% - 4px);width:8px;height:8px;border-radius:50%;background:#efe7d8}
    .tn{font:30px/1 'NanumPenScript-Regular';color:#2a2016}.tp{font:22px/1.1 'NanumPenScript-Regular';color:#7c2a1a;margin-top:3px}.tk{font:11px 'GothicA1-Bold';color:#6a5233;margin-top:4px}'''
    page('garden-5-꽃집', body + grain_layer(.8), css, '#f1ebdf')

if __name__ == '__main__':
    g1(); g2(); g3(); g4(); g5()
