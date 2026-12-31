// F-01 난이도, F-02 손가락 조작, F-03 점수, F-04 목숨
import { 열기, 확인, 끝 } from './_도구.mjs';

for (const [diff, 속도, 폭, 점수] of [['easy', 300, 130, 10], ['normal', 380, 100, 15], ['hard', 460, 78, 20]]) {
  const p = await 열기(); await p.누르기('start', diff);
  const v = await p.값(() => {
    T.launch(); const b = T.G.balls[0]; const s0 = T.G.score; const sp = Math.hypot(b.vx, b.vy);
    T.hitBrick(T.G.bricks[0]); return { 목숨: T.G.lives, 판: T.G.stage, 속도: Math.round(sp), 폭: T.paddleW(), 점수: T.G.score - s0, 확률: T.G.cfg.item };
  });
  확인('F-01', v.목숨 === 3 && v.판 === 1 && v.속도 === 속도 && v.폭 === 폭, `${diff}: 목숨 ${v.목숨}, 스테이지 ${v.판}, 공 속도 ${v.속도}, 패들 폭 ${v.폭}`);
  확인('F-03', v.점수 === 점수, `${diff}: 일반 벽돌 +${v.점수}`);
}

{ // 손가락: 끌면 따라오고, 떼면 발사되고, 화면은 밀리지 않는다
  const p = await 열기(); await p.누르기('start', 'easy');
  const cdp = await p.context().newCDPSession(p);
  const 칸 = await p.locator('#cv').boundingBox();
  const y = 칸.y + 칸.height * 0.9;
  const 점 = x => [{ x: 칸.x + 칸.width * x, y }];
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: 점(0.5) });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: 점(0.3) });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: 점(0.75) });
  await p.waitForTimeout(120);
  const 끄는중 = await p.값(() => ({ x: T.paddle.x, state: T.state, 밀림: scrollX + scrollY }));
  확인('F-02', Math.abs(끄는중.x - 540 * 0.75) < 6 && 끄는중.state === 'ready' && 끄는중.밀림 === 0, `손가락을 75% 자리로 끌면 패들 ${Math.round(끄는중.x)}/540, 화면 밀림 ${끄는중.밀림}`);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await p.waitForTimeout(80);
  확인('F-02', await p.값(() => T.state) === 'playing', '손을 떼면 공이 발사됨');
  확인('F-02', p.오류.length === 0 && p.밖으로.length === 0, `화면 오류 ${p.오류.length}건, 바깥 주소 부름 ${p.밖으로.length}건`);
}
{ // PC: 키보드와 마우스
  const p = await 열기({ 폭: 1280, 높이: 800, 터치: false }); await p.locator('[data-diff="easy"]').click();
  const x0 = await p.값(() => T.paddle.x);
  await p.keyboard.down('ArrowRight'); await p.waitForTimeout(150); await p.keyboard.up('ArrowRight');
  확인('F-02', await p.값(() => T.paddle.x) > x0, '오른쪽 화살표로 패들이 움직임');
  await p.keyboard.press('Space');
  확인('F-02', await p.값(() => T.state) === 'playing', '스페이스로 발사됨');
}
{ // 단단한 벽돌, 목숨 3개
  const p = await 열기(); await p.누르기('start', 'easy');
  const v = await p.값(() => { const b = { x: 0, y: 0, hp: 2, max: 2, alive: true }; const s = T.G.score; T.hitBrick(b); const 한번 = [b.alive, T.G.score - s]; T.hitBrick(b); return { 한번, 두번: [b.alive, T.G.score - s] }; });
  확인('F-03', v.한번[0] && v.한번[1] === 0 && !v.두번[0] && v.두번[1] === 20, '단단한 벽돌은 두 번 맞아야 깨지고 20점');
  await p.놓치기(); await p.놓치기();
  확인('F-04', await p.값(() => T.G.lives === 1 && T.state === 'ready'), '두 번 놓치면 목숨 1개로 이어짐');
  await p.놓치기();
  확인('F-04', /게임 오버/.test(await p.글()), '세 번 놓치면 게임 오버');
}
await 끝();
