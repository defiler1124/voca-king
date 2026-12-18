/**
 * Day 허브: STEP 1 문법포인트 · STEP 2 따라 말하기 · STEP 3 셀프테스트 (원본 gkDayHub)
 * 학습 화면은 다음 단계에서 연결
 */
import { useEffect, useState } from 'react';
import { Navigate, useParams } from 'react-router-dom';
import { useWritingLevels } from '../WritingKingApp';
import { getWritingDay, type WritingDay } from '../api';
import { stageName } from '../groups';
import WkNav from '../components/WkNav';

export default function DayHub() {
  const { lv, day } = useParams();
  const levels = useWritingLevels();
  const level = levels.find(l => l.lv === Number(lv));
  const dayNo = Number(day);
  const summary = level?.days.find(d => d.day === dayNo);
  const [detail, setDetail] = useState<WritingDay | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!level || !summary) return;
    setDetail(null);
    setError(false);
    getWritingDay(level.lv, dayNo).then(setDetail).catch(() => setError(true));
  }, [level, summary, dayNo]);

  if (!level || !summary) return <Navigate to="/writing-king" replace />;
  const name = stageName(level, levels);
  const sentences = detail?.s.length ?? summary.sentenceCount;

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
      {error && <p className="wk-muted wk-small">학습 내용을 불러오지 못했어요. 잠시 후 다시 시도해 주세요.</p>}

      <div className="wk-hub">
        <div className="wk-hubcard wk-step1" aria-disabled="true">
          <span className="wk-hk">STEP 1</span>
          <span className="wk-ht">문법포인트</span>
          <span className="wk-hd">오늘의 문법 · 단어 뜻 · 예문 듣기</span>
          <span className="wk-hs">준비 중</span>
        </div>
        <div className="wk-hubcard wk-ox" aria-disabled="true">
          <span className="wk-hk">STEP 2</span>
          <span className="wk-ht">따라 말하기</span>
          <span className="wk-hd">문장 {sentences}개를 듣고 소리 내어 따라 말해요 · 1문장 1코인</span>
          <span className="wk-hs">준비 중</span>
        </div>
        <div className="wk-hubcard wk-ta" aria-disabled="true">
          <span className="wk-hk">STEP 3</span>
          <span className="wk-ht">셀프테스트</span>
          <span className="wk-hd">{summary.hasQuiz ? '문법 확인 퀴즈' : '문장 spelling 연습'} → 블록 게임 → 쓰기 집중 · 정답 1개 1코인</span>
          <span className="wk-hs">준비 중</span>
        </div>
      </div>
    </div>
  );
}
