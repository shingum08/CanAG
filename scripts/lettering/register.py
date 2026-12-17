"""템플릿 창고 등록 도우미: python3 scripts/lettering/register.py <코드 파일> <승인 문구> 'id|이름|예시' ..."""
import json, sys, os
ROOT = os.path.join(os.path.dirname(__file__), '../..')
code, grade, items = sys.argv[1], sys.argv[2], sys.argv[3:]
p = os.path.join(ROOT, 'data/templates/lettering.json'); t = json.load(open(p))
q = os.path.join(ROOT, 'data/drafts/drafts.json'); d = json.load(open(q))
for it in items:
    id_, nm, ex = it.split('|')
    if not any(x['id'] == id_ for x in t['templates']):
        t['templates'].append({'id': id_, 'name': nm, 'grade': grade, 'code': code, 'examples': [ex]})
    if not any(x['id'] == ex for x in d['items']):
        d['items'].append({'id': ex, 'pin': 'b100-1217', 'grade': 'OK' if '대기' not in grade else '대기', 'approved': grade, 'img': f'workspace/lettering/{ex}.png', 'ratio': '3/4', 'stage': '100개 채우기(GPU 없이)'})
json.dump(t, open(p, 'w'), ensure_ascii=False, indent=1); json.dump(d, open(q, 'w'), ensure_ascii=False, indent=1)
print('템플릿', len(t['templates']))
