/**
 * 라이팅 채점 엔진 (원본 Writing King GRADING · ERROR TYPE CLASSIFIER 그대로 이식)
 *
 * - 정답 판정: 공백·따옴표 정리, 축약형 펼치기, 쉼표 무시 후 en 또는 alts 와 비교
 * - 차이 표시: 단어 단위 LCS로 정답에서 틀린 단어 밑줄
 * - 설명 문장, 오답 유형 13가지 (리포트용)
 * ⚠️ 결과가 원본과 같아야 함: 바꿀 때는 sh scripts/check-writing-grading/run.sh "<원본 html>" 로 비교 검사
 */
import type { WritingSentence } from '../api';

export function escapeHtml(str: string): string {
  return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

export function shuffle<T>(a: T[]): T[] {
  const r = a.slice();
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
}

/* ---------------- 정답 판정 ---------------- */

export function expandContractions(s: string): string {
  return s.replace(/\b([Ww])on't\b/g, (_m, w) => (w === 'W' ? 'Will' : 'will') + ' not').replace(/\b([Ss])han't\b/g, (_m, c) => (c === 'S' ? 'Shall' : 'shall') + ' not')
    .replace(/\b([Cc])an't\b/g, '$1annot').replace(/\b([A-Za-z]+)n't\b/g, '$1 not').replace(/\b([Cc])an not\b/g, '$1annot')
    .replace(/\b([Ii])'m\b/g, '$1 am').replace(/\b([A-Za-z]+)'re\b/g, '$1 are').replace(/\b([A-Za-z]+)'ve\b/g, '$1 have').replace(/\b([A-Za-z]+)'ll\b/g, '$1 will')
    .replace(/\b(I|you|he|she|we|they|it)'d\b/gi, '$1 would').replace(/\b([Ll])et's\b/g, '$1et us').replace(/\b(he|she|it|that|there|here|what|who|where|how)'s\b/gi, '$1 is');
}

export function normalizeSentence(str: string): string {
  const base = str.trim().replace(/\s+/g, ' ').replace(/[‘’]/g, "'").replace(/[“”]/g, '"');
  return expandContractions(base).replace(/\s+/g, ' ');
}

export function answersOf(s: WritingSentence): string[] {
  return [s.en].concat(s.alts || []);
}

const cmpForm = (x: string) => normalizeSentence(x).replace(/,/g, '').replace(/\s+/g, ' ').trim();

export function isCorrect(user: string, s: WritingSentence): boolean {
  const u = cmpForm(user);
  return answersOf(s).some(c => cmpForm(c) === u);
}

/* ---------------- 차이 분석 ---------------- */

interface CaseMismatch { correctIdx: number; userIdx: number; correct: string; mine: string }

export interface Diff {
  userWords: string[];
  correctWords: string[];
  userMatched: boolean[];
  correctMatched: boolean[];
  caseMismatches: CaseMismatch[];
  score: number;
  target?: string;
}

export function diffWords(userStr: string, correctStr: string): Diff {
  const userWords = normalizeSentence(userStr).split(' ').filter(Boolean), correctWords = normalizeSentence(correctStr).split(' ').filter(Boolean);
  const m = userWords.length, n = correctWords.length, dp = Array.from({ length: m + 1 }, () => new Array<number>(n + 1).fill(0));
  for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) dp[i][j] = userWords[i - 1].toLowerCase() === correctWords[j - 1].toLowerCase() ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]);
  const correctMatched = new Array<boolean>(n).fill(false), userMatched = new Array<boolean>(m).fill(false), caseMismatches: CaseMismatch[] = [];
  let i = m, j = n;
  while (i > 0 && j > 0) {
    if (userWords[i - 1].toLowerCase() === correctWords[j - 1].toLowerCase()) {
      if (userWords[i - 1] === correctWords[j - 1]) { correctMatched[j - 1] = true; userMatched[i - 1] = true; }
      else caseMismatches.push({ correctIdx: j - 1, userIdx: i - 1, correct: correctWords[j - 1], mine: userWords[i - 1] });
      i--; j--;
    } else if (dp[i - 1][j] >= dp[i][j - 1]) i--; else j--;
  }
  return { userWords, correctWords, userMatched, correctMatched, caseMismatches, score: dp[m][n] };
}

