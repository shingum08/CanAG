"""Figma 원본 파일에서 구조 숫자 뽑기 (12/22, AI 0).

  python3 scripts/refs/figma_struct.py            # workspace/figma/pilot-keys.json 의 파일을 모두
  python3 scripts/refs/figma_struct.py menu-02    # 하나만

준비:
  1) 대표님 Figma 계정으로 커뮤니티 파일을 "Figma에서 열기"(내 초안으로 복사) → 주소창의 파일 키
     (https://www.figma.com/design/<파일키>/...)를 workspace/figma/pilot-keys.json 에 {"menu-02": "<파일키>", ...}로 적는다.
  2) Figma 개인 접근 토큰(읽기 전용: file_content:read)을 저장소 맨 위 keys.json 의 "figma" 에 넣는다(사진 열쇠와 같은 파일).
     토큰은 출력하지 않고, 커밋하지 않는다(CLAUDE.md · keys.json 규칙).
     커뮤니티 파일 번호로 바로 읽히는지는 확인 필요 — 안 되면 위 1)의 복사본 키를 쓴다.

무엇을 재나 (원본 글 · 그림 · 로고 · 색 값은 저장소에 넣지 않는다 → 숫자만):
  - 맨 위 프레임(한 장의 디자인)마다: 가로세로 비율, 요소 상자(비율 좌표), 종류(글 · 사진 · 도형)
  - 글: 프레임 높이 대비 글자 크기, 굵기, 글꼴 이름(글꼴은 자유 글꼴 대응표로 바꿀 때 씀), 정렬
  - 사진 면적 비율, 여백(바깥 상자까지 거리), 글자 크기 단계 수 · 단계 비율
  자세한 원자료(색 포함)는 workspace/figma/struct/<id>.json, 요약 숫자만 data/refs/figma-struct.json.
"""
import os, sys, json, time, urllib.request, urllib.error, statistics as st

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..'))
FD = os.path.join(ROOT, 'workspace/figma'); SD = os.path.join(FD, 'struct'); os.makedirs(SD, exist_ok=True)
API = 'https://api.figma.com/v1'


def token():
    k = json.load(open(os.path.join(ROOT, 'keys.json')))
    t = k.get('figma') or k.get('FIGMA_TOKEN')
    if not t: sys.exit('keys.json(저장소 맨 위)에 "figma" 토큰이 없습니다')
    return t


def get(path, tok, tries=8):
    """Figma가 너무 잦다고(429) 하면 Retry-After만큼(최대 5분) 쉬었다가 다시. 무료 계정은 파일 읽기 횟수가 적다."""
    for i in range(tries):
        try:
            req = urllib.request.Request(API + path, headers={'X-Figma-Token': tok})
            with urllib.request.urlopen(req, timeout=180) as r: return json.load(r)
        except urllib.error.HTTPError as e:
            if e.code in (403, 404): return {'_err': e.code}
            if e.code == 429 or e.code >= 500:
                wait = min(300, int(e.headers.get('Retry-After') or 0) or 30 * (i + 1))
                print(f'  {e.code} → {wait}초 쉼', flush=True); time.sleep(wait); continue
            raise
    return {'_err': 'retry'}


def walk(n, f, out):
    """프레임 f 안의 보이는 요소를 평평하게."""
    if n.get('visible') is False: return
    b = n.get('absoluteBoundingBox')
    if b and n is not f:
        fills = [x for x in n.get('fills', []) if x.get('visible', True)]
        kind = 'text' if n['type'] == 'TEXT' else 'image' if any(x.get('type') == 'IMAGE' for x in fills) else \
               'shape' if n['type'] in ('RECTANGLE', 'ELLIPSE', 'VECTOR', 'BOOLEAN_OPERATION', 'STAR', 'POLYGON', 'LINE') else None
        if kind:
            fb = f['absoluteBoundingBox']
            e = dict(kind=kind, x=(b['x'] - fb['x']) / fb['width'], y=(b['y'] - fb['y']) / fb['height'],
                     w=b['width'] / fb['width'], h=b['height'] / fb['height'])
            if kind == 'text':
                s = n.get('style', {})
                e.update(size=s.get('fontSize', 0) / fb['height'], weight=s.get('fontWeight'), font=s.get('fontFamily'),
                         align=s.get('textAlignHorizontal'), chars=len(n.get('characters', '')))
            sol = [x for x in fills if x.get('type') == 'SOLID']
            if sol: e['_rgb'] = [round(sol[0]['color'][c] * 255) for c in 'rgb']  # 원자료에만(저장소 요약에는 안 넣음)
            out.append(e)
    for c in n.get('children', []): walk(c, f, out)


