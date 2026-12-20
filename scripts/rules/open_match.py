"""찍은 화면과 데이터의 정답 PNG가 같은 장인지 확인(12/20). 64×36으로 줄여 평균 차이(0~255)."""
import json, sys, os, cv2, numpy as np
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..'))
DS = os.path.join(ROOT, 'workspace/open-data/slidehtml100')
def small(p):
    im = cv2.imread(p); return None if im is None else cv2.resize(im, (64, 36), interpolation=cv2.INTER_AREA).astype(np.int16)
rows = [json.loads(l) for l in open(os.path.join(ROOT, 'workspace/open-data/measure/slidehtml.jsonl'))]
out = []
for r in rows:
    if r.get('error'): continue
    a, b = small(os.path.join(ROOT, r['shot'])), small(os.path.join(DS, r['ref']))
    r['diff'] = None if a is None or b is None else float(np.abs(a - b).mean())
    out.append(r)
d = [r['diff'] for r in out if r['diff'] is not None]
ok = [x for x in d if x < 12]
print('slides', len(out), 'matched(<12)', len(ok), 'median diff', round(float(np.median(d)), 1))
if '-v' in sys.argv:
    for r in out: print(r['tpl'], r['k'], round(r['diff'], 1))
with open(os.path.join(ROOT, 'workspace/open-data/measure/slidehtml.jsonl'), 'w') as f:
    for r in rows: f.write(json.dumps(r) + '\n')
