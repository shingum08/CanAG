// 깔려 있는 크롬 · 엣지 찾기(윈도우 · 맥 · 리눅스). 못 찾으면 CHROME_PATH로 지정
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
export function findChrome() { const W = [process.env.PROGRAMFILES, process.env['PROGRAMFILES(X86)'], process.env.LOCALAPPDATA].filter(Boolean);
  const pw = path.join(os.homedir(), '.cache/ms-playwright'), P = fs.existsSync(pw) ? fs.readdirSync(pw).filter((d) => /^chromium-/.test(d)).map((d) => path.join(pw, d, 'chrome-linux/chrome')) : [];
  const L = [process.env.CHROME_PATH, '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/opt/google/chrome/chrome', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ...W.flatMap((w) => [path.join(w, 'Google/Chrome/Application/chrome.exe'), path.join(w, 'Microsoft/Edge/Application/msedge.exe')]), ...P];
  const f = L.find((x) => x && fs.existsSync(x)); if (!f) throw new Error('크롬을 못 찾음 — CHROME_PATH에 크롬 실행 파일 위치를 넣어 주세요'); return f; }
