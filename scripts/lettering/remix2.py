"""틀 그대로 새 주제 2차(12/18 밤). remix.py(T39~T103)를 고치지 않고 모듈 목록만 바꿔 T6~T26 변형 + T104~T230까지 넓힌다.
사진이 특정 주제에 묶인 틀(GPU 재료 사진 · photo 호출)은 주제와 다른 사진이 될 수 있어 뺀다.
  python3 scripts/lettering/remix2.py record
  python3 scripts/lettering/remix2.py run --n 25 --seed r1218
"""
import os, sys, importlib
sys.path.insert(0, os.path.dirname(__file__))
import remix
remix.OUTD = os.path.join(remix.ROOT, 'workspace/remix2'); os.makedirs(os.path.join(remix.OUTD, 'png'), exist_ok=True)
remix.MODS = [importlib.import_module(m) for m in ['var1217', 'b104', 'b112', 'b114', 'b115', 'b123', 'b127', 'b137', 'b145', 'b157', 'b169', 'b175', 'b185', 'b195', 'b206', 'b217']]
remix.SKIP = set()
import re
def _jobs():
    # T104 이후 틀은 JOBS에 언어별(t157ko · t157en)로 들어 있다 → 한국어 판만 쓴다(주제 문구가 한글 위주)
    J = {}
    for m in remix.MODS:
        jb = getattr(m, 'JOBS', None)
        if jb:
            for k, v in jb.items():
                mm = re.fullmatch(r'(t\d+)ko', k)
                if mm: J[mm.group(1)] = v
        else:
            for k, v in vars(m).items():
                if re.fullmatch(r't\d+', k) and callable(v):
                    try: v.__code__.co_argcount == 0 and J.setdefault(k, v)
                    except AttributeError: pass
    return dict(sorted(J.items(), key=lambda x: int(x[0][1:])))
remix.jobs = _jobs
if __name__ == '__main__':
    a = sys.argv[1:]
    if a[0] == 'record':
        R = remix.record(); ok = [k for k, v in R.items() if v]
        print('기록', len(R), '글자 있음', len(ok))
    elif a[0] == 'run':
        import json
        kv = dict(zip(a[1::2], a[2::2]))
        # 사진 틀은 records에서 비워 무작위에서 뺀다
        R = json.load(open(os.path.join(remix.OUTD, 'records.json'))); P = set(json.load(open(os.path.join(remix.OUTD, 'photo_tpl.json'))))
        json.dump({k: ([] if k in P else v) for k, v in R.items()}, open(os.path.join(remix.OUTD, 'records.json'), 'w'), ensure_ascii=False)
        remix.run(int(kv.get('--n', 25)), kv.get('--seed', 'r1218'))
