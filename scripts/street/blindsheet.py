"""블라인드 테스트 시트: 후보 그림들을 같은 크기·같은 저장 품질로 맞추고 순서를 섞어 A, B, C …로만 보여 준다.
어느 글자가 어느 방법인지는 key.json(workspace, 운영자에게 보여 주지 않음)에만 적는다.
예: python3 scripts/street/blindsheet.py --out workspace/blind --seed 7 base=13.png opt1=a.png opt2=b.png opt3=c.png
"""
import argparse, json, os, random
from PIL import Image, ImageDraw, ImageFont

ap = argparse.ArgumentParser(); ap.add_argument('items', nargs='+'); ap.add_argument('--out', required=True); ap.add_argument('--seed', type=int, default=7)
ap.add_argument('--font', default='assets/fonts/BlackHanSans-Regular.ttf')
a = ap.parse_args(); os.makedirs(a.out, exist_ok=True)
items = [it.split('=', 1) for it in a.items]
orig = list(items); rr = random.Random(a.seed)
for _ in range(20):  # 섞었는데 원래 순서 그대로면 다시 섞음(12/15 첫 시험에서 그대로 나옴)
    rr.shuffle(items)
    if [x[0] for x in items] != [x[0] for x in orig]: break
labels = [chr(65 + i) for i in range(len(items))]
W, H = 1080, 1620
key = {}; ims = []
for lab, (name, p) in zip(labels, items):
    im = Image.open(p).convert('RGB').resize((W, H), Image.LANCZOS)
    im.save(os.path.join(a.out, f'blind-{lab}.jpg'), quality=90)
    key[lab] = {'방법': name, '파일': p}; ims.append(im)
json.dump(key, open(os.path.join(a.out, 'key.json'), 'w'), ensure_ascii=False, indent=1)
th = 540; gap = 16; tw = int(W * th / H)
try: f = ImageFont.truetype(a.font, 64)
except Exception: f = ImageFont.load_default()
sheet = Image.new('RGB', (len(ims) * (tw + gap) + gap, th + 100), 'white'); d = ImageDraw.Draw(sheet)
for i, (lab, im) in enumerate(zip(labels, ims)):
    x = gap + i * (tw + gap); sheet.paste(im.resize((tw, th), Image.LANCZOS), (x, 90))
    d.text((x + tw // 2 - 20, 10), lab, fill='black', font=f)
sheet.save(os.path.join(a.out, 'blind-sheet.jpg'), quality=90)
print('시트:', os.path.join(a.out, 'blind-sheet.jpg'), '| 순서는 key.json에만')
