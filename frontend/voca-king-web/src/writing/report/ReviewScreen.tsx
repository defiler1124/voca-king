/**
 * 복습 미션 (원본 rpReviewBtn → startSentences(…, 'review') → REVIEW CLEAR)
 * 리포트의 많이 틀린 문장 상위 10개를 섞어서 쓰기 집중 방식으로 다시 연습
 * 정답·콤보 코인은 끝날 때 서버가 한 번에 적립 (셀프테스트와 같은 상한)
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { getReport, saveReview, type ReportData, type WritingSentence } from '../api';
import { getMyWallet } from '../../services/pointApi';
import { useWriting } from '../state';
import { groupInfo, stageName } from '../groups';
import { ERR, shuffle, type ErrType } from '../test/grading';
import { SFX } from '../test/sfx';
import { fireConfetti } from '../test/effects';
import { answerCoin, coinToast, newTally } from '../test/coins';
import SentenceStage, { type SentenceResult } from '../test/SentenceStage';
import WkNav from '../components/WkNav';
import { buildReport } from './reportData';
import '../selftest.css';

const MAX_ITEMS = 10;
type Item = { d: number; s: number; sent: WritingSentence };

export default function ReviewScreen() {
  const { lv } = useParams();
  const navigate = useNavigate();
  const { levels, progress, setWallet } = useWriting();
  const level = levels.find(l => l.lv === Number(lv));
  const [data, setData] = useState<ReportData | null>(null);
  const [error, setError] = useState(false);
  const [run, setRun] = useState(0);
  const [items, setItems] = useState<Item[] | null>(null);
  const [result, setResult] = useState<{ r: SentenceResult; coin: number | null } | null>(null);
  const [saving, setSaving] = useState(false);
  const tally = useRef(newTally());

  useEffect(() => {
    if (!level) return;
    let alive = true;
    getReport(level.lv).then(d => { if (alive) setData(d); }).catch(() => { if (alive) setError(true); });
    return () => { alive = false; };
  }, [level?.lv]);

  // 처음 들어왔을 때 한 번만 문장을 정함 (진도가 바뀌어도 문제는 그대로)
  const picked = useMemo(() => {
    if (!level || !data) return null;
    const R = buildReport(level, progress, data);
    return R.sents.slice(0, MAX_ITEMS).map(m => ({ d: m.d, s: m.s, sent: data.sentences[`${m.d}-${m.s}`] }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [level?.lv, data]);
  useEffect(() => { if (picked && !items) setItems(shuffle(picked)); }, [picked, items]);

  // 중간에 나가면 미리 올린 코인 숫자를 서버 값으로 되돌림
  useEffect(() => () => {
    if (tally.current.correct > 0) getMyWallet().then(w => { if (typeof w?.earned === 'number') setWallet(w); }).catch(() => {});
  }, [setWallet]);

  if (!level) return <Navigate to="/writing-king" replace />;
  const name = stageName(level, levels);
  const group = groupInfo(level.group);
  const toReport = () => { SFX.click(); navigate(`/writing-king/report/${level.lv}`); };

  const onPass = async (r: SentenceResult) => {
    if (!items || saving) return;
    setSaving(true);
    const req = {
      items: items.map((it, i) => ({ d: it.d, s: it.s, first: r.solvedRound[i] === 0 })),
      wrongs: r.wrongs.map(w => ({ d: items[w.s].d, s: items[w.s].s, a: w.a, t: w.t, r: w.r })),
      correct: tally.current.correct,
      combos: tally.current.combos,
    };
    let coin: number | null = null;
    try {
      const res = await saveReview(level.lv, req);
      tally.current = newTally();
      coin = res.coinAwarded;
      setWallet({ coins: res.coins, earned: res.earned });
    } catch {
      coinToast('복습 기록을 저장하지 못했어요. 잠시 후 다시 해 주세요.', 3000);
    }
    setSaving(false);
    SFX.fanfare(); fireConfetti(24);
    setResult({ r, coin });
  };

  const again = () => {
    SFX.whoosh();
    tally.current = newTally();
    setResult(null);
    setItems(shuffle(items ?? []));
    setRun(k => k + 1);
  };

  let body: React.ReactNode;
  if (error) body = <p className="wk-muted wk-center">복습할 문장을 불러오지 못했어요. 잠시 후 다시 해 주세요.</p>;
  else if (!items) body = <p className="wk-muted wk-center">불러오는 중…</p>;
  else if (!items.length) body = (
    <div className="wkt-card wkt-game wk-center">
      <div className="wkt-start-hero">👍</div>
      <div className="wkt-start-title">아직 틀린 문장이 없어요!</div>
      <button className="wkt-big-btn wkt-gold" onClick={toReport}>📊 리포트로 돌아가기</button>
    </div>
  );
  else if (result) {
    const { r, coin } = result;
    const top = (Object.entries(r.errTypes) as [ErrType, number][]).sort((a, b) => b[1] - a[1]).slice(0, 3);
    body = (
      <div className="wkt-card wkt-game">
        <div className="wkt-pass-badge">REVIEW CLEAR</div>
        <div className="wkt-start-hero wkt-pop">🔁</div>
        <div className="wkt-start-title">복습 미션 완료!</div>
        <div className="wkt-stats-summary">
          <span className="wkt-stats-chip">✅ 한 번에 맞힌 문장 {r.first} / {r.n}</span>
          {coin !== null && <span className="wkt-stats-chip">🪙 +{coin} 코인</span>}
        </div>
        {top.length > 0 && (
          <div className="wkt-diff-explain" style={{ marginBottom: 12 }}>
            <b style={{ color: 'color-mix(in srgb, #ffbc1a 60%, var(--ink))' }}>이번에 조심할 부분</b>
            <div className="wkt-err-tags">{top.map(([t, c]) => <span key={t} className="wkt-err-tag">{ERR[t].icon} {ERR[t].label} ×{c}</span>)}</div>
          </div>
        )}
        <table className="wkt-stats-table">
          <tbody>
            <tr><th>Day</th><th>문장</th><th>결과</th></tr>
            {items.map((it, i) => (
              <tr key={`${it.d}-${it.s}`}>
                <td className="wkt-num">{it.d}</td>
                <td><div><b>{it.sent.en}</b></div><div className="wkt-ko">{it.sent.ko}</div></td>
                <td>{r.solvedRound[i] === 0 ? <span className="wkt-result-tag wkt-first">✅ 한 번에</span> : <span className="wkt-result-tag wkt-retry">💥 {r.solvedRound[i]}라운드</span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <button className="wkt-big-btn wkt-gold" onClick={toReport}>📊 리포트 다시 보기</button>
        <button className="wkt-big-btn wkt-ghost" onClick={again}>🔁 한 번 더 복습</button>
      </div>
    );
  } else {
    body = (
      <div className="wkt-card wkt-game">
        <SentenceStage
          key={run}
          stage="review"
          topic={`${name} 복습 미션 · 많이 틀린 문장`}
          sentences={items.map(it => it.sent)}
          onPass={onPass}
          onAnswer={(ok, el) => answerCoin(tally.current, ok, el)}
        />
        {saving && <p className="wk-muted wk-center">저장하는 중…</p>}
      </div>
    );
  }

  return (
    <div className="wk-stack" style={{ ['--accent' as string]: `color-mix(in srgb, ${level.color} 78%, var(--ink))` }}>
      <WkNav
        back={{ to: `/writing-king/report/${level.lv}`, label: '리포트로' }}
        crumbs={[{ to: '/writing-king', label: '로비' }, { to: `/writing-king/group/${level.group}`, label: `${group.name} 스테이지` }, { to: `/writing-king/stage/${level.lv}`, label: name }, { to: `/writing-king/report/${level.lv}`, label: '학습 리포트' }, { label: '복습 미션' }]}
      />
      {body}
    </div>
  );
}
