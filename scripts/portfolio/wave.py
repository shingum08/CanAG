"""물결(기둥) 컨셉 5장: 스위스 선 · 신호 파형 · 모아레 색인 · 폭 다른 띠 · 글자 물결."""
import math, random
import numpy as np
from base import *

def wave_y(x, k, A=150, base=560, ph=0):
    t = x / W
    return base + A * math.sin(t * 6.3 + ph + k * .045) * (.6 + .4 * math.sin(t * 2.1 + 1)) + k * 3.2 - 50 * math.cos(t * 3.3 + k * .02)

def poly(fn, x0=0, x1=W, n=180):
    return ' '.join(f'{x0 + (x1 - x0) * i / n:.1f},{fn(x0 + (x1 - x0) * i / n):.1f}' for i in range(n + 1))

# ---------- 1. 스위스 선 ----------
def w1():
    widths = [300, 150, 150, 150, 150, 150, 150]; xs = [60]
    for w in widths[:-1]: xs.append(xs[-1] + w + 10)
    g = ''.join(f'<polyline points="{poly(lambda x, k=k: wave_y(x, k, 130, 520))}" fill="none" stroke="#111" stroke-width=".7"/>' for k in range(0, 46))
    cols = ''.join(f'<line x1="{x}" y1="300" x2="{x}" y2="870" stroke="#111" stroke-width="1"/>' for x in xs[1:])
    svg = f'<svg class="abs" style="left:0;top:0" width="{W}" height="{H}">{g}{cols}</svg>'
    labels = ''
    for i, p in enumerate(P):
        w = widths[i]
        if i == 0:
            labels += f'''<div class="abs lb" style="left:{xs[i]}px;top:752px;width:{w}px;background:#f2f0ea;padding:12px 14px 14px 0"><div class="n">01</div><div class="nm" style="font-size:34px">{p['name']}</div><div class="ui">{esc(p['ui'][1])} <b>{esc(p['ui'][2])}</b></div></div>'''
        else:
            labels += f'''<div class="abs lb" style="left:{xs[i]+10}px;top:790px;width:{w-14}px;background:#f2f0ea;padding:8px 0"><div class="n">{i+1:02d}</div><div class="nm">{p['name']}</div><div class="en">{p['en']}</div></div>'''
    body = f'''<div class="abs top" style="left:60px;right:60px;top:40px"><span>{NAME}</span><span>소프트웨어 개발자</span><span>작업 7</span><span>GitHub</span></div>
    <div class="abs h1" style="left:56px;top:84px">도구를<br>만듭니다.</div><div class="abs h2" style="left:760px;top:98px">{nl(INTRO)}</div>{svg}{labels}'''
    css = '''.top{display:flex;justify-content:space-between;font:14px 'IBMPlexSansKR-Bold';border-top:2px solid #111;padding-top:8px;color:#111}
    .h1{font:96px/1 'NotoSansKR-W900';letter-spacing:-.05em;color:#111}.h2{font:22px/1.5 'NotoSansKR-W500';color:#111;letter-spacing:-.02em}
    .n{font:13px 'SpaceGrotesk-W700';color:#e3311d}.nm{font:19px/1.2 'NotoSansKR-W900';color:#111;letter-spacing:-.03em;margin:3px 0}.en{font:12px 'SpaceGrotesk-W400';color:#555}
    .ui{font:14px 'NotoSansKR-W500';color:#333;margin-top:4px}.ui b{font-family:'NotoSansKR-W900';color:#e3311d}'''
    page('wave-1-스위스', body, css, '#f2f0ea')

