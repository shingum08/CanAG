"""글자 템플릿(반 레이어 문서 249개) → 엔진 템플릿 카드(12/19). 모델 호출 0.
카드: 형식(poster, 1200×1600), 어울리는 주제(data/mix/tpl_fits.json — 틀 이름 · 원래 글로 정한 것), 제목 언어,
글 자리(제목 · 부제 · 정보 · 낱말은 그릴 때 remix.assign이 크기 순서로 나눔), 사진이 묶인 틀인지.
  python3 scripts/engine/tag-lettering.py  → data/engine/cards-lettering.json
"""
import os, re, json, glob
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..'))
FITS = {k: v for k, v in json.load(open(os.path.join(ROOT, 'data/mix/tpl_fits.json'))).items() if not k.startswith('_')}
PHOTO = set(json.load(open(os.path.join(ROOT, 'workspace/remix2/photo_tpl.json')))) if os.path.exists(os.path.join(ROOT, 'workspace/remix2/photo_tpl.json')) else set()
HANGUL = re.compile('[\uac00-\ud7a3]')
base = lambda t: re.sub(r'(ko|en|v|a|b)$', '', t)
cards, skipped = [], {'no-fits': [], 'photo': []}
# 틀 이름의 꾸밈 낱말 → 분위기 카테고리(시대 · 장르). 주제는 맞아도 시대가 다른 틀(스윙에 크롬 글자)을 뒤로 미는 데 쓴다.
STYLE = {
    'y2k': ['크롬', '액체', '홀로', '버블', '젤리', '캔디', '풍선', '부푼', '반짝이'],
    'neon': ['네온', '글로우', '빛 소용돌이', '빛나는'],
    'graffiti': ['낙서', '스프레이', '그래피티', '벽화', '드립'],
    'hiphop': ['어반', '스트릿', '스티커'],
    'classic': ['옛', '바랜', '간판', '빈티지', '세리프', '고전', '금박', '레터프레스', '도장', '활판', '붓'],
    'acid': ['애시드', '녹는', '왜곡', '물결 왜곡'],
    'vapor': ['노을', '몽환', '시티팝'],
    'pixel': ['픽셀', '도트', '8비트'],
    'brutal': ['잘라', '어긋', '날것', '격자', '찢'],
    'cyberpunk': ['글리치', '사이버', '미래', '회로'],
}
def styles(name):
    return sorted({k for k, ws in STYLE.items() if any(w in (name or '') for w in ws)})
# 용도(use): 틀 이름으로 정한다. 포스터 의뢰(날짜 · 장소가 있는 행사)는 event만, 메뉴 의뢰는 menu만 쓴다(12/19: 견본표 · 메뉴판이 카페 오픈 포스터로 나온 사고)
USE = [('menu', ['메뉴', '가격표', '칠판']), ('specimen', ['견본', '글꼴', '굵기', '가이드', '글자표', '소개 카드']), ('calendar', ['달력', '계획표', '일정표', '체크리스트']),
       ('info', ['인포그래픽', '결산', '성분표', '안내판', '9칸', '지도']), ('certificate', ['수료증', '명함']), ('quote', ['인용', '문구 카드', '명언']), ('feed', ['피드', '9칸 문구', '목업', '굿즈'])]
def use_of(name):
    for u, ws in USE:
        if any(w in (name or '') for w in ws): return u
    return 'event'
for f in sorted(glob.glob(os.path.join(ROOT, 'data/layers/lettering/*.json'))):
    d = json.load(open(f)); tid = d['source']['tpl']
    texts = [l for l in d['layers'] if l['type'] == 'text']
    if not texts: continue
    big = max(texts, key=lambda l: l['style'].get('fontSize') or 0)
    lang = 'ko' if HANGUL.search(big['text']) else 'en'
    fits = FITS.get(base(tid)) or FITS.get(tid) or []
    photo = base(tid) in PHOTO or tid in PHOTO   # 사진 틀: 주제 사진을 바꿔 끼우면 어느 주제에나 쓴다(12/19). 엔진은 그 주제 사진이 있을 때만 고른다
    if not fits and not photo: skipped['no-fits'].append(tid); continue
    # 글자를 한 자씩 짜는 틀(세로쓰기 · 글자 격자 · 원 위 글 · 자모 해체)은 아무 글이나 넣으면 깨진다 → fixedText(엔진에서 뺌, 12/19 t55 사고)
    M = max((l['style'].get('fontSize') or 0) for l in texts) or 1
    singles = sum(1 for l in texts if len(l['text'].strip()) == 1 and re.match(r'[A-Za-z\uac00-\ud7a3]', l['text'].strip()) and (l['style'].get('fontSize') or 0) >= .3 * M)
    fixed = singles >= 3 or any(w in (d['source'].get('name') or '') for w in ['세로', '격자', '원 위', '자모', '한 글자씩', '글자표', '쌓아'])
    small = [l for l in texts if (l['style'].get('fontSize') or 0) < .45 * (big['style'].get('fontSize') or 1)]
    cards.append(dict(id='lt-' + tid, kind='poster', photo=photo, use=use_of(d['source'].get('name')), infoSlots=len(small), fixedText=fixed, size=d['canvas'], engine='py-lettering', tpl=tid, doc=os.path.relpath(f, ROOT), level=d.get('level'), lang=lang,
                      fitsTopics=fits, styles=styles(d['source'].get('name')), name=d['source'].get('name'), titleText=big['text'][:30]))
json.dump(dict(_설명='글자 템플릿 카드. 글 자리는 그릴 때 remix.assign이 크기로 나눔(제목 · 부제 · 정보 · 낱말). fitsTopics는 data/remix/topics100.txt 주제 이름.', skipped={k: len(v) for k, v in skipped.items()}, cards=cards),
          open(os.path.join(ROOT, 'data/engine/cards-lettering.json'), 'w'), ensure_ascii=False, indent=1)
print('cards', len(cards), {k: len(v) for k, v in skipped.items()}, 'ko', sum(c['lang'] == 'ko' for c in cards))
print('no-fits:', ' '.join(skipped['no-fits']))