export function bestDiff(user: string, s: WritingSentence): Diff {
  let best: Diff | null = null;
  answersOf(s).forEach(c => { const d = diffWords(user, c); d.target = c; if (!best || d.score > best.score) best = d; });
  return best!;
}

/** 정답 문장 (틀린 단어는 <u>) — HTML */
export function buildUnderlinedCorrect(diff: Diff): string {
  return diff.correctWords.map((w, idx) => diff.correctMatched[idx] ? escapeHtml(w) : '<u>' + escapeHtml(w) + '</u>').join(' ');
}

export function levenshtein(a: string, b: string): number {
  const m = a.length, n = b.length, dp: number[][] = [];
  for (let i = 0; i <= m; i++) dp.push([i]);
  for (let j = 1; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) {
    const cost = a[i - 1] === b[j - 1] ? 0 : 1;
    let best = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) best = Math.min(best, dp[i - 2][j - 2] + 1);
    dp[i][j] = best;
  }
  return dp[m][n];
}

const stripP = (w: string) => w.replace(/[.!?,]+$/, '');

function classifyDiffPairs(missing: string[], extra: string[]) {
  const punctuationPairs: { correct: string; mine: string }[] = [], spellingPairs: { correct: string; mine: string }[] = [], otherMissing: string[] = [], otherExtra: string[] = [];
  if (missing.length === extra.length) {
    for (let i = 0; i < missing.length; i++) {
      const m = missing[i], e = extra[i];
      if (m === e) continue;
      if (stripP(m) === stripP(e)) { punctuationPairs.push({ correct: m, mine: e }); continue; }
      const dist = levenshtein(m.toLowerCase(), e.toLowerCase()), maxLen = Math.max(m.length, e.length);
      if (dist > 0 && dist <= Math.max(1, Math.ceil(maxLen * 0.4))) spellingPairs.push({ correct: m, mine: e }); else { otherMissing.push(m); otherExtra.push(e); }
    }
  } else { otherMissing.push(...missing); otherExtra.push(...extra); }
  return { punctuationPairs, spellingPairs, otherMissing, otherExtra };
}

function describeCaseMismatch(p: { correct: string; mine: string }): string {
  const c = p.correct.charAt(0), m = p.mine.charAt(0);
  if (c === c.toUpperCase() && c !== c.toLowerCase() && m === m.toLowerCase() && m !== m.toUpperCase()) return "'" + escapeHtml(p.mine) + "'을(를) '" + escapeHtml(p.correct) + "'처럼 <b>대문자</b>로 시작해주세요!";
  if (c === c.toLowerCase() && c !== c.toUpperCase() && m === m.toUpperCase() && m !== m.toLowerCase()) return "'" + escapeHtml(p.mine) + "'을(를) '" + escapeHtml(p.correct) + "'처럼 <b>소문자</b>로 써주세요!";
  return "'" + escapeHtml(p.mine) + "' → '" + escapeHtml(p.correct) + "'처럼 대소문자를 다시 확인해주세요!";
}

function diffParts(diff: Diff) {
  const caseMismatches = diff.caseMismatches || [], cc = new Set(caseMismatches.map(c => c.correctIdx)), cu = new Set(caseMismatches.map(c => c.userIdx));
  const missing = diff.correctWords.filter((_w, i) => !diff.correctMatched[i] && !cc.has(i)), extra = diff.userWords.filter((_w, i) => !diff.userMatched[i] && !cu.has(i));
  return { caseMismatches, missing, extra };
}

function bag(arr: string[]) { return arr.map(w => stripP(w).toLowerCase()).sort().join(' '); }
function isOrderOnly(missing: string[], extra: string[]) { return missing.length > 0 && missing.length === extra.length && bag(missing) === bag(extra); }

