"""SlideHTML-100에서 잰 상자로 슬라이드 숫자 규칙 재기(12/20, AI 0).
  node scripts/rules/open_slidehtml.mjs && python3 scripts/rules/open_match.py && python3 scripts/rules/open_slide_numbers.py
정답 그림과 같은 화면(diff < 12)인 장만 쓴다. 숫자 이름은 measure_taste.py(PT 534장)와 같게 맞춰 비교한다.
  titleRatio 가장 큰 글자 / 본문 글자(글자 수 가중 중앙값)   nSizes 크기 단계 수(±6% 같음)   stepRatio 이웃 단계 비율
  margin 바깥 여백 / 짧은 변   lineChars 본문 한 줄 글자 수   alignLines 글 상자 왼쪽 x 정렬선 수(±0.5%)
  nColors 글자 색 수   titleTrack 큰 글자 자간 / 글자 크기   bodyPctH 본문 글자 / 판 높이   titlePctH 큰 글자 / 판 높이
  imgShare 그림 넓이 / 판   nText 글 상자 수   cover 첫 장 여부
"""
import os, json, re, statistics as st, collections
import numpy as np
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..'))
MO = os.path.join(ROOT, 'workspace/open-data/measure')
rows = [json.loads(l) for l in open(os.path.join(MO, 'slidehtml.jsonl'))]

def rgb(c):
    m = re.findall(r'[\d.]+', c or ''); return tuple(round(float(x)) for x in m[:3]) if len(m) >= 3 else None

def px(v):
    try: return float(str(v).replace('px', ''))
    except Exception: return None

def measure(r):
    W, H = r['W'], r['H']; S = min(W, H)
    T = [e for e in r['els'] if e['t'] == 'text' and e['fs'] and e['fs'] >= 6]
    if len(T) < 2: return None
    big = max(e['fs'] for e in T)
    w = []
    for e in T:
        if e['fs'] < big * 0.75: w += [e['fs']] * min(e['n'], 200)
    body = st.median(w) if w else None
    steps = []
    for s in sorted({round(e['fs'], 1) for e in T}):
        if not steps or s > steps[-1] * 1.06: steps.append(s)
    ratios = [b / a for a, b in zip(steps, steps[1:])]
    boxes = [e for e in r['els'] if e['t'] in ('text', 'img', 'box') and not (e['w'] >= W * .95 or e['h'] >= H * .95)]
    mg = [min(e['x'], e['y'], W - e['x'] - e['w'], H - e['y'] - e['h']) for e in boxes]
    mg = [m for m in mg if m >= 0]
    lines = []
    for e in T:
        if body and e['fs'] < big * .75 and e['n'] >= 20:
            cjk = re.search(r'[\u3040-\u30ff\u4e00-\u9fff\uac00-\ud7a3]', e.get('txt', ''))
            lines.append(e['w'] / e['fs'] * (1 if cjk else 1.9))
    xs = sorted(e['x'] / W for e in T)
    al = 0; prev = None; cnt = 0
    for x in xs:
        if prev is not None and x - prev <= .005: cnt += 1
        else:
            if cnt >= 1: al += 1
            cnt = 0
        prev = x
    if cnt >= 1: al += 1
    cols = {rgb(e['c']) for e in T if rgb(e['c'])}
    bigs = [e for e in T if e['fs'] >= H * .06]
    tr = [px(e['ls']) / e['fs'] for e in bigs if px(e['ls']) is not None]
    img = sum(e['w'] * e['h'] for e in r['els'] if e['t'] == 'img') / (W * H)
    return dict(titleRatio=big / body if body else None, nSizes=len(steps), stepRatio=st.median(ratios) if ratios else None,
                margin=min(mg) / S if mg else None, lineChars=st.median(lines) if lines else None, alignLines=al,
                nColors=len(cols), titleTrack=st.median(tr) if tr else 0.0, bodyPctH=body / H if body else None,
                titlePctH=big / H, imgShare=min(img, 1.0), nText=len(T), cover=r['k'] == 1)

