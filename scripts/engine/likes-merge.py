"""고르기 화면(artifact db 'likes')에서 받은 등급을 data/engine/likes.jsonl로 옮긴다(12/19).
  1) Claude: db_list(slug=PICKER, collection='likes', as_file=true) → 파일
  2) python3 scripts/engine/likes-merge.py <그 파일>
같은 id는 새 것으로 바꾼다. 각 줄 = {id, grade, note, run, kind, variant, template, palette, brief, at}.
runs.jsonl과는 run + template + palette로 잇는다 — 엔진 학습(틀 · 배색 고르기 점수)의 정답 자료.
"""
import os, sys, json
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..'))
OUT = os.path.join(ROOT, 'data/engine/likes.jsonl')
cur = {}
if os.path.exists(OUT):
    for l in open(OUT, encoding='utf8'):
        if l.strip(): r = json.loads(l); cur[r['id']] = r
n = 0
for l in open(sys.argv[1], encoding='utf8'):
    l = l.strip()
    if not l.startswith('{'): continue
    d = json.loads(l)
    if 'data' not in d or 'id' not in d: continue
    r = {'id': d['id'], **d['data']}
    if r.get('grade') or r.get('note'): cur[r['id']] = r; n += 1
    else: cur.pop(r['id'], None)
with open(OUT, 'w', encoding='utf8') as f:
    for r in sorted(cur.values(), key=lambda r: r['id']): f.write(json.dumps(r, ensure_ascii=False) + '\n')
from collections import Counter
print(n, '건 반영 · 전체', len(cur), dict(Counter(r.get('grade') for r in cur.values())))
