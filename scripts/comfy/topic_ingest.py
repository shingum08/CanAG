"""학교 PC에서 받은 주제 사진(<스테이징 폴더>/tpNNN-shot_00001_.png)을 workspace/comfy/topic/<id>.png로 옮기고 검수한다(12/19).
  python3 scripts/comfy/topic_ingest.py /mnt/user-data/uploads/canag-gen/topic
검수: tesseract로 대문자 4자 이상 낱말(또는 확신 70 이상 낱말)이 읽히면 'text' — 가짜 상표 · 글씨(규칙: 사진에 글자 · 로고 금지).
결과 표: data/comfy/topic-photos-qa.json {id: {ok, words}} — 엔진은 ok인 사진만 쓴다.
"""
import os, sys, re, glob, json, shutil, subprocess
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..'))
SRC = sys.argv[1]; DST = os.path.join(ROOT, 'workspace/comfy/topic'); os.makedirs(DST, exist_ok=True)
QA = os.path.join(ROOT, 'data/comfy/topic-photos-qa.json')
qa = json.load(open(QA)) if os.path.exists(QA) else {}
new = 0
for f in sorted(glob.glob(os.path.join(SRC, 'tp*_*.png'))):
    iid = re.match(r'(tp\d+-\w+?)_\d+_?\.png', os.path.basename(f)).group(1)
    out = os.path.join(DST, iid + '.png')
    if iid in qa and os.path.exists(out): continue
    shutil.copyfile(f, out)
    tsv = subprocess.run(['tesseract', out, '-', '--psm', '11', 'tsv'], capture_output=True, text=True).stdout.splitlines()[1:]
    words = []
    for l in tsv:
        c = l.split('\t')
        if len(c) != 12: continue
        w = re.sub(r'[^A-Za-z]', '', c[11])
        # 가짜 상표는 대문자 낱말로 읽힌다(SMNNIE) — 확신 수치는 낮게 나와서 모양으로 거른다. 질감 잡음은 소문자 조각
        if (len(w) >= 4 and w.isupper()) or (len(w) >= 4 and float(c[10]) >= 70): words.append(w)
    qa[iid] = {'ok': not words, 'words': words[:5]}; new += 1
json.dump(qa, open(QA, 'w'), ensure_ascii=False, indent=0, sort_keys=True)
bad = [k for k, v in qa.items() if not v['ok']]
print(f'새로 {new}장 · 전체 {len(qa)}장 · 글자 걸림 {len(bad)}: {bad[:10]}')
