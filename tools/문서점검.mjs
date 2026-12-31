// 문서 점검: 빈칸, 기능 번호, 화면 번호, 상태 값, [미정], 길이를 확인한다. 실행: node tools/문서점검.mjs
import { readFileSync, existsSync } from 'node:fs';
const bad = [], warn = [];
const read = f => existsSync(f) ? readFileSync(f, 'utf8') : (bad.push(`${f} 없음`), '');
const files = { 규칙: 'CLAUDE.md', 설계서: 'doc/설계서.md', 현황: 'doc/진행현황.md' };
const t = Object.fromEntries(Object.entries(files).map(([k, f]) => [k, read(f)]));
const section = (s, h) => (s.split(/^## /m).find(x => x.startsWith(h)) || '');
const rows = s => s.split('\n').filter(l => /^\|\s*F-\d+/.test(l)).map(l => l.split('|').slice(1, -1).map(c => c.trim()));

for (const [k, f] of Object.entries(files)) {
  const n = (t[k].match(/\{\{/g) || []).length;
  if (n) bad.push(`${f}: 안 채운 칸 ${n}개`);
}
const spec = rows(section(t.설계서, '1.').split(/^### /m)[0]), now = rows(section(t.현황, '2.'));
const dup = a => a.filter((x, i) => a.indexOf(x) !== i);
const sid = spec.map(r => r[0]), nid = now.map(r => r[0]);
for (const d of dup(sid)) bad.push(`설계서: ${d} 번호가 두 번 나옴`);
for (const d of dup(nid)) bad.push(`진행현황: ${d} 상태가 두 줄`);
for (const r of spec) {
  if (!nid.includes(r[0])) bad.push(`${r[0]}: 설계서에는 있고 진행현황에는 없음`);
  if (!r[3]) bad.push(`${r[0]}: 끝난 기준이 비어 있음`);
}
for (const r of now) {
  if (!sid.includes(r[0])) bad.push(`${r[0]}: 진행현황에는 있고 설계서에는 없음`);
  if (!['대기', '만드는 중', 'Master 확인 대기', '완료'].includes(r[1])) bad.push(`${r[0]}: 상태 값 "${r[1]}"은 쓰지 않음`);
}
const lines = s => s.split('\n').length;
if (lines(t.규칙) > 60) warn.push(`CLAUDE.md ${lines(t.규칙)}줄: 60줄 안으로 줄이기`);
if (lines(t.현황) > 100) warn.push(`진행현황 ${lines(t.현황)}줄: 끝난 줄 지우기`);
if (lines(t.설계서) > 500) warn.push(`설계서 ${lines(t.설계서)}줄: 영역별로 나눌 때`);
// 화면 번호가 2장에 있는지, 목표 범위가 정해졌는지, [미정]이 어디인지
const screens = [...section(t.설계서, '2.').matchAll(/^\|\s*(\d+)\./gm)].map(m => m[1]);
for (const r of spec) for (const n of (r[2].match(/\d+/g) || []))
  if (!screens.includes(n)) bad.push(`${r[0]}: 화면 ${n}이 설계서 2장에 없음`);
const goal = section(t.설계서, '0.').split('\n').find(l => l.startsWith('| 목표 범위')) || '';
if (goal.includes('[미정]')) bad.push('설계서 0장: 목표 범위가 [미정]. 만들기 전에 Master가 정할 것');
for (const [k, f] of [['설계서', files.설계서], ['현황', files.현황]])
  t[k].split('\n').forEach((l, i) => { if (l.includes('[미정]') && !l.startsWith('>') && l !== goal) warn.push(`${f} ${i + 1}째 줄 [미정]: ${l.replace(/^\|\s*/, '').split('|')[0].trim()}`); });
bad.forEach(x => console.log('고칠 것  ' + x)); warn.forEach(x => console.log('살펴볼 것  ' + x));
console.log(bad.length ? `\n점검 실패: ${bad.length}건` : `\n점검 통과 (기능 ${spec.length}개)`);
process.exit(bad.length ? 1 : 0);
