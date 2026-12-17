"""산책(길) 컨셉 5장: 등고선 지도 · 이정표 · 스탬프 투어 · 노선도 · 고도 단면표."""
import random, math
import numpy as np, cv2
from base import *

def heightfield(seed=4, w=W, h=H):
    r = np.random.default_rng(seed); z = np.zeros((h // 4, w // 4), np.float32)
    for s, a in [(90, 1.0), (40, .45), (16, .18)]:
        n = r.random((h // 4 // s + 3, w // 4 // s + 3)).astype(np.float32); z += a * cv2.resize(n, (w // 4, h // 4), interpolation=cv2.INTER_CUBIC)
    z = cv2.GaussianBlur(z, (0, 0), 3); z = (z - z.min()) / (z.max() - z.min()); return cv2.resize(z, (w, h), interpolation=cv2.INTER_CUBIC)

def contours(z, levels, step=2, fill=False):
    paths = []; h, w = z.shape
    for k, lv in enumerate(levels):
        m = (z >= lv).astype(np.uint8)
        cs, _ = cv2.findContours(m, cv2.RETR_LIST, cv2.CHAIN_APPROX_NONE)
        for c in cs:
            if len(c) < 12: continue
            c = c[::step, 0, :]
            on = (c[:, 0] <= 1) | (c[:, 1] <= 1) | (c[:, 0] >= w - 2) | (c[:, 1] >= h - 2)
            if fill:
                if not on.any(): paths.append((k, 'M' + ' L'.join(f'{x},{y}' for x, y in c) + 'Z'))
                continue
            if not on.any(): paths.append((k, 'M' + ' L'.join(f'{x},{y}' for x, y in c) + 'Z')); continue
            run = []
            for (x, y), o in zip(c, on):
                if o:
                    if len(run) > 3: paths.append((k, 'M' + ' L'.join(f'{a},{b}' for a, b in run)))
                    run = []
                else: run.append((x, y))
            if len(run) > 3: paths.append((k, 'M' + ' L'.join(f'{a},{b}' for a, b in run)))
    return paths

# ---------- 1. 등고선 지도 ----------
def t1():
    zb = heightfield(4, W + 240, H + 240); z = zb[120:-120, 120:-120]; levels = np.linspace(.08, .96, 30)
    g = '<g transform="translate(-120,-120)">' + ''.join(f'<path d="{d}" fill="none" stroke="#a8693c" stroke-width="{1.4 if k % 5 == 0 else .6}" opacity="{.9 if k % 5 == 0 else .7}"/>' for k, d in contours(zb, levels)) + ''.join(f'<path d="{d}" fill="#bcd3d6" stroke="#5f8f98" stroke-width="1"/>' for _, d in contours(1 - zb, [.9], fill=True)) + '</g>'
    lake = ''
    # 높은 곳 7군데를 지점으로
    pts = []; zz = z.copy(); zz[:170] = 0; zz[-150:] = 0; zz[:, :150] = 0; zz[:, -150:] = 0; zz[:330, 940:] = 0
    for _ in range(7):
        y, x = np.unravel_index(np.argmax(zz), zz.shape); pts.append((int(x), int(y))); cv2.circle(zz, (int(x), int(y)), 190, 0, -1)
    pts.sort(key=lambda p: p[0])
    route = 'M' + ' '.join(f'{x},{y}' for x, y in pts)
    smooth = 'M{},{} '.format(*pts[0]) + ' '.join(f'Q{(pts[i][0]+pts[i+1][0])/2 + (40 if i % 2 else -40)},{(pts[i][1]+pts[i+1][1])/2 + (50 if i % 2 else -30)} {pts[i+1][0]},{pts[i+1][1]}' for i in range(6))
    marks = ''
    for i, (x, y) in enumerate(pts):
        elev = int(300 + z[y, x] * 900)
        marks += f'<polygon points="{x},{y-11} {x+10},{y+7} {x-10},{y+7}" fill="#c0392b" stroke="#fff" stroke-width="1.5"/>'
        side = 1 if x < 1100 else -1
        marks += f'<text x="{x + side*16}" y="{y-6}" text-anchor="{"start" if side > 0 else "end"}" class="ml">{P[i]["name"]}</text><text x="{x + side*16}" y="{y+13}" text-anchor="{"start" if side > 0 else "end"}" class="ms">{i+1:02d} · {elev}m · {P[i]["ko"]}</text>'
    svg = f'''<svg class="abs" style="left:0;top:0" width="{W}" height="{H}">{g}{lake}
    <path d="{smooth}" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/><path d="{smooth}" fill="none" stroke="#c0392b" stroke-width="2.6" stroke-dasharray="9 6" stroke-linecap="round"/>{marks}</svg>'''
    body = f'''{svg}
    <div class="abs cart" style="right:44px;top:40px"><div class="c1">개발 산책 지도</div><div class="c2">{NAME}</div><div class="c3">{nl(INTRO)}</div>
    <div class="c4"><span><i class="ln"></i>걸어온 길</span><span><i class="tr"></i>프로젝트</span><span>등고선 간격 30m</span></div></div>
    <div class="abs" style="left:44px;bottom:40px" ><svg width="220" height="40"><rect x="0" y="14" width="50" height="7" fill="#2b2b26"/><rect x="50" y="14" width="50" height="7" fill="#fff" stroke="#2b2b26"/><rect x="100" y="14" width="50" height="7" fill="#2b2b26"/>
    <text x="0" y="36" class="ms">0</text><text x="96" y="36" class="ms">1</text><text x="144" y="36" class="ms">2 km</text></svg></div>
    <div class="abs" style="left:44px;top:36px;font:13px 'IBMPlexSansKR-Bold';color:#5a4a3a;letter-spacing:.08em">N ↑</div>'''
    css = '''.ml{font:17px 'IBMPlexSansKR-Bold';fill:#2b2b26;paint-order:stroke;stroke:#f3ede0;stroke-width:4px}.ms{font:11.5px 'IBMPlexSansKR-Medium';fill:#6a5847;paint-order:stroke;stroke:#f3ede0;stroke-width:3px}
    .cart{width:330px;background:#f3ede0;border:1.5px solid #2b2b26;padding:18px 20px;box-shadow:6px 6px 0 #2b2b26}
    .c1{font:13px 'IBMPlexSansKR-Bold';letter-spacing:.12em;color:#c0392b}.c2{font:46px 'NotoSerifKR-W900';color:#2b2b26;margin:2px 0 8px}.c3{font:14px/1.6 'IBMPlexSansKR-Regular';color:#3e3a32}
    .c4{display:flex;gap:14px;margin-top:12px;padding-top:10px;border-top:1px solid #2b2b26;font:11.5px 'IBMPlexSansKR-Medium';color:#3e3a32;align-items:center}
    .c4 i{display:inline-block;vertical-align:middle;margin-right:5px}.ln{width:22px;border-top:2.5px dashed #c0392b}.tr{width:0;height:0;border:6px solid transparent;border-bottom:10px solid #c0392b;border-top:0}'''
    page('trail-1-등고선지도', body + grain_layer(.7), css, '#f3ede0')

# ---------- 2. 이정표 ----------
def t2():
    boards = ''
    for i, p in enumerate(P):
        right = i % 2 == 0; y = 120 + i * 104; w = 330 + (len(p['name']) * 8)
        x = 560 if right else 560 - w + 36
        clip = 'polygon(0 0,calc(100% - 38px) 0,100% 50%,calc(100% - 38px) 100%,0 100%)' if right else 'polygon(38px 0,100% 0,100% 100%,38px 100%,0 50%)'
        pad = 'padding:0 56px 0 26px' if right else 'padding:0 26px 0 56px;flex-direction:row-reverse'
        boards += f'''<div class="bd" style="left:{x}px;top:{y}px;width:{w}px;clip-path:{clip};{pad};transform:rotate({[-1.5,1,-.5,1.5,-1,.6,-1.2][i]}deg)">
        <span class="bn">{p['name']}</span><span class="bk">{i+1:02d} · {p['ko']}</span></div>'''
    trees = ''
    r = random.Random(3)
    for k in range(26):
        x = r.uniform(-40, W); hgt = r.uniform(160, 380); y0 = 960 - r.uniform(0, 60); c = r.choice(['#1d3a2c', '#24493a', '#2d5745'])
        trees += f'<polygon points="{x},{y0-hgt} {x+hgt*.22},{y0} {x-hgt*.22},{y0}" fill="{c}"/>'
    body = f'''<svg class="abs" style="left:0;top:0" width="{W}" height="{H}">{trees}</svg>
    <div class="abs post" style="left:590px;top:80px"></div>{boards}
    <div class="abs" style="left:1010px;top:110px;width:370px"><div class="k">여기서부터</div><div class="t">{NAME}의<br>개발 산책</div><div class="i">{nl(INTRO)}<br>어느 쪽으로 가도 일곱 갈래 길이 이어집니다.</div></div>
    <div class="abs" style="left:1010px;top:880px;font:14px 'GothicA1-Bold';color:#d8ccb0">소프트웨어 개발자 {NAME} · GitHub</div>'''
    css = '''.post{width:30px;height:900px;background:linear-gradient(90deg,#4a3324,#6b4a33 40%,#4a3324)}
    .bd{position:absolute;height:74px;display:flex;align-items:center;justify-content:space-between;gap:16px;background:linear-gradient(180deg,#6b4630,#5a3a26);box-shadow:inset 0 0 0 3px #3e2817}
    .bn{font:30px 'GothicA1-Black';color:#f1dfae}.bk{font:13px 'GothicA1-Bold';color:#d3b98a;white-space:nowrap}
    .k{font:15px 'GothicA1-Bold';color:#e5b74e;letter-spacing:.1em}.t{font:64px/1.08 'GothicA1-Black';color:#f1e7cf;margin:8px 0 20px;letter-spacing:-.03em}.i{font:16px/1.7 'GothicA1-Regular';color:#d8ccb0}'''
    page('trail-2-이정표', body + grain_layer(.9), css, '#2f5a47')

# ---------- 3. 스탬프 투어 ----------
def stamp(cx, cy, R, i, color, shape, rot):
    p = P[i]; pid = f'c{i}'; inner = ''
    if shape == 'circle':
        frame = f'<circle r="{R}" fill="none" stroke="{color}" stroke-width="4"/><circle r="{R-12}" fill="none" stroke="{color}" stroke-width="1.5"/>'
        path = f'<path id="{pid}" d="M{-R+24},0 A{R-24},{R-24} 0 1,1 {R-24},0" fill="none"/>'
        txt = f'<text class="arc" fill="{color}"><textPath href="#{pid}" startOffset="50%" text-anchor="middle">{p["en"].upper()} · {i+1:02d}</textPath></text>'
    elif shape == 'hex':
        pts = ' '.join(f'{R*math.cos(math.radians(60*k+30)):.1f},{R*math.sin(math.radians(60*k+30)):.1f}' for k in range(6))
        frame = f'<polygon points="{pts}" fill="none" stroke="{color}" stroke-width="4"/>'; path = ''; txt = f'<text y="{-R*.48}" text-anchor="middle" class="sm" fill="{color}">{p["en"].upper()}</text>'
    else:
        frame = f'<rect x="{-R}" y="{-R*.78}" width="{2*R}" height="{1.56*R}" rx="14" fill="none" stroke="{color}" stroke-width="4"/><rect x="{-R+8}" y="{-R*.78+8}" width="{2*R-16}" height="{1.56*R-16}" rx="9" fill="none" stroke="{color}" stroke-width="1.3"/>'
        path = ''; txt = f'<text y="{-R*.42}" text-anchor="middle" class="sm" fill="{color}">{p["en"].upper()}</text>'
    nm = p['name']; fs = 30 if len(nm) <= 5 else 22 if len(nm) <= 8 else 18
    inner = f'<text y="8" text-anchor="middle" class="nm" fill="{color}" font-size="{fs}">{esc(nm)}</text><text y="{R*.42:.0f}" text-anchor="middle" class="sm" fill="{color}">{esc(p["ui"][1])}</text>'
    return f'<g transform="translate({cx},{cy}) rotate({rot})" filter="url(#ink)" style="mix-blend-mode:multiply">{path}{frame}{txt}{inner}</g>'

def t3():
    inks = ['#c4302b', '#1f4e9c', '#2d7a4b', '#7a3f9e', '#c4302b', '#1f4e9c', '#2d7a4b']
    shapes = ['circle', 'rect', 'hex', 'circle', 'rect', 'circle', 'hex']
    cells = ''; st = ''
    for k in range(8):
        cx, cy = 580 + (k % 4) * 218, 250 + (k // 4) * 380
        cells += f'<rect x="{cx-102}" y="{cy-170}" width="204" height="340" fill="none" stroke="#b9ad92" stroke-dasharray="4 4"/><text x="{cx-92}" y="{cy+158}" class="cn">{k+1:02d}</text>'
        if k < 7: st += stamp(cx + random.Random(k).uniform(-12, 12), cy - 10 + random.Random(k + 9).uniform(-14, 14), 92, k, inks[k], shapes[k], random.Random(k + 3).uniform(-14, 14))
    st += f'<text x="{580+3*218}" y="{620}" text-anchor="middle" class="nx">다음 도장은<tspan x="{580+3*218}" dy="26">무엇일까요</tspan></text>'
    svg = f'<svg class="abs" style="left:0;top:0" width="{W}" height="{H}">{cells}{st}</svg>'
    body = f'''<div class="abs spine"></div>{svg}
    <div class="abs" style="left:70px;top:70px;width:340px"><div class="k">개발 산책 스탬프 투어</div><div class="t">일곱 곳을<br>다녀왔어요</div>
    <div class="i">{nl(INTRO)}</div><div class="o">이름 &nbsp;<u>{NAME}</u><br>직업 &nbsp;<u>소프트웨어 개발자</u><br>완주 &nbsp;<u>7 / 8</u></div></div>
    <div class="abs" style="left:70px;bottom:52px;font:13px 'IBMPlexSansKR-Medium';color:#7a6e57">도장을 누르면 프로젝트로 이동 · GitHub</div>'''
    css = '''.spine{left:440px;top:0;width:2px;height:960px;background:#d8ccb1;box-shadow:-10px 0 24px rgba(90,70,40,.1)}
    .arc{font:13px 'SpaceGrotesk-W700';letter-spacing:.18em}.sm{font:12.5px 'IBMPlexSansKR-Bold'}.nm{font-family:'GothicA1-Black'}.cn{font:12px 'SpaceMono-Regular';fill:#a99d82}
    .nx{font:17px 'NanumPenScript-Regular';fill:#a99d82;font-size:22px}
    .k{font:14px 'IBMPlexSansKR-Bold';color:#c4302b;letter-spacing:.06em}.t{font:58px/1.12 'NotoSerifKR-W900';color:#2a2620;margin:10px 0 18px}.i{font:15px/1.7 'IBMPlexSansKR-Regular';color:#4a4336}
    .o{margin-top:34px;font:15px/2.1 'IBMPlexSansKR-Medium';color:#4a4336}.o u{font-family:'NanumPenScript-Regular';font-size:26px;color:#1f4e9c;text-decoration-color:#b9ad92}'''
    page('trail-3-스탬프', body + grain_layer(.9), css, '#f4eedf')

# ---------- 4. 노선도 ----------
def t4():
    G, Y = '#2f9e4f', '#f2a900'
    st = [(150, 640), (330, 640), (470, 500), (640, 500), (810, 500), (950, 360), (1130, 360)]
    line = 'M60,640 L330,640 L470,500 L810,500 L950,360 L1380,360'
    branch = 'M640,500 L640,760 L900,760'
    g = f'<path d="{line}" fill="none" stroke="{G}" stroke-width="16" stroke-linejoin="round" stroke-linecap="round"/><path d="{branch}" fill="none" stroke="{Y}" stroke-width="16" stroke-linejoin="round" stroke-linecap="round"/>'
    for i, (x, y) in enumerate(st):
        g += f'<circle cx="{x}" cy="{y}" r="{17 if i == 3 else 12}" fill="#fff" stroke="#1b1b1b" stroke-width="{5 if i == 3 else 4}"/>'
        up = i % 2 == 0; ty = y - 38 if up else y + 52
        g += f'<text x="{x}" y="{ty}" text-anchor="middle" class="sn">{esc(P[i]["name"])}</text><text x="{x}" y="{ty + (18 if up else 20)}" text-anchor="middle" class="se">{P[i]["en"]}</text>'
        g += f'<g transform="translate({x - 13},{ty - 52 if up else ty + 30})"><rect width="26" height="20" rx="4" fill="{G}"/><text x="13" y="15" text-anchor="middle" class="sc">{i+1}</text></g>'
    g += f'<circle cx="900" cy="760" r="12" fill="#fff" stroke="#1b1b1b" stroke-width="4"/><text x="900" y="810" text-anchor="middle" class="sn" fill="#9a9a9a">다음 프로젝트</text><text x="900" y="830" text-anchor="middle" class="se">공사 중</text>'
    svg = f'<svg class="abs" style="left:0;top:0" width="{W}" height="{H}">{g}</svg>'
    body = f'''{svg}<div class="abs" style="left:60px;top:56px"><div class="badge"><span>개</span>개발 산책선</div><div class="t">{NAME} 노선도</div><div class="i">{nl(INTRO)}</div></div>
    <div class="abs lg" style="right:60px;top:64px"><div><i style="background:{G}"></i>완공 구간 · 7개 역</div><div><i style="background:{Y}"></i>연장 구간 · 준비 중</div><div><b>◎</b> 환승: 타임 라일락</div></div>
    <div class="abs" style="left:60px;bottom:44px;right:60px;display:flex;justify-content:space-between;font:13px 'IBMPlexSansKR-Medium';color:#555;border-top:1px solid #1b1b1b;padding-top:10px"><span>소프트웨어 개발자 {NAME}</span><span>첫차 AI · 막차 데스크톱</span><span>GitHub</span></div>'''
    css = f'''.badge{{display:inline-flex;align-items:center;gap:8px;font:15px 'IBMPlexSansKR-Bold';color:#1b1b1b}}.badge span{{display:inline-grid;place-items:center;width:30px;height:30px;border-radius:50%;background:{G};color:#fff;font-size:15px}}
    .t{{font:60px 'IBMPlexSansKR-Bold';color:#1b1b1b;letter-spacing:-.03em;margin:10px 0 12px}}.i{{font:16px/1.65 'IBMPlexSansKR-Regular';color:#444}}
    .sn{{font:21px 'IBMPlexSansKR-Bold';fill:#1b1b1b}}.se{{font:12px 'IBMPlexSansKR-Medium';fill:#777;letter-spacing:.04em}}.sc{{font:13px 'IBMPlexSansKR-Bold';fill:#fff}}
    .lg{{font:14px/2 'IBMPlexSansKR-Medium';color:#333;border:1.5px solid #1b1b1b;padding:10px 16px}}.lg i{{display:inline-block;width:26px;height:8px;border-radius:4px;margin-right:8px;vertical-align:middle}}'''
    page('trail-4-노선도', body, css, '#fbfaf6')

# ---------- 5. 고도 단면표 ----------
def t5():
    x0, x1, yb = 80, 1360, 650; r = random.Random(8)
    xs = np.linspace(x0, x1, 300); stops = [0.07, 0.2, 0.36, 0.5, 0.64, 0.8, 0.94]
    hz = np.array([math.sin(t * 9) * .18 + math.sin(t * 3.1 + 1) * .3 + .5 for t in np.linspace(0, 1, 300)])
    for s in stops: hz += .35 * np.exp(-((np.linspace(0, 1, 300) - s) / .035) ** 2)
    hz = (hz - hz.min()) / (hz.max() - hz.min()); ys = yb - 60 - hz * 250
    cols = ['#f4d35e', '#ee964b', '#e85d3f', '#b23a48']
    g = ''
    for k in range(299):
        a, b = max(0, k - 6), min(299, k + 7); slope = (ys[a] - ys[b]) / (xs[b] - xs[a]); c = cols[min(3, max(0, int(abs(slope) * 2.4)))]
        g += f'<polygon points="{xs[k]:.1f},{yb} {xs[k]:.1f},{ys[k]:.1f} {xs[k+1]+.6:.1f},{ys[k+1]:.1f} {xs[k+1]+.6:.1f},{yb}" fill="{c}"/>'
    g += '<polyline points="' + ' '.join(f'{x:.1f},{y:.1f}' for x, y in zip(xs, ys)) + '" fill="none" stroke="#1d1d1b" stroke-width="2.2"/>'
    for k in range(0, 15): xx = x0 + k * (x1 - x0) / 14; g += f'<line x1="{xx}" y1="{yb}" x2="{xx}" y2="{yb+8}" stroke="#1d1d1b"/><text x="{xx}" y="{yb+26}" text-anchor="middle" class="ax">{k*5}</text>'
    for i, s in enumerate(stops):
        k = int(s * 299); x, y = xs[k], ys[k]
        g += f'<line x1="{x}" y1="{y}" x2="{x}" y2="{y-60}" stroke="#1d1d1b" stroke-width="1.2"/><circle cx="{x}" cy="{y}" r="5" fill="#1d1d1b"/>'
        g += f'<text transform="translate({x+4},{y-66}) rotate(-50)" class="lb">{i+1:02d} {esc(P[i]["name"])}</text>'
    svg = f'<svg class="abs" style="left:0;top:0" width="{W}" height="{H}"><line x1="{x0}" y1="{yb}" x2="{x1}" y2="{yb}" stroke="#1d1d1b" stroke-width="2"/>{g}</svg>'
    rows = ''.join(f'<div class="c"><b>{i+1:02d}</b><div class="n">{p["name"]}</div><div class="u">{p["ko"]}<br>{esc(p["ui"][1])}</div></div>' for i, p in enumerate(P))
    body = f'''<div class="abs hd" style="left:80px;top:46px;right:80px"><div><div class="k">제7구간 · 개발 산책</div><div class="t">{NAME}, 일곱 고개</div></div><div class="i">{nl(INTRO)}</div></div>
    {svg}<div class="abs tb" style="left:80px;top:700px;right:80px">{rows}</div>
    <div class="abs" style="left:80px;bottom:30px;font:12px 'SpaceMono-Regular';color:#6b6a63">경사: <span style="color:#d9a400">■</span> 완만 <span style="color:#ee964b">■</span> 보통 <span style="color:#e85d3f">■</span> 가파름 <span style="color:#b23a48">■</span> 아주 가파름 &nbsp;·&nbsp; 소프트웨어 개발자 {NAME} · GitHub</div>'''
    css = '''.hd{display:flex;justify-content:space-between;align-items:flex-end;border-bottom:2px solid #1d1d1b;padding-bottom:14px}
    .k{font:14px 'IBMPlexSansKR-Bold';color:#e85d3f;letter-spacing:.06em}.t{font:58px 'IBMPlexSansKR-Bold';letter-spacing:-.03em;color:#1d1d1b}.i{font:16px/1.6 'IBMPlexSansKR-Medium';color:#3c3b36;text-align:right}
    .ax{font:12px 'SpaceMono-Regular';fill:#6b6a63}.lb{font:17px 'IBMPlexSansKR-Bold';fill:#1d1d1b}
    .tb{display:grid;grid-template-columns:repeat(7,1fr);border-top:1px solid #1d1d1b}.c{padding:12px 12px 0 0;border-right:1px solid #cfccc2;margin-right:12px}.c:last-child{border:0}
    .c b{font:13px 'SpaceMono-Bold';color:#e85d3f}.n{font:19px 'IBMPlexSansKR-Bold';color:#1d1d1b;margin:4px 0}.u{font:13px/1.5 'IBMPlexSansKR-Regular';color:#55534c}'''
    page('trail-5-고도단면', body + grain_layer(.5), css, '#f6f3ea')

if __name__ == '__main__':
    t1(); t2(); t3(); t4(); t5()
