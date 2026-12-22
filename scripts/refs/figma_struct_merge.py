"""편집 화면에서 잰 Figma 구조 원자료(inpage-*.json)를 합쳐 요약 숫자 data/refs/figma-struct.json 을 다시 만든다 (12/22, AI 0).

  python3 scripts/refs/figma_struct_merge.py

원자료: workspace/figma/struct/inpage-1.json, inpage-2.json … (scripts/refs/figma_struct_inpage.js 결과, 원본 색 포함 → 커밋 안 함)
요약: 글 · 그림 · 색 값 없이 숫자만. 프레임 높이 대비 크기. 짧은 변 300px 미만 · 요소 3개 미만 · 글 없는 프레임은 뺀다.
"""
import glob, json, os, statistics as st
from collections import Counter

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
raw = {}
for p in sorted(glob.glob(f'{ROOT}/workspace/figma/struct/inpage-*.json')):
    raw.update(json.load(open(p)))  # 뒤 파일이 앞 파일을 덮음(같은 id를 다시 잰 경우)


def numbers(fr):
    els = fr['els']
    tx = [e for e in els if e['k'] == 'text' and e.get('s')]
    sizes = sorted({round(e['s'], 4) for e in tx}, reverse=True)
    steps = [a / b for a, b in zip(sizes, sizes[1:]) if b > 0]
    inside = [e for e in els if 0 <= e['x'] <= 1 and 0 <= e['y'] <= 1 and e['w'] < .98 and e['h'] < .98]
    margin = min([min(e['x'], e['y'], 1 - e['x'] - e['w'], 1 - e['y'] - e['h']) for e in inside], default=None)
    big = max(tx, key=lambda e: e['s']) if tx else None
    return dict(aspect=round(fr['w'] / fr['h'], 3), w=fr['w'], h=fr['h'], nText=len(tx), nImage=sum(e['k'] == 'image' for e in els),
                nShape=sum(e['k'] == 'shape' for e in els), title=round(sizes[0], 3) if sizes else None,
                body=round(st.median([e['s'] for e in tx]), 3) if tx else None, nSizes=len(sizes),
                step=round(st.median(steps), 3) if steps else None,
                imgShare=round(sum(min(e['w'], 1) * min(e['h'], 1) for e in els if e['k'] == 'image'), 3),
                margin=round(margin, 4) if margin is not None and margin >= 0 else None,
                fonts=sorted({e['f'] for e in tx if e.get('f')}), titleFont=big.get('f') if big else None, titleStyle=big.get('st') if big else None)


files, kinds = {}, {}
for id_, v in sorted(raw.items()):
    frs = [numbers(f) for f in v.get('frames', []) if min(f['w'], f['h']) >= 300 and len(f['els']) >= 3]
    frs = [f for f in frs if f['nText'] > 0]
    files[id_] = dict(name=v.get('name', ''), frames=frs)
    kinds.setdefault(id_.split('-')[0], []).extend(frs)

med = lambda xs: round(st.median(xs), 3) if xs else None
by = {}
for k, frs in kinds.items():
    tb = [f['title'] / f['body'] for f in frs if f['title'] and f['body']]
    by[k] = dict(files=sum(1 for i in files if i.startswith(k + '-')), frames=len(frs), aspect=med([f['aspect'] for f in frs]),
                 nText=med([f['nText'] for f in frs]), title=med([f['title'] for f in frs if f['title']]), body=med([f['body'] for f in frs if f['body']]),
                 titleToBody=med(tb), nSizes=med([f['nSizes'] for f in frs]), step=med([f['step'] for f in frs if f['step']]),
                 imgShare=med([f['imgShare'] for f in frs]), margin=med([f['margin'] for f in frs if f['margin'] is not None]),
                 topFonts=Counter(x for f in frs for x in f['fonts']).most_common(3))

out = f'{ROOT}/data/refs/figma-struct.json'
old = json.load(open(out)) if os.path.exists(out) else {}
json.dump(dict(note=old.get('note', 'Figma 커뮤니티 무료 파일 구조 숫자'), how='scripts/refs/figma_struct_inpage.js → scripts/refs/figma_struct_merge.py',
               byKind=by, files=files), open(out, 'w'), ensure_ascii=False, indent=1)
print(len(files), 'files', {k: (v['files'], v['frames']) for k, v in by.items()})