# ---------- 2. 신호 파형 ----------
def w2():
    GR, AM = '#7dffa8', '#ffb547'; x0, y0, cw, ch = 60, 250, 1320 / 7, 470
    def sig(kind, x, cx0):
        t = (x - cx0) / cw * 2.5 * math.pi * 2; u = (t / (2 * math.pi)) % 1
        return {'sine': math.sin(t), 'square': 1 if math.sin(t) > 0 else -1, 'tri': 4 * abs(u - .5) - 1, 'saw': 2 * u - 1,
                'noise': math.sin(t * 1.7) * .4 + math.sin(t * 5.3) * .3 + math.sin(t * 11.1) * .2, 'pulse': 1 if u < .15 else -.6,
                'damp': math.exp(-((x - cx0) / cw) * 2.3) * math.sin(t * 1.6)}[kind]
    kinds = ['sine', 'square', 'tri', 'saw', 'noise', 'pulse', 'damp']
    g = ''
    for c in range(8): g += f'<line x1="{x0 + c*cw}" y1="{y0}" x2="{x0 + c*cw}" y2="{y0+ch}" stroke="#2c4a3a" stroke-width="{1.5 if c in (0, 7) else 1}"/>'
    for r in range(11): g += f'<line x1="{x0}" y1="{y0 + r*ch/10}" x2="{x0+7*cw}" y2="{y0 + r*ch/10}" stroke="#1f3a2d" stroke-width="{1.2 if r == 5 else .6}" stroke-dasharray="{"" if r in (0, 5, 10) else "2 5"}"/>'
    for i, k in enumerate(kinds):
        cx0 = x0 + i * cw; col = AM if i == 3 else GR; amp = ch * .32
        pts = ' '.join(f'{cx0 + j*cw/160:.1f},{y0 + ch/2 - amp*sig(k, cx0 + j*cw/160, cx0):.1f}' for j in range(161))
        g += f'<polyline points="{pts}" fill="none" stroke="{col}" stroke-width="6" opacity=".18"/><polyline points="{pts}" fill="none" stroke="{col}" stroke-width="2"/>'
        g += f'<text x="{cx0+10}" y="{y0+22}" class="ch" fill="{col}">CH{i+1}</text>'
    svg = f'<svg class="abs" style="left:0;top:0" width="{W}" height="{H}">{g}</svg>'
    labels = ''.join(f'''<div class="abs lb" style="left:{x0 + i*cw + 10}px;top:{y0+ch+18}px;width:{cw-20}px;{'color:'+AM if i == 3 else ''}"><div class="nm">{p['name']}</div><div class="en">{p['ko']} · {esc(p['ui'][1])}</div></div>''' for i, p in enumerate(P))
    body = f'''<div class="abs" style="left:60px;top:54px"><div class="k">● REC &nbsp; 7채널 동시 측정</div><div class="t">{NAME}의 작업 신호</div></div>
    <div class="abs i" style="right:60px;top:70px;text-align:right">{nl(INTRO)}</div>{svg}{labels}
    <div class="abs ft" style="left:60px;right:60px;bottom:40px"><span>소프트웨어 개발자 {NAME}</span><span>TIME/DIV 1 PROJECT</span><span>GitHub</span></div>'''
    css = f'''.k{{font:15px 'SpaceMono-Bold';color:#ff5d5d;letter-spacing:.06em}}.t{{font:64px 'IBMPlexSansKR-Bold';color:{GR};letter-spacing:-.03em;margin-top:6px;text-shadow:0 0 18px rgba(125,255,168,.35)}}
    .i{{font:17px/1.6 'IBMPlexSansKR-Regular';color:#9cc9ad}}.ch{{font:13px 'SpaceMono-Bold'}}.lb{{color:{GR}}}.nm{{font:20px 'IBMPlexSansKR-Bold'}}.en{{font:12.5px/1.5 'IBMPlexSansKR-Regular';opacity:.75;margin-top:3px}}
    .ft{{display:flex;justify-content:space-between;font:13px 'SpaceMono-Regular';color:#5f8a72;border-top:1px solid #1f3a2d;padding-top:10px}}'''
    page('wave-2-신호', body + grain_layer(.25, 'screen'), css, '#0b1611')