/** 틀린 이유 설명 — HTML */
export function explainDiff(diff: Diff): string {
  const { caseMismatches, missing, extra } = diffParts(diff);
  if (!missing.length && !extra.length && !caseMismatches.length) return '띄어쓰기를 다시 한번 확인해보세요!';
  if (isOrderOnly(missing, extra)) return '단어는 모두 맞았는데 <b>순서</b>가 달라요! 영어 순서(누가 → 하다 → 무엇을/어디서)를 떠올려 보세요.';
  const { punctuationPairs, spellingPairs, otherMissing, otherExtra } = classifyDiffPairs(missing, extra), parts: string[] = [];
  if (caseMismatches.length) parts.push(caseMismatches.map(describeCaseMismatch).join(' '));
  if (punctuationPairs.length) parts.push(punctuationPairs.map(p => "'" + escapeHtml(p.mine) + "'").join(', ') + ' 뒤에 문장부호(. ? ,)를 확인하세요!');
  if (spellingPairs.length) parts.push(spellingPairs.map(p => "'" + escapeHtml(p.mine) + "' → '" + escapeHtml(p.correct) + "'").join(', ') + '처럼 철자나 형태가 달라요. 다시 확인해보세요!');
  if (otherMissing.length && !otherExtra.length) parts.push('문장에서 <b>' + otherMissing.map(escapeHtml).join(', ') + '</b> 부분이 빠졌어요. 밑줄 친 곳을 채워 다시 써보세요!');
  else if (otherExtra.length && !otherMissing.length) parts.push('<b>' + otherExtra.map(escapeHtml).join(', ') + '</b> 같은 필요 없는 단어가 들어갔어요.');
  else if (otherMissing.length && otherExtra.length) parts.push('<b>' + otherExtra.map(escapeHtml).join(', ') + '</b> 대신 <b>' + otherMissing.map(escapeHtml).join(', ') + '</b>를 써야 해요. 동사 형태나 단어를 다시 확인해보세요!');
  return parts.length ? parts.join(' ') : '띄어쓰기나 대소문자를 다시 한번 확인해보세요!';
}

/* ---------------- 오답 유형 (리포트용) ---------------- */

export type ErrType = 'form' | 'be' | 'aux' | 'article' | 'prep' | 'pron' | 'order' | 'missing' | 'extra' | 'spell' | 'case' | 'punct' | 'word';

export const ERR: Record<ErrType, { label: string; icon: string; tip: string }> = {
  form: { label: '단어 형태 변화', icon: '🔄', tip: '주어와 시제에 맞게 단어 모양(-s, -ed, -ing, 복수형, 비교급, 불규칙 변화)을 바꾸는 부분에서 실수가 많아요. 문장을 쓰기 전에 "누가? 언제?"를 먼저 묻고 동사 모양을 정하도록 지도해 주세요.' },
  be: { label: 'be동사 선택', icon: '🟦', tip: 'am / is / are, was / were를 주어와 시제에 맞게 고르는 연습이 더 필요해요. 주어(I, He, They)를 손가락으로 짚고 짝꿍 be동사를 말해 보는 연습이 효과적이에요.' },
  aux: { label: '조동사·부정어', icon: '🧩', tip: "don't / doesn't / didn't, will, can, have 같은 '도우미 동사'와 그 뒤의 동사원형을 헷갈려요. \"도우미 뒤에는 동사 원래 모양!\" 규칙을 반복해 주세요." },
  article: { label: '관사 a / an / the', icon: '🅰️', tip: '명사 앞의 a / an / the를 빠뜨리거나 잘못 쓰는 경우가 있어요. 명사를 쓸 때 "하나인가? 정해진 것인가?"를 묻는 습관을 길러 주세요.' },
  prep: { label: '전치사', icon: '📍', tip: 'in / on / at, for / during 처럼 짧은 연결어를 헷갈려요. 그림이나 실제 물건으로 위치·시간을 말해 보면 오래 기억해요.' },
  pron: { label: '대명사·관계사', icon: '👥', tip: 'he / him / his, who / which / that 처럼 문장 속 자리에 맞는 대명사·관계사를 고르는 부분을 연습해요.' },
  order: { label: '단어 순서(어순)', icon: '🔀', tip: '단어는 알고 있지만 영어 순서(누가 → 하다 → 무엇을 → 어디서 → 언제)로 배열하는 데 어려움이 있어요. 블록 퍼즐 모드를 반복하면 효과가 좋아요.' },
  missing: { label: '단어 빠뜨림', icon: '🕳️', tip: '문장의 일부 단어를 빠뜨리는 경우가 많아요. 다 쓴 뒤 한글 문장과 한 단어씩 맞춰 보는 "끝까지 확인하기" 습관을 길러 주세요.' },
  extra: { label: '불필요한 단어', icon: '➕', tip: '필요 없는 단어를 더 넣는 경우가 있어요. 한국어를 그대로 옮기기보다 오늘 배운 문장 틀에 맞춰 쓰도록 지도해 주세요.' },
  spell: { label: '철자', icon: '🔤', tip: '단어 철자 실수가 있어요. 자주 틀리는 단어를 소리 내어 읽으며 3번씩 써 보면 좋아요.' },
  case: { label: '대문자·소문자', icon: '🔠', tip: '문장의 첫 글자와 사람 이름(Tim, Emily)은 대문자로 써야 해요. 다 쓴 뒤 첫 글자를 확인하는 습관을 길러 주세요.' },
  punct: { label: '문장부호(. ?)', icon: '❗', tip: '문장 끝의 마침표(.)나 물음표(?)를 빠뜨리는 경우가 많아요. 문장을 끝낼 때마다 "점 찍기!"를 외치게 해 주세요.' },
  word: { label: '단어 선택', icon: '📝', tip: '뜻에 맞는 단어를 고르는 데 실수가 있어요. 오늘의 핵심 단어와 표현을 따라말하기로 다시 익혀 주세요.' },
};

