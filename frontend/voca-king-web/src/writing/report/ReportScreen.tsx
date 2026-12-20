/**
 * 레벨 학습 리포트 (원본 openReport · renderReport · rpPdfBtn · rpPrintBtn)
 * 셀프테스트 기록(서버)으로 자동 생성, PDF 저장·인쇄, 많이 틀린 문장 복습 미션
 * 선생님 한마디는 관리자에서만 작성 (결정 사항 5) → 관리자 기능 때 연결
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { useAuthStore } from '../../stores/authStore';
import { getReport, type ReportData } from '../api';
import { useWriting } from '../state';
import { groupInfo, stageName } from '../groups';
import { ERR } from '../test/grading';
import { coinToast } from '../test/coins';
import WkNav from '../components/WkNav';
import { buildReport } from './reportData';
import './report.css';

const today = () => { const d = new Date(); return `${d.getFullYear()}. ${d.getMonth() + 1}. ${d.getDate()}.`; };

export default function ReportScreen() {
  const { lv } = useParams();
  const { user } = useAuthStore();
  const { levels, progress } = useWriting();
  const level = levels.find(l => l.lv === Number(lv));
  const [data, setData] = useState<ReportData | null>(null);
  const [error, setError] = useState(false);
  const [pdfBusy, setPdfBusy] = useState(false);
  const docRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!level) return;
    let alive = true;
    setData(null); setError(false);
    getReport(level.lv).then(d => { if (alive) setData(d); }).catch(() => { if (alive) setError(true); });
    return () => { alive = false; };
  }, [level?.lv]);

  const R = useMemo(() => (level && data ? buildReport(level, progress, data) : null), [level, progress, data]);
  if (!level) return <Navigate to="/writing-king" replace />;

  const name = stageName(level, levels);
  const group = groupInfo(level.group);
  const student = user?.name ?? '';

  /** 원본 rpPdfBtn: A4 PDF 로 저장 (도구는 누를 때만 내려받음) */
  const savePdf = async () => {
    const doc = docRef.current;
    if (!doc || pdfBusy) return;
    setPdfBusy(true);
    const d = new Date(), ds = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
    const fname = `WritingKing_Lv${level.lv}_${student.trim() || '학생'}_리포트_${ds}.pdf`;
    try {
      const html2pdf = (await import('html2pdf.js')).default;
      doc.classList.add('wk-pdf-mode');
      window.scrollTo(0, 0);
      // pagebreak 은 라이브러리가 지원하지만 타입에 없어서 변수로 넘김
      const opts = {
        margin: [8, 8, 10, 8] as [number, number, number, number], filename: fname, image: { type: 'jpeg' as const, quality: 0.96 },
        html2canvas: { scale: 2, useCORS: true, backgroundColor: '#ffffff', scrollX: 0, scrollY: 0, windowWidth: 760 },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' as const },
        pagebreak: { mode: ['css', 'legacy'], avoid: ['.wk-rp-sec', 'tr', '.wk-rp-weak'] },
      };
      await html2pdf().set(opts).from(doc).save();
      coinToast('📄 PDF가 저장되었어요!');
    } catch {
      coinToast('PDF를 만들지 못했어요. 인쇄 창에서 "PDF로 저장"을 골라 주세요.', 3500);
      setTimeout(() => window.print(), 600);
    } finally {
      doc.classList.remove('wk-pdf-mode');
      setPdfBusy(false);
    }
  };

  let paper: React.ReactNode;
  if (error) paper = <div className="wk-rp-empty">리포트를 불러오지 못했어요. 잠시 후 다시 열어 주세요.</div>;
  else if (!R || !data) paper = <div className="wk-rp-empty">리포트를 만드는 중…</div>;
  else {
    const status = R.prog.done === R.prog.total ? <b style={{ color: '#1f9e69' }}>레벨 완료 ✔</b> : <b style={{ color: '#e08a00' }}>학습 진행 중</b>;
    const top = R.types[0], second = R.types[1];
    const who = student || '학생';
    paper = (
      <>
        <div className="wk-rp-head">
          <div>
            <div className="wk-rp-brand">👑 WRITING KING · 플로우어학원</div>
            <div className="wk-rp-title">{name} 학습 리포트</div>
            <div className="wk-rp-desc">{level.desc}</div>
          </div>
          <div className="wk-rp-meta">학생: <b>{student || '__________'}</b><br />작성일: <b>{today()}</b><br />상태: {status}</div>
        </div>
        <div className="wk-rp-kpis">
          <div className="wk-rp-kpi"><b>{R.prog.done}/{R.prog.total}</b><span>완료한 Day</span></div>
          <div className="wk-rp-kpi"><b>{R.spell.length}</b><span>어려워한 단어</span></div>
          <div className="wk-rp-kpi"><b>{R.prog.done ? `${R.acc}%` : '-'}</b><span>첫 도전 정답률</span></div>
          <div className="wk-rp-kpi"><b>{R.sents.length}</b><span>틀린 적 있는 문장</span></div>
        </div>
        {!R.prog.done ? (
          <div className="wk-rp-empty">아직 이 레벨의 셀프테스트 기록이 없어요.<br />Day 1부터 셀프테스트를 완료하면 이곳에 학습 분석이 표시돼요. 🎮</div>
        ) : (
          <>
            <div className="wk-rp-sec">
              <h3>📝 종합 의견</h3>
              <div className="wk-rp-advice">
                {!R.types.length ? (
                  <>{who}은(는) 이 레벨에서 <b>틀린 문장 없이</b> 모든 셀프테스트를 통과했어요. 정말 훌륭합니다! 👏</>
                ) : (
                  <>
                    {who}은(는) {name}에서 첫 도전 정답률 <b>{R.acc}%</b>를 기록했어요.{' '}
                    가장 많이 실수한 부분은 <b>{ERR[top[0]].label}</b>{second && <>와(과) <b>{ERR[second[0]].label}</b></>}이에요.{' '}
                    {R.weakDays.length > 0 && <>특히 <b>{R.weakDays.map(w => `Day ${w.day} ${w.t}`).join(', ')}</b> 부분을 한 번 더 복습하면 좋아요.</>}
                  </>
                )}
              </div>
            </div>

            {R.types.length > 0 && (() => {
              const max = R.types[0][1], total = R.types.reduce((a, b) => a + b[1], 0);
              return (
                <div className="wk-rp-sec">
                  <h3>🔍 실수 유형 분석</h3>
                  {R.types.slice(0, 7).map(([t, c], i) => (
                    <div key={t} className={`wk-rp-bar${i === 0 ? ' wk-top' : ''}`}>
                      <span>{ERR[t].icon} {ERR[t].label}</span>
                      <div className="wk-rp-track"><div className="wk-rp-fill" style={{ width: `${Math.max(6, Math.round((c / max) * 100))}%` }} /></div>
                      <span className="wk-rp-pct">{Math.round((c / total) * 100)}%</span>
                    </div>
                  ))}
                </div>
              );
            })()}

            {R.weakDays.length > 0 && (
              <div className="wk-rp-sec">
                <h3>🎯 집중 연습이 필요한 문법</h3>
                {R.weakDays.map(w => (
                  <div key={w.day} className="wk-rp-weak">
                    <b>Day {w.day} · {w.t}</b>
                    <span className="wk-rp-weak-meta">틀린 횟수 {w.wrong}회 · 최고 {w.best != null ? `${w.best}%` : '-'}</span>
                    <p>틀린 문장 {w.sents.size}개 — 앱의 <b>문법포인트</b> 탭에서 Day {w.day} 설명을 다시 읽고 셀프테스트에 재도전해 보세요.</p>
                  </div>
                ))}
              </div>
            )}

            {R.sents.length > 0 && (
              <div className="wk-rp-sec">
                <h3>❌ 자주 틀린 문장 (상위 {Math.min(12, R.sents.length)}개)</h3>
                <div className="wk-rp-tablewrap"><table className="wk-rp-table">
                  <tbody>
                    <tr><th style={{ width: 44 }}>Day</th><th>문제 (한글)</th><th>정답</th><th>학생의 답 (최근)</th><th style={{ width: 52 }}>틀린<br />횟수</th><th style={{ width: 56 }}>복습</th></tr>
                    {R.sents.slice(0, 12).map(m => {
                      const s = data.sentences[`${m.d}-${m.s}`], rv = R.rev[`${m.d}-${m.s}`];
                      return (
                        <tr key={`${m.d}-${m.s}`}>
                          <td className="wk-c">{m.d}</td>
                          <td>{s.ko}</td>
                          <td><b>{s.en}</b></td>
                          <td className="wk-rp-wrong">{m.last}<div className="wk-rp-types">{Object.keys(m.types).map(t => ERR[t as keyof typeof ERR]?.label).filter(Boolean).join(' · ')}</div></td>
                          <td className="wk-c">{m.cnt}</td>
                          <td className="wk-c">{rv ? (rv.ok ? '✅ 성공' : `🔁 ${rv.tries}회`) : '-'}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table></div>
              </div>
            )}

            {R.quiz.length > 0 && (
              <div className="wk-rp-sec">
                <h3>🧠 문법 확인 퀴즈에서 어려워한 문법</h3>
                {R.quiz.map(([d, c]) => (
                  <div key={d} className="wk-rp-weak wk-quiz">
                    <b>Day {d} · {level.days.find(x => x.day === d)?.title}</b>
                    <span className="wk-rp-weak-meta">틀린 문제 {c}개</span>
                    <p>문법포인트 탭에서 Day {d} 설명을 다시 읽고 퀴즈에 재도전해 보세요.</p>
                  </div>
                ))}
              </div>
            )}

            {R.spell.length > 0 && (
              <div className="wk-rp-sec">
                <h3>🔤 문장 spelling 연습에서 어려워한 부분</h3>
                <div className="wk-rp-chips">{R.spell.map(([w, c]) => <span key={w} className="wk-rp-chip wk-spell">{w} <span style={{ opacity: 0.7 }}>(틀린 글자 {c})</span></span>)}</div>
                <p className="wk-rp-note">단어를 소리 내어 읽으며 3번씩 써 보면 철자가 오래 기억돼요.</p>
              </div>
            )}

            {R.good.length > 0 && (
              <div className="wk-rp-sec">
                <h3>🌟 잘한 점 (쓰기 집중을 한 번에 모두 맞힌 Day)</h3>
                <div className="wk-rp-chips">{R.good.map(g => <span key={g.day} className="wk-rp-chip">Day {g.day} {g.t}</span>)}</div>
              </div>
            )}

            {R.types.length > 0 && (
              <div className="wk-rp-sec">
                <h3>🏠 가정에서 이렇게 도와주세요</h3>
                <div className="wk-rp-advice">
                  <ul>
                    {R.types.slice(0, 3).map(([t]) => <li key={t}><b>{ERR[t].label}</b> — {ERR[t].tip}</li>)}
                    <li>앱의 <b>🔊 따라말하기</b>로 틀린 문장을 3번씩 소리 내어 읽으면 다음 도전에서 정답률이 크게 올라가요.</li>
                  </ul>
                </div>
              </div>
            )}

            <div className="wk-rp-sec">
              <h3>✍️ 확인</h3>
              <div className="wk-rp-sign">
                <div><b>선생님 한마디</b></div>
                <div><b>부모님 확인 · 응원 한마디</b></div>
              </div>
            </div>
          </>
        )}
        <div className="wk-rp-foot">Writing King by 플로우어학원 · 셀프테스트 기록으로 자동 생성된 학습 리포트입니다.</div>
      </>
    );
  }

  const canReview = !!R && R.sents.length > 0;
  return (
    <div className="wk-stack" style={{ ['--accent' as string]: `color-mix(in srgb, ${level.color} 78%, var(--ink))` }}>
      <div className="wk-noprint">
        <WkNav
          back={{ to: `/writing-king/stage/${level.lv}`, label: `${name}로` }}
          crumbs={[{ to: '/writing-king', label: '로비' }, { to: `/writing-king/group/${level.group}`, label: `${group.name} 스테이지` }, { to: `/writing-king/stage/${level.lv}`, label: name }, { label: '학습 리포트' }]}
        />
      </div>
      <div className="wk-rp-tools wk-noprint">
        <span className="wk-rp-tlabel">셀프테스트 기록으로 자동으로 만들어진 리포트예요. PDF로 저장해서 부모님께 보낼 수 있어요.</span>
        <button type="button" className="wk-rp-btn wk-pdf" onClick={savePdf} disabled={!R || pdfBusy}>{pdfBusy ? '⏳ PDF 만드는 중...' : '📄 PDF로 저장'}</button>
        <button type="button" className="wk-rp-btn wk-print" onClick={() => window.print()} disabled={!R}>🖨️ 인쇄</button>
        {canReview
          ? <Link to="review" className="wk-rp-btn wk-review">🔁 많이 틀린 문장 다시 연습하기</Link>
          : <button type="button" className="wk-rp-btn wk-review" disabled={!R} onClick={() => coinToast('아직 틀린 문장이 없어요! 👍')}>🔁 많이 틀린 문장 다시 연습하기</button>}
      </div>
      <div className="wk-rp-wrap">
        <div ref={docRef} className="wk-rp-doc" style={{ ['--lv' as string]: level.color }}>{paper}</div>
      </div>
    </div>
  );
}
