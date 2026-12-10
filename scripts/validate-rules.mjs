// 측정 결과에 붙일 경고 규칙 (페이지 제목으로 판단)
export const BAD_TITLE = [
  [/just a moment|checking your browser|attention required|verify you are human/i, '봇 확인 화면(우회하지 않음)'],
  [/page not found|site not found|not found|doesn.t exist|^404\b|\b404 page not found/i, '없는 페이지'],
  [/^error$|deployment not found|account suspended|domain .* for sale|\b5\d\d: |invalid ssl certificate|bad gateway|web server is down/i, '오류·만료 페이지'],
];
export function titleWarnings(title = '') {
  return BAD_TITLE.filter(([re]) => re.test(title)).map(([, w]) => w);
}
