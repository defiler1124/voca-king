/**
 * 관리자 목록 페이지 이동 (이전 · 번호 · 다음)
 */

// 회원·통계·게임진도·코인 목록 한 페이지당 인원
export const PAGE_SIZE = 20;

export default function Pagination({ page, total, onChange }: { page: number; total: number; onChange: (page: number) => void }) {
  const pages = Math.ceil(total / PAGE_SIZE);
  if (pages <= 1) return null;
  const btn = (active: boolean, disabled = false) => ({
    minWidth: '36px',
    padding: '8px 12px',
    border: 'none',
    borderRadius: '8px',
    fontSize: '13px',
    fontWeight: active ? 700 : 500,
    background: active ? '#1B2A5B' : '#f0f0f0',
    color: active ? '#fff' : disabled ? '#bbb' : '#333',
    cursor: disabled ? 'default' : 'pointer',
  });
  const start = (page - 1) * PAGE_SIZE + 1;
  const end = Math.min(page * PAGE_SIZE, total);
  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '6px', marginTop: '20px', flexWrap: 'wrap' }}>
      <button style={btn(false, page === 1)} disabled={page === 1} onClick={() => onChange(page - 1)}>‹ 이전</button>
      {Array.from({ length: pages }, (_, i) => i + 1).map(n => (
        <button key={n} style={btn(n === page)} onClick={() => onChange(n)}>{n}</button>
      ))}
      <button style={btn(false, page === pages)} disabled={page === pages} onClick={() => onChange(page + 1)}>다음 ›</button>
      <span style={{ marginLeft: '8px', fontSize: '13px', color: '#888' }}>{start}–{end} / {total}명</span>
    </div>
  );
}