# ---------- 3. 모아레 색인 ----------
def w3():
    B, R = '#1d3fd1', '#ef4a2b'
    g1 = ''.join(f'<polyline points="{poly(lambda x, k=k: 120 + k*13 + 60*math.sin(x/170 + k*.02), 640, 1440, 90)}" fill="none" stroke="{B}" stroke-width="1.6"/>' for k in range(62))
    g2 = ''.join(f'<polyline points="{poly(lambda x, k=k: 110 + k*13.4 + 70*math.sin(x/150 + 1.3 - k*.015), 640, 1440, 90)}" fill="none" stroke="{R}" stroke-width="1.3"/>' for k in range(62))
    svg = f'<svg class="abs" style="left:0;top:0" width="{W}" height="{H}"><g style="mix-blend-mode:multiply">{g1}{g2}</g></svg>'
    rows = ''
    for i, p in enumerate(P):
        hot = i == 4
        rows += f'''<div class="row{' hot' if hot else ''}"><span class="no">{i+1:02d}</span><span class="nm">{p['name']}</span><span class="ko">{p['ko']}</span></div>'''
    body = f'''{svg}<div class="abs panel" style="left:0;top:0;width:640px;height:960px"></div>
    <div class="abs" style="left:56px;top:52px;width:540px"><div class="k">{NAME} · 소프트웨어 개발자</div><div class="i">{nl(INTRO)}</div>
    <div class="list">{rows}</div><div class="ft">겹쳐 보면 무늬가 생깁니다 · GitHub</div></div>
    <div class="abs card" style="left:860px;top:600px"><div class="ck">05 · TokSnip</div><div class="cb">{esc(P[4]['ui'][1])}</div><div class="cs">{esc(P[4]['ui'][0])} — {esc(P[4]['ui'][2])}</div></div>'''
    css = f'''.panel{{background:#f5f2ea}}.k{{font:15px 'IBMPlexSansKR-Bold';color:{B}}}.i{{font:28px/1.45 'NotoSerifKR-W900';color:#151515;letter-spacing:-.03em;margin:14px 0 40px}}
    .row{{display:flex;align-items:baseline;gap:16px;border-top:1.5px solid #151515;padding:11px 0 12px}}.row:last-child{{border-bottom:1.5px solid #151515}}
    .no{{font:14px 'SpaceGrotesk-W700';color:#151515;width:24px}}.nm{{font:34px 'NotoSansKR-W900';color:#151515;letter-spacing:-.04em;flex:1}}.ko{{font:14px 'IBMPlexSansKR-Medium';color:#666}}
    .hot .nm,.hot .no{{color:{R}}}.ft{{margin-top:22px;font:13px 'IBMPlexSansKR-Medium';color:#666}}
    .card{{background:#f5f2ea;border:1.5px solid #151515;padding:16px 20px;box-shadow:6px 6px 0 #151515}}.ck{{font:13px 'SpaceGrotesk-W700';color:{R}}}.cb{{font:30px 'NotoSansKR-W900';letter-spacing:-.03em;margin:4px 0}}.cs{{font:14px 'IBMPlexSansKR-Medium';color:#444}}'''
    page('wave-3-모아레', body, css, '#f5f2ea')

