"""글자 템플릿 반 레이어 문서의 글을 바꿔 다시 그리기 (12/19).
글 레이어의 gen(틀 코드 + 원래 글)을 써서, 효과(빛 · 입체 · 흘림)까지 새 글로 그린다.
  python3 scripts/layer/lettering_edit.py workspace/layer/lettering/t108/doc.json '{"T00":"한밤","T01":"정원"}' out.png
"""
import os, sys, json
from PIL import Image
sys.path.insert(0, os.path.dirname(__file__))
from lettering import draw
doc = json.load(open(sys.argv[1])); new = json.loads(sys.argv[2])
rep = {}
for l in doc['layers']:
    if l['type'] == 'text' and l['id'] in new: rep[l['gen']['key']] = new[l['id']]
img = draw(doc['source']['tpl'], rep)
Image.fromarray(img).save(sys.argv[3]); print('바꾼 글', rep)
