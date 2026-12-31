// 공통 기준(설계서 2장): 폭 360px에서 넘침 없음, 글자 15px 이상, 누르는 것 44px 이상
import { 열기, 확인, 알려진문제, 끝 } from './_도구.mjs';

const 재기 = () => {
  const 눈 = [...document.querySelectorAll('#overlay *, #pauseBtn')].filter(e => e.getClientRects().length);
  const 글 = 눈.filter(e => [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())).map(e => parseFloat(getComputedStyle(e).fontSize));
  const 단추 = 눈.filter(e => e.tagName === 'BUTTON').map(e => e.getBoundingClientRect()).map(r => Math.min(r.width, r.height));
  const 넘침 = 눈.filter(e => { const r = e.getBoundingClientRect(); return r.left < -0.5 || r.right > innerWidth + 0.5 || r.top < -0.5 || r.bottom > innerHeight + 0.5; }).length;
  return { 글: Math.min(...글), 단추: Math.min(...단추), 넘침: 넘침 + (document.documentElement.scrollWidth > innerWidth ? 1 : 0) };
};
const p = await 열기();
const 시작 = await p.값(재기); await p.찍기('시작');
확인('공통', 시작.넘침 === 0, '시작 화면이 폭 360px 안에 들어옴');
알려진문제('공통', 시작.글 >= 15 && 시작.단추 >= 44, `시작 화면 가장 작은 글자 ${시작.글.toFixed(1)}px, 가장 작은 단추 ${시작.단추.toFixed(1)}px`);
await p.누르기('start', 'easy'); const 게임 = await p.값(재기); await p.찍기('게임');
알려진문제('공통', 게임.단추 >= 44, `게임 화면 일시정지 단추 ${게임.단추.toFixed(1)}px`);
await 끝();
