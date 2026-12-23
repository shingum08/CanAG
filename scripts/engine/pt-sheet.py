"""엔진이 만든 PT 덱을 한 장씩 모아 본다: python3 scripts/engine/pt-sheet.py pt-nurse → workspace/engine/pt/<이름>/<세트>.jpg"""
import sys, glob, os
from PIL import Image
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
for n in sys.argv[1:]:
    base = n if os.path.isdir(n) else f'{R}/workspace/engine/pt/{n}'
    for d in sorted(glob.glob(f'{base}/c*/')):
        fs = sorted(glob.glob(d + '*.png')); W, H, c = 640, 360, 3
        if not fs: continue
        S = Image.new('RGB', (W * c + 10 * (c - 1), (H + 10) * ((len(fs) + c - 1) // c) - 10), '#999')
        for i, f in enumerate(fs): S.paste(Image.open(f).convert('RGB').resize((W, H), Image.LANCZOS), ((i % c) * (W + 10), (i // c) * (H + 10)))
        S.save(d.rstrip('/') + '.jpg', quality=86); print(d.rstrip('/') + '.jpg', len(fs))
