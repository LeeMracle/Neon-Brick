// 시험 도구: 휴대폰 크기 화면(360x780, 터치)에서 index.html을 띄우고 게임 속 값을 읽는다
import { chromium } from 'playwright-core';
import { readFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const 루트 = fileURLToPath(new URL('..', import.meta.url));
export const 주소 = 'http://neon-brick.test/';
let 브라우저;

// 게임 코드는 바깥에서 볼 수 없게 닫혀 있다. 시험할 때만 사본의 끝에 창구(T)를 붙인다. 배포하는 파일은 그대로다.
function 시험용사본() {
  const html = readFileSync(루트 + 'index.html', 'utf8');
  const 끝 = /\}\)\(\);\s*<\/script>/;
  if (!끝.test(html)) throw new Error('index.html의 끝 모양이 바뀌어 시험용 창구를 붙일 수 없음');
  return html.replace(끝, `window.T = { get G() { return G; }, get state() { return state; }, paddle, paddleW, launch, update, applyItem, hitBrick };\n$&`);
}

// 저장: { 이름: 값 }을 미리 넣고, 저장막힘이면 기기 저장이 실패하게 만든다. 앞코드: 게임보다 먼저 돌 함수
export async function 열기({ 폭 = 360, 높이 = 780, 저장, 저장막힘 = false, 멈춘시계 = false, 터치 = true, 앞코드 } = {}) {
  브라우저 ??= await chromium.launch(process.env.CHROME_PATH
    ? { executablePath: process.env.CHROME_PATH, args: ['--no-sandbox'] } : { channel: 'chrome' });
  const 칸 = await 브라우저.newContext({ viewport: { width: 폭, height: 높이 }, deviceScaleFactor: 2, isMobile: 터치, hasTouch: 터치, locale: 'ko-KR', timezoneId: 'Asia/Seoul' });
  const 쪽 = await 칸.newPage();
  쪽.오류 = [];
  쪽.on('pageerror', e => 쪽.오류.push(e.message));
  쪽.밖으로 = [];
  await 쪽.route('**/*', r => {
    if (r.request().url() === 주소) return r.fulfill({ contentType: 'text/html; charset=utf-8', body: 시험용사본() });
    if (!r.request().url().endsWith('/favicon.ico')) 쪽.밖으로.push(r.request().url());
    return r.abort();
  });
  if (멈춘시계) await 쪽.clock.install();
  if (저장) await 쪽.addInitScript(s => { if (!sessionStorage.넣음) { sessionStorage.넣음 = 1; for (const k in s) localStorage.setItem(k, JSON.stringify(s[k])); } }, 저장);
  if (저장막힘) await 쪽.addInitScript(() => { Storage.prototype.setItem = () => { throw new Error('QuotaExceeded'); }; });
  if (앞코드) await 쪽.addInitScript(앞코드);
  await 쪽.goto(주소);
  쪽.글 = () => 쪽.locator('#overlay').innerText();
  쪽.누르기 = (act, diff) => 쪽.locator(`#overlay [data-act="${act}"]${diff ? `[data-diff="${diff}"]` : ''}`).tap();
  쪽.값 = f => 쪽.evaluate(f);
  쪽.기록 = () => 쪽.evaluate(() => JSON.parse(localStorage.getItem('neonBrick.records') || '{}'));
  쪽.찍기 = async 이름 => { mkdirSync(루트 + '시험/결과', { recursive: true }); await 쪽.screenshot({ path: `${루트}시험/결과/${이름}.png` }); };
  // 공을 떨어뜨려 목숨 하나를 잃는다 / 벽돌을 모두 없애 스테이지를 끝낸다
  쪽.놓치기 = () => 쪽.evaluate(() => { T.launch(); T.G.balls.forEach(b => { b.x = 5; b.y = 900; b.vy = 100; }); T.update(0.01); });
  쪽.다깨기 = () => 쪽.evaluate(() => { T.launch(); T.G.bricks.forEach(b => { b.alive = false; }); T.update(0.001); });
  return 쪽;
}

let 실패 = 0;
export function 확인(번호, 맞음, 설명) { if (!맞음) 실패++; console.log(`${맞음 ? '통과' : '실패'}  ${번호}  ${설명}`); }
// 설계서와 다른 줄 알고 있는 것(진행현황 4장). 고쳐지면 실패로 알려 이 표시를 지우게 한다.
export function 알려진문제(번호, 고쳐짐, 설명) { if (고쳐짐) { 실패++; console.log(`실패  ${번호}  고쳐졌으니 '확인'으로 바꿀 것: ${설명}`); } else console.log(`알려진 문제  ${번호}  ${설명}`); }
export async function 끝() { await 브라우저?.close(); process.exit(실패 ? 1 : 0); }
