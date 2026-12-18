/**
 * 관리자 > 코인 탭
 * 학생별 코인 조회, 지급·차감(사유 필수), 최근 내역 보기
 */
import { useEffect, useState } from 'react';
import { adjustUserPoints, getAllUserWallets, getPointHistory, type PointHistoryItem, type UserWallet } from '../../services/pointApi';
import Pagination, { PAGE_SIZE } from './Pagination';

const SOURCE_LABEL: Record<PointHistoryItem['source'], string> = {
  WRITING: '라이팅',
  VOCA: '보카킹',
  SHOP: '아바타 구매',
  ADMIN: '관리자',
};

const thStyle = { padding: '12px', borderBottom: '2px solid #eee' } as const;
const inputStyle = { width: '100%', padding: '12px 16px', border: '2px solid #eee', borderRadius: '10px', fontSize: '14px', outline: 'none', boxSizing: 'border-box' } as const;
const overlayStyle = { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px', zIndex: 50 } as const;

function errorMessage(err: unknown, fallback: string) {
  const e = err as { response?: { data?: { error?: string } } };
  return e.response?.data?.error || fallback;
}

export default function PointsTab() {
  const [wallets, setWallets] = useState<UserWallet[]>([]);
  const [loading, setLoading] = useState(false);
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);

  // 지급·차감 창
  const [target, setTarget] = useState<UserWallet | null>(null);
  const [mode, setMode] = useState<'grant' | 'deduct'>('grant');
  const [amount, setAmount] = useState('');
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // 내역 창
  const [historyUser, setHistoryUser] = useState<UserWallet | null>(null);
  const [history, setHistory] = useState<PointHistoryItem[] | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      setWallets(await getAllUserWallets());
    } catch {
      alert('코인 목록을 불러오지 못했습니다.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const q = query.trim().toLowerCase();
  const filtered = q ? wallets.filter(w => w.name.toLowerCase().includes(q) || w.username.toLowerCase().includes(q)) : wallets;
  const pageNow = Math.min(page, Math.max(1, Math.ceil(filtered.length / PAGE_SIZE)));
  const paged = filtered.slice((pageNow - 1) * PAGE_SIZE, pageNow * PAGE_SIZE);

  const openAdjust = (w: UserWallet, m: 'grant' | 'deduct') => {
    setTarget(w); setMode(m); setAmount(''); setReason('');
  };

  const n = Number(amount);
  const amountValid = Number.isInteger(n) && n > 0;
  // 지갑이 아직 없으면 첫 지급·차감 때 입학 선물 100코인으로 만들어진 뒤 반영됨
  const baseCoins = target ? (target.started ? target.coins : 100) : 0;
  const preview = amountValid ? baseCoins + (mode === 'grant' ? n : -n) : null;

  const submit = async () => {
    if (!target || !amountValid || !reason.trim()) return;
    setSubmitting(true);
    try {
      const result = await adjustUserPoints(target.userId, mode === 'grant' ? n : -n, reason.trim());
      setWallets(ws => ws.map(w => w.userId === target.userId ? { ...w, ...result, started: true } : w));
      setTarget(null);
    } catch (err) {
      alert(errorMessage(err, '코인 조정에 실패했습니다.'));
    } finally {
      setSubmitting(false);
    }
  };

  const openHistory = async (w: UserWallet) => {
    setHistoryUser(w); setHistory(null);
    try {
      setHistory(await getPointHistory(w.userId));
    } catch {
      setHistory([]);
      alert('내역을 불러오지 못했습니다.');
    }
  };

  return (
    <div style={{ padding: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', gap: '12px', flexWrap: 'wrap' }}>
        <h2 style={{ margin: 0, fontSize: '20px', fontWeight: 700, color: '#1B2A5B' }}>
          학생별 코인 <span style={{ color: '#888', fontWeight: 400 }}>({wallets.length}명)</span>
        </h2>
        <div style={{ display: 'flex', gap: '8px' }}>
          <input
            value={query}
            onChange={e => { setQuery(e.target.value); setPage(1); }}
            placeholder="이름·아이디 검색"
            style={{ padding: '8px 12px', border: '2px solid #eee', borderRadius: '8px', fontSize: '13px', outline: 'none' }}
          />
          <button onClick={load} style={{ padding: '8px 16px', background: '#f0f0f0', border: 'none', borderRadius: '8px', fontSize: '13px', cursor: 'pointer' }}>
            새로고침
          </button>
        </div>
      </div>
      <p style={{ margin: '0 0 16px', fontSize: '13px', color: '#888' }}>
        학생이 라이팅킹에 처음 들어오면 입학 선물 100코인으로 시작합니다. 지급은 보유·누적 코인을 함께 늘리고, 차감은 보유 코인만 줄입니다.
      </p>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '60px', color: '#888' }}>로딩 중...</div>
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
            <thead>
              <tr style={{ background: '#f8f9ff' }}>
                <th style={{ ...thStyle, textAlign: 'left' }}>이름</th>
                <th style={{ ...thStyle, textAlign: 'left' }}>아이디</th>
                <th style={{ ...thStyle, textAlign: 'center' }}>보유 코인</th>
                <th style={{ ...thStyle, textAlign: 'center' }}>누적 코인</th>
                <th style={{ ...thStyle, textAlign: 'center' }}>관리</th>
              </tr>
            </thead>
            <tbody>
              {paged.map(w => (
                <tr key={w.userId} style={{ borderBottom: '1px solid #eee' }}>
                  <td style={{ padding: '12px', fontWeight: 600 }}>{w.name}</td>
                  <td style={{ padding: '12px', color: '#666' }}>{w.username}</td>
                  <td style={{ padding: '12px', textAlign: 'center', fontWeight: 700, color: '#E67E22' }}>
                    {w.started ? `🪙 ${w.coins.toLocaleString()}` : <span style={{ color: '#aaa', fontWeight: 400, fontSize: '12px' }}>라이팅 미입장</span>}
                  </td>
                  <td style={{ padding: '12px', textAlign: 'center', color: '#666' }}>{w.started ? w.earned.toLocaleString() : '-'}</td>
                  <td style={{ padding: '12px', textAlign: 'center' }}>
                    <div style={{ display: 'flex', gap: '6px', justifyContent: 'center', flexWrap: 'wrap' }}>
                      <button onClick={() => openAdjust(w, 'grant')} style={{ padding: '6px 12px', background: '#E8F5E9', border: 'none', borderRadius: '6px', color: '#2E7D32', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}>지급</button>
                      <button onClick={() => openAdjust(w, 'deduct')} style={{ padding: '6px 12px', background: '#FFEBEE', border: 'none', borderRadius: '6px', color: '#C62828', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}>차감</button>
                      <button onClick={() => openHistory(w)} style={{ padding: '6px 12px', background: '#E3F2FD', border: 'none', borderRadius: '6px', color: '#1565C0', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}>내역</button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={5} style={{ padding: '60px', textAlign: 'center', color: '#888' }}>
                    {q ? '검색 결과가 없습니다' : '학생이 없습니다'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
          <Pagination page={pageNow} total={filtered.length} onChange={setPage} />
        </div>
      )}

      {/* 지급·차감 창 */}
      {target && (
        <div style={overlayStyle}>
          <div style={{ background: '#fff', borderRadius: '20px', padding: '32px', width: '100%', maxWidth: '420px' }}>
            <h3 style={{ margin: '0 0 8px', fontSize: '20px', fontWeight: 700, color: '#1B2A5B' }}>
              코인 {mode === 'grant' ? '지급' : '차감'} · {target.name}
            </h3>
            <p style={{ margin: '0 0 20px', fontSize: '13px', color: '#888' }}>
              현재 보유 {target.started ? `${target.coins.toLocaleString()}코인` : '없음 (첫 조정 시 입학 선물 100코인으로 시작)'}
            </p>
            <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
              {(['grant', 'deduct'] as const).map(m => (
                <button
                  key={m}
                  onClick={() => setMode(m)}
                  style={{
                    flex: 1, padding: '10px', borderRadius: '10px', fontSize: '14px', fontWeight: 700, cursor: 'pointer',
                    border: mode === m ? 'none' : '2px solid #eee',
                    background: mode === m ? (m === 'grant' ? '#2E7D32' : '#C62828') : '#fff',
                    color: mode === m ? '#fff' : '#666',
                  }}
                >
                  {m === 'grant' ? '+ 지급' : '− 차감'}
                </button>
              ))}
            </div>
            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', fontWeight: 600, color: '#666' }}>코인 수</label>
              <input type="number" min={1} step={1} value={amount} onChange={e => setAmount(e.target.value)} placeholder="예: 50" style={inputStyle} />
            </div>
            <div style={{ marginBottom: '8px' }}>
              <label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', fontWeight: 600, color: '#666' }}>사유 (필수)</label>
              <input value={reason} onChange={e => setReason(e.target.value)} maxLength={200} placeholder={mode === 'grant' ? '예: 이번 주 숙제 우수' : '예: 잘못 지급한 코인 정정'} style={inputStyle} />
            </div>
            {preview !== null && (
              <p style={{ margin: '8px 0 0', fontSize: '13px', color: preview < 0 ? '#C62828' : '#2E7D32', fontWeight: 600 }}>
                {preview < 0 ? '보유 코인보다 많이 차감할 수 없습니다' : `조정 후 보유 코인: ${preview.toLocaleString()}`}
              </p>
            )}
            <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
              <button onClick={() => setTarget(null)} style={{ flex: 1, padding: '14px', background: '#f0f0f0', border: 'none', borderRadius: '10px', color: '#666', fontSize: '14px', fontWeight: 600, cursor: 'pointer' }}>
                취소
              </button>
              <button
                onClick={submit}
                disabled={submitting || !amountValid || !reason.trim() || (preview !== null && preview < 0)}
                style={{
                  flex: 1, padding: '14px', border: 'none', borderRadius: '10px', color: '#fff', fontSize: '14px', fontWeight: 600, cursor: 'pointer',
                  background: mode === 'grant' ? '#2E7D32' : '#C62828',
                  opacity: submitting || !amountValid || !reason.trim() || (preview !== null && preview < 0) ? 0.5 : 1,
                }}
              >
                {mode === 'grant' ? '지급하기' : '차감하기'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 내역 창 */}
      {historyUser && (
        <div style={overlayStyle} onClick={e => { if (e.target === e.currentTarget) setHistoryUser(null); }}>
          <div style={{ background: '#fff', borderRadius: '20px', padding: '28px', width: '100%', maxWidth: '640px', maxHeight: '80vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ margin: 0, fontSize: '20px', fontWeight: 700, color: '#1B2A5B' }}>코인 내역 · {historyUser.name}</h3>
              <button onClick={() => setHistoryUser(null)} style={{ padding: '6px 12px', background: '#f0f0f0', border: 'none', borderRadius: '8px', cursor: 'pointer' }}>닫기</button>
            </div>
            {!history ? (
              <div style={{ textAlign: 'center', padding: '40px', color: '#888' }}>로딩 중...</div>
            ) : history.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px', color: '#888' }}>내역이 없습니다</div>
            ) : (
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                <thead>
                  <tr style={{ background: '#f8f9ff' }}>
                    <th style={{ ...thStyle, textAlign: 'left' }}>일시</th>
                    <th style={{ ...thStyle, textAlign: 'center' }}>변동</th>
                    <th style={{ ...thStyle, textAlign: 'center' }}>잔액</th>
                    <th style={{ ...thStyle, textAlign: 'left' }}>구분 · 사유</th>
                  </tr>
                </thead>
                <tbody>
                  {history.map(h => (
                    <tr key={h.id} style={{ borderBottom: '1px solid #eee' }}>
                      <td style={{ padding: '10px', color: '#888', whiteSpace: 'nowrap' }}>{new Date(h.createdAt).toLocaleString('ko-KR')}</td>
                      <td style={{ padding: '10px', textAlign: 'center', fontWeight: 700, color: h.amount > 0 ? '#2E7D32' : '#C62828' }}>
                        {h.amount > 0 ? '+' : ''}{h.amount.toLocaleString()}
                      </td>
                      <td style={{ padding: '10px', textAlign: 'center' }}>{h.balanceAfter.toLocaleString()}</td>
                      <td style={{ padding: '10px' }}>
                        <span style={{ fontSize: '11px', color: '#888', marginRight: '6px' }}>{SOURCE_LABEL[h.source]}{h.createdBy ? `(${h.createdBy})` : ''}</span>
                        {h.reason}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
