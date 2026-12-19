/**
 * ① 문장 spelling 연습 (Lv1~8, 원본 startSpell · spRender · spKey · spNextChunk)
 * 덩어리(sk)마다 보고 2번 따라 쓰고 → 안 보고 1번. 안 보고 쓰다 틀리면 다시 보고 2번부터.
 * 글자만 치면 됨 (띄어쓰기·문장부호·대문자는 자동, 문장 끝 부호만 직접)
 */
import { useEffect, useReducer, useRef } from 'react';
import type { WritingSentence } from '../api';
import { speakText } from '../speech';
import { SFX } from './sfx';
import { comboFx, fireConfetti, keyFly, wordCelebrate } from './effects';

interface Props {
  sentences: WritingSentence[];
  onPass: (result: { first: number; chunks: number; miss: Record<string, number> }) => void;
  /** 덩어리 완성·안 보고 쓰다 틀림마다 (코인·콤보) */
  onAnswer?: (ok: boolean, el?: Element | null) => void;
}

const KB_ROWS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];
const PUNCT: [string, string][] = [['.', '마침표'], ['?', '물음표'], ['!', '느낌표']];
const isLetter = (c: string) => /[A-Za-z]/.test(c);
const PAST_READ = /\b(yesterday|last|ago|many times)\b|^Tim read |^I read a book written/i;
const WORD_SAY: Record<string, string> = { lives: 'livs', live: 'liv' };

