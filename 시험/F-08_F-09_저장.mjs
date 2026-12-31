// F-08 효과음, F-09 기록
import { 열기, 확인, 알려진문제, 끝 } from './_도구.mjs';

{
  const p = await 열기(); await p.누르기('sound'); await p.reload();
  확인('F-08', /꺼짐/.test(await p.글()), '끄고 다시 열어도 꺼져 있음');
}
{
  const p = await 열기(); await p.누르기('start', 'easy'); await p.값(() => { T.G.score = 1230; });
  for (let i = 0; i < 3; i++) await p.놓치기();
  확인('F-09', /새 기록/.test(await p.글()) && (await p.기록()).easy.best === 1230, "새 최고 점수면 '새 기록!'");
  await p.누르기('menu'); 확인('F-09', /1,230/.test(await p.글()), '시작 화면 숫자가 바뀜');
  await p.reload(); 확인('F-09', /1,230/.test(await p.글()), '다시 열어도 남아 있음');
  await p.누르기('start', 'easy'); await p.값(() => { T.G.score = 500; }); for (let i = 0; i < 3; i++) await p.놓치기();
  확인('F-09', !/새 기록/.test(await p.글()) && (await p.기록()).easy.best === 1230, '더 낮은 점수는 기록을 바꾸지 않음');
}
{
  const p = await 열기({ 저장막힘: true }); await p.누르기('start', 'easy'); await p.값(() => { T.G.score = 50; });
  for (let i = 0; i < 3; i++) await p.놓치기();
  알려진문제('F-09', !/새 기록/.test(await p.글()), "저장에 실패해도 '새 기록!'이 보임");
}
await 끝();
