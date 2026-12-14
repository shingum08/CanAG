#!/bin/bash
# 마스터 디자인(opentype.js·three.js)이 쓰는 글꼴 파일을 google/fonts 저장소에서 받는다. 모두 OFL(원문: data/templates/fonts.json). 파일은 커밋하지 않는다(assets/fonts는 .gitignore).
cd "$(dirname "$0")/../.." && mkdir -p assets/fonts && cd assets/fonts
for f in ofl/blackhansans/BlackHanSans-Regular.ttf ofl/jua/Jua-Regular.ttf ofl/dohyeon/DoHyeon-Regular.ttf ofl/delagothicone/DelaGothicOne-Regular.ttf ofl/bagelfatone/BagelFatOne-Regular.ttf ofl/anton/Anton-Regular.ttf ofl/shrikhand/Shrikhand-Regular.ttf ofl/gaegu/Gaegu-Bold.ttf ofl/nanumbrushscript/NanumBrushScript-Regular.ttf ofl/songmyung/SongMyung-Regular.ttf; do
  [ -f "$(basename $f)" ] || curl -s -f -o "$(basename $f)" "https://raw.githubusercontent.com/google/fonts/main/$f" && echo "ok $(basename $f)"; done