/** 덩어리 읽기: read(과거형)·live/lives 발음 보정 (원본 spSayChunk · sayWord) */
function sayChunk(text: string, sentence: string) {
  speakText(text.split(' ').map(w => {
    const c = w.replace(/[^A-Za-z']/g, '');
    if (!/^(read|lives|live)$/i.test(c)) return w;
    const lw = c.toLowerCase();
    const said = lw === 'read' && PAST_READ.test(sentence) ? 'red' : WORD_SAY[lw] || lw;
    return w.replace(c, said);
  }).join(' '));
}

interface Game {
  started: boolean;
  si: number; ci: number; rep: number;
  phase: 'type' | 'sent' | 'done';
  locked: boolean;
  target: string[]; letters: number[]; li2: number; endP: number;
  filled: Set<number>; modelOk: Set<number>;
  hintb: number | null; peek: number | null; hintKey: string | null; badKey: string | null; badKeyN: number;
  showModelAll: boolean;
  stepMsg: 'fail' | 'sent' | null;
  slotsDone: boolean; sentDone: boolean; shakeN: number;
  tMiss: number; chunkBad: boolean; streak: number;
  firstTry: number; chunks: number; miss: Record<string, number>;
}

export default function SpellStage({ sentences, onPass, onAnswer }: Props) {
  const [, render] = useReducer((x: number) => x + 1, 0);
  const G = useRef<Game>({
    started: false, si: 0, ci: 0, rep: 0, phase: 'type', locked: true,
    target: [], letters: [], li2: 0, endP: -1, filled: new Set(), modelOk: new Set(),
    hintb: null, peek: null, hintKey: null, badKey: null, badKeyN: 0, showModelAll: false, stepMsg: null,
    slotsDone: false, sentDone: false, shakeN: 0, tMiss: 0, chunkBad: false, streak: 0, firstTry: 0, chunks: 0, miss: {},
  }).current;
  const timers = useRef<number[]>([]);
  const alive = useRef(true);
  const cardRef = useRef<HTMLDivElement>(null);
  const slotsRef = useRef<HTMLDivElement>(null);
  const kbRef = useRef<HTMLDivElement>(null);

  const later = (fn: () => void, ms: number) => { timers.current.push(window.setTimeout(() => { if (alive.current) fn(); }, ms)); };
  useEffect(() => () => { alive.current = false; timers.current.forEach(clearTimeout); }, []);

  const cur = () => {
    const s = sentences[G.si];
    const ch = s.sk && s.sk.length ? s.sk : [s.en];
    return { s, ch, text: ch[G.ci] };
  };

  /** 한 번(rep) 새로 그리기 (원본 spRender) */
  const setupRep = () => {
    const { ch, text } = cur();
    G.phase = 'type'; G.locked = false; G.tMiss = 0; G.li2 = 0;
    G.target = [...text];
    G.endP = G.ci === ch.length - 1 && /[.?!]/.test(G.target[G.target.length - 1]) ? G.target.length - 1 : -1;
    G.letters = G.target.map((c, i) => (isLetter(c) || i === G.endP ? i : -1)).filter(i => i >= 0);
    G.filled = new Set(); G.modelOk = new Set(); G.hintb = null; G.peek = null; G.hintKey = null;
    G.showModelAll = false; G.stepMsg = null; G.slotsDone = false; G.sentDone = false;
    render();
  };

  const chunkStart = () => {
    G.rep = 0; G.chunkBad = false; setupRep();
    later(() => sayChunk(cur().text, cur().s.en), 350);
  };

  const start = () => { G.started = true; SFX.ok(); chunkStart(); };

  const nextChunk = (clean: boolean) => {
    const { s, ch } = cur();
    if (clean) { G.streak++; if (G.streak >= 2) comboFx(G.streak); } else G.streak = 0;
    const comboWait = clean && G.streak >= 2 ? 1300 : 300;
    if (G.ci + 1 < ch.length) { G.ci++; later(chunkStart, comboWait); return; }
    // 문장 완성
    G.phase = 'sent'; G.locked = true; G.sentDone = true; G.stepMsg = 'sent'; render();
    later(() => { speakText(s.en); SFX.wordDone(); fireConfetti(24); }, comboWait);
    later(() => {
      G.si++; G.ci = 0;
      if (G.si < sentences.length) chunkStart();
      else { G.phase = 'done'; SFX.fanfare(); fireConfetti(24); onPass({ first: G.firstTry, chunks: G.chunks, miss: G.miss }); }
    }, 3200);
  };

  /** 글자 입력 (원본 spKey) */
  const key = (c: string, btn?: Element | null) => {
    if (!G.started || G.locked || G.phase !== 'type') return;
    const blind = G.rep === 2, ti = G.letters[G.li2], want = G.target[ti].toLowerCase();
    const b = btn ?? kbRef.current?.querySelector(`.wkt-key[data-k="${CSS.escape(c)}"]`) ?? null;
    if (b) { b.classList.remove('wkt-press'); void (b as HTMLElement).offsetWidth; b.classList.add('wkt-press'); }
    if (c === want) {
      SFX.key(Math.min(G.li2 + 1, 12));
      G.filled.add(ti); G.modelOk.add(ti); G.hintb = null; G.hintKey = null;
      const slot = slotsRef.current?.querySelector(`.wkt-sp-slot[data-i="${ti}"]`) as HTMLElement | null;
      keyFly(b, slot, G.target[ti]);
      G.li2++; G.tMiss = 0;
      if (G.li2 < G.letters.length) { render(); return; }
      G.locked = true; G.slotsDone = true; render();
      later(() => {
        sayChunk(cur().text, cur().s.en);
        if (!blind) { wordCelebrate(1, slotsRef.current, cardRef.current); later(() => { G.rep++; setupRep(); }, 1300); return; }
        const clean = !G.chunkBad; G.chunks++; if (clean) G.firstTry++;
        onAnswer?.(true, slotsRef.current);
        wordCelebrate(clean ? 2 : 1, slotsRef.current, cardRef.current);
        later(() => nextChunk(clean), 1500);
      }, 250);
    } else {
      SFX.keyBad(); G.tMiss++;
      G.badKey = c; G.badKeyN++; later(() => { G.badKey = null; render(); }, 420);
      if (!blind) {
        G.hintb = ti;
        if (G.tMiss >= 2) G.hintKey = want;
        render();
        return;
      }
      // 안 보고 쓰다 틀림 → 정답을 잠깐 보여 주고 다시 보고 2번
      const { text } = cur();
      G.locked = true; G.chunkBad = true; G.streak = 0; G.miss[text] = (G.miss[text] || 0) + 1;
      onAnswer?.(false);
      G.showModelAll = true; G.peek = ti; G.stepMsg = 'fail'; G.shakeN++; render();
      later(() => { G.rep = 0; setupRep(); later(() => sayChunk(cur().text, cur().s.en), 300); }, 2200);
    }
  };

  // 물리 키보드 (한글 입력 상태여도 KeyA → a)
  const keyRef = useRef(key);
  keyRef.current = key;
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
      if ((e.target as HTMLElement)?.matches?.('input,textarea')) return;
      const m = /^Key([A-Z])$/.exec(e.code);
      const c = /^[a-zA-Z.?!]$/.test(e.key) ? e.key.toLowerCase() : m ? m[1].toLowerCase() : null;
      if (!c) return;
      e.preventDefault();
      keyRef.current(c);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  if (!G.started) {
    return (
      <div className="wkt-st-intro wkt-pop">
        <div className="wkt-st-big">✏️</div>
        <div className="wkt-st-title">문장 spelling 연습</div>
        <div className="wkt-st-desc">덩어리마다 보고 <b>2번</b> 따라 쓰고,<br />안 보고 <b>1번</b> 기억해서 써요.</div>
        <div className="wkt-st-n">문장 {sentences.length}개</div>
        <button className="wkt-st-start" onClick={start}>START ▶</button>
      </div>
    );
  }
  if (G.phase === 'done') return null;

  const { s, ch, text } = cur();
  const blind = G.rep === 2, multi = ch.length > 1;
  const curIdx = G.letters[G.li2];
  const typ = (i: number) => isLetter(G.target[i]) || i === G.endP;
  const words: number[][] = []; let w: number[] = [];
  G.target.forEach((c, i) => { if (c === ' ') { if (w.length) words.push(w); w = []; } else w.push(i); });
  if (w.length) words.push(w);

  const modelChar = (i: number) => {
    const c = G.target[i];
    if (blind && typ(i) && !G.showModelAll && !G.modelOk.has(i)) return i === G.endP ? '_' : '?';
    return c;
  };
  const dimWords = (arr: string[], cls: string) => arr.flatMap((c, k) => c.split(' ').map((x, j) => <span key={`${cls}${k}-${j}`} className={`wkt-ty-word wkt-ck-dim ${cls}`}>{x}</span>));
  const step = G.stepMsg === 'fail'
    ? <><b style={{ background: 'linear-gradient(180deg,color-mix(in srgb, #ff1a29 16%, var(--panel)),#ff6a74)' }}>앗!</b> 다시 <b>2번</b> 보고 연습해요 💪</>
    : G.stepMsg === 'sent'
      ? <><b style={{ background: 'linear-gradient(180deg,#9cf0b8,#4bb543)' }}>완성</b> 문장 {G.si + 1}을(를) 다 썼어요! 🎉</>
      : blind ? <><b>기억</b> 이번엔 안 보고 기억해서 써요!</> : <>{multi ? '덩어리를' : '문장을'} 보고 똑같이 쳐요 ({G.rep + 1}/2)</>;

  return (
    <>
      <div className="wkt-sp-meta"><span>🔤 ① 문장 spelling 연습</span><span>문장 {G.si + 1} / {sentences.length} · 덩어리 {G.ci + 1} / {ch.length}</span></div>
      <div className="wkt-sp-prog">{sentences.map((_, i) => <i key={i} className={`${i < G.si ? 'wkt-on' : ''}${i === G.si ? ' wkt-cur' : ''}`} />)}</div>
      <div className="wkt-rep-dots">
        {[0, 1, 2].map(r => (
          <span key={r} style={{ display: 'contents' }}>
            {r > 0 && <i>›</i>}
            <span className={`${r < G.rep ? 'wkt-on' : ''}${r === G.rep ? ' wkt-cur' : ''}${r === 2 ? ' wkt-last' : ''}`}>{r < 2 ? r + 1 : 'quiz'}</span>
          </span>
        ))}
      </div>
      <div className="wkt-sp-step">{step}</div>
      <div key={G.shakeN} ref={cardRef} className={`wkt-sp-card wkt-sp-card2${blind ? ' wkt-recall' : ''}${G.sentDone ? ' wkt-sent-done' : ''}${G.stepMsg === 'fail' ? ' wkt-shake' : ''}`}>
        <button className="wkt-sp-listen" aria-label="듣기" onClick={() => sayChunk(text, s.en)}>🔊<small>듣기</small></button>
        <div className="wkt-sp-body">
          <div className={`wkt-ty-model wkt-sm${multi ? ' wkt-multi' : ''}${blind && !G.showModelAll ? ' wkt-hide' : ''}`}>
            {multi && dimWords(ch.slice(0, G.ci), 'wkt-ck-was')}
            {words.map((wd, k) => (
              <span key={k} className="wkt-ty-word">
                {wd.map(i => (
                  <span key={i} data-i={i} className={`${i === curIdx && G.phase === 'type' && !G.locked ? 'wkt-cur' : ''}${G.modelOk.has(i) ? ' wkt-ok' : ''}${G.hintb === i ? ' wkt-hintb' : ''}${G.peek === i ? ' wkt-peek' : ''}`}>{modelChar(i)}</span>
                ))}
              </span>
            ))}
            {multi && dimWords(ch.slice(G.ci + 1), 'wkt-ck-next')}
          </div>
          <div ref={slotsRef} className={`wkt-sp-slots wkt-sm${G.slotsDone ? ' wkt-done' : ''}`}>
            {multi && ch.slice(0, G.ci).flatMap((c, k) => c.split(' ').map((x, j) => (
              <span key={`was${k}-${j}`} className="wkt-sp-word wkt-sp-was">
                {[...x].map((y, z) => <span key={z} className={`wkt-sp-slot wkt-fixed${isLetter(y) ? ' wkt-sp-donel' : ''}`}>{y}</span>)}
              </span>
            )))}
            {words.map((wd, k) => (
              <span key={k} className="wkt-sp-word">
                {wd.map(i => typ(i)
                  ? <span key={i} data-i={i} className={`wkt-sp-slot${i === G.endP ? ' wkt-sp-punct' : ''}${G.filled.has(i) ? ' wkt-fill' : ''}${i === curIdx && !G.locked ? ' wkt-cur' : ''}`}>{G.filled.has(i) ? G.target[i] : ''}</span>
                  : <span key={i} className="wkt-sp-slot wkt-fixed">{G.target[i]}</span>)}
              </span>
            ))}
          </div>
          <div className="wkt-sp-ko">{s.ko}</div>
        </div>
      </div>
      <div className="wkt-kb" ref={kbRef}>
        {KB_ROWS.map(r => (
          <div key={r} className="wkt-kb-row">
            {[...r].map(c => (
              <button key={c} data-k={c} className={`wkt-key${G.hintKey === c ? ' wkt-hint' : ''}${G.badKey === c ? ' wkt-bad' : ''}`} onClick={e => key(c, e.currentTarget)}>{c}</button>
            ))}
          </div>
        ))}
        {G.endP >= 0 && (
          <div className="wkt-kb-row wkt-kb-punct">
            {PUNCT.map(([c, n]) => (
              <button key={c} data-k={c} aria-label={n} className={`wkt-key wkt-punct${G.hintKey === c ? ' wkt-hint' : ''}${G.badKey === c ? ' wkt-bad' : ''}`} onClick={e => key(c, e.currentTarget)}>
                <b>{c}</b><small>{n}</small>
              </button>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
