"""학교 PC에서 받은 주제 사진(<스테이징 폴더>/tpNNN-shot_00001_.png)을 workspace/comfy/topic/<id>.png로 옮기고 검수한다(12/19).
  python3 scripts/comfy/topic_ingest.py /mnt/user-data/uploads/canag-gen/topic
검수: RapidOCR로 가짜 상표 · 글씨를 찾는다(규칙: 사진에 글자 · 로고 금지). tesseract는 가짜 글씨를 거의 못 잡았다(12/19 시험).
한계: 한글처럼 생긴 가짜 글씨(시장 간판)는 둘 다 못 잡는다 → 주문에서 간판을 빼고, 고르기 화면에서 사람이 거른다.
결과 표: data/comfy/topic-photos-qa.json {id: {ok, words}} — 엔진은 ok인 사진만 쓴다.
"""
import os, sys, re, glob, json, shutil
from PIL import Image
from rapidocr_onnxruntime import RapidOCR   # pip install rapidocr_onnxruntime
OCR = RapidOCR()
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
    # RapidOCR(Apache-2.0, 로컬 · AI 호출 없음): 영문 · 숫자 가짜 글씨를 잘 잡는다. 3자 이상 · 확신 0.6 이상 · 글자 높이가 그림의 1.8% 이상이면 걸림(아주 작은 글씨는 봐줌)
    r, _ = OCR(out); H = Image.open(out).size[1]; words = []
    for b, t, sc in r or []:
        h = (max(p[1] for p in b) - min(p[1] for p in b)) / H
        if float(sc) >= .6 and len(re.sub(r'[^0-9A-Za-z]', '', t)) >= 3 and h >= .018: words.append(t)
    qa[iid] = {'ok': not words, 'words': words[:5]}; new += 1
json.dump(qa, open(QA, 'w'), ensure_ascii=False, indent=0, sort_keys=True)
bad = [k for k, v in qa.items() if not v['ok']]
print(f'새로 {new}장 · 전체 {len(qa)}장 · 글자 걸림 {len(bad)}: {bad[:10]}')
