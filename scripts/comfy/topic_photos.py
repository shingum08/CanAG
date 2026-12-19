"""주제별 사진 재료 주문서(12/19) → data/comfy/topic-photos.json
엔진의 '재료 미리 쌓기'(모델-지침 제안 3). topics100의 주제마다 세 컷:
  hero  = 주제를 한눈에 보여 주는 주인공 사진(세로 832×1216, 위쪽에 글 놓을 빈 곳)
  scene = 분위기 · 장소 사진(가로 1216×832)
  bg    = 글을 얹을 바탕 질감 · 흐린 배경(세로, 대비 낮음)
규칙: 음식은 사진으로, 꽃은 원래 색, 실제 브랜드 · 로고 · 유명인 금지, 사람은 얼굴이 안 보이게(뒷모습 · 손 · 실루엣).
FLUX.1 schnell(Apache-2.0)로 그린다. 실행: 브라우저 창(127.0.0.1:8188)에서 /prompt로 넣기 — scripts/comfy/topic_photos.py --js 가 넣을 코드를 만든다.
"""
import os, json, re, sys
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..'))
SUF = ', realistic editorial photograph, natural colors, high detail, no text, no letters, no words, no logos, no watermark'
BGSUF = ', soft low contrast background texture, calm, large empty space for text, no text, no letters, no logos, no watermark'
# 주제: (주인공, 장면, 바탕)
T = {
 '카페': ('a ceramic cup of latte with latte art on a wooden table, coffee beans scattered, soft morning window light, top area empty', 'interior of a small cozy neighborhood cafe with a wooden counter, espresso machine and pastries, warm light, nobody', 'blurred warm cafe interior with bokeh lights and wooden tones'),
 '패션 세일': ('a neatly folded stack of colorful knit sweaters and denim on a plain table, studio light', 'a minimal clothing boutique with garment rack of shirts and coats, bright daylight, nobody', 'soft linen fabric texture in light beige'),
 '명언': ('a single small sprout growing from cracked soil in soft sunlight, macro', 'an empty winding country road at dawn with mist over the fields', 'soft gradient morning sky with thin clouds'),
 '뷰티': ('glass skincare bottles and cream jars on pale stone with water droplets, soft studio light', 'a bright clean bathroom shelf with towels and green plant, morning light', 'pale pink rippled water surface texture'),
 '교육·카드뉴스': ('a notebook, pencil and calculator on a desk with coins and a small potted plant, top view', 'a quiet library study table with stacked books and a desk lamp', 'light grid paper texture'),
 '맛집': ('a steaming bowl of Korean noodles with dumplings on a wooden table, overhead food photography', 'a busy small Korean restaurant kitchen counter with steam and warm lights, cooks seen from behind', 'dark wooden table surface texture with soft light'),
 '여행': ('a red and white lighthouse on a rocky island coast at golden hour', 'a sunny seaside market street with colorful awnings, people seen from behind', 'soft blue sea horizon with pale sky'),
 '운동': ('a person doing a plank on a yoga mat in a bright gym, body only, face not visible', 'an empty modern gym with dumbbells and morning light through windows', 'rubber gym floor texture in dark grey'),
 '부동산': ('a bright modern apartment living room with large south-facing windows and sofa, nobody', 'a quiet residential street with apartment buildings and trees in spring', 'soft blurred city skyline in pale light'),
 '반려동물': ('a happy golden retriever dog sitting on grass looking at the camera, soft sunlight', 'a dog and owner walking in a park, owner seen from behind, autumn trees', 'soft pastel background with blurred grass'),
 '홈 인테리어': ('a warm living room corner with a floor lamp, wool rug, wooden shelf and monstera plant', 'a sunlit minimalist bedroom with linen curtains and plants', 'white plaster wall texture with soft window shadows'),
 '육아 정보': ('small bowls of colorful baby food purees, pumpkin, broccoli and rice, on a light table, top view', 'a bright nursery room with wooden crib and soft toys, nobody', 'soft cream knitted blanket texture'),
 '자동차 라이프': ('a clean modern compact car parked on a coastal road at sunset, no badge, no logo', 'a self car wash bay with foam and water spray, car without logos', 'smooth asphalt road texture with painted line'),
 '앱 서비스': ('a hand holding a smartphone with a blank screen above a tidy desk with coffee and notebook', 'a bright coworking space with laptops on long tables, people seen from behind', 'soft abstract gradient of light blue and white'),
 '생활 꿀팁': ('baking soda, a lemon, a spray bottle and a sponge on a clean kitchen counter', 'a bright clean kitchen with folded towels and plants', 'white ceramic tile texture'),
 '식물 생활': ('a lush monstera plant in a terracotta pot by a sunny window', 'an indoor plant corner with pothos, cactus and herbs on shelves, morning light', 'green leaf shadows on a white wall'),
 '향수·캔들': ('a lit candle in a glass jar beside dried flowers and a perfume bottle without label', 'a calm bathroom with candles and bathtub in evening light', 'soft cream silk fabric texture'),
 '문구·다이어리': ('an open planner with washi tape, colored pens and stickers on a desk, top view', 'a cozy desk by the window with notebooks and a lamp at night', 'kraft paper texture'),
 '지역 소식': ('a small neighborhood farmers market stall with fresh vegetables, vendor seen from behind', 'a public library building with trees and a bench in a quiet town', 'soft blurred town street with warm light'),
 '취미 공방': ('hands stitching a leather wallet on a wooden workbench with tools', 'a small craft workshop with tools, threads and fabric on the walls', 'natural canvas fabric texture'),
 '브이로그': ('a grocery bag with fresh vegetables and bread on a kitchen counter, morning light', 'a quiet apartment kitchen with someone cooking, face not visible', 'soft blurred window light with sheer curtain'),
 '제품 리뷰': ('a pair of wireless over-ear headphones without logo on a plain desk, studio light', 'a tidy desk setup with laptop, speaker and lamp, no logos', 'smooth matte grey surface texture'),
 '강의': ('a chalkboard with blank space and chalk, a stack of books in front', 'an empty lecture hall with rows of seats and warm light', 'clean green chalkboard texture'),
 '먹방': ('a big table full of spicy Korean dishes, tteokbokki, fried chicken and kimchi, overhead', 'a lively Korean street food stall at night with steam and lights', 'red chili flakes texture'),
 '라이브 예고': ('a microphone on a stand in front of a soft lit studio backdrop', 'a small home recording studio with ring light and camera, nobody', 'soft purple and blue bokeh lights'),
 '게임': ('a game controller without logo on a desk lit with colorful RGB lights', 'a dark gaming room with glowing monitors and neon lights, nobody', 'abstract neon light streaks on black'),
 '뉴스·이슈': ('a folded newspaper with blurred unreadable print next to a coffee cup', 'a city crossing at dusk with traffic light trails', 'soft grey concrete texture'),
 '음악': ('a saxophone lying on a velvet chair under a warm spotlight', 'a small live music stage with instruments and warm lights, empty', 'dark wood texture with warm light'),
 '스포츠': ('a soccer ball on green grass near the goal line under stadium lights', 'an empty stadium at dusk with floodlights on', 'green grass turf texture'),
 '재테크': ('stacks of coins and a small piggy bank on a wooden table, soft light', 'a calm home office desk with documents and a plant', 'soft beige paper texture'),
 '요리 레시피': ('kimchi stew with tofu and scallions in an earthen pot, steam, overhead food photography', 'a home kitchen stove with pots and fresh ingredients on the counter', 'light marble countertop texture'),
 'DIY·공예': ('a wooden stool being sanded on a workbench with tools, hands only', 'a garage workshop with tools hanging on a pegboard', 'raw plywood texture'),
 '역사 이야기': ('an old paper lantern glowing at night in a traditional Korean alley', 'a traditional Korean hanok village street at dusk, nobody', 'aged hanji paper texture'),
 '과학 실험': ('colorful liquids in glass beakers and test tubes on a white lab table', 'a school science lab with microscopes and glassware, nobody', 'soft blue graph paper texture'),
 '드라마 리뷰': ('an old film clapperboard and popcorn on a dark table, cinematic light', 'an empty cozy home theater with sofa and dim light', 'dark velvet curtain texture'),
 '캠핑 아웃도어': ('a camping tent with a warm lantern glowing at dusk in a pine forest', 'a campsite with folding chairs and a stove by a lake in the morning', 'pine forest floor with needles texture'),
 '동물 관찰': ('a wild deer standing in a misty forest clearing', 'a river with otters swimming among rocks in the morning', 'soft green forest bokeh'),
 '코딩 튜토리얼': ('a laptop with blurred colorful code on screen on a desk at night with a lamp', 'a quiet developer desk with two monitors and a plant, nobody', 'dark navy background with faint grid lines'),
 '책 리뷰': ('an open book with a cup of tea on a cozy blanket by the window', 'a small independent bookshop with wooden shelves full of books, nobody', 'aged book paper texture'),
 'ASMR·힐링': ('raindrops on a window with blurred city lights behind', 'a crackling fireplace in a cozy cabin at night', 'calm ocean waves soft texture'),
 '전시': ('light and shadow patterns through glass onto a white gallery wall', 'an empty modern art gallery with white walls and polished floor', 'soft mist with light rays'),
 '공연': ('a drum kit on a stage under colorful spotlights and haze', 'a crowd at an outdoor concert at night seen from behind with stage lights', 'stage haze with colored light beams'),
 '세미나': ('a notebook, laptop and coffee on a conference table', 'a modern seminar room with chairs and a screen, nobody', 'soft blurred office light'),
 '영화': ('a night train passing through a misty station, cinematic', 'an empty retro movie theater with red seats', 'film grain dark background'),
 '축제': ('a night market street with string lights and food stalls, people seen from behind', 'a meteor shower over campsite tents under a starry sky', 'starry night sky texture'),
 '모집·채용': ('a bright desk with a laptop, notebook and sticky notes, hands only', 'a friendly modern office with people working, faces not visible', 'soft white office wall with plant shadows'),
 '스포츠 대회': ('runners legs and running shoes on asphalt at the start of a race, motion blur', 'a city marathon road with runners seen from behind at sunrise', 'running track texture in red'),
 '할인 행사': ('colorful shopping bags without logos on a bright background', 'a bright department store floor with displays, nobody', 'soft confetti on a pastel background'),
 '캠페인': ('a reusable tumbler and a canvas tote bag on a wooden bench in a park', 'volunteers picking up trash on a beach, seen from behind', 'recycled paper texture'),
 '학원': ('pencils, an eraser and an open workbook on a student desk', 'a bright small classroom with desks and a whiteboard, nobody', 'light notebook lined paper texture'),
 '연극': ('a red theater curtain partly open with a single spotlight on the stage', 'an empty theater auditorium with rows of seats', 'red velvet texture'),
 '무용 공연': ('a contemporary dancer leaping on a dark stage in silhouette, face not visible', 'an empty dance studio with mirrors and wooden floor', 'flowing fabric in light with motion'),
 '북페어': ('stacks of colorful independent zines and art books on a table', 'a busy book fair hall with tables of books, people seen from behind', 'risograph paper texture'),
 '사진 공모전': ('a film camera on a table with printed photographs scattered', 'a narrow old alley at night with warm street lamps', 'photo paper texture'),
 '어린이 행사': ('colorful balloons and a small toy robot on a bright table', 'a children science fair with balloons and tables, kids seen from behind', 'pastel balloons blurred background'),
 '취업 박람회': ('a resume folder, pen and name badge without text on a table', 'a large hall with booths and people walking, faces not visible', 'soft blue gradient office background'),
 '전통 시장 행사': ('Korean rice cakes and pancakes on a market stall, steam rising', 'a lively traditional Korean market alley with lanterns, people seen from behind', 'woven straw texture'),
 '미술 공모전': ('paint brushes and a palette with colorful paint on a wooden table', 'an art studio with easels and canvases, nobody', 'colorful paint splash texture on paper'),
 '창업 컨퍼런스': ('a whiteboard with sticky notes and a laptop on a table, hands only', 'a modern conference stage with a big blank screen and audience seen from behind', 'soft abstract blue light background'),
 '환경 포럼': ('a small tree seedling held in two hands with soil', 'a green forest with sunlight through tall trees', 'green leaves texture'),
 '결혼': ('a white bouquet of roses and two wedding rings on linen', 'a garden wedding venue with white chairs and flowers, nobody', 'soft white peony petals texture'),
 '생일': ('a birthday cake with lit candles and balloons, warm light', 'a cozy living room decorated for a birthday party, nobody', 'soft confetti and bokeh lights'),
 '전시 오프닝': ('wine glasses on a table in a white gallery with paintings', 'an art gallery opening evening with people seen from behind', 'white gallery wall with spotlight'),
 '돌잔치': ('a traditional Korean first birthday table with rice cakes, fruit and a small hanbok', 'a bright party hall decorated with flowers, nobody', 'soft pastel silk texture'),
 '파티': ('colorful cocktails on a bar under neon lights', 'a dance floor with disco lights and people seen from behind', 'disco ball light reflections'),
 '집들이': ('a home dinner table with snacks, wine and a board game', 'a cozy new apartment living room with plants and warm lights', 'soft warm wood texture'),
 '개업': ('fresh croissants, bread and a coffee cup on a new bakery counter', 'the front of a small new shop with a blank sign and flower stands, nobody', 'soft blurred shop window light'),
 '졸업': ('graduation caps thrown in the air against a blue sky', 'a university campus lawn with trees in spring, nobody', 'soft blue sky with confetti'),
 '베이비샤워': ('tiny baby onesies and booties on a soft blanket with flowers', 'a pastel decorated room with balloons for a baby shower, nobody', 'soft pastel knitted texture'),
 '동호회 모임': ('coffee cups and snacks on a round table with books, top view', 'a small group meeting in a cafe, people seen from behind', 'soft warm cafe bokeh'),
 '약혼식': ('an engagement ring in an open box with roses', 'a candlelit restaurant table for two, nobody', 'soft champagne colored silk'),
 '은퇴 기념': ('a bouquet of flowers and a handwritten card on an office desk', 'a sunset over a calm lake with a bench', 'soft golden sunset gradient'),
 '승진 축하': ('champagne glasses toasting, hands only, warm light', 'an office celebration with a cake on the table, people seen from behind', 'golden bokeh lights'),
 '환영회': ('pizza boxes and drinks on an office table, top view', 'a bright modern office lounge with sofas, nobody', 'soft colorful bokeh'),
 '송별회': ('handwritten letters, polaroid photos and a small gift on a table', 'a warm restaurant private room with a long table, nobody', 'soft warm string lights bokeh'),
 '감사 모임': ('a dinner table set with candles and flowers', 'a banquet hall with round tables and soft lights, nobody', 'soft golden fabric texture'),
 '동창회': ('an old school yearbook and photos on a desk', 'an empty old school classroom with wooden desks at sunset', 'old school chalkboard texture'),
 '북토크 초대': ('a stack of books with a teacup and reading glasses', 'a cozy bookstore event space with chairs facing a small stage, nobody', 'soft book paper texture'),
 '시음회': ('glasses of red and white wine with cheese on a wooden board', 'a wine cellar with barrels and warm light', 'dark red wine color texture'),
 '클래스 초대': ('hands arranging a bouquet of roses, tulips and eucalyptus on a workbench', 'a bright flower shop workshop with buckets of flowers', 'soft flower petals scattered on white'),
 '식당': ('a Korean meal set with bibimbap, grilled fish and side dishes, overhead food photography', 'a warm Korean restaurant interior with wooden tables, nobody', 'dark slate surface texture'),
 '베이커리': ('freshly baked salt butter rolls, croissants and a baguette on a wooden board', 'a bakery shop with bread shelves in morning light, nobody', 'flour dusted wooden texture'),
 '미용실': ('hair scissors, comb and brush on a salon counter', 'a bright minimal hair salon with mirrors and chairs, nobody', 'soft blurred salon interior'),
 '네일': ('manicured hands with pastel gel nails holding a small flower', 'a clean nail salon table with polish bottles without labels', 'soft pastel marble texture'),
 '헬스장': ('dumbbells and a water bottle on a gym floor', 'a modern gym with machines and big windows, nobody', 'dark textured rubber floor'),
 '클리닉': ('a clean clinic reception desk with a plant, bright and calm', 'a calm bright waiting room with chairs, nobody', 'soft clean white and mint background'),
 '세차': ('foam on a shiny car hood with water droplets, close up, no logo', 'a car wash station with water spray at night, car without logos', 'water droplets on glossy surface'),
 '꽃집': ('a bouquet of fresh pink and white flowers wrapped in paper', 'a small flower shop front with buckets of colorful flowers', 'soft flower petals background'),
 '분식': ('tteokbokki, gimbap and fish cake skewers on a table, overhead food photography', 'a Korean snack bar counter with steam, cook seen from behind', 'red and orange warm texture'),
 '중식당': ('jajangmyeon black bean noodles and sweet and sour pork on a table, food photography', 'a Chinese restaurant interior with red lanterns, nobody', 'red lacquer texture'),
 '일식당': ('a plate of fresh sushi and sashimi on a wooden counter', 'a quiet Japanese restaurant counter with warm light, nobody', 'light hinoki wood texture'),
 '피자·파스타': ('a margherita pizza and carbonara pasta on a rustic table', 'a warm Italian trattoria interior with a wood-fired oven, nobody', 'flour on dark wood texture'),
 '치킨 전문점': ('crispy Korean fried chicken in a basket with spicy sauce, food photography', 'a lively chicken pub at night with tables and lights, nobody', 'warm golden crispy texture blurred'),
 '아이스크림 가게': ('scoops of colorful ice cream in cones, pastel background', 'a pastel ice cream parlor counter with tubs of gelato, nobody', 'soft pastel melting colors'),
 '주스·스무디': ('fresh fruit smoothies in glasses with strawberries, banana and kiwi', 'a juice bar counter with fresh fruit piles, nobody', 'fresh citrus slices background'),
 '사진 스튜디오': ('a camera on a tripod with softbox lights in a studio', 'an empty photo studio with a white backdrop and lights', 'seamless paper backdrop texture'),
 '펫샵': ('a fluffy small dog after grooming with a bow on a table', 'a bright pet salon with bathtub and towels, nobody', 'soft pastel paw pattern blurred'),
 '렌탈 서비스': ('camping gear, a camera and a projector arranged neatly on a floor, top view', 'a tidy rental storage room with shelves of equipment', 'clean light concrete texture'),
}
rows = [l.rstrip('\n').split('|') for l in open(os.path.join(ROOT, 'data/remix/topics100.txt'), encoding='utf8') if l.strip() and not l.startswith('#')]
names = list(dict.fromkeys(r[1] for r in rows))
miss = [n for n in names if n not in T]
if miss: sys.exit('주문 없는 주제: ' + ', '.join(miss))
items = []
for i, n in enumerate(names):
    hero, scene, bg = T[n]
    for shot, p, w, h in [('hero', hero + SUF, 832, 1216), ('scene', scene + SUF, 1216, 832), ('bg', bg + BGSUF, 832, 1216)]:
        items.append(dict(id=f'tp{i + 1:03d}-{shot}', topic=n, shot=shot, prompt=p, w=w, h=h))
out = dict(_설명=__doc__.strip(), model='flux1-schnell-fp8 (Apache-2.0)', items=items)
json.dump(out, open(os.path.join(ROOT, 'data/comfy/topic-photos.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=1)
print(len(names), '주제', len(items), '컷')
