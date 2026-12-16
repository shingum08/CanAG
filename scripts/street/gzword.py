"""GROUND//ZERO에서 배운 구조로 새 단어 두 개를 쓴다(12/16, 원본에 없는 단어 시험).
- 글자 모양: brushtitle.py HAND의 *_gz 붓 획(우리가 정한 획, 원본 픽셀 아님)
- 배치: data/street/gz-layout.json(핀2에서 잰 숫자: 첫 글자 크기, 가운데 선 기울기, 겹침, 앞뒤 순서)
- 칠: mappedtitle.py(핀2 방식: 크림/주황, 얇은 검정 선, 글자끼리 그림자, 빨간 입체)
예: python3 scripts/street/gzword.py VERY GOOD workspace/street/gz/verygood
"""
import json, os, subprocess, sys
import numpy as np, cv2
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..'))
w1, w2, out = sys.argv[1], sys.argv[2], sys.argv[3]; os.makedirs(os.path.dirname(out) or '.', exist_ok=True)
L = json.load(open(os.path.join(ROOT, 'data/street/gz-layout.json'))); W, H = L['W'], L['H']
tmp = out + '-glyphs'; os.makedirs(tmp, exist_ok=True)
src = open(os.path.join(ROOT, 'scripts/street/brushtitle.py'), encoding='utf-8').read(); a0 = src.index('HAND = {'); b0 = src.index('\n}', a0)
HAND = eval(src[a0 + 7:b0 + 2])

def glyph(ch):
    key = ch + '_gz' if ch + '_gz' in HAND else ch
    f = os.path.join(tmp, key + '.png')
    if not os.path.exists(f):
        subprocess.run(['python3', os.path.join(ROOT, 'scripts/street/brushtitle.py'), '--text', ch, '--glyph', key, '--flat', '--width', '600',
                        '--fill', '#ffffff', '--ink', '#000000', '--weight', '.26', '--jitter', '0', '--out', f], check=True, capture_output=True)
    im = cv2.imread(f, cv2.IMREAD_UNCHANGED); g = ((im[..., 3] > 100) & (im[..., :3].min(2) > 150)).astype(np.uint8) * 255  # 흰 채움만(검정 테두리·구멍 빼고)
    g = cv2.morphologyEx(g, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8)); ys, xs = np.nonzero(g)
    return g[ys.min():ys.max() + 1, xs.min():xs.max() + 1]

masks, order, style = {}, [], {}
for wi, (word, spec) in enumerate(zip((w1, w2), L['words'])):
    gs = [glyph(c) for c in word]; n = len(word)
    hs = [spec['heights_first'][i] if i < len(spec['heights_first']) else (spec['heights_last'] if i == n - 1 else spec['heights_rest']) for i in range(n)]
    ws = [g.shape[1] / g.shape[0] * h * L.get('condense', 1) for g, h in zip(gs, hs)]  # 단위 높이 1 기준 폭(길쭉하게)
    xs_, x = [], 0.0
    for i, wv in enumerate(ws):
        if i: x -= L['overlap'] * min(wv, ws[i - 1])
        xs_.append(x); x += wv
    k = (spec['span'][1] - spec['span'][0]) / x  # 단어 폭을 원본 칸에 맞춤
    k = min(k, H * .8 / max(hs))  # 가장 큰 글자가 제목 칸 높이를 넘지 않게
    x0 = spec['span'][0] + ((spec['span'][1] - spec['span'][0]) - x * k) / 2
    for i, (g, h) in enumerate(zip(gs, hs)):
        hh = int(h * k); ww = int(ws[i] * k); cx = x0 + (xs_[i] + ws[i] / 2) * k
        t = (cx - spec['span'][0]) / (spec['span'][1] - spec['span'][0]); cy = spec['cy'][0] + (spec['cy'][1] - spec['cy'][0]) * t
        m = np.zeros((H, W), np.uint8); r = cv2.resize(g, (max(2, ww), max(2, hh)), interpolation=cv2.INTER_AREA)
        y0, xa = int(cy - hh / 2), int(cx - ww / 2); ya, yb = max(0, y0), min(H, y0 + hh); xb0, xb1 = max(0, xa), min(W, xa + ww)
        m[ya:yb, xb0:xb1] = r[ya - y0:yb - y0, xb0 - xa:xb1 - xa]
        name = f'w{wi}_{i}'; masks[name] = m; style[name] = spec['style']
    order += [f'w{wi}_{i}' for i in reversed(range(n))]  # 오른쪽 글자부터 뒤에, 첫 글자가 맨 앞
# 장식: // 사선 두 개, 밑줄 붓 막대(맨 뒤에 깔림)
deco = []
if 'swoosh' in L:
    sw = L['swoosh']; m = np.zeros((H, W), np.uint8); P0 = np.array(sw['pts'], np.float32); W0 = np.array(sw['w'], np.float32)
    t = np.linspace(0, 1, 80); tt = np.linspace(0, 1, len(P0))  # 부드럽게: 점 사이를 촘촘히
    P = np.stack([np.interp(t, tt, P0[:, 0]), np.interp(t, tt, P0[:, 1])], 1); ws_ = np.interp(t, tt, W0)
    up = [p + np.array([0, -w / 2]) for p, w in zip(P, ws_)]; dn = [p + np.array([0, w / 2]) for p, w in zip(P, ws_)]
    cv2.fillPoly(m, [np.array(up + dn[::-1], np.int32)], 255, cv2.LINE_AA); masks['sw'] = m; style['sw'] = sw['style']; deco.append('sw')
if 'slashes' in L:
    sl = L['slashes']
    for j, x in enumerate(sl['x']):
        m = np.zeros((H, W), np.uint8); P = np.array([[x + sl['lean'], sl['top']], [x + sl['lean'] + sl['w'], sl['top']], [x + sl['w'], sl['bottom']], [x, sl['bottom']]], np.int32)
        cv2.fillPoly(m, [P], 255, cv2.LINE_AA); masks[f's{j}'] = m; style[f's{j}'] = sl['style']; deco.append(f's{j}')
order = deco + order
# 앞 글자가 가린 부분은 뒤 글자에서 지움(맵핑 마스크는 보이는 부분만)
front = np.zeros((H, W), np.uint8)
for nm in reversed(order):
    masks[nm] = np.where(front > 0, 0, masks[nm]).astype(np.uint8); front = np.maximum(front, cv2.dilate(masks[nm] if False else front, np.ones((1, 1), np.uint8)) | masks[nm])
np.savez_compressed(out + '.npz', **masks)
S = json.load(open(os.path.join(ROOT, 'workspace/street/study/pin2/spec.json'))) if os.path.exists(os.path.join(ROOT, 'workspace/street/study/pin2/spec.json')) else {}
spec = {'W': W, 'H': H, 'order': order, 'style': style, 'styles': S.get('styles'), 'depth': S.get('depth', [-7, 21]), 'widths': S.get('widths', [2, 3, 3]),
        'side': S.get('side'), 'geo': {k: v for k, v in (S.get('geo') or {}).items() if k != 'per'}, 'finish': S.get('finish')}
json.dump(spec, open(out + '.spec.json', 'w'))
subprocess.run(['python3', os.path.join(ROOT, 'scripts/street/mappedtitle.py'), '--masks', out + '.npz', '--spec', out + '.spec.json', '--out', out + '.png'], check=True)
print('ok', out + '.png')