KEYS = ['titleRatio', 'nSizes', 'stepRatio', 'margin', 'lineChars', 'alignLines', 'nColors', 'titleTrack', 'bodyPctH', 'titlePctH', 'imgShare', 'nText']
def summ(ms):
    o = {'count': len(ms)}
    for k in KEYS:
        v = [m[k] for m in ms if m.get(k) is not None]
        if v:
            q = np.percentile(v, [10, 25, 50, 75, 90]); o[k] = {n: round(float(x), 4) for n, x in zip(('p10', 'p25', 'median', 'p75', 'p90'), q)}
    return o

ok = [r for r in rows if not r.get('error') and r.get('diff') is not None and r['diff'] < 12]
ms = [(r, m) for r in ok if (m := measure(r))]
out = {'_설명': 'SlideHTML-100(MIT) 슬라이드에서 잰 숫자. 정답 그림과 같은 화면(diff<12)만. 원본 글 · 그림은 저장하지 않음.',
       'slides_total': len([r for r in rows if not r.get('error')]), 'slides_matched': len(ok), 'templates': len({r['tpl'] for r in ok}),
       'all': summ([m for _, m in ms]), 'cover': summ([m for _, m in ms if m['cover']]), 'content': summ([m for _, m in ms if not m['cover']])}
by = collections.defaultdict(list)
for r, m in ms: by[r['cat']].append(m)
out['byCategory'] = {k: summ(v) for k, v in by.items()}
lang = collections.defaultdict(list)
for r, m in ms: lang[r['lang']].append(m)
out['byLanguage'] = {k: summ(v) for k, v in lang.items()}
json.dump(out, open(os.path.join(MO, 'slide-summary.json'), 'w'), ensure_ascii=False, indent=1)
print('matched', len(ok), '/', out['slides_total'], 'templates', out['templates'])
for g in ('all', 'cover', 'content'):
    print('==', g, out[g]['count'])
    for k in KEYS:
        if k in out[g]: print('  ', k, {x: out[g][k][x] for x in ('p25', 'median', 'p75')})

# 우리 슬라이드 규칙(check_taste.py와 같은 기준)을 모두 통과한 장만 따로 — '좋은 쪽' 숫자
def passes(r, m):
    W, H = r['W'], r['H']; S = min(W, H)
    T = [e for e in r['els'] if e['t'] == 'text' and e['w'] < W * .95]
    tm = [x for x in (min(e['x'], e['y'], W - e['x'] - e['w'], H - e['y'] - e['h']) / S for e in T) if x >= 0]
    return ((m['bodyPctH'] is None or .018 <= m['bodyPctH'] <= .035) and (m['titleRatio'] is None or 2.2 <= m['titleRatio'] <= 6.5)
            and m['nSizes'] <= 6 and not (tm and min(tm) < .02) and not (m['lineChars'] and m['lineChars'] > 60))
good = [(r, m) for r, m in ms if passes(r, m)]
out['passOurRules'] = {'_설명': '우리 슬라이드 규칙 5개(본문 1.8~3.5%, 제목 2.2~6.5배, 6단계 이하, 글 여백 2% 이상, 한 줄 60자 이하)를 모두 통과한 장',
                       'all': summ([m for _, m in good]), 'cover': summ([m for _, m in good if m['cover']]), 'content': summ([m for _, m in good if not m['cover']])}
warn = collections.Counter()
for r, m in ms:
    if not passes(r, m): warn['any'] += 1
out['passRate'] = round(len(good) / len(ms), 3)
json.dump(out, open(os.path.join(MO, 'slide-summary.json'), 'w'), ensure_ascii=False, indent=1)
print('pass our rules', len(good), '/', len(ms))
for g in ('all', 'cover'):
    s = out['passOurRules'][g]; print('== pass', g, s['count'])
    for k in KEYS:
        if k in s: print('  ', k, {x: s[k][x] for x in ('p25', 'median', 'p75')})
