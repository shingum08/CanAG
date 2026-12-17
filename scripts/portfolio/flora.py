"""SVG 꽃 그리기(손으로 그린 듯 조금씩 어긋남). 종류마다 꽃잎 수·모양·겹이 다르다."""
import math, random

def _petal(L, w, kind, r):
    j = lambda v: v * (1 + r.uniform(-.08, .08))
    L, w = j(L), j(w)
    if kind == 'round':   # 양귀비·코스모스: 끝이 넓고 둥금
        return f'M0,0 C{w*.9:.1f},{-L*.15:.1f} {w*1.25:.1f},{-L*.85:.1f} 0,{-L:.1f} C{-w*1.25:.1f},{-L*.85:.1f} {-w*.9:.1f},{-L*.15:.1f} 0,0Z'
    if kind == 'notch':   # 코스모스: 끝이 파임
        return f'M0,0 C{w:.1f},{-L*.2:.1f} {w*1.1:.1f},{-L*.9:.1f} {w*.45:.1f},{-L:.1f} L0,{-L*.9:.1f} L{-w*.45:.1f},{-L:.1f} C{-w*1.1:.1f},{-L*.9:.1f} {-w:.1f},{-L*.2:.1f} 0,0Z'
    if kind == 'point':   # 백합: 뾰족
        return f'M0,0 C{w:.1f},{-L*.3:.1f} {w*.5:.1f},{-L*.8:.1f} 0,{-L:.1f} C{-w*.5:.1f},{-L*.8:.1f} {-w:.1f},{-L*.3:.1f} 0,0Z'
    return f'M0,0 C{w:.1f},{-L*.3:.1f} {w:.1f},{-L*.9:.1f} 0,{-L:.1f} C{-w:.1f},{-L*.9:.1f} {-w:.1f},{-L*.3:.1f} 0,0Z'  # 데이지

SPECIES = {
    'daisy': dict(n=16, L=1.0, w=.16, kind='leaf', layers=1, c=.24, cc='#e8b23a'),
    'poppy': dict(n=5, L=.95, w=.55, kind='round', layers=1, c=.2, cc='#2b2420'),
    'cosmos': dict(n=8, L=1.0, w=.3, kind='notch', layers=1, c=.16, cc='#e8b23a'),
    'sunflower': dict(n=22, L=.62, w=.12, kind='point', layers=2, c=.42, cc='#3a2a1e'),
    'lily': dict(n=6, L=1.0, w=.26, kind='point', layers=1, c=.08, cc='#c8642c'),
    'aster': dict(n=26, L=.9, w=.07, kind='leaf', layers=2, c=.2, cc='#e8b23a'),
    'anemone': dict(n=6, L=.9, w=.5, kind='round', layers=1, c=.26, cc='#1f2230'),
}

def head(x, y, R, sp, color, seed=0, stroke=None, sw=1.2, center=True, rot=0, squash=1.0, cc=None, fill_op=1):
    r = random.Random(seed); s = SPECIES[sp]; out = [f'<g transform="translate({x:.1f},{y:.1f}) rotate({rot:.1f}) scale(1,{squash:.2f})">']
    st = f' stroke="{stroke}" stroke-width="{sw}" stroke-linejoin="round"' if stroke else ''
    for layer in range(s['layers']):
        off = (180 / s['n']) * layer; Lk = 1 - .12 * layer
        for i in range(s['n']):
            a = i * 360 / s['n'] + off + r.uniform(-4, 4)
            out.append(f'<path d="{_petal(R*s["L"]*Lk, R*s["w"], s["kind"], r)}" transform="rotate({a:.1f})" fill="{color}" fill-opacity="{fill_op}"{st}/>')
    if center:
        out.append(f'<circle r="{R*s["c"]:.1f}" fill="{cc or s["cc"]}"{st}/>')
        if s['c'] > .15:
            for i in range(int(18 * s['c'] / .2)):
                a = r.uniform(0, 6.283); d = math.sqrt(r.random()) * R * s['c'] * .8
                out.append(f'<circle cx="{d*math.cos(a):.1f}" cy="{d*math.sin(a):.1f}" r="{R*.018+.6:.1f}" fill="#f3d27a" opacity=".85"/>')
    out.append('</g>'); return ''.join(out)

def leaf(x, y, L, w, ang, color, stroke=None, vein=None, sw=1):
    st = f' stroke="{stroke}" stroke-width="{sw}"' if stroke else ''
    d = f'M0,0 C{w:.1f},{-L*.25:.1f} {w*.8:.1f},{-L*.8:.1f} 0,{-L:.1f} C{-w*.8:.1f},{-L*.8:.1f} {-w:.1f},{-L*.25:.1f} 0,0Z'
    v = f'<path d="M0,-2 L0,{-L*.92:.1f}" stroke="{vein}" stroke-width=".9" fill="none" opacity=".7"/>' if vein else ''
    return f'<g transform="translate({x:.1f},{y:.1f}) rotate({ang:.1f})"><path d="{d}" fill="{color}"{st}/>{v}</g>'

def stem(x0, y0, x1, y1, bend, color, w=4, leaves=(), seed=0, leaf_color=None, stroke=None, vein=None, leaf_size=1.0):
    """아래(x0,y0)에서 꽃(x1,y1)까지 휜 줄기 + 잎. leaves: 줄기 위 위치(0~1) 목록."""
    r = random.Random(seed); mx, my = (x0 + x1) / 2 + bend, (y0 + y1) / 2
    out = [f'<path d="M{x0:.1f},{y0:.1f} Q{mx:.1f},{my:.1f} {x1:.1f},{y1:.1f}" stroke="{color}" stroke-width="{w}" fill="none" stroke-linecap="round"/>']
    L = math.hypot(x1 - x0, y1 - y0)
    for k, t in enumerate(leaves):
        px = (1 - t) ** 2 * x0 + 2 * (1 - t) * t * mx + t * t * x1; py = (1 - t) ** 2 * y0 + 2 * (1 - t) * t * my + t * t * y1
        side = -1 if k % 2 else 1; ang = side * r.uniform(38, 62)
        out.append(leaf(px, py, L * .28 * leaf_size * r.uniform(.8, 1.1), L * .07 * leaf_size, ang, leaf_color or color, stroke, vein))
    return ''.join(out)
