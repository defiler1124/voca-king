import fs from 'fs';
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const O = require(process.argv[4]);
const N = await import(process.argv[3]);
const levels = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
let rnd = 12345; const R = () => (rnd = (rnd * 1103515245 + 12345) % 2147483648) / 2147483648;
function mutations(en) {
  const w = en.split(' '), out = [en, en.toLowerCase(), en.replace(/[.?!]$/, ''), en + ' ', '  ' + en.replace(/ /g, '  ')];
  if (w.length > 1) {
    out.push(w.slice(1).join(' '));                                   // 첫 단어 빠뜨림
    out.push(w.slice(0, -1).join(' '));                               // 마지막 단어 빠뜨림
    const i = Math.floor(R() * (w.length - 1)); const s = w.slice(); [s[i], s[i + 1]] = [s[i + 1], s[i]]; out.push(s.join(' ')); // 순서 바꿈
    const k = Math.floor(R() * w.length); const t = w.slice(); t.splice(k, 0, 'the'); out.push(t.join(' ')); // 단어 추가
    const m = Math.floor(R() * w.length); const u = w.slice(); u[m] = u[m].length > 2 ? u[m].slice(0, -2) + u[m].slice(-1) + u[m].slice(-2, -1) : u[m] + 'x'; out.push(u.join(' ')); // 철자
    const v = w.slice(); v[m] = v[m] + 's'; out.push(v.join(' '));     // 형태
    out.push(en.replace(/\bis\b/, 'are').replace(/\bam\b/, 'is'));    // be동사
    out.push(en.replace(/\ba\b/, 'the').replace(/\bin\b/, 'on'));     // 관사·전치사
    out.push(en.replace(/do not/, "don't").replace(/I am/, "I'm").replace(/is not/, "isn't")); // 축약형
    out.push(en.replace(/,/g, ''));                                   // 쉼표
    out.push(w.slice().reverse().join(' '));                          // 전부 뒤집기
  }
  return [...new Set(out)];
}
let n = 0, diffs = 0; const fails = [];
const cmp = (name, a, b, ctx) => { n++; const A = JSON.stringify(a), B = JSON.stringify(b); if (A !== B) { diffs++; if (fails.length < 10) fails.push({ name, ctx, orig: A, port: B }); } };
for (const L of levels) for (const d of L.days) for (const s of d.s) {
  for (const user of mutations(s.en)) {
    cmp('isCorrect', O.isCorrect(user, s), N.isCorrect(user, s), user);
    const od = O.bestDiff(user, s), nd = N.bestDiff(user, s);
    cmp('underline', O.buildUnderlinedCorrect(od), N.buildUnderlinedCorrect(nd), user);
    cmp('explain', O.explainDiff(od), N.explainDiff(nd), user);
    cmp('classify', O.classifyErrors(user, s), N.classifyErrors(user, s), user);
    const words = user.split(' ');
    cmp('prefix', O.correctPrefix(words, s), N.correctPrefix(words, s), user);
  }
  cmp('hint', O.firstLetterHint(s.en), N.firstLetterHint(s.en), s.en);
  for (const a of s.alts || []) cmp('alt-correct', O.isCorrect(a, s), N.isCorrect(a, s), a);
}
console.log('comparisons', n, 'differences', diffs);
if (fails.length) console.log(JSON.stringify(fails, null, 1));
