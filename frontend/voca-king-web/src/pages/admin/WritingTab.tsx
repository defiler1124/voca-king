/**
 * 관리자 > 라이팅 탭 (라이팅킹 관리, 이 탭을 열 때만 내려받음)
 * - 학생 진도: 목록·상세, 초등/중등/고등 노출 설정(여러 명 일괄), 진도 초기화(전체/레벨/Day)
 * - 학생 리포트: 학생 화면과 같은 리포트 + 선생님 한마디 작성, PDF
 * - 오답 분석: 전체/학생별 오답 유형, 자주 틀리는 문장
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  getWritingErrors, getWritingStudent, getWritingStudentReport, getWritingStudents, resetWritingProgress, saveWritingComment, setWritingGroups,
  type WritingAdminDetail, type WritingAdminStudent, type WritingErrorAnalysis,
} from '../../services/writingAdminApi';
import { getWritingLevels, type ReportData, type WritingDayProgress, type WritingGroups, type WritingLevelSummary } from '../../writing/api';
import { dayKey, levelStats } from '../../writing/state';
import { stageName } from '../../writing/groups';
import { ERR, type ErrType } from '../../writing/test/grading';
import ReportPaper from '../../writing/report/ReportPaper';
import { reportFileName, saveReportPdf } from '../../writing/report/pdf';
import Pagination, { PAGE_SIZE } from './Pagination';
import '../../writing/report/report.css';
import './writing-admin.css';

const thStyle = { padding: '10px 8px', borderBottom: '2px solid #eee', whiteSpace: 'nowrap' } as const;
const tdStyle = { padding: '10px 8px', borderBottom: '1px solid #f0f0f0' } as const;
const overlayStyle = { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'flex-start', justifyContent: 'center', padding: '24px 12px', zIndex: 50, overflowY: 'auto' } as const;
const modalStyle = { background: '#fff', borderRadius: '20px', padding: '22px', width: '100%', maxWidth: '900px', color: '#333' } as const;
const btn = (bg: string, color = '#fff') => ({ padding: '7px 12px', borderRadius: '8px', border: 'none', background: bg, color, fontSize: '13px', fontWeight: 600, cursor: 'pointer', whiteSpace: 'nowrap' }) as const;
const GROUP_NAME = { e: '초등', m: '중등', h: '고등' } as const;

function errorMessage(err: unknown, fallback: string) {
  const e = err as { response?: { data?: { error?: string; message?: string } } };
  return e.response?.data?.error || e.response?.data?.message || fallback;
}
const fmtDate = (s: string | null) => {
  if (!s) return '-';
  const d = new Date(s);
  return `${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
};
const groupLabel = (g: WritingGroups) => (g.e && g.m && g.h ? '전체' : (['e', 'm', 'h'] as const).filter(k => g[k]).map(k => GROUP_NAME[k]).join('·'));

export default function WritingTab() {
  const [view, setView] = useState<'students' | 'errors'>('students');
  const [levels, setLevels] = useState<WritingLevelSummary[] | null>(null);
  const [students, setStudents] = useState<WritingAdminStudent[]>([]);
  const [loading, setLoading] = useState(false);
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [bulk, setBulk] = useState<WritingGroups>({ e: true, m: true, h: true });
  const [applying, setApplying] = useState(false);
  const [detailId, setDetailId] = useState<number | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      setStudents(await getWritingStudents());
    } catch (e) {
      alert(errorMessage(e, '라이팅 학생 목록을 불러오지 못했습니다.'));
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    load();
    getWritingLevels().then(setLevels).catch(() => alert('라이팅 레벨을 불러오지 못했습니다.'));
  }, []);

  const q = query.trim().toLowerCase();
  const filtered = q ? students.filter(s => s.name.toLowerCase().includes(q) || s.username.toLowerCase().includes(q)) : students;
  const pageNow = Math.min(page, Math.max(1, Math.ceil(filtered.length / PAGE_SIZE)));
  const paged = filtered.slice((pageNow - 1) * PAGE_SIZE, pageNow * PAGE_SIZE);
  const allOnPage = paged.length > 0 && paged.every(s => selected.has(s.userId));

  const toggle = (id: number) => setSelected(prev => { const n = new Set(prev); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  const togglePage = () => setSelected(prev => {
    const n = new Set(prev);
    paged.forEach(s => (allOnPage ? n.delete(s.userId) : n.add(s.userId)));
    return n;
  });

  const applyGroups = async () => {
    if (!selected.size) return;
    if (!bulk.e && !bulk.m && !bulk.h) { alert('최소 한 그룹은 보이게 해야 해요.'); return; }
    if (!confirm(`선택한 ${selected.size}명에게 "${groupLabel(bulk)}" 스테이지만 보이게 할까요?\n(숨겨도 진도·코인 기록은 지워지지 않아요)`)) return;
    setApplying(true);
    try {
      await setWritingGroups([...selected], bulk);
      setSelected(new Set());
      await load();
    } catch (e) {
      alert(errorMessage(e, '노출 설정을 저장하지 못했습니다.'));
    } finally {
      setApplying(false);
    }
  };

  return (
    <div className="wa-root">
      <div style={{ display: 'flex', gap: 8, marginBottom: 24, flexWrap: 'wrap' }}>
        <button style={btn(view === 'students' ? '#16A085' : '#eee', view === 'students' ? '#fff' : '#555')} onClick={() => setView('students')}>👩‍🎓 학생 진도·리포트</button>
        <button style={btn(view === 'errors' ? '#16A085' : '#eee', view === 'errors' ? '#fff' : '#555')} onClick={() => setView('errors')}>🔍 오답 분석</button>
      </div>

      {view === 'errors' ? (
        <ErrorsView students={students} />
      ) : (
        <>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap', marginBottom: 16 }}>
            <h3 style={{ margin: 0, color: '#333' }}>✍️ 라이팅 학생 ({students.length}명)</h3>
            <input value={query} onChange={e => { setQuery(e.target.value); setPage(1); }} placeholder="이름·아이디 검색"
              style={{ padding: '8px 12px', border: '2px solid #eee', borderRadius: 10, fontSize: 14, minWidth: 180 }} />
            <button style={btn('#eee', '#555')} onClick={load} disabled={loading}>{loading ? '불러오는 중…' : '새로고침'}</button>
          </div>

          <div className="wa-bulk">
            <b>스테이지 노출 설정</b>
            {(['e', 'm', 'h'] as const).map(k => (
              <label key={k}><input type="checkbox" checked={bulk[k]} onChange={e => setBulk(b => ({ ...b, [k]: e.target.checked }))} /> {GROUP_NAME[k]}</label>
            ))}
            <button style={btn(selected.size ? '#8E44AD' : '#ccc')} disabled={!selected.size || applying} onClick={applyGroups}>
              {applying ? '저장 중…' : `선택한 ${selected.size}명에 적용`}
            </button>
            <span className="wa-hint">기본은 전부 보임 · 숨긴 그룹은 학생 화면에서 사라지고 주소로 들어와도 막혀요 · 기록은 그대로</span>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
              <thead>
                <tr style={{ background: '#f8f9fa', textAlign: 'left' }}>
                  <th style={thStyle}><input type="checkbox" checked={allOnPage} onChange={togglePage} aria-label="이 페이지 모두 선택" /></th>
                  <th style={thStyle}>이름</th>
                  <th style={thStyle}>노출 그룹</th>
                  <th style={thStyle}>완료 Day</th>
                  <th style={thStyle}>별</th>
                  <th style={thStyle}>첫 도전 정답률</th>
                  <th style={thStyle}>최근 레벨</th>
                  <th style={thStyle}>최근 학습</th>
                  <th style={thStyle}></th>
                </tr>
              </thead>
              <tbody>
                {paged.map(s => (
                  <tr key={s.userId} style={{ opacity: s.active ? 1 : 0.5 }}>
                    <td style={tdStyle}><input type="checkbox" checked={selected.has(s.userId)} onChange={() => toggle(s.userId)} aria-label={`${s.name} 선택`} /></td>
                    <td style={tdStyle}><b>{s.name}</b> <span style={{ color: '#999', fontSize: 12 }}>{s.username}</span></td>
                    <td style={tdStyle}><span className={`wa-gtag${s.groups.e && s.groups.m && s.groups.h ? '' : ' wa-limited'}`}>{groupLabel(s.groups)}</span></td>
                    <td style={tdStyle}>{s.doneDays}</td>
                    <td style={tdStyle}>★ {s.stars}</td>
                    <td style={tdStyle}>{s.firstAcc != null ? `${s.firstAcc}%` : '-'}</td>
                    <td style={tdStyle}>{s.topLevel != null && levels ? stageName(levels.find(l => l.lv === s.topLevel)!, levels) : '-'}</td>
                    <td style={tdStyle}>{fmtDate(s.lastStudiedAt)}</td>
                    <td style={tdStyle}><button style={btn('#16A085')} onClick={() => setDetailId(s.userId)}>상세</button></td>
                  </tr>
                ))}
                {!paged.length && !loading && <tr><td colSpan={9} style={{ ...tdStyle, textAlign: 'center', color: '#999' }}>학생이 없습니다.</td></tr>}
              </tbody>
            </table>
          </div>
          <Pagination page={pageNow} total={filtered.length} onChange={setPage} />
        </>
      )}

      {detailId != null && levels && (
        <StudentDetail userId={detailId} levels={levels} onClose={() => setDetailId(null)} onChanged={load} />
      )}
    </div>
  );
}

/* ---------- 학생 상세: 레벨별 진도·리포트·초기화 ---------- */

