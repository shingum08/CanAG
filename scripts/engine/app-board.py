"""시안 모아 보기: python3 scripts/engine/app-board.py <결과 폴더> [--imgs kit폴더] → board.html
포스터 · 엠블럼은 그림으로(누르면 크게), 앱 화면은 실제로 눌러 볼 수 있게(PC · 휴대폰)."""
import json, sys, os
from PIL import Image
O = sys.argv[1]; K = sys.argv[2] if len(sys.argv) > 2 else None
N = [('c21', '비단 물결', '가운데 유리판 하나로'), ('c20', '세로 막대', '코드를 큰 격자로'), ('c17', '색인표 폴더', '카테고리를 폴더 색인표로'), ('c24', '소리 기둥', '곡의 구간이 소리 기둥'), ('c13', '픽셀 게임', '게임 화면과 대화창'), ('c09', '한밤의 판', '둥근 판 둘레에 코드')]
D = dict(app=[dict(id=a, name=b, note=c) for a, b, c in N], poster=[], emblem=[])
if K:
    M = json.load(open(f'{K}/meta.json')); M += [dict(id='p7', name='꼬인 글자 띠 (AG 혼자)', set='', kind='포스터')] if os.path.exists(f'{K}/p7.png') else []
    for m in M:
        Image.open(f"{K}/{m['id']}.png").convert('RGB').save(f"{O}/{m['id']}.jpg", quality=90); D['poster' if m['kind'] == '포스터' else 'emblem'].append(dict(id=m['id'], name=m['name']))
J = json.dumps(D, ensure_ascii=False).replace('</', '<\\/')
open(f'{O}/board.html', 'w', encoding='utf8').write(open(os.path.join(os.path.dirname(__file__), 'app-board.tpl.html'), encoding='utf8').read().replace('__DATA__', J))
