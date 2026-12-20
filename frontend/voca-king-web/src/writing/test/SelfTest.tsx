/**
 * STEP 3 셀프테스트 (원본 renderGameStart · spellComplete · quizNext 완료 · finishStage · renderDayComplete)
 * ①(Lv9~12 문법 확인 퀴즈 / Lv1~8 문장 spelling) → ② 블록 게임 → ③ 쓰기 집중 → Day 완료
 */
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../stores/authStore';
import { passStage, type StageRequest, type WritingDay } from '../api';
import { getMyWallet } from '../../services/pointApi';
import { dayKey, emptyDay, useWriting } from '../state';
import type { WritingLevelSummary } from '../api';
import { stageName } from '../groups';
import { ERR, type ErrType } from './grading';
import { SFX } from './sfx';
import { fireConfetti } from './effects';
import { answerCoin, coinToast, newTally, STAR_COIN } from './coins';
import QuizStage from './QuizStage';
import SpellStage from './SpellStage';
import SentenceStage, { type SentenceResult } from './SentenceStage';
import '../selftest.css';

interface Props {
  level: WritingLevelSummary;
  dayNo: number;
  detail: WritingDay;
}

type View =
  | { kind: 'start' }
  | { kind: 'quiz' }
  | { kind: 'spell' }
  | { kind: 'sentences'; stage: 'block' | 'write'; run: number }
  | { kind: 'spellDone'; first: number; chunks: number; hard: [string, number][] }
  | { kind: 'quizDone'; first: number; n: number }
  | { kind: 'blockDone'; r: SentenceResult }
  | { kind: 'complete'; r: SentenceResult | null; stars: number; prevStars: number; levelJustDone: boolean; starCoins: number | null };

