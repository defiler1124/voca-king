/**
 * ② 블록 게임 · ③ 쓰기 집중 (원본 startSentences · renderQuestion · judge · judgeTileWrong · goNext)
 * 처음 틀린 문장은 끝난 뒤 "복수전" 라운드에서 다 맞힐 때까지 다시 나옴
 * 블록 게임: 틀리면 맞은 앞부분(초록)은 두고 바로 다시 도전, 2번 틀리면 "정답 보고 넘어가기"
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import type { WrongItem, WritingSentence } from '../api';
import {
  bestDiff, buildUnderlinedCorrect, classifyErrors, correctPrefix, ERR, explainDiff, firstLetterHint,
  isCorrect, makeTiles, shuffle, type ErrType, type Tile,
} from './grading';
import { speakText } from '../speech';
import { SFX } from './sfx';
import Dots from './Dots';
import WriteKeyboard from './WriteKeyboard';

export interface SentenceResult {
  first: number;
  n: number;
  solvedRound: (number | null)[];
  errTypes: Partial<Record<ErrType, number>>;
  wrongs: WrongItem[];
}

interface Props {
  /** review: 리포트의 복습 미션 (쓰기와 같은 방식, 여러 Day 문장) */
  stage: 'block' | 'write' | 'review';
  topic: string;
  sentences: WritingSentence[];
  onPass: (r: SentenceResult) => void;
  /** 정답·오답마다 (코인·콤보) */
  onAnswer?: (ok: boolean, el?: Element | null) => void;
}

type Feedback =
  | { kind: 'ok'; retried: boolean; praise: string }
  | { kind: 'wrong'; user: string; underlined: string; explain: string; types: ErrType[] }
  | { kind: 'tileWrong'; words: string[]; keep: number; first: boolean; gaveUp: boolean };

const PRAISE = ['완벽해요!', '정답이에요!', '최고예요!', '멋져요!', '잘했어요!'];
const STAGE_NAME = { block: '🧩 ② 블록 게임', write: '✏️ ③ 쓰기 집중', review: '🔁 복습 미션' };

