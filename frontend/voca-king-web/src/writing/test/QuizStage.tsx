/**
 * ① 문법 확인 퀴즈 (Lv9~12, 원본 startQuiz · renderQuiz · pickQuiz · quizNext)
 * 틀린 문제는 "퀴즈 복수전" 라운드에서 다 맞힐 때까지 다시 나옴
 */
import { useMemo, useState } from 'react';
import type { WritingQuizItem } from '../api';
import { shuffle } from './grading';
import { SFX } from './sfx';
import { fireConfetti } from './effects';
import Dots from './Dots';

interface Props {
  topic: string;
  items: WritingQuizItem[];
  onPass: (result: { first: number; n: number; miss: number }) => void;
  /** 정답·오답마다 (코인·콤보) */
  onAnswer?: (ok: boolean, el?: Element | null) => void;
}

const PRAISE = ['정답이에요!', '완벽해요!', '잘했어요!', '최고예요!'];

export default function QuizStage({ topic, items, onPass, onAnswer }: Props) {
  const n = items.length;
  const [queue, setQueue] = useState(() => shuffle(items.map((_, i) => i)));
  const [pos, setPos] = useState(0);
  const [round, setRound] = useState(0);
  const [firstOK, setFirstOK] = useState<boolean[]>(() => new Array(n).fill(false));
  const [solvedRound, setSolvedRound] = useState<(number | null)[]>(() => new Array(n).fill(null));
  const [pending, setPending] = useState<number[]>([]);
  const [miss, setMiss] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [roundIntro, setRoundIntro] = useState(false);
  const [shake, setShake] = useState(0);
  const [praise, setPraise] = useState('');

  const idx = queue[pos], q = items[idx];
  const opts = useMemo(() => shuffle([q.a].concat(q.d)), [q]);
  const answered = picked !== null;
  const ok = picked === q.a;
  const last = pos + 1 >= queue.length;

  const pick = (o: string, el?: Element | null) => {
    if (answered) return;
    setPicked(o);
    if (o === q.a) {
      if (round === 0) setFirstOK(f => f.map((v, i) => (i === idx ? true : v)));
      setSolvedRound(s => s.map((v, i) => (i === idx ? round : v)));
      setPraise(PRAISE[Math.floor(Math.random() * PRAISE.length)]);
      SFX.ok();
      onAnswer?.(true, el);
    } else {
      setPending(p => [...p, idx]);
      setMiss(m => m + 1);
      SFX.bad();
      onAnswer?.(false);
      setShake(s => s + 1);
    }
  };

  const next = () => {
    SFX.click();
    if (!last) { setPos(pos + 1); setPicked(null); return; }
    if (pending.length) {
      SFX.whoosh();
      setQueue(shuffle(pending)); setPending([]); setPos(0); setRound(round + 1); setPicked(null); setRoundIntro(true);
      return;
    }
    SFX.fanfare(); fireConfetti(24);
    onPass({ first: firstOK.filter(Boolean).length, n, miss });
  };

  if (roundIntro) {
    return (
      <>
        <div className="wkt-start-hero wkt-pop">💥</div>
        <div className="wkt-start-title" style={{ color: '#d63c3c' }}>퀴즈 복수전 {round}라운드</div>
        <p style={{ fontSize: 14.5, lineHeight: 1.6 }}>틀렸던 <b>{queue.length}문제</b>를 다시 풀어요!<br />모두 맞힐 때까지 계속돼요.</p>
        <button className="wkt-big-btn wkt-check" onClick={() => { SFX.click(); setRoundIntro(false); }}>복수전 시작 ⚔️</button>
      </>
    );
  }

  const blank = q.s.split('___');
  return (
    <>
      <Dots queue={queue} pos={pos} answered={answered} round={round} firstOK={firstOK} solvedRound={solvedRound} />
      {round > 0
        ? <div className="wkt-round-label wkt-retry">💥 퀴즈 복수전 {round}라운드 ({pos + 1}/{queue.length})</div>
        : <div className="wkt-round-label">🧠 ① 문법 확인 퀴즈 ({pos + 1}/{queue.length})</div>}
      <div className="wkt-focus-chip">🎯 {topic}</div>
      <div key={`${round}-${pos}-${shake}`} className={`wkt-pop${shake && answered && !ok ? ' wkt-shake' : ''}`}>
        <div className="wkt-q-type">{q.k === 'pick' ? (q.ko ? '✅ 이 뜻에 맞는 올바른 문장을 고르세요' : '✅ 올바른 문장을 고르세요') : '🎯 빈칸에 알맞은 말을 고르세요'}</div>
        {q.ko && <div className="wkt-test-ko" style={{ fontSize: 15.5, margin: '4px 0 8px' }}>{q.ko}</div>}
        {q.k !== 'pick' && (
          <div className="wkt-blank-sent" style={{ fontSize: 18.5 }}>
            {blank.map((part, i) => (
              <span key={i}>{part}{i < blank.length - 1 && <span className="wkt-blank-slot">{answered ? q.a : ' ? '}</span>}</span>
            ))}
          </div>
        )}
        <div className={`wkt-choices${q.k === 'pick' || opts.some(o => o.length > 14) ? ' wkt-wide' : ''}`}>
          {opts.map(o => (
            <button key={o} className={`wkt-choice${answered && o === q.a ? ' wkt-right' : ''}${answered && o === picked && o !== q.a ? ' wkt-bad' : ''}`} disabled={answered} onClick={e => pick(o, e.currentTarget)}>
              {o}
            </button>
          ))}
        </div>
      </div>
      {answered && (
        <div>
          {ok
            ? <div className="wkt-result-msg wkt-ok" style={{ marginTop: 12 }}>{praise}</div>
            : <div className="wkt-result-msg wkt-no" style={{ marginTop: 12 }}>아쉬워요! 정답은 <b>{q.a}</b></div>}
          <div className="wkt-diff-explain">💡 {q.why}</div>
          <button className="wkt-big-btn wkt-next" onClick={next} ref={el => el?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })}>
            {!last ? '다음 문제 ➡️' : pending.length ? '💥 복수전 라운드로!' : '🎉 결과 보기'}
          </button>
        </div>
      )}
    </>
  );
}