function fmtTime(ts?: string | null) {
  const d = ts ? new Date(ts) : new Date(), p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}. ${d.getMonth() + 1}. ${d.getDate()}. ${p(d.getHours())}:${p(d.getMinutes())}`;
}

export default function SelfTest({ level, dayNo, detail }: Props) {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { levels, progress, patchDay, wallet, setWallet } = useWriting();
  const [view, setView] = useState<View>({ kind: 'start' });
  const [saveError, setSaveError] = useState('');
  const [saving, setSaving] = useState(false);
  const savingRef = useRef(false);  // 저장 중 중복 요청 방지 (버튼 연타)
  // 이번 단계에서 모은 정답·콤보 (단계 통과 때 서버가 코인으로 적립)
  const tally = useRef(newTally());
  const onAnswer = (ok: boolean, el?: Element | null) => answerCoin(tally.current, ok, el);
  // 단계 도중에 나가면 화면에 미리 올린 코인을 서버 값으로 되돌림
  useEffect(() => () => {
    if (tally.current.correct > 0) getMyWallet().then(w => { if (typeof w?.earned === 'number') setWallet(w); }).catch(() => {});
  }, [setWallet]);
  const p = progress[dayKey(level.lv, dayNo)] ?? emptyDay(level.lv, dayNo);
  const hasQuiz = !!detail.q?.length;
  const topic = detail.t;
  const name = stageName(level, levels);

  const save = async (req: StageRequest) => {
    if (savingRef.current) return null;
    savingRef.current = true; setSaving(true);
    setSaveError('');
    try {
      const r = await passStage(level.lv, dayNo, { ...req, correct: tally.current.correct, combos: tally.current.combos });
      tally.current = newTally();
      patchDay(level.lv, dayNo, r.progress);
      if (typeof r.earned === 'number') setWallet({ coins: r.coins, earned: r.earned });
      return r;
    } catch {
      setSaveError('기록을 저장하지 못했어요. 인터넷 연결을 확인한 뒤 다시 도전해 주세요.');
      return null;
    } finally {
      savingRef.current = false; setSaving(false);
    }
  };

  const startStep = (step: 'spell' | 'block' | 'write') => {
    if (step === 'block' && !p.spellPassed) { SFX.keyBad(); setSaveError(hasQuiz ? '🔒 ① 문법 확인 퀴즈를 먼저 통과해요!' : '🔒 ① 문장 spelling 연습을 먼저 통과해요!'); return; }
    if (step === 'write' && !p.blockPassed) { SFX.keyBad(); setSaveError('🔒 게임 모드(①, ②)를 PASS해야 열려요!'); return; }
    SFX.whoosh(); setSaveError('');
    tally.current = newTally();
    if (step === 'spell') setView({ kind: hasQuiz ? 'quiz' : 'spell' });
    else setView({ kind: 'sentences', stage: step, run: Date.now() });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const levelDone = (lvDays: number, doneAfter: (d: number) => boolean) =>
    Array.from({ length: lvDays }, (_, i) => i + 1).every(doneAfter);

  /* ---------- 단계 통과 처리 ---------- */

  const onQuizPass = async (r: { first: number; n: number; miss: number }) => {
    if (await save({ stage: 'spell', quizMiss: r.miss })) setView({ kind: 'quizDone', first: r.first, n: r.n });
  };
  const onSpellPass = async (r: { first: number; chunks: number; miss: Record<string, number> }) => {
    if (await save({ stage: 'spell', spellMiss: r.miss })) {
      const hard = Object.entries(r.miss).sort((a, b) => b[1] - a[1]).slice(0, 8);
      setView({ kind: 'spellDone', first: r.first, chunks: r.chunks, hard });
    }
  };
  const onSentencePass = async (stage: 'block' | 'write', r: SentenceResult) => {
    const wasLevelDone = levelDone(level.days.length, d => !!progress[dayKey(level.lv, d)]?.done);
    const res = await save({ stage, firstCorrect: r.first, total: r.n, wrongs: r.wrongs });
    if (!res) return;
    if (stage === 'block') { SFX.fanfare(); fireConfetti(30); setView({ kind: 'blockDone', r }); return; }
    const nowLevelDone = levelDone(level.days.length, d => d === dayNo || !!progress[dayKey(level.lv, d)]?.done);
    SFX.bigWin(); fireConfetti(50);
    [0, 1, 2].forEach(i => setTimeout(() => SFX.star(i), 900 + i * 300));
    const newStars = Math.max(0, res.stars - res.prevStars), starCoins = newStars * STAR_COIN;
    if (starCoins) setTimeout(() => { SFX.star(2); coinToast(`⭐ 새 별 ${newStars}개 · <b>+${starCoins} 코인</b>`, 2400); }, 900);
    setView({ kind: 'complete', r, stars: res.stars, prevStars: res.prevStars, levelJustDone: !wasLevelDone && nowLevelDone, starCoins });
  };

  /* ---------- 공통 조각 ---------- */

  const errBox = (types: Partial<Record<ErrType, number>>) => {
    const top = (Object.entries(types) as [ErrType, number][]).sort((a, b) => b[1] - a[1]).slice(0, 3);
    if (!top.length) return null;
    return (
      <div className="wkt-diff-explain" style={{ marginBottom: 12 }}>
        <b style={{ color: 'color-mix(in srgb, #ffbc1a 60%, var(--ink))' }}>이번에 조심할 부분</b>
        <div className="wkt-err-tags">{top.map(([t, c]) => <span key={t} className="wkt-err-tag">{ERR[t].icon} {ERR[t].label} ×{c}</span>)}</div>
      </div>
    );
  };
  const resultTable = (r: SentenceResult) => (
    <table className="wkt-stats-table">
      <tbody>
        <tr><th>#</th><th>문장</th><th>결과</th></tr>
        {detail.s.map((s, i) => (
          <tr key={i}>
            <td className="wkt-num">{i + 1}</td>
            <td><div><b>{s.en}</b></div><div className="wkt-ko">{s.ko}</div></td>
            <td>{r.solvedRound[i] === 0 ? <span className="wkt-result-tag wkt-first">✅ 한 번에</span> : <span className="wkt-result-tag wkt-retry">💥 {r.solvedRound[i]}라운드</span>}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
  const toStart = <button className="wkt-big-btn wkt-ghost" onClick={() => { SFX.click(); setView({ kind: 'start' }); }}>처음 화면으로</button>;
  const toBlock = <button className="wkt-big-btn wkt-check" onClick={() => startStep('block')}>🧩 ② 블록 게임 시작 ▶</button>;

  /* ---------- 화면 ---------- */

  let body: React.ReactNode;
  switch (view.kind) {
    case 'quiz':
      body = <QuizStage topic={topic} items={detail.q!} onPass={onQuizPass} onAnswer={onAnswer} />;
      break;
    case 'spell':
      body = <SpellStage sentences={detail.s} onPass={onSpellPass} onAnswer={onAnswer} />;
      break;
    case 'sentences':
      body = <SentenceStage key={view.run} stage={view.stage} topic={topic} sentences={detail.s} onPass={r => onSentencePass(view.stage, r)} onAnswer={onAnswer} />;
      break;
    case 'quizDone':
      body = (
        <>
          <div className="wkt-pass-badge">CLEAR</div>
          <div className="wkt-start-hero wkt-pop">🧠</div>
          <div className="wkt-start-title">문법 확인 퀴즈 통과!</div>
          <div className="wkt-stats-summary"><span className="wkt-stats-chip">✅ 한 번에 맞힌 문제 {view.first} / {view.n}</span></div>
          {view.first === view.n
            ? <div className="wkt-gain-msg">💯 문법포인트를 완벽하게 익혔어요!</div>
            : <p style={{ fontSize: 14, color: 'var(--ink-2)' }}>헷갈렸던 문법은 문법포인트 탭에서 한 번 더 읽어 보세요.</p>}
          {toBlock}{toStart}
        </>
      );
      break;
    case 'spellDone':
      body = (
        <>
          <div className="wkt-pass-badge">CLEAR</div>
          <div className="wkt-start-hero wkt-pop">🔤</div>
          <div className="wkt-start-title">문장 spelling 연습 통과!</div>
          <p style={{ fontSize: 14.5 }}>문장 <b>{detail.s.length}개</b>를 덩어리별로 모두 써 냈어요.<br />안 보고 한 번에 맞힌 덩어리: <b>{view.first} / {view.chunks}</b></p>
          {view.hard.length
            ? <div className="wkt-diff-explain" style={{ margin: '10px 0' }}><b style={{ color: 'color-mix(in srgb, #ffbc1a 60%, var(--ink))' }}>한 번 더 눈여겨볼 덩어리</b><div className="wkt-err-tags">{view.hard.map(([w]) => <span key={w} className="wkt-err-tag">{w}</span>)}</div></div>
            : <div className="wkt-gain-msg">💯 한 글자도 틀리지 않았어요!</div>}
          {toBlock}{toStart}
        </>
      );
      break;
    case 'blockDone':
      body = (
        <>
          <div className="wkt-pass-badge">PASS</div>
          <div className="wkt-start-hero wkt-pop">🎲</div>
          <div className="wkt-start-title">게임 모드 PASS!</div>
          <div className="wkt-stats-summary"><span className="wkt-stats-chip">✅ 한 번에 맞힌 문장 {view.r.first} / {view.r.n}</span></div>
          <p style={{ fontSize: 15, fontWeight: 800, color: 'var(--accent)' }}>🔓 쓰기 집중이 열렸어요! 마지막 단계에 도전해요.</p>
          {errBox(view.r.errTypes)}
          <button className="wkt-big-btn wkt-gold" onClick={() => startStep('write')}>✏️ ③ 쓰기 집중 시작 ▶</button>
          {toStart}
        </>
      );
      break;
    case 'complete': {
      const r = view.r;
      const starsShown = Math.max(p.stars, view.stars);
      const nextDay = level.days.find(d => d.day === dayNo + 1);
      const nextLevel = levels.find(l => l.lv === level.lv + 1);
      body = (
        <>
          {view.starCoins !== null && (
            <div className="wk-res">
              <div className="wk-stampbig"><span className="wk-bigstamp" aria-hidden="true"><i>MISSION</i><b>CLEAR</b><i>★ WRITING KING ★</i></span><b>Day 미션 완료!</b></div>
              <div className="wk-stars" aria-label={`별 ${view.stars}개`}>{[1, 2, 3].map(k => <span key={k} className={k <= view.stars ? 'on' : ''}>★</span>)}</div>
              <div className="wk-rw">
                <div><b>+{view.starCoins}</b><span>이번에 받은 코인</span></div>
                <div><b>{wallet?.earned ?? '-'}</b><span>Total Coins</span></div>
              </div>
              <p className="wk-res-note">{view.starCoins ? '새로 받은 별 1개마다 10코인!' : Math.max(view.stars, view.prevStars) >= 3 ? '이미 별 3개를 모두 받은 Day예요.' : '별을 더 받으면 별 1개마다 10코인! (첫 시도 만점 ★3 · 85% 이상 ★2)'}</p>
            </div>
          )}
          <div className="wkt-photo-msg">📸 <b>Day {dayNo} 과제를 모두 마무리했습니다!</b><br />이 화면을 스크린샷이나 휴대폰으로 찍어서<br />선생님이나 부모님께 보여드리세요.</div>
          <div className="wkt-cert wkt-paper">
            <div className="wkt-cert-brand">👑 WRITING KING · 플로우어학원</div>
            <h2>Day {dayNo} 과제 완료!</h2>
            <div className="wkt-cert-topic">{name} · {topic}</div>
            <div className="wkt-cert-namebox">이름 <span className="wkt-cert-name">{user?.name}</span></div>
            <div className="wkt-cert-medal wkt-pop">🏅</div>
            {starsShown > 0 && (
              <div style={{ fontSize: 26, letterSpacing: 4, color: '#e0a100' }}>
                {'★'.repeat(starsShown)}<span style={{ color: 'color-mix(in srgb, #4d62cb 45%, var(--ink-3))' }}>{'★'.repeat(3 - starsShown)}</span>
              </div>
            )}
            <div className="wkt-cert-row"><span className="wkt-chk">{hasQuiz ? '✅ 문법 퀴즈' : '✅ 스펠링'}</span><span className="wkt-chk">✅ 블록 게임</span><span className="wkt-chk">✅ 쓰기 집중</span></div>
            <div className="wkt-cert-score">✏️ 쓰기 한 번에 맞힌 문장 <b>{r ? r.first : p.firstCorrect} / {r ? r.n : p.total}</b></div>
            <div className="wkt-cert-time">완료 시각 · {fmtTime(r ? null : p.doneAt)}</div>
          </div>
          {r && view.stars > view.prevStars && view.prevStars > 0 && <div className="wkt-gain-msg">⭐ 별이 {view.prevStars}개 → {view.stars}개로 늘었어요!</div>}
          {r && errBox(r.errTypes)}
          {r && resultTable(r)}
          {view.levelJustDone && (
            <div className="wkt-level-clear">
              <div style={{ fontSize: 56 }}>{level.emoji}</div>
              <b>{name} 클리어!</b>
              <p>{level.days.length}개 Day를 모두 완료했어요!</p>
              <p style={{ fontSize: 13.5, color: 'var(--ink-2)' }}>레벨 리포트에서 내가 자주 틀린 부분을 확인하고,<br />틀린 문장을 다시 연습해 보세요. 부모님께 PDF로 보낼 수도 있어요!</p>
              {nextLevel && <button className="wkt-big-btn wkt-gold" onClick={() => navigate(`/writing-king/stage/${nextLevel.lv}`)}>다음 스테이지 {stageName(nextLevel, levels)} 시작 ▶</button>}
            </div>
          )}
          {view.levelJustDone
            ? <button className="wkt-big-btn wkt-gold" onClick={() => { SFX.click(); navigate(`/writing-king/report/${level.lv}`); }}>🏆 레벨 리포트 보기</button>
            : level.days.every(d => progress[dayKey(level.lv, d.day)]?.done) && <button className="wkt-big-btn wkt-gold" onClick={() => { SFX.click(); navigate(`/writing-king/report/${level.lv}`); }}>📊 학습 리포트 보기</button>}
          {nextDay && <button className="wkt-big-btn wkt-next" onClick={() => { SFX.click(); navigate(`/writing-king/stage/${level.lv}/day/${nextDay.day}`); }}>다음 Day {nextDay.day} ▶</button>}
          <button className="wkt-big-btn wkt-ghost" onClick={() => startStep('write')}>✏️ 쓰기 집중 다시 도전</button>
          {toStart}
          <button className="wkt-big-btn wkt-ghost" onClick={() => { SFX.click(); navigate(`/writing-king/stage/${level.lv}/day/${dayNo}`); }}>Day 메뉴로</button>
        </>
      );
      break;
    }
    default: {
      const done = p.done, sp = p.spellPassed, bl = p.blockPassed;
      const card = (id: 'spell' | 'block' | 'write', ic: string, title: string, sub: string, state: 'done' | 'next' | 'locked') => (
        <button key={id} className={`wkt-step-card wkt-${state}`} onClick={() => startStep(id)}>
          <span className="wkt-ic">{ic}</span>
          <span><b>{title}</b><small>{sub}</small></span>
          <span className="wkt-st">{({ done: '✅ 통과', next: '▶ 시작', locked: '🔒 잠김' })[state]}</span>
        </button>
      );
      const nS = detail.s.length;
      body = (
        <>
          <div className="wkt-start-hero wkt-pop">{done ? '🏆' : '🎮'}</div>
          <div className="wkt-start-title">Day {dayNo} 문장 챌린지</div>
          <div className="wkt-focus-chip">🎯 {topic}</div>
          {done && <div style={{ fontSize: 14, fontWeight: 900, color: 'var(--ok)', marginTop: 4 }}>✅ Day {dayNo} 과제 완료!</div>}
          <div className="wkt-steps">
            <div className="wkt-group-label">🎲 게임 모드</div>
            {hasQuiz
              ? card('spell', '🧠', '① 문법 확인 퀴즈', `문법포인트를 잘 익혔는지 확인 · ${detail.q!.length}문제`, sp ? 'done' : 'next')
              : card('spell', '🔤', '① 문장 spelling 연습', `덩어리마다 보고 2번 · 안 보고 1번 · ${nS}문장`, sp ? 'done' : 'next')}
            {card('block', '🧩', '② 블록 게임', `블록을 순서대로 놓아 문장 완성 · ${nS}문장`, bl ? 'done' : sp ? 'next' : 'locked')}
            <div className="wkt-group-label">✏️ 쓰기 집중 <span style={{ fontWeight: 600 }}>(게임 모드를 PASS하면 열려요)</span></div>
            {card('write', '✏️', '③ 쓰기 집중', `모든 문장을 직접 써요 · ${nS}문장`, done ? 'done' : bl ? 'next' : 'locked')}
          </div>
          <div className="wkt-rules">🔓 ①→②→③ 순서대로 통과하면 <b>Day 완료!</b><br />💥 틀린 문제는 맞힐 때까지 다시 나와요.<br />🪙 정답 1개 = 1코인, Day를 끝내면 별 1개마다 10코인!</div>
          {done && <button className="wkt-big-btn wkt-gold" onClick={() => { SFX.click(); setView({ kind: 'complete', r: null, stars: p.stars, prevStars: p.stars, levelJustDone: false, starCoins: null }); }}>📸 완료 화면 다시 보기</button>}
        </>
      );
    }
  }

  return (
    <div className="wkt-card wkt-game" style={saving ? { pointerEvents: 'none', opacity: 0.7 } : undefined}>
      {body}
      {saving && <p className="wkt-sub-note">기록 저장 중…</p>}
      {saveError && <p className="wkt-save-error">{saveError}</p>}
    </div>
  );
}