function StudentDetail({ userId, levels, onClose, onChanged }: { userId: number; levels: WritingLevelSummary[]; onClose: () => void; onChanged: () => void }) {
  const [d, setD] = useState<WritingAdminDetail | null>(null);
  const [openLv, setOpenLv] = useState<number | null>(null);
  const [reportLv, setReportLv] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);

  const load = () => getWritingStudent(userId).then(setD).catch(e => alert(errorMessage(e, '학생 진도를 불러오지 못했습니다.')));
  useEffect(() => { load(); }, [userId]);

  const progress = useMemo<Record<string, WritingDayProgress>>(
    () => Object.fromEntries((d?.progress ?? []).map(p => [dayKey(p.lv, p.day), p])), [d]);

  const reset = async (scope: 'ALL' | 'LEVEL' | 'DAY', lv?: number, day?: number) => {
    if (!d) return;
    const what = scope === 'ALL' ? '라이팅 진도 전체' : scope === 'LEVEL' ? `${stageName(levels.find(l => l.lv === lv)!, levels)} 진도` : `${stageName(levels.find(l => l.lv === lv)!, levels)} Day ${day} 진도`;
    if (!confirm(`${d.name} 학생의 ${what}를 초기화할까요?\n\n지워지는 것: Day 완료·별, 문법 학습·따라 말하기, 오답·복습 기록\n코인과 아바타는 그대로예요.\n되돌릴 수 없어요.`)) return;
    setBusy(true);
    try {
      const r = await resetWritingProgress(userId, scope, lv, day);
      alert(`초기화했어요. (Day 기록 ${r.days} · 따라 말하기 ${r.said} · 오답 ${r.wrongs} · 복습 ${r.reviews} · 실수 ${r.misses})`);
      await load();
      onChanged();
    } catch (e) {
      alert(errorMessage(e, '초기화하지 못했습니다.'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div style={overlayStyle} onClick={onClose}>
      <div style={modalStyle} onClick={e => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 14 }}>
          <h3 style={{ margin: 0 }}>✍️ {d ? `${d.name} (${d.username})` : '불러오는 중…'}{d && <span className="wa-gtag" style={{ marginLeft: 8 }}>노출: {groupLabel(d.groups)}</span>}</h3>
          <div style={{ display: 'flex', gap: 6 }}>
            <button style={btn('#E74C3C')} disabled={!d || busy} onClick={() => reset('ALL')}>전체 진도 초기화</button>
            <button style={btn('#eee', '#555')} onClick={onClose}>닫기</button>
          </div>
        </div>
        {d && (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13.5 }}>
              <thead>
                <tr style={{ background: '#f8f9fa', textAlign: 'left' }}>
                  <th style={thStyle}>스테이지</th><th style={thStyle}>완료 Day</th><th style={thStyle}>별</th>
                  <th style={thStyle}>첫 도전 정답률</th><th style={thStyle}>문법·말하기</th><th style={thStyle}></th>
                </tr>
              </thead>
              <tbody>
                {levels.map(l => {
                  const st = levelStats(l, progress);
                  let first = 0, n = 0, grammar = 0, said = 0;
                  l.days.forEach(x => { const p = progress[dayKey(l.lv, x.day)]; if (p?.done) { first += p.firstCorrect ?? 0; n += p.total ?? x.sentenceCount; } if (p?.grammarRead) grammar++; said += p?.said.length ?? 0; });
                  const hidden = !d.groups[l.group];
                  const touched = l.days.some(x => progress[dayKey(l.lv, x.day)]);
                  return [
                    <tr key={l.lv} style={{ color: touched ? '#333' : '#aaa' }}>
                      <td style={tdStyle}>
                        <button className="wa-link" onClick={() => setOpenLv(openLv === l.lv ? null : l.lv)}>{openLv === l.lv ? '▼' : '▶'} {l.emoji} {stageName(l, levels)}</button>
                        {hidden && <span className="wa-gtag wa-limited" style={{ marginLeft: 6 }}>숨김</span>}
                      </td>
                      <td style={tdStyle}>{st.cleared} / {st.total}</td>
                      <td style={tdStyle}>★ {st.stars}</td>
                      <td style={tdStyle}>{n ? `${Math.round((first / n) * 100)}%` : '-'}</td>
                      <td style={tdStyle}>문법 {grammar} · 말하기 {said}문장</td>
                      <td style={{ ...tdStyle, whiteSpace: 'nowrap' }}>
                        <button style={btn('#3498DB')} onClick={() => setReportLv(l.lv)}>리포트</button>{' '}
                        <button style={btn(touched ? '#E67E22' : '#ddd')} disabled={!touched || busy} onClick={() => reset('LEVEL', l.lv)}>레벨 초기화</button>
                      </td>
                    </tr>,
                    openLv === l.lv && (
                      <tr key={`${l.lv}-days`}>
                        <td colSpan={6} style={{ ...tdStyle, background: '#fafbfc' }}>
                          <div className="wa-days">
                            {l.days.map(x => {
                              const p = progress[dayKey(l.lv, x.day)];
                              return (
                                <div key={x.day} className={`wa-day${p?.done ? ' wa-done' : p ? ' wa-doing' : ''}`}>
                                  <b>Day {x.day}</b> <span className="wa-dt">{x.title}</span>
                                  <div className="wa-dmeta">
                                    {p?.done ? <>{'★'.repeat(p.stars)}{'☆'.repeat(3 - p.stars)} · {p.firstCorrect ?? '-'}/{p.total ?? '-'}</> : p ? '진행 중' : '시작 전'}
                                    {p && <> · 문법 {p.grammarRead ? '✔' : '-'} · 말하기 {p.said.length}</>}
                                  </div>
                                  {p && <button style={{ ...btn('#fff', '#E67E22'), border: '1px solid #E67E22', padding: '3px 8px', fontSize: 12 }} disabled={busy} onClick={() => reset('DAY', l.lv, x.day)}>Day 초기화</button>}
                                </div>
                              );
                            })}
                          </div>
                        </td>
                      </tr>
                    ),
                  ];
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
      {reportLv != null && d && (
        <StudentReport userId={userId} student={d.name} level={levels.find(l => l.lv === reportLv)!} levels={levels} progress={progress} onClose={() => setReportLv(null)} />
      )}
    </div>
  );
}

/* ---------- 학생 리포트 + 선생님 한마디 ---------- */

function StudentReport({ userId, student, level, levels, progress, onClose }: {
  userId: number; student: string; level: WritingLevelSummary; levels: WritingLevelSummary[]; progress: Record<string, WritingDayProgress>; onClose: () => void;
}) {
  const [data, setData] = useState<ReportData | null>(null);
  const [error, setError] = useState(false);
  const [comment, setComment] = useState('');
  const [saving, setSaving] = useState(false);
  const [pdfBusy, setPdfBusy] = useState(false);
  const docRef = useRef<HTMLDivElement>(null);
  const name = stageName(level, levels);

  useEffect(() => {
    getWritingStudentReport(userId, level.lv)
      .then(r => { setData(r); setComment(r.comment ?? ''); })
      .catch(() => setError(true));
  }, [userId, level.lv]);

  const save = async () => {
    setSaving(true);
    try {
      await saveWritingComment(userId, level.lv, comment);
      setData(prev => (prev ? { ...prev, comment: comment.trim() } : prev));
    } catch (e) {
      alert(errorMessage(e, '선생님 한마디를 저장하지 못했습니다.'));
    } finally {
      setSaving(false);
    }
  };

  const pdf = async () => {
    if (!docRef.current) return;
    setPdfBusy(true);
    try {
      await saveReportPdf(docRef.current, reportFileName(level.lv, student));
    } catch {
      alert('PDF를 만들지 못했습니다.');
    } finally {
      setPdfBusy(false);
    }
  };

  const dirty = data != null && comment.trim() !== (data.comment ?? '');
  return (
    <div style={{ ...overlayStyle, zIndex: 60 }} onClick={e => { e.stopPropagation(); onClose(); }}>
      <div style={{ ...modalStyle, maxWidth: 860 }} onClick={e => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
          <h3 style={{ margin: 0 }}>📊 {student} · {name} 리포트</h3>
          <div style={{ display: 'flex', gap: 6 }}>
            <button style={btn('#ff5c5c')} disabled={!data || pdfBusy} onClick={pdf}>{pdfBusy ? 'PDF 만드는 중…' : '📄 PDF로 저장'}</button>
            <button style={btn('#eee', '#555')} onClick={onClose}>닫기</button>
          </div>
        </div>
        <div className="wa-comment">
          <label htmlFor="wa-comment"><b>선생님 한마디</b> <span className="wa-hint">학생 리포트에 그대로 보여요 · {comment.length}/1000자 · 빈 칸으로 저장하면 지워져요</span></label>
          <textarea id="wa-comment" value={comment} maxLength={1000} onChange={e => setComment(e.target.value)} placeholder="예: 대문자 실수가 많이 줄었어요! 다음 레벨도 화이팅 :)" />
          <button style={btn(dirty ? '#16A085' : '#ccc')} disabled={!dirty || saving} onClick={save}>{saving ? '저장 중…' : dirty ? '한마디 저장' : '저장됨'}</button>
        </div>
        <div className="writing-king wk-embed">
          <div ref={docRef} className="wk-rp-doc" style={{ ['--lv' as string]: level.color }}>
            <ReportPaper level={level} name={name} progress={progress} data={data} error={error} student={student} />
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- 오답 분석 ---------- */

function ErrorsView({ students }: { students: WritingAdminStudent[] }) {
  const [userId, setUserId] = useState<number | ''>('');
  const [data, setData] = useState<WritingErrorAnalysis | null>(null);
  const [levels, setLevels] = useState<WritingLevelSummary[] | null>(null);

  useEffect(() => { getWritingLevels().then(setLevels).catch(() => {}); }, []);
  useEffect(() => {
    setData(null);
    getWritingErrors(userId === '' ? undefined : userId).then(setData).catch(e => alert(errorMessage(e, '오답 분석을 불러오지 못했습니다.')));
  }, [userId]);

  const max = data?.types[0]?.count ?? 1;
  const total = data?.types.reduce((a, b) => a + b.count, 0) ?? 0;
  const lvName = (lv: number) => { const l = levels?.find(x => x.lv === lv); return l && levels ? stageName(l, levels) : `Lv${lv}`; };
  return (
    <div>
      <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap', marginBottom: 14 }}>
        <h3 style={{ margin: 0, color: '#333' }}>🔍 오답 분석</h3>
        <select value={userId} onChange={e => setUserId(e.target.value === '' ? '' : Number(e.target.value))}
          style={{ padding: '8px 12px', border: '2px solid #eee', borderRadius: 10, fontSize: 14 }}>
          <option value="">전체 학생</option>
          {students.map(s => <option key={s.userId} value={s.userId}>{s.name} ({s.username})</option>)}
        </select>
        {data && <span className="wa-hint">셀프테스트·복습에서 틀린 {data.totalWrongs.toLocaleString()}건 · 학생 {data.students}명 (학생·레벨당 최근 1,500건 보관)</span>}
      </div>
      {!data ? <p style={{ color: '#999' }}>불러오는 중…</p> : !data.totalWrongs ? <p style={{ color: '#999' }}>아직 오답 기록이 없어요.</p> : (
        <>
          <h4 style={{ margin: '6px 0 8px' }}>실수 유형</h4>
          <div className="wa-bars">
            {data.types.map((t, i) => {
              const e = ERR[t.type as ErrType];
              return (
                <div key={t.type} className="wa-bar">
                  <span>{e ? `${e.icon} ${e.label}` : t.type}</span>
                  <div className="wa-track"><div className={`wa-fill${i === 0 ? ' wa-top' : ''}`} style={{ width: `${Math.max(4, Math.round((t.count / max) * 100))}%` }} /></div>
                  <span className="wa-num">{t.count}회 · {Math.round((t.count / total) * 100)}%</span>
                </div>
              );
            })}
          </div>
          <h4 style={{ margin: '18px 0 8px' }}>자주 틀리는 문장 (상위 {data.sentences.length}개)</h4>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13.5 }}>
              <thead>
                <tr style={{ background: '#f8f9fa', textAlign: 'left' }}>
                  <th style={thStyle}>스테이지 · Day</th><th style={thStyle}>문장</th><th style={thStyle}>틀린 횟수</th><th style={thStyle}>학생 수</th>
                </tr>
              </thead>
              <tbody>
                {data.sentences.map(s => (
                  <tr key={`${s.lv}-${s.day}-${s.s}`}>
                    <td style={{ ...tdStyle, whiteSpace: 'nowrap' }}>{lvName(s.lv)} · Day {s.day}</td>
                    <td style={tdStyle}><b>{s.en}</b><div style={{ color: '#888', fontSize: 12.5 }}>{s.ko}</div></td>
                    <td style={tdStyle}>{s.count}</td>
                    <td style={tdStyle}>{s.students}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}

