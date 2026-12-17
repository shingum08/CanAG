"""가변 글꼴(굵기 축 하나)에서 필요한 굵기만 고정 글꼴 파일로 뽑는다(그림 코드가 파일 이름으로 굵기를 고르게).
python3 scripts/fonts/instances.py   (assets/fonts, 커밋 안 함)"""
import os
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
D = os.path.join(os.path.dirname(__file__), '../../assets/fonts')
WANT = {'PlayfairDisplay': [400, 700, 900], 'Montserrat': [400, 600, 800, 900], 'Oswald': [500, 700], 'Raleway': [300, 600, 800],
        'Lora': [400, 700], 'JosefinSans': [300, 700], 'SpaceGrotesk': [400, 700], 'Orbitron': [500, 900], 'CormorantGaramond': [500, 700],
        'Nunito': [400, 800, 900], 'DancingScript': [700], 'SourceSans3': [400, 700], 'Hahmlet': [400, 800], 'Syne': [700, 800],
        'Unbounded': [400, 800, 900], 'NotoSerifKR': [400, 900], 'NotoSansKR': [300, 500, 900], 'Caveat': [700]}
for fam, ws in WANT.items():
    src = os.path.join(D, fam + '_wght_.ttf')
    if not os.path.exists(src): print('없음', src); continue
    for w in ws:
        out = os.path.join(D, f'{fam}-W{w}.ttf')
        if os.path.exists(out): continue
        f = instantiateVariableFont(TTFont(src), {'wght': w}); f.save(out); print('만듦', os.path.basename(out))
