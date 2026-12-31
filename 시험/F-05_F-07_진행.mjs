// F-05 스테이지, F-06 아이템, F-07 일시정지
import { 열기, 확인, 알려진문제, 끝 } from './_도구.mjs';

{
  const p = await 열기({ 멈춘시계: true }); await p.누르기('start', 'easy');
  const 개수 = [await p.값(() => T.G.bricks.length)];
  await p.다깨기();
  확인('F-05', /스테이지 1 클리어/.test(await p.글()), '벽돌을 모두 깨면 클리어 창');
  await p.clock.runFor(2050);
  const 둘 = await p.값(() => T.G.stage);
  알려진문제('F-05', 둘 === 2, `2초 뒤 스테이지 ${둘} (설계서는 2)`);
  await p.clock.runFor(600);
  확인('F-05', await p.값(() => T.G.stage) === 2, '손대지 않아도 다음 스테이지로 넘어감');
  개수.push(await p.값(() => T.G.bricks.length));
  await p.다깨기(); await p.누르기('next');
  개수.push(await p.값(() => T.G.bricks.length));
  확인('F-05', 개수.join() === '50,50,64', `스테이지별 벽돌 ${개수.join(', ')}개, [다음 스테이지]로 바로 넘어감`);
  await p.다깨기(); const 글 = await p.글();
  확인('F-05', /모든 스테이지 클리어/.test(글) && /1,500/.test(글), '세 스테이지 뒤 엔딩, 목숨 3개 보너스 1,500점');
}
{
  const p = await 열기({ 멈춘시계: true }); await p.누르기('start', 'easy');
  const v = await p.값(() => {
    const w0 = T.paddleW(); T.applyItem('expand'); T.launch(); const w1 = T.paddleW(); let 초 = 0; const b = T.G.balls[0];
    while (T.paddle.expandT > 0 && 초 < 20) { b.x = 270; b.y = 400; b.vx = 0; b.vy = 1; T.update(0.05); 초 += 0.05; }
    T.applyItem('multi'); return { 배: w1 / w0, 초, 공: T.G.balls.length };
  });
  확인('F-06', v.배 === 1.5 && Math.abs(v.초 - 10) < 0.2, `패들 확장 ${v.배}배, ${v.초.toFixed(1)}초`);
  확인('F-06', v.공 === 3, `멀티볼 공 ${v.공}개`);
}
{
  const p = await 열기(); await p.누르기('start', 'easy');
  await p.값(() => T.launch()); await p.waitForTimeout(100);
  await p.locator('#pauseBtn').tap();
  const y0 = await p.값(() => T.G.balls[0].y); await p.waitForTimeout(200);
  확인('F-07', await p.값(() => T.G.balls[0].y) === y0 && /일시정지/.test(await p.글()), '일시정지하면 공이 멈춤');
  await p.누르기('resume'); await p.waitForTimeout(100);
  확인('F-07', await p.값(() => T.state === 'playing') && await p.값(() => T.G.balls[0].y) !== y0, '계속하기로 이어짐');
  await p.값(() => { T.G.score = 9999; }); await p.locator('#pauseBtn').tap(); await p.누르기('menu');
  알려진문제('F-07', (await p.기록()).easy?.best === 9999, "일시정지에서 [처음으로]를 누르면 묻지 않고 점수가 사라짐");
}
await 끝();