const W_BE = new Set('am is are was were be been being'.split(' '));
const W_AUX = new Set('do does did not will would can could should must may might have has had shall cannot'.split(' '));
const W_ART = new Set('a an the'.split(' '));
const W_PREP = new Set('in on at to for from with of by about during until since into over under near behind between after before like as than without through around across along'.split(' '));
const W_PRON = new Set('i me my mine you your yours he him his she her hers it its we us our ours they them their theirs who whom whose which that what where when why how this these those myself yourself himself herself itself ourselves themselves someone somebody something anyone anybody anything everyone everything nobody nothing'.split(' '));
const IRR: Record<string, string> = {};
('go went gone|eat ate eaten|see saw seen|take took taken|give gave given|come came come|make made made|buy bought bought|bring brought brought|think thought thought|teach taught taught|catch caught caught|run ran run|swim swam swum|drink drank drunk|sing sang sung|ride rode ridden|drive drove driven|write wrote written|break broke broken|speak spoke spoken|fall fell fallen|forget forgot forgotten|get got gotten|have had had|do did done|be was been|be were been|meet met met|leave left left|lose lost lost|tell told told|say said said|find found found|feel felt felt|keep kept kept|sleep slept slept|sit sat sat|stand stood stood|build built built|send sent sent|spend spent spent|lend lent lent|know knew known|grow grew grown|fly flew flown|draw drew drawn|wear wore worn|begin began begun|choose chose chosen|hear heard heard|win won won|hold held held|read read read|put put put|cut cut cut|hit hit hit|child children children|man men men|woman women women|foot feet feet|tooth teeth teeth|mouse mice mice|good better best|bad worse worst|many more most|much more most|little less least|leaf leaves leaves|knife knives knives|wolf wolves wolves')
  .split('|').forEach(g => { const w = g.split(' '); w.forEach(x => { if (!IRR[x]) IRR[x] = w[0]; }); });

function stemOf(w: string) {
  w = w.toLowerCase(); w = IRR[w] || w;
  for (const suf of ['iest', 'ier', 'ied', 'ies', 'ing', 'est', 'ed', 'er', 'es', 's', 'd']) if (w.length > suf.length + 2 && w.endsWith(suf)) return w.slice(0, -suf.length);
  return w;
}
function isInflection(a: string, b: string) {
  a = a.toLowerCase(); b = b.toLowerCase(); if (a === b) return false;
  const sa = stemOf(a), sb = stemOf(b); if (sa === sb) return true;
  if (sa.length >= 3 && sb.length >= 3 && (sa.startsWith(sb) || sb.startsWith(sa)) && Math.abs(sa.length - sb.length) <= 2) return true;
  return false;
}
function wordClass(w: string): ErrType | null {
  w = stripP(w).toLowerCase();
  if (W_BE.has(w)) return 'be'; if (W_AUX.has(w)) return 'aux'; if (W_ART.has(w)) return 'article'; if (W_PREP.has(w)) return 'prep'; if (W_PRON.has(w)) return 'pron';
  return null;
}
function pairType(c: string, m: string): ErrType {
  const sc = stripP(c), sm = stripP(m);
  if (sc === sm) return 'punct';
  if (sc.toLowerCase() === sm.toLowerCase()) return 'case';
  const kc = wordClass(sc), km = wordClass(sm);
  if (kc && km) return kc === km ? kc : (kc === 'be' || km === 'be' ? 'be' : kc);
  if (isInflection(sc, sm)) return 'form';
  if (kc || km) return (kc || km)!;
  const d = levenshtein(sc.toLowerCase(), sm.toLowerCase());
  if (d > 0 && d <= Math.max(1, Math.ceil(Math.max(sc.length, sm.length) * 0.4))) return 'spell';
  return 'word';
}

