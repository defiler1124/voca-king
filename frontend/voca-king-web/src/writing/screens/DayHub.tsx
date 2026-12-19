/**
 * Day 허브: STEP 1 문법포인트 · STEP 2 따라 말하기 · STEP 3 셀프테스트 (원본 gkDayHub)
 */
import { Link, Navigate, useParams } from 'react-router-dom';
import { useWriting, dayKey } from '../state';
import { stageName } from '../groups';
import WkNav from '../components/WkNav';

export default function DayHub() {
  const { lv, day } = useParams();
  const { levels, progress } = useWriting();
  const level = levels.find(l => l.lv === Number(lv));
  const dayNo = Number(day);
  const summary = level?.days.find(d => d.day === dayNo);
  if (!level || !summary) return <Navigate to="/writing-king" replace />;

  const name = stageName(level, levels);
  const p = progress[dayKey(level.lv, dayNo)];
  const gram = !!p?.grammarRead;
  const saidN = p?.said.length ?? 0;
  const said = saidN >= summary.sentenceCount;
  const done = !!p?.done;
  const base = `/writing-king/stage/${level.lv}/day/${dayNo}`;
  const nextDay = level.days.find(d => d.day === dayNo + 1);

  return (
    <div className="wk-stack" style={{ ['--accent' as string]: `color-mix(in srgb, ${level.color} 78%, var(--ink))` }}>
      <WkNav
        back={{ to: `/writing-king/stage/${level.lv}`, label: 'Day 목록으로' }}
        crumbs={[{ to: '/writing-king', label: '로비' }, { to: `/writing-king/stage/${level.lv}`, label: name }, { label: `Day ${dayNo}` }]}
      />
      <div className="wk-stack wk-gap-xs">
        <p className="wk-eyebrow">{name} · Day {dayNo}</p>
        <h1 className="wk-display wk-h1 wk-h1-sm">{summary.title}</h1>
      </div>
      <p className="wk-muted wk-small">문법포인트를 읽고, 문장을 듣고 따라 말한 다음 셀프테스트로 직접 써 봐요. 틀린 문장은 맞힐 때까지 복수전에서 다시 나와요.</p>
      {gram && said && done && <p className="wk-dayclear">🎉 이 Day의 미션 3개를 모두 완료했어요! 다시 도전해서 별을 더 모을 수도 있어요.</p>}

      <div className="wk-hub">
        <Link to={`${base}/study/grammar`} className={`wk-hubcard wk-step1${gram ? ' wk-done' : ''}`}>
          <span className="wk-hk">STEP 1</span>
          <span className="wk-ht">문법포인트</span>
          <span className="wk-hd">오늘의 문법 · 단어 뜻 · 예문 듣기</span>
          <span className="wk-hs">{gram ? '✅ 학습 완료' : '아직 도전 전'}</span>
        </Link>
        <Link to={`${base}/study/speak`} className={`wk-hubcard wk-ox${said ? ' wk-done' : ''}`}>
          <span className="wk-hk">STEP 2</span>
          <span className="wk-ht">따라 말하기</span>
          <span className="wk-hd">문장 {summary.sentenceCount}개를 듣고 소리 내어 따라 말해요 · 1문장 1코인</span>
          <span className="wk-hs">{said ? '✅ MISSION CLEAR' : `${saidN} / ${summary.sentenceCount}`}</span>
        </Link>
        <Link to={`${base}/study/test`} className={`wk-hubcard wk-ta${done ? ' wk-done' : ''}`}>
          <span className="wk-hk">STEP 3</span>
          <span className="wk-ht">셀프테스트</span>
          <span className="wk-hd">{summary.hasQuiz ? '문법 확인 퀴즈' : '문장 spelling 연습'} → 블록 게임 → 쓰기 집중 · 정답 1개 1코인</span>
          <span className="wk-hs">{done ? <><span className="wk-mini-stars">{[1, 2, 3].map(k => <b key={k} className={k <= (p?.stars ?? 0) ? 'on' : ''}>★</b>)}</span> PASS</> : p?.blockPassed ? '쓰기 집중 남음' : p?.spellPassed ? '블록 게임 남음' : '아직 도전 전'}</span>
        </Link>
      </div>
      {done && nextDay && (
        <Link className="wk-btn wk-block" to={`/writing-king/stage/${level.lv}/day/${nextDay.day}`}>다음 Day로 ▶ {name} Day {nextDay.day}</Link>
      )}
    </div>
  );
}
