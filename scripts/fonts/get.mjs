// 마스터 디자인·재질 글자가 쓰는 글꼴 파일을 google/fonts 저장소에서 받는다(Windows·리눅스 공통). OFL·Apache-2.0(원문: data/templates/fonts.json).
// 파일은 커밋하지 않는다(assets/fonts는 .gitignore).  node scripts/fonts/get.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../assets/fonts');
export const FONT_SRC = ['ofl/nanumbrushscript/NanumBrushScript-Regular.ttf', 'apache/permanentmarker/PermanentMarker-Regular.ttf', 'ofl/pinyonscript/PinyonScript-Regular.ttf', 'ofl/monsieurladoulaise/MonsieurLaDoulaise-Regular.ttf', 'ofl/abrilfatface/AbrilFatface-Regular.ttf', 'ofl/dmserifdisplay/DMSerifDisplay-Regular.ttf', 'ofl/dmserifdisplay/DMSerifDisplay-Italic.ttf', 'ofl/rubikmonoone/RubikMonoOne-Regular.ttf', 'ofl/alfaslabone/AlfaSlabOne-Regular.ttf', 'ofl/gloock/Gloock-Regular.ttf', 'ofl/ibmplexsanskr/IBMPlexSansKR-Regular.ttf', 'ofl/ibmplexsanskr/IBMPlexSansKR-SemiBold.ttf', 'ofl/bodonimoda/BodoniModa%5Bopsz,wght%5D.ttf', 'ofl/blackhansans/BlackHanSans-Regular.ttf', 'ofl/jua/Jua-Regular.ttf', 'ofl/dohyeon/DoHyeon-Regular.ttf', 'ofl/delagothicone/DelaGothicOne-Regular.ttf', 'ofl/bagelfatone/BagelFatOne-Regular.ttf', 'ofl/anton/Anton-Regular.ttf', 'ofl/shrikhand/Shrikhand-Regular.ttf', 'ofl/gaegu/Gaegu-Bold.ttf', 'ofl/nanumbrushscript/NanumBrushScript-Regular.ttf', 'ofl/songmyung/SongMyung-Regular.ttf', 'ofl/nanummyeongjo/NanumMyeongjo-ExtraBold.ttf', 'ofl/sedgwickavedisplay/SedgwickAveDisplay-Regular.ttf', 'ofl/eastseadokdo/EastSeaDokdo-Regular.ttf', 'ofl/blackandwhitepicture/BlackAndWhitePicture-Regular.ttf', 'ofl/dokdo/Dokdo-Regular.ttf', 'apache/permanentmarker/PermanentMarker-Regular.ttf', 'ofl/rubikspraypaint/RubikSprayPaint-Regular.ttf', 'ofl/knewave/Knewave-Regular.ttf', 'ofl/lacquer/Lacquer-Regular.ttf'];
export async function getFonts() {
  fs.mkdirSync(DIR, { recursive: true });
  for (const f of FONT_SRC) { const out = path.join(DIR, decodeURIComponent(path.basename(f)).replace(/[\[\],]/g, '_')); if (fs.existsSync(out)) continue;
    const r = await fetch('https://raw.githubusercontent.com/google/fonts/main/' + f); if (!r.ok) { console.log('못 받음', f, r.status); continue; }
    fs.writeFileSync(out, Buffer.from(await r.arrayBuffer())); console.log('받음', path.basename(f)); }
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await getFonts();