# ---------- 4. 폭 다른 띠 ----------
def w4():
    ws = [272, 152, 229, 131, 251, 164, 241]; cols = ['#173ea8', '#2251d6', '#0f2f86', '#ff6a2b', '#1b46bf', '#0d266e', '#2a5ae6']
    x = 0; g = ''; labels = ''; top = 260
    for i, w in enumerate(ws):
        g += f'<rect x="{x}" y="{top}" width="{w}" height="{H-top}" fill="{cols[i]}"/>'
        off = [0, -40, 30, -70, 10, 50, -20][i]
        band = poly(lambda xx, o=off: 560 + o + 120 * math.sin(xx / 210), x, x + w, 20)
        band2 = poly(lambda xx, o=off: 640 + o + 120 * math.sin(xx / 210 + .5), x + w, x, 20)
        g += f'<polygon points="{band} {band2}" fill="{"#173ea8" if i == 3 else "#f3efe6"}"/>'
        dark = i != 3
        labels += f'''<div class="abs lb" style="left:{x+16}px;top:{H-120}px;width:{w-24}px;color:{'#f3efe6' if dark else '#0d1b3e'}"><div class="no">{i+1:02d}</div><div class="nm" style="font-size:{24 if w > 180 else 18}px">{p_name(i)}</div><div class="en">{P[i]['en']}</div></div>'''
        x += w
    svg = f'<svg class="abs" style="left:0;top:0" width="{W}" height="{H}">{g}</svg>'
    body = f'''{svg}{labels}<div class="abs h" style="left:48px;top:46px">{NAME}<span>은</span></div>
    <div class="abs s" style="left:52px;top:182px">일곱 가지 폭으로 일합니다.</div><div class="abs i" style="right:48px;top:64px;text-align:right">{nl(INTRO)}<br><b>GitHub</b></div>
    <div class="abs tag" style="left:{272+152+229+12}px;top:300px">04 · 지금 보는 중</div>'''
    css = '''.h{font:104px 'NotoSansKR-W900';letter-spacing:-.06em;color:#0d1b3e}.h span{font-size:48px;letter-spacing:0;margin-left:6px}.s{font:30px 'NotoSansKR-W500';color:#0d1b3e;letter-spacing:-.03em}
    .i{font:17px/1.6 'NotoSansKR-W500';color:#0d1b3e}.i b{font-family:'NotoSansKR-W900'}.no{font:12px 'SpaceMono-Bold';opacity:.75}.nm{font-family:'NotoSansKR-W900';letter-spacing:-.03em;margin:4px 0 2px;line-height:1.15}.en{font:12px 'SpaceGrotesk-W400';opacity:.8}
    .tag{font:13px 'IBMPlexSansKR-Bold';color:#0d1b3e;background:#f3efe6;padding:4px 8px}'''
    page('wave-4-폭다른띠', body + grain_layer(.5), css, '#f3efe6')

def p_name(i): return P[i]['name']

# ---------- 5. 글자 물결 ----------
def w5():
    g = '<defs>'
    for k in range(11):
        d = 'M' + poly(lambda x, k=k: 300 + k * 52 + 80 * math.sin(x / 230 + k * .05) - 26 * math.cos(x / 120), -100, 1540, 120).replace(' ', ' L')
        g += f'<path id="w{k}" d="{d}"/>'
    g += '</defs>'
    g += '<clipPath id="cl"><rect x="0" y="0" width="1440" height="886"/></clipPath><g clip-path="url(#cl)">'
    for k in range(11):
        i = k % 7; p = P[i]; hot = k == 5
        txt = ('  ·  '.join([p['name'], p['en'], esc(p['ui'][1])]) + '  ·  ') * 6
        g += f'<text class="{"wt hot" if hot else "wt"}" style="font-size:{30 if hot else 24}px"><textPath href="#w{k}" startOffset="{-k*37}">{txt}</textPath></text>'
    g += '</g>'
    svg = f'<svg class="abs" style="left:0;top:0" width="{W}" height="{H}">{g}</svg>'
    body = f'''{svg}<div class="abs" style="left:60px;top:50px"><div class="t">{NAME}</div><div class="s">일곱 가지 도구가 한 줄씩 흘러갑니다.</div></div>
    <div class="abs i" style="right:60px;top:64px;text-align:right">{nl(INTRO)}</div>
    <div class="abs ft" style="left:60px;right:60px;bottom:36px">{''.join(f'<span>{i+1:02d} {p["name"]}</span>' for i, p in enumerate(P))}</div>'''
    css = '''.t{font:88px 'NotoSerifKR-W900';letter-spacing:-.04em;color:#1a1a1a}.s{font:20px 'GowunBatang-Bold';color:#1a1a1a;margin-top:2px}.i{font:17px/1.6 'GowunBatang-Regular';color:#333}
    .wt{font-family:'NotoSansKR-W500';fill:#2a2a2a;letter-spacing:.01em}.hot{font-family:'NotoSansKR-W900';fill:#e0381c}
    .ft{display:flex;justify-content:space-between;font:13px 'IBMPlexSansKR-Bold';color:#1a1a1a;border-top:1.5px solid #1a1a1a;padding-top:10px;background:#efe9dd}'''
    page('wave-5-글자물결', body + grain_layer(.6), css, '#efe9dd')

if __name__ == '__main__':
    w1(); w2(); w3(); w4(); w5()
