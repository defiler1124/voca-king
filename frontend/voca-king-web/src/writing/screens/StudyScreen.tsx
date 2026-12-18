/**
 * 학습 화면 (탭: STEP 1 문법포인트 · STEP 2 따라말하기 · STEP 3 셀프테스트)
 * 원본 #study · renderGrammar · renderWritingList
 */
import { useEffect, useRef, useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { useWriting, dayKey } from '../state';
import { getWritingDay, markGrammarRead, type WritingDay } from '../api';
import { stageName, groupInfo, stageNo } from '../groups';
import { speakText } from '../speech';
import WkNav from '../components/WkNav';
import SpeakPanel from './SpeakPanel';

type Tab = 'grammar' | 'speak' | 'test';
const TABS: { id: Tab; step: string; label: string }[] = [
  { id: 'grammar', step: 'STEP 1', label: '🧩 문법포인트' },
  { id: 'speak', step: 'STEP 2', label: '🔊 따라말하기' },
  { id: 'test', step: 'STEP 3', label: '🎮 셀프테스트' },
];

export default function StudyScreen() {
  const { lv, day, tab } = useParams();
  const navigate = useNavigate();
  const { levels, progress, patchDay } = useWriting();
  const level = levels.find(l => l.lv === Number(lv));
  const dayNo = Number(day);
  const summary = level?.days.find(d => d.day === dayNo);
  const [detail, setDetail] = useState<WritingDay | null>(null);
  const [error, setError] = useState(false);
  const [toast, setToast] = useState('');
  const grammarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!level || !summary) return;
    setDetail(null); setError(false);
    getWritingDay(level.lv, dayNo).then(setDetail).catch(() => setError(true));
  }, [level, summary, dayNo]);

  useEffect(() => { window.scrollTo(0, 0); }, [tab]);

  if (!level || !summary) return <Navigate to="/writing-king" replace />;
  const current: Tab = tab === 'speak' || tab === 'test' ? tab : 'grammar';
  const base = `/writing-king/stage/${level.lv}/day/${dayNo}`;
  const p = progress[dayKey(level.lv, dayNo)];

  // 문법을 보고 따라말하기로 넘어가면 문법 학습 완료 (원본 gkGram)
  const finishGrammar = () => {
    if (!p?.grammarRead) {
      patchDay(level.lv, dayNo, { grammarRead: true });
      markGrammarRead(level.lv, dayNo).catch(() => {});
    }
  };

  const go = (t: Tab) => {
    if (t === 'test') {
      setToast('셀프테스트는 준비 중이에요');
      setTimeout(() => setToast(''), 1800);
      return;
    }
    if (t === 'speak') finishGrammar();
    navigate(`${base}/study/${t}`, { replace: true });
  };

  // 문법포인트 예문 ▶ 버튼 (원본 HTML 안의 .rule-example[data-text] .mini-play)
  const onGrammarClick = (e: React.MouseEvent) => {
    const btn = (e.target as HTMLElement).closest('.mini-play');
    if (!btn) return;
    const text = (btn.closest('.rule-example') as HTMLElement | null)?.dataset.text;
    if (!text) return;
    btn.classList.add('playing');
    speakText(text).finally(() => btn.classList.remove('playing'));
  };

  return (
    <div className="wk-stack" style={{ ['--accent' as string]: `color-mix(in srgb, ${level.color} 78%, var(--ink))` }}>
      <WkNav
        back={{ to: base, label: 'Day 메뉴로' }}
        crumbs={[
          { to: '/writing-king', label: '로비' },
          { to: `/writing-king/stage/${level.lv}`, label: `${groupInfo(level.group).name} ${stageNo(level, levels)}` },
          { to: base, label: `Day ${dayNo}` },
          { label: '학습' },
        ]}
      />
      <div className="wk-stack wk-gap-xs">
        <p className="wk-eyebrow">{stageName(level, levels)} · Day {dayNo}</p>
        <h1 className="wk-display wk-h1 wk-h1-sm">{summary.title}</h1>
      </div>

      <div className="wk-tabs" role="tablist">
        {TABS.map(t => (
          <button key={t.id} role="tab" aria-selected={current === t.id} className={`wk-tab${current === t.id ? ' wk-active' : ''}${t.id === 'test' ? ' wk-soon' : ''}`} onClick={() => go(t.id)}>
            <span className="wk-tab-step">{t.step}</span>{t.label}
          </button>
        ))}
      </div>

      {error && <p className="wk-muted wk-small">학습 내용을 불러오지 못했어요. 잠시 후 다시 시도해 주세요.</p>}
      {!detail && !error && <p className="wk-muted wk-center">불러오는 중…</p>}

      {detail && current === 'grammar' && (
        <div className="wk-grammar">
          <div ref={grammarRef} onClick={onGrammarClick} dangerouslySetInnerHTML={{ __html: detail.g }} />
          <div className="card wk-go-speak">
            <b>문법을 익혔다면 문장을 듣고 따라 말해 봐요!</b>
            <button className="big-btn check" onClick={() => go('speak')}>🔊 따라말하기 하러 가기</button>
          </div>
        </div>
      )}

      {detail && current === 'speak' && (
        <SpeakPanel lv={level.lv} day={dayNo} sentences={detail.s} />
      )}

      {toast && <div className="wk-toast">{toast}</div>}
    </div>
  );
}
