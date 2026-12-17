"""무작위 100장 판정 정리(12/17). 고르기 화면(artifact 68af4a1d…)의 picks를 받아
  좋음 → 시안 창고(data/drafts/drafts.json + workspace/remix/good/)
  수정필요 → 수정 대기(data/remix/fix-queue.json + workspace/remix/fix/)
  별로 → workspace/remix/png에서 지움(목록은 data/remix/run-1217-r1.json에 판정으로 남김)
  python3 scripts/lettering/remix_sort.py picks.json   # picks.json: [{id:'r001', v:'good'|'fix'|'bad', memo}]"""
import json, os, sys, shutil
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..'))
R = os.path.join(ROOT, 'workspace/remix')
picks = {p['id']: p for p in json.load(open(sys.argv[1]))}
runp = os.path.join(ROOT, 'data/remix/run-1217-r1.json'); run = json.load(open(runp))
dp = os.path.join(ROOT, 'data/drafts/drafts.json'); drafts = json.load(open(dp))
fq = os.path.join(ROOT, 'data/remix/fix-queue.json'); fix = json.load(open(fq)) if os.path.exists(fq) else {'_설명': '운영자가 "수정 필요"로 고른 무작위 시안. 그림은 workspace/remix/fix', 'items': []}
for d in ('good', 'fix'): os.makedirs(os.path.join(R, d), exist_ok=True)
n = {'good': 0, 'fix': 0, 'bad': 0}; moved = []
for m in run:
    pid = f"r{m['no']:03d}"; p = picks.get(pid)
    if not p: continue
    v = p['v']; src = os.path.join(R, 'png', m['file']); m['판정'] = {'good': '좋음', 'fix': '수정필요', 'bad': '별로'}[v]
    if v == 'good':
        dst = os.path.join(R, 'good', m['file'])
        if os.path.exists(src): shutil.move(src, dst)
        if not any(x['id'] == pid + '-' + m['tpl'] for x in drafts['items']):
            drafts['items'].append({'id': pid + '-' + m['tpl'], 'pin': 'remix-1217', 'grade': 'OK', 'approved': '2026-12-17 운영자 좋음(무작위 100장)',
                                    'img': 'workspace/remix/good/' + m['file'], 'ratio': '3/4', 'stage': '틀×주제 무작위(remix.py)', 'tpl': m['tpl'], 'topic': m['topic'], 'hue': m['hue'], 'font': m['font']})
    elif v == 'fix':
        dst = os.path.join(R, 'fix', m['file'])
        if os.path.exists(src): shutil.move(src, dst)
        fix['items'] = [x for x in fix['items'] if x['id'] != pid] + [{'id': pid, 'file': m['file'], 'tpl': m['tpl'], 'topic': m['topic'], 'memo': p.get('memo', ''), 'hue': m['hue'], 'font': m['font']}]
    else:
        if os.path.exists(src): os.remove(src)
    n[v] += 1; moved.append((v, m['file']))
json.dump(run, open(runp, 'w'), ensure_ascii=False, indent=0)
json.dump(drafts, open(dp, 'w'), ensure_ascii=False, indent=1)
json.dump(fix, open(fq, 'w'), ensure_ascii=False, indent=1)
json.dump(moved, open(os.path.join(R, 'moved.json'), 'w'), ensure_ascii=False)
print('좋음', n['good'], '수정필요', n['fix'], '별로', n['bad'], '안 고름', len(run) - sum(n.values()))