export function classifyErrors(user: string, s: WritingSentence): ErrType[] {
  const diff = bestDiff(user, s), { caseMismatches, missing, extra } = diffParts(diff), types = new Set<ErrType>();
  if (caseMismatches.length) types.add('case');
  if (isOrderOnly(missing, extra)) { types.add('order'); return [...types]; }
  const mset = missing.map(w => stripP(w).toLowerCase()), eset = extra.map(w => stripP(w).toLowerCase());
  const moved = mset.filter(w => eset.includes(w));
  if (moved.length) types.add('order');
  const M = missing.filter(w => !moved.includes(stripP(w).toLowerCase())), E = extra.filter(w => !moved.includes(stripP(w).toLowerCase()));
  const usedE = new Set<number>();
  M.forEach(c => {
    let bi = -1, bs = -1;
    E.forEach((e, ei) => {
      if (usedE.has(ei)) return;
      const sc = stripP(c).toLowerCase(), se = stripP(e).toLowerCase();
      const sim = sc === se ? 10 : isInflection(sc, se) ? 8 : (wordClass(sc) && wordClass(sc) === wordClass(se)) ? 7 : (levenshtein(sc, se) <= Math.ceil(Math.max(sc.length, se.length) * 0.4) ? 6 : 0);
      if (sim > bs) { bs = sim; bi = ei; }
    });
    if (bi >= 0 && (bs > 0 || M.length === E.length)) { usedE.add(bi); types.add(pairType(c, E[bi])); }
    else { const k = wordClass(c); types.add(k || 'missing'); }
  });
  E.forEach((e, ei) => { if (usedE.has(ei)) return; const k = wordClass(e); types.add(k || 'extra'); });
  if (!types.size) types.add('word');
  return [...types];
}

/* ---------------- 게임 문제 만들기 ---------------- */

export interface Tile { id: string; w: string }

/** 블록 섞기 (정답 순서와 같으면 다시 섞음) */
export function makeTiles(s: WritingSentence): Tile[] {
  const toks = s.en.split(' ').map((w, i) => ({ id: 't' + i, w }));
  let sh = shuffle(toks), tries = 0;
  while (sh.map(t => t.w).join(' ') === s.en && toks.length > 1 && tries++ < 8) sh = shuffle(toks);
  return sh;
}

/** 첫 글자 힌트: "I am a student." → "I a_ a s______." */
export function firstLetterHint(en: string): string {
  return en.split(' ').map(w => w.replace(/^([A-Za-z])([A-Za-z']*)/, (_m, a, b) => a + b.replace(/[A-Za-z]/g, '_'))).join(' ');
}

const tileNorm = (w: string) => normalizeSentence(w).replace(/[,.!?]/g, '').toLowerCase();

/** 블록 게임: 앞에서부터 몇 개 블록이 맞았는지 */
export function correctPrefix(words: string[], s: WritingSentence): number {
  let best = 0;
  answersOf(s).forEach(a => {
    const aw = normalizeSentence(a).split(' ').map(tileNorm).filter(Boolean);
    let got: string[] = [], k = 0;
    for (const w of words) {
      got = got.concat(normalizeSentence(w).split(' ').map(tileNorm).filter(Boolean));
      if (got.length <= aw.length && got.every((x, i) => x === aw[i])) k++; else break;
    }
    best = Math.max(best, k);
  });
  return best;
}