export default function SentenceStage({ stage, topic, sentences, onPass, onAnswer }: Props) {
  const n = sentences.length;
  const [queue, setQueue] = useState(() => shuffle(sentences.map((_, i) => i)));
  const [pos, setPos] = useState(0);
  const [round, setRound] = useState(0);
  const [roundIntro, setRoundIntro] = useState(false);
  const [firstOK, setFirstOK] = useState<boolean[]>(() => new Array(n).fill(false));
  const [solvedRound, setSolvedRound] = useState<(number | null)[]>(() => new Array(n).fill(null));
  const [pending, setPending] = useState<number[]>([]);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [shakeN, setShakeN] = useState(0);
  // 블록
  const [tiles, setTiles] = useState<Tile[]>([]);
  const [sel, setSel] = useState<string[]>([]);
  const [tries, setTries] = useState(0);
  const [needAll, setNeedAll] = useState('');
  // 쓰기
  const [value, setValue] = useState('');
  const [hint, setHint] = useState('');
  const [hint1Used, setHint1Used] = useState(false);
  const [hint2Used, setHint2Used] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const errTypes = useRef<Partial<Record<ErrType, number>>>({});
  const wrongs = useRef<WrongItem[]>([]);

  const idx = queue[pos], s = sentences[idx];
  const answered = feedback !== null && feedback.kind !== 'tileWrong';
  const tileMode = stage === 'block';

  // 문제가 바뀌면 초기화
  const qKey = `${round}-${pos}`;
  useEffect(() => {
    if (tileMode) { setTiles(makeTiles(sentences[queue[pos]])); setSel([]); setTries(0); }
    setValue(''); setHint(''); setHint1Used(false); setHint2Used(false); setFeedback(null); setNeedAll('');
    if (!tileMode) setTimeout(() => inputRef.current?.focus(), 120);
    // 문제가 바뀔 때(qKey)만 초기화
  }, [qKey]);

  useEffect(() => {
    if (answered || feedback?.kind === 'tileWrong') nextRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [feedback, answered]);

  const record = (user: string, types: ErrType[], mode: 'tile' | 'type') => {
    types.forEach(t => { errTypes.current[t] = (errTypes.current[t] || 0) + 1; });
    wrongs.current.push({ s: idx, a: user.slice(0, 160), t: types, m: mode, r: round });
  };

  const markRight = (retried: boolean) => {
    if (!retried) {
      if (round === 0) setFirstOK(f => f.map((v, i) => (i === idx ? true : v)));
      setSolvedRound(sr => sr.map((v, i) => (i === idx ? round : v)));
    }
    SFX.ok();
    onAnswer?.(true, document.querySelector('.writing-king .wkt-test-ko'));
    setFeedback({ kind: 'ok', retried, praise: PRAISE[Math.floor(Math.random() * PRAISE.length)] });
  };

  /** 쓰기 채점 (원본 judge, mode type) */
  const submitTyped = () => {
    if (answered) return;
    const user = value;
    if (!user.trim()) { inputRef.current?.focus(); return; }
    if (isCorrect(user, s)) { markRight(false); return; }
    setPending(p => [...p, idx]);
    SFX.bad(); onAnswer?.(false); setShakeN(k => k + 1);
    const types = classifyErrors(user, s);
    record(user, types, 'type');
    const diff = bestDiff(user, s);
    setFeedback({ kind: 'wrong', user, underlined: buildUnderlinedCorrect(diff), explain: explainDiff(diff), types });
  };

  /** 블록 확인 (원본 wireTiles checkBtn → judge mode tile) */
  const checkTiles = () => {
    if (answered) return;
    if (sel.length < tiles.length) { SFX.keyBad(); setNeedAll(`블록을 모두 놓아 주세요! (${sel.length}/${tiles.length})`); return; }
    setNeedAll('');
    const words = sel.map(id => tiles.find(t => t.id === id)!.w);
    const user = words.join(' ');
    if (isCorrect(user, s)) { markRight(tries > 0); return; }
    // 블록 오답 (원본 judgeTileWrong)
    const first = tries === 0;
    setTries(t => t + 1);
    SFX.bad(); onAnswer?.(false); setShakeN(k => k + 1);
    if (first) {
      setPending(p => [...p, idx]);
      let types = classifyErrors(user, s).filter(t => t !== 'case' && t !== 'punct');
      if (!types.length || (types.length === 1 && types[0] === 'word')) types = ['order'];
      record(user, types, 'tile');
    }
    setFeedback({ kind: 'tileWrong', words, keep: correctPrefix(words, s), first, gaveUp: false });
  };

  const retryTiles = () => {
    if (feedback?.kind !== 'tileWrong') return;
    SFX.click();
    setSel(sel.slice(0, feedback.keep));  // 맞은 앞부분은 그대로
    setFeedback(null);
  };

  const giveUp = () => {
    if (feedback?.kind !== 'tileWrong') return;
    SFX.click();
    setFeedback({ ...feedback, gaveUp: true });
    speakText(s.en);
  };

  const goNext = () => {
    SFX.click();
    if (pos + 1 < queue.length) { setPos(pos + 1); return; }
    if (pending.length) {
      SFX.whoosh();
      setQueue(pending.slice()); setPending([]); setPos(0); setRound(round + 1); setRoundIntro(true);
      return;
    }
    onPass({ first: firstOK.filter(Boolean).length, n, solvedRound, errTypes: errTypes.current, wrongs: wrongs.current });
  };

  const last = pos + 1 >= queue.length;
  const nextLabel = !last ? '다음 문장 ➡️' : pending.length ? '💥 복수전 라운드로!' : '🎉 결과 보기';
  const dotsAnswered = answered || (feedback?.kind === 'tileWrong');
  const answerHtml = useMemo(() => ({ __html: feedback?.kind === 'wrong' ? feedback.underlined : '' }), [feedback]);

  if (roundIntro) {
    return (
      <>
        <div className="wkt-start-hero wkt-pop">💥</div>
        <div className="wkt-start-title" style={{ color: '#d63c3c' }}>복수전 {round}라운드</div>
        <p style={{ fontSize: 14.5, lineHeight: 1.6 }}>
          {tileMode ? '블록 게임에서 틀렸던' : '틀렸던'} <b>{queue.length}문장</b>을 다시 모아서 {tileMode ? '블록으로 맞혀요' : '직접 써요'}!<br />모두 맞힐 때까지 계속돼요.
        </p>
        <div className="wkt-intro-list">{queue.map(i => <div key={i}>• {sentences[i].ko}</div>)}</div>
        <button className="wkt-big-btn wkt-check" onClick={() => { SFX.click(); setRoundIntro(false); }}>복수전 시작 ⚔️</button>
      </>
    );
  }

  const playBtn = <button className="mini-play" style={{ width: 30, height: 30, fontSize: 12, verticalAlign: 'middle' }} onClick={e => { const b = e.currentTarget; b.classList.add('playing'); speakText(s.en).finally(() => b.classList.remove('playing')); }}>▶</button>;

  return (
    <>
      <Dots queue={queue} pos={pos} answered={dotsAnswered} round={round} firstOK={firstOK} solvedRound={solvedRound} />
      {feedback?.kind === 'tileWrong' && !feedback.first && tries > 1 && <div className="wkt-round-label wkt-retry">🔁 바로 다시 도전!</div>}
      {round > 0
        ? <div className="wkt-round-label wkt-retry">💥 복수전 {round}라운드 ({pos + 1}/{queue.length})</div>
        : <div className="wkt-round-label">{STAGE_NAME[stage]} ({pos + 1}/{queue.length})</div>}
      <div className="wkt-focus-chip">🎯 {topic}</div>

      <div key={`${qKey}-${shakeN}`} className={`wkt-pop${shakeN && (feedback?.kind === 'wrong' || feedback?.kind === 'tileWrong') ? ' wkt-shake' : ''}`}>
        {tileMode ? (
          <>
            <div className="wkt-q-type">🧩 블록을 순서대로 눌러 문장을 완성하세요</div>
            <div className="wkt-test-ko">{s.ko}</div>
            <div className={`wkt-tile-answer${sel.length ? '' : ' wkt-empty'}`}>
              {sel.map(id => {
                const t = tiles.find(x => x.id === id)!;
                return <button key={id} className="wkt-tile" onClick={() => { if (answered || feedback) return; SFX.tileBack(); setSel(sel.filter(x => x !== id)); }}>{t.w}</button>;
              })}
            </div>
            <div className="wkt-tile-bank">
              {tiles.map(t => (
                <button key={t.id} className={`wkt-tile${sel.includes(t.id) ? ' wkt-used' : ''}`} onClick={() => { if (answered || feedback || sel.includes(t.id)) return; SFX.tile(sel.length); setSel([...sel, t.id]); setNeedAll(''); }}>{t.w}</button>
              ))}
            </div>
            {!feedback && (
              <div className="wkt-row-btns">
                <button className="wkt-big-btn wkt-ghost" style={{ flex: 1 }} onClick={() => { SFX.tileBack(); setSel([]); }}>↺ 다시</button>
                <button className="wkt-big-btn wkt-check" style={{ flex: 2 }} onClick={checkTiles}>확인 ✅</button>
              </div>
            )}
            {needAll && <p className="wkt-need-all">{needAll}</p>}
          </>
        ) : (
          <>
            <div className="wkt-q-type">✏️ 영어 문장으로 직접 써 보세요</div>
            <div className="wkt-test-ko">{s.ko}</div>
            <input
              ref={inputRef}
              type="text"
              className={`wkt-answer-input${answered ? (feedback?.kind === 'ok' ? ' wkt-correct-border' : ' wkt-wrong-border') : ''}`}
              placeholder="영어로 써보세요"
              autoComplete="off" autoCapitalize="off" spellCheck={false} inputMode="none"
              value={value}
              disabled={answered}
              onChange={e => setValue(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); submitTyped(); } }}
            />
            <WriteKeyboard input={inputRef} value={value} setValue={setValue} disabled={answered} />
            <div className="wkt-hint-row">
              <button className="wkt-hint-btn" disabled={hint1Used || answered} onClick={() => { SFX.click(); setHint(firstLetterHint(s.en)); setHint1Used(true); }}>💡 첫 글자 힌트</button>
              <button className="wkt-hint-btn" disabled={hint2Used || answered} onClick={() => { speakText(s.en); setHint2Used(true); }}>🔊 듣기 힌트</button>
            </div>
            <div className="wkt-hint-text">{hint}</div>
            {!answered && <button className="wkt-big-btn wkt-check" onClick={submitTyped}>채점하기 ✅</button>}
          </>
        )}
      </div>

      <div>
        {feedback?.kind === 'ok' && (
          <>
            <div className="wkt-result-emoji wkt-pop">{feedback.retried ? '👏' : '🎉'}</div>
            <div className="wkt-result-msg wkt-ok">{feedback.retried ? '다시 도전 성공!' : feedback.praise}</div>
            <div className="wkt-compare-row wkt-correct-ans"><span className="wkt-compare-label">정답</span>{s.en} {playBtn}</div>
            {feedback.retried && <div className="wkt-sub-note">블록 게임이 끝나면 💥 복수전에서 한 번 더 확인해요.</div>}
          </>
        )}
        {feedback?.kind === 'wrong' && (
          <>
            <div className="wkt-result-emoji wkt-pop">🤔</div>
            <div className="wkt-result-msg wkt-no">{round === 0 ? '아쉬워요! 다시 한번 볼까요?' : '아직 달라요!'}</div>
            <div className="wkt-compare-row wkt-mine"><span className="wkt-compare-label">내가 만든 문장</span>{feedback.user}</div>
            <div className="wkt-compare-row wkt-correct-ans"><span className="wkt-compare-label">정답</span><span dangerouslySetInnerHTML={answerHtml} /> {playBtn}</div>
            <div className="wkt-diff-explain">
              <span dangerouslySetInnerHTML={{ __html: feedback.explain }} />
              <div className="wkt-err-tags">{feedback.types.map(t => <span key={t} className="wkt-err-tag">{ERR[t].icon} {ERR[t].label}</span>)}</div>
            </div>
            <div className="wkt-sub-note">이 문장은 복수전 라운드에서 다시 나와요 💥</div>
          </>
        )}
        {feedback?.kind === 'tileWrong' && !feedback.gaveUp && (
          <>
            <div className="wkt-result-emoji wkt-pop">🤔</div>
            <div className="wkt-result-msg wkt-no">순서가 조금 달라요!</div>
            <div className="wkt-tile-check">{feedback.words.map((w, i) => <span key={i} className={`wkt-tile ${i < feedback.keep ? 'wkt-tile-ok' : 'wkt-tile-no'}`}>{w}</span>)}</div>
            <div className="wkt-diff-explain">
              {feedback.keep
                ? <><b style={{ color: '#2f9e44' }}>초록 블록</b>까지는 맞았어요! <b style={{ color: '#d63c3c' }}>빨간 블록</b>부터 순서를 다시 생각해 보세요.</>
                : <>첫 블록부터 다시 생각해 보세요! 영어는 <b>누가 → 하다 → 무엇을 → 어디서 → 언제</b> 순서예요.</>}
            </div>
            {feedback.first && <div className="wkt-sub-note">틀린 문장은 블록 게임이 끝난 뒤 💥 복수전에서 다시 모아서 도전해요.</div>}
            <button ref={nextRef} className="wkt-big-btn wkt-check" onClick={retryTiles}>🔁 바로 다시 도전</button>
            {tries >= 2 && <button className="wkt-big-btn wkt-ghost" onClick={giveUp}>정답 보고 넘어가기</button>}
          </>
        )}
        {feedback?.kind === 'tileWrong' && feedback.gaveUp && (
          <>
            <div className="wkt-compare-row wkt-correct-ans"><span className="wkt-compare-label">정답</span>{s.en} {playBtn}</div>
            <div className="wkt-sub-note">이 문장은 💥 복수전에서 다시 나와요.</div>
            <button ref={nextRef} className="wkt-big-btn wkt-next" onClick={goNext}>{!last ? '다음 문장 ➡️' : '💥 복수전 라운드로!'}</button>
          </>
        )}
        {answered && <button ref={nextRef} className="wkt-big-btn wkt-next" onClick={goNext}>{nextLabel}</button>}
      </div>
    </>
  );
}
