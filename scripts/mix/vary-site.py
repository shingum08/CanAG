"""vary2 시안 50장 → 좋아요 고르기 화면(workspace/vary2/site). 크게 보기에서 섞은 원본 셋(틀 · 글꼴 · 색)을 함께 보여 준다.
  python3 scripts/mix/vary-site.py
"""
import os, sys, json, shutil
import numpy as np
from PIL import Image
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..'))
sys.path.insert(0, os.path.join(ROOT, 'scripts/lettering'))
import vary2 as V
D = os.path.join(ROOT, 'workspace/vary2'); S = os.path.join(D, 'site')
shutil.rmtree(S, ignore_errors=True); os.makedirs(os.path.join(S, 'img')); os.makedirs(os.path.join(S, 'src'))
man = [x for x in json.load(open(os.path.join(D, 'manifest.json'))) if not x.get('rejected')]
NAMES = {}
for x in json.load(open(os.path.join(ROOT, 'data/templates/lettering.json')))['templates']:
    import re
    mm = re.match(r'(?:lt-)?(t\d+)-', x['id'])
    if mm: NAMES.setdefault(mm.group(1), x['name'])
done, data = set(), []
for m in man:
    vid = m['file'][:3]
    Image.open(os.path.join(D, 'png', m['file'])).convert('RGB').save(os.path.join(S, 'img', vid + '.jpg'), quality=86)
    src = []
    for role, t in (('틀', m['frame']), ('글꼴', m['font_from']), ('색', m['color_from'])):
        if not t or not t.startswith('t'): continue
        if t not in done:
            im = Image.fromarray(V.run_tpl(t, {}, 'pass')); im.thumbnail((360, 480)); im.save(os.path.join(S, 'src', t + '.jpg'), quality=80); done.add(t)
        src.append(dict(role=role, t=t, name=NAMES.get(t, '')))
    title = V.TOPICS[m['topic']]['t_ko']
    data.append(dict(id=vid, topic=m['topic'], title=title, src=src, color_mood=None if str(m['color_from']).startswith('t') else '분위기 카드 배색',
                     layout=m['layout'], diff=m['diff'], w=1200, h=1600))
json.dump(data, open(os.path.join(S, 'data.json'), 'w'), ensure_ascii=False)
html = open(os.path.join(ROOT, 'workspace/mix50/site/index.html'), encoding='utf8').read()
html = html.replace('<title>새 시안 50장 좋아요</title>', f'<title>섞은 시안 {len(data)}장 좋아요</title>')
html = html.replace('창고 부품(틀·분위기 카드·주제·사진)으로 새로 만든 템플릿 시안 50장을 보고', '핀 템플릿 세 개(틀·글꼴·색)를 주제에 맞춰 섞어 새로 그린 시안 50장을 보고')
html = html.replace('<h1>새 시안 50장<small>창고 부품(틀 16가지 × 분위기 카드 × 주제 × 사진)으로 새로 만든 것. 마음에 들면 좋아요.</small></h1>',
                    '<h1>섞은 시안 41장<small>틀은 B, 글꼴은 A, 색은 C — 같은 주제가 어울리는 틀끼리 다시 그림. 틀은 50장에서 한 번씩만. 사진을 누르면 섞은 원본도 보여요.</small></h1>')
html = html.replace("const LS='canag-mix50-1218'", "const LS='canag-vary2-1219'")
html = html.replace("${esc(it.fmt)} · 틀 ${esc(it.from)} · ${esc(it.mood)}", "${esc(it.topic)} · 틀 ${esc(it.src[0].t)} · 원본과 ${it.diff}% 다름")
html = html.replace('<p id="vs"></p>', '<p id="vs"></p><div id="srcs" style="display:flex;gap:8px"></div>')
html = html.replace("$('#vs').textContent=it.topic+' · '+it.fmt+' · 틀 '+it.from+' · 분위기 '+it.mood;",
  "$('#vs').textContent=it.topic+' · 판 '+it.layout+' · 원본과 '+it.diff+'% 다름'+(it.color_mood?' · 색: '+it.color_mood:'');"
  "$('#srcs').innerHTML=it.src.map(s=>`<figure style=\"margin:0;flex:1\"><img src=\"src/${s.t}.jpg\" alt=\"${esc(s.role)} 원본 ${s.t}\" style=\"width:100%;display:block\"><figcaption style=\"font-size:12px;color:#bbb\">${esc(s.role)} · ${s.t}<br>${esc(s.name)}</figcaption></figure>`).join('');")
html = html.replace('<div class="count"><div class="l"><b id="cL">0</b>좋아요</div><div><b id="cN">50</b>전체</div></div>', f'<div class="count"><div class="l"><b id="cL">0</b>좋아요</div><div><b id="cN">{len(data)}</b>전체</div></div>')
open(os.path.join(S, 'index.html'), 'w', encoding='utf8').write(html)
print('site', len(data), 'src', len(done))
