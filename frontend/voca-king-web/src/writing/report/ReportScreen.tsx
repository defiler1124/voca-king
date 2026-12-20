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
import { coinToast } from '../test/coins';
import WkNav from '../components/WkNav';
import { buildReport } from './reportData';
import ReportPaper from './ReportPaper';
import { reportFileName, saveReportPdf } from './pdf';
import './report.css';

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

  const savePdf = async () => {
    const doc = docRef.current;
    if (!doc || pdfBusy) return;
    setPdfBusy(true);
    try {
      await saveReportPdf(doc, reportFileName(level.lv, student));
      coinToast('📄 PDF가 저장되었어요!');
    } catch {
      coinToast('PDF를 만들지 못했어요. 인쇄 창에서 "PDF로 저장"을 골라 주세요.', 3500);
      setTimeout(() => window.print(), 600);
    } finally {
      setPdfBusy(false);
    }
  };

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
        <div ref={docRef} className="wk-rp-doc" style={{ ['--lv' as string]: level.color }}>
          <ReportPaper level={level} name={name} progress={progress} data={data} error={error} student={student} />
        </div>
      </div>
    </div>
  );
}
