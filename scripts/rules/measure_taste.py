"""숫자로 된 취향 규칙 재기(12/20, AI 0) — 레이어 문서 창고에서 '잘 만든 디자인'의 숫자를 잰다.
  python3 scripts/rules/measure_taste.py   → data/rules/taste-numbers.json
재는 것(장마다):
  제목 배율   = 가장 큰 글자 / 본문 글자(글자 수로 가중한 중앙값)
  크기 단계 수 = 서로 다른 글자 크기 개수(±6%는 같은 크기)
  단계 비율   = 이웃한 크기끼리의 비율(중앙값) — 글자 크기 사다리
  바깥 여백   = 글 · 도형 상자가 판 가장자리에서 떨어진 최소 거리 / 짧은 변
  줄 길이     = 본문 한 줄 글자 수(상자 폭 ÷ 글자 크기 × 1.9, 한글 기준 근사)
  정렬선 수   = 글 상자 왼쪽 · 가운데 · 오른쪽 x가 모이는 선 개수(±0.5%)
  색 수       = 쓴 색 토큰 수, 포인트 색 면적 = 채도 높은 색 도형 면적 / 판
  제목 자간   = 큰 글자(판 높이 6% 이상)의 letterSpacing / 글자 크기
묶음: pt(발표 534장), street(핀1 포스터 5), designs(스윙 시안 — 대표님 '바로 사용' 3장)
"""
import os, json, glob, re, statistics as st, colorsys
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..'))

def px(v):
    m = re.match(r'([\d.]+)px', str(v or ''))
    return float(m.group(1)) if m else None

def hex2rgb(h):
    h = h.lstrip('#')
    if len(h) == 3: h = ''.join(c * 2 for c in h)
    try: return tuple(int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))
    except Exception: return None

def measure(d):
    W, H = d['canvas']['w'], d['canvas']['h']; S = min(W, H)
    texts = [l for l in d['layers'] if l.get('type') == 'text' and 'cx' in l and str(l.get('text', '')).strip() and px(l.get('style', {}).get('fontSize'))]
    if len(texts) < 2: return None
    sz = [(px(l['style']['fontSize']), len(str(l['text']).strip()), l) for l in texts]
    big = max(s for s, _, _ in sz)
    body = [s for s, n, _ in sz if s < big * 0.75]
    w = []
    for s, n, _ in sz:
        if s < big * 0.75: w += [s] * min(n, 200)
    bodyMed = st.median(w) if w else None
    sizes = sorted({s for s, _, _ in sz})
    steps = []
    for s in sizes:
        if not steps or s > steps[-1] * 1.06: steps.append(s)
    ratios = [b / a for a, b in zip(steps, steps[1:])]
    boxes = [l for l in d['layers'] if l.get('type') in ('text', 'shape', 'image', 'svg') and 'cx' in l and not (l.get('w', 0) >= W * 0.95 and l.get('h', 0) >= H * 0.95)]
    margins = []
    for l in boxes:
        x0, y0, x1, y1 = l['cx'] - l['w'] / 2, l['cy'] - l['h'] / 2, l['cx'] + l['w'] / 2, l['cy'] + l['h'] / 2
        if l['w'] >= W * 0.95 or l['h'] >= H * 0.95: continue  # 가장자리까지 꽉 찬 띠는 여백 계산에서 뺀다(풀블리드)
        margins.append(min(x0, y0, W - x1, H - y1))
    margins = [m for m in margins if m >= 0]
    lines = []
    for s, n, l in sz:
        if s < big * 0.75 and n >= 20:
            lines.append(l['w'] / s * 1.9 / 2 if re.search(r'[가-힣]', str(l['text'])) else l['w'] / s * 1.9)
    xs = []
    for _, _, l in sz:
        al = (l.get('style', {}).get('textAlign') or 'left')
        xs.append(round((l['cx'] if al == 'center' else (l['cx'] - l['w'] / 2 if al in ('left', 'start') else l['cx'] + l['w'] / 2)) / W / 0.005))
    cols = d.get('tokens', {}).get('color', {})
    sat = {k for k, h in cols.items() if hex2rgb(h) and colorsys.rgb_to_hls(*hex2rgb(h))[2] > .45 and .25 < colorsys.rgb_to_hls(*hex2rgb(h))[1] < .8}
    acc = 0
    for l in d['layers']:
        if l.get('type') == 'shape' and 'cx' in l:
            bg = str(l.get('style', {}).get('backgroundColor', ''))
            if any('--' + k + ')' in bg for k in sat): acc += min(l['w'] * l['h'], W * H) / (W * H)
    track = [px(l['style'].get('letterSpacing')) / s for s, _, l in sz if s >= H * 0.06 and px(l['style'].get('letterSpacing')) is not None]
    return dict(titleRatio=big / bodyMed if bodyMed else None, nSizes=len(steps), stepRatio=st.median(ratios) if ratios else None,
                margin=min(margins) / S if margins else None, lineChars=st.median(lines) if lines else None,
                alignLines=len(set(xs)), nColors=len(cols), accentArea=min(acc, 1), titleTrack=st.median(track) if track else None,
                bodyPctH=bodyMed / H if bodyMed else None, titlePctH=big / H)

def summary(rows, key):
    v = sorted(r[key] for r in rows if r and r.get(key) is not None)
    if not v: return None
    q = lambda p: v[min(len(v) - 1, int(p * (len(v) - 1) + .5))]
    return {'n': len(v), 'p10': round(q(.1), 3), 'median': round(q(.5), 3), 'p90': round(q(.9), 3)}

KEYS = ['titleRatio', 'nSizes', 'stepRatio', 'margin', 'lineChars', 'alignLines', 'nColors', 'accentArea', 'titleTrack', 'bodyPctH', 'titlePctH']
out = {'_설명': __doc__.strip(), 'groups': {}}
liked = {json.loads(l)['template'] for l in open(os.path.join(ROOT, 'data/engine/likes.jsonl')) if json.loads(l)['grade'] == '바로 사용'}
for name, pat in [('pt', 'data/layers/pt/**/*.json'), ('street', 'data/layers/street/*.json'), ('designs-liked', 'data/layers/designs/*.json')]:
    rows = []
    for f in glob.glob(os.path.join(ROOT, pat), recursive=True):
        if name == 'designs-liked' and os.path.basename(f)[:-5] not in liked: continue
        try: rows.append(measure(json.load(open(f))))
        except Exception as e: pass
    rows = [r for r in rows if r]
    out['groups'][name] = {'pages': len(rows), **{k: summary(rows, k) for k in KEYS}}
json.dump(out, open(os.path.join(ROOT, 'data/rules/taste-numbers.json'), 'w'), ensure_ascii=False, indent=1)
for g, v in out['groups'].items():
    print(g, v['pages'], {k: (v[k]['median'] if v[k] else None) for k in KEYS})