def frame_numbers(els):
    tx = [e for e in els if e['kind'] == 'text' and e.get('size')]
    sizes = sorted({round(e['size'], 4) for e in tx}, reverse=True)
    steps = [a / b for a, b in zip(sizes, sizes[1:]) if b > 0]
    inside = [e for e in els if 0 <= e['x'] <= 1 and 0 <= e['y'] <= 1 and e['w'] < .98 and e['h'] < .98]
    margin = min([min(e['x'], e['y'], 1 - e['x'] - e['w'], 1 - e['y'] - e['h']) for e in inside], default=None)
    return dict(nText=len(tx), nImage=sum(e['kind'] == 'image' for e in els), nShape=sum(e['kind'] == 'shape' for e in els),
                titleSize=sizes[0] if sizes else None, bodySize=st.median([e['size'] for e in tx]) if tx else None,
                nSizes=len(sizes), stepRatio=st.median(steps) if steps else None,
                imgShare=round(sum(min(e['w'], 1) * min(e['h'], 1) for e in els if e['kind'] == 'image'), 3),
                margin=round(margin, 4) if margin is not None and margin >= 0 else None,
                fonts=sorted({e['font'] for e in tx if e.get('font')}))


def one(id_, key, tok):
    meta = get(f'/files/{key}?depth=3', tok)
    if '_err' in meta: return dict(id=id_, err=meta['_err'])
    frames = []
    for p in meta['document']['children']:          # 페이지
        for c in p.get('children', []):              # 맨 위 프레임, 섹션 안 프레임, 그룹으로 묶인 한 장
            if c['type'] == 'SECTION': frames += [g for g in c.get('children', []) if g['type'] in ('FRAME', 'COMPONENT', 'GROUP')]
            elif c['type'] in ('FRAME', 'COMPONENT', 'GROUP', 'COMPONENT_SET'): frames.append(c)
    frames = frames[:12]  # 한 파일에서 최대 12장
    if not frames: return dict(id=id_, err='no-frames')
    nodes = get(f'/files/{key}/nodes?ids=' + ','.join(f['id'] for f in frames), tok)
    if '_err' in nodes: return dict(id=id_, err=nodes['_err'])
    raw, summ = [], []
    for fid, v in nodes['nodes'].items():
        f = v['document']; fb = f.get('absoluteBoundingBox')
        if not fb or not fb['width'] or not fb['height']: continue
        els = []; walk(f, f, els)
        raw.append(dict(frame=fid, w=fb['width'], h=fb['height'], els=els))
        summ.append(dict(aspect=round(fb['width'] / fb['height'], 3), **frame_numbers(els),
                         boxes=[{k: round(e[k], 4) for k in ('x', 'y', 'w', 'h')} | {'kind': e['kind']} for e in els][:80]))
    json.dump(dict(id=id_, key=key, frames=raw), open(os.path.join(SD, id_ + '.json'), 'w'))
    return dict(id=id_, frames=summ)


def main():
    keys = json.load(open(os.path.join(FD, 'pilot-keys.json')))
    if len(sys.argv) > 1: keys = {k: keys[k] for k in sys.argv[1:]}
    tok = token()
    outp = os.path.join(ROOT, 'data/refs/figma-struct.json')
    res = json.load(open(outp)) if os.path.exists(outp) else {}
    for id_, key in keys.items():
        if id_ in res and 'frames' in res[id_] and len(sys.argv) == 1: continue  # 이미 한 것은 건너뜀
        r = one(id_, key, tok); res[id_] = r
        print(id_, r.get('err') or f"{len(r['frames'])}장", flush=True)
        json.dump(res, open(outp, 'w'), ensure_ascii=False, indent=1)  # 하나 끝날 때마다 저장
        time.sleep(20)  # 무료 계정 읽기 한도 — 천천히
    json.dump(res, open(outp, 'w'), ensure_ascii=False, indent=1)


if __name__ == '__main__':
    main()
