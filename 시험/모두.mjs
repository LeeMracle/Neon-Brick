// 시험 모두 돌리기: 시험/F-*.mjs를 함께 돌리고 하나라도 실패하면 1로 끝난다. 실행: npm test
import { readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';

const 여기 = fileURLToPath(new URL('.', import.meta.url));
const 파일들 = readdirSync(여기).filter(f => f.normalize('NFC').startsWith('F-') && f.endsWith('.mjs')).sort();
const 결과 = await Promise.all(파일들.map(f => new Promise(ok => {
  let 글 = '';
  const p = spawn(process.execPath, [여기 + f]);
  p.stdout.on('data', d => { 글 += d; }); p.stderr.on('data', d => { 글 += d; });
  p.on('close', code => ok({ f, code, 글 }));
})));
for (const r of 결과) console.log(`[${r.f}]\n${r.글.trimEnd()}\n`);
const 나쁨 = 결과.filter(r => r.code !== 0);
console.log(나쁨.length ? `시험 실패: ${나쁨.map(r => r.f).join(', ')}` : `시험 통과: 파일 ${결과.length}개`);
process.exit(나쁨.length || !결과.length ? 1 : 0);
