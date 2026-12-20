"""레이어 문서를 숫자 규칙(data/rules/rules.json)에 비춰 본다(12/20, AI 0).
  python3 scripts/rules/check_taste.py <doc.json> [...]   → 줄마다 {"file", "warn": [...], "score"}
경고만 낸다(탈락시키지 않음). 탈락 기준으로 쓰려면 먼저 대표님 등급과 맞춰 본다(글자 먹힘 검수처럼).
score = 100 − 경고 × 10.
"""
import os, sys, json
sys.path.insert(0, os.path.dirname(__file__))
import importlib.util
spec = importlib.util.spec_from_file_location('mt', os.path.join(os.path.dirname(__file__), 'measure_taste.py'))
src = open(spec.origin, encoding='utf8').read().split('def summary')[0]   # measure()만 쓴다(재기 전체는 돌리지 않음)
ns = {'__file__': spec.origin}; exec(src, ns); measure = ns['measure']

def check(d, kind='slide'):
    m = measure(d)
    if not m: return ['글 상자가 2개 미만 — 검사 안 함']
    w = []
    blo = 0.018 if kind == 'slide' else 0.012   # 리플릿처럼 정보가 많은 한 장은 본문이 작다(스윙 리플릿 1.5%, '바로 사용')
    if m['bodyPctH'] and not (blo <= m['bodyPctH'] <= 0.035): w.append(f"본문 크기 판 높이의 {m['bodyPctH']*100:.1f}% (권장 2.2~3.0%)")
    lo, hi = (2.2, 6.5) if kind == 'slide' else (3.0, 9.0)
    if m['titleRatio'] and not (lo <= m['titleRatio'] <= hi): w.append(f"제목이 본문의 {m['titleRatio']:.1f}배 (권장 {lo}~{hi}배)")
    # 크기 단계: 발표 자료는 6 이하(PT 534장), 포스터 · 리플릿은 '바로 사용' 스윙 시안이 9~10단계라 10 이하
    mx = 6 if kind == 'slide' else 10
    if m['nSizes'] > mx: w.append(f"글자 크기 {m['nSizes']}단계 (권장 {mx} 이하)")
    # 여백은 '글'만 본다 — 선 · 장식 도형이 가장자리에 닿는 건 흔하다(PT 534장 중 31%가 도형 포함 시 2% 미만)
    W, H = d['canvas']['w'], d['canvas']['h']; S = min(W, H); tm = []
    for l in d['layers']:
        if l.get('type') == 'text' and 'cx' in l and str(l.get('text', '')).strip() and l.get('w', 0) < W * 0.95:
            tm.append(min(l['cx'] - l['w'] / 2, l['cy'] - l['h'] / 2, W - l['cx'] - l['w'] / 2, H - l['cy'] - l['h'] / 2) / S)
    tm = [x for x in tm if x >= 0]
    if tm and min(tm) < 0.02: w.append(f"글이 가장자리에서 짧은 변의 {min(tm)*100:.1f}%만 떨어짐 (2% 미만 경고)")
    if m['lineChars'] and m['lineChars'] > 60: w.append(f"본문 한 줄 약 {m['lineChars']:.0f}자 (권장 60자 이하)")
    if m['alignLines'] > 11: w.append(f"정렬선 {m['alignLines']}개 (권장 11 이하)")
    return w

if __name__ == '__main__':
    for f in sys.argv[1:]:
        d = json.load(open(f)); k = 'slide' if d['canvas']['w'] > d['canvas']['h'] else 'poster'
        w = check(d, k); print(json.dumps({'file': f, 'kind': k, 'warn': w, 'score': max(0, 100 - 10 * len(w))}, ensure_ascii=False))
