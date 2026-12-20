"""Figma 커뮤니티 무료 파일(CC BY 4.0)에서 종류별 레퍼런스 후보 고르기(12/20, AI 0).
  python3 scripts/refs/figma_candidates.py   → workspace/figma/candidates.json (+ 썸네일 주소)
규칙: 무료(price=free)만, 이름이 종류와 맞는 것, 이름에 'canva'가 든 것 제외, 좋아요 + 사용자/20 순으로 종류마다 60개.
라이선스: Figma 도움말 'Free files are published under CC BY 4.0' → 쓸 때 작가 이름 · 파일 주소를 밝힌다(sources.json figma-community).
"""
import os, json, re, time, urllib.parse, urllib.request
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..'))
OUT = os.path.join(ROOT, 'workspace/figma'); os.makedirs(OUT, exist_ok=True)
KINDS = {
 'menu': ['restaurant menu', 'cafe menu', 'menu design', 'food menu', 'coffee menu board'],
 'flyer': ['flyer', 'event flyer', 'leaflet', 'brochure', 'promotion flyer'],
 'card': ['business card', 'name card', 'business card design'],
 'invite': ['wedding invitation', 'invitation card', 'party invitation', 'greeting card', 'birthday invitation'],
 'banner': ['banner', 'youtube thumbnail', 'web banner', 'social media banner', 'instagram post'],
 'info': ['infographic', 'infographic template', 'timeline infographic', 'statistics infographic'],
 'ui': ['mobile app ui', 'dashboard ui', 'landing page', 'app design', 'ui kit'],
 'logo': ['logo', 'emblem logo', 'badge logo', 'esports logo', 'mascot logo'],
}
RX = {'menu': r'menu (card|design|board|template|book|poster|flyer)|restaurant menu|cafe menu|coffee menu|food menu|drink menu|bar menu|메뉴판|e-menu|digital menu|price list',
      'flyer': r'flyer|leaflet|brochure|poster|전단|pamphlet|event|promo',
      'card': r'business card|name ?card|visiting card|명함',
      'invite': r'invit|wedding|greeting|birthday|청첩|초대',
      'banner': r'banner|thumbnail|instagram|social|\bpost|\bads?\b|story|youtube|배너|썸네일',
      'info': r'infograph|info ?graphic|timeline|인포',
      'ui': r'\bui\b|app|dashboard|landing|kit|website|mobile',
      'logo': r'logo|emblem|badge|mascot|crest|esport|로고'}
BAD = re.compile(r'canva|mockup only|navigation|navbar|icon set|icons?\b pack|wireframe kit', re.I)
# 종류마다 빼는 말: 메뉴 → 앱 메뉴 · 드롭다운, 초대장 → 앱 · 웹, 로고 → 실제 회사 로고 모음(남의 상표)
NOT = {'menu': r'slider|footer|buttons?|tabs|prototype|cheat|tutorial|드롭다운|튜터|drop ?down|navigation|nav\b|sidebar|hamburger|context menu|\bapp\b|ui kit|delivery|dashboard|mega menu|menu bar|menubar|website|landing',
       'invite': r'\bapp\b|landing|website|\bui\b|web\b',
       'card': r'credit|bank|card component|cards? ui|\bui\b|payment',
       'flyer': r'\bapp\b|\bui\b|website|landing',
       'banner': r'\bapp\b|ui kit|dashboard|mockup',
       'logo': r'meta\b|facebook|twitter|tiktok|youtube|netflix|spotify|amazon|microsoft|nike|adidas|instagram|whatsapp|discord|placeholder|app store|programming|developer|deck|generat|builder|social media|brands?\b|icons?|library|librar|wordmark|svg logo|company|companies|famous|tech logos|logos? pack|logo set|figma logo|apple|google|payment|crypto|flags',
       'info': r'\bapp\b|dashboard ui|ui kit',
       'ui': r'^$'}
KINDS['menu'] += ['menu card', '메뉴판', 'menu poster']
KINDS['invite'] += ['청첩장', 'invitation template']
KINDS['card'] += ['명함']
KINDS['logo'] = ['logo template', 'logo design', 'emblem', 'badge design', 'esports logo', 'mascot logo', 'sports team logo', 'crest logo']
RT = 'design_template,slide_template,ui_kit,site_template'

def search(q, frm, tries=4):
    for t in range(tries):
        try: return _search(q, frm)
        except Exception as e:
            if t == tries - 1: raise
            time.sleep(3 * (t + 1))

def _search(q, frm):
    p = dict(query=q, creators='all', sort_by='relevancy', price='free', resource_type=RT, include_content='false', caller='search_page',
             include_full_category='false', include_tags='false', **{'from': frm}, page_size=30)
    u = 'https://www.figma.com/api/search/resources?' + urllib.parse.urlencode(p)
    with urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'Mozilla/5.0'}), timeout=30) as r:
        return json.load(r)['meta']['results']

res = {}
for k, qs in KINDS.items():
    m = {}
    for q in qs:
        for frm in (0, 30):
            try: rs = search(q, frm)
            except Exception as e: print('fail', k, q, frm, e); continue
            for i, r in enumerate(rs):
                o = r['model']
                if o['id'] in m: continue
                ts = o.get('thumbnail_src_set') or {}
                th = ts.get('800') or ts.get('1200') or o.get('thumbnail_url')
                pub = o.get('publisher') or {}
                m[o['id']] = dict(id=o['id'], name=o['name'], rt=o.get('resource_type'), pub=pub.get('name'), handle=pub.get('profile_handle'),
                                  url=o.get('community_rdp_url') or o.get('rdp_url'), likes=o.get('like_count') or 0, users=o.get('user_count') or 0,
                                  created=(o.get('created_at') or '')[:10], q=q, th=th)
            time.sleep(0.8)
    v = [x for x in m.values() if re.search(RX[k], x['name'] or '', re.I) and not re.search(NOT[k], x['name'] or '', re.I) and not BAD.search(x['name'] or '') and x['th']]
    v.sort(key=lambda x: -(x['likes'] + x['users'] / 20))
    res[k] = {'found': len(m), 'matched': len(v), 'pick': v[:60]}
    print(k, len(m), len(v))
json.dump(res, open(os.path.join(OUT, 'candidates.json'), 'w'), ensure_ascii=False, indent=1)
