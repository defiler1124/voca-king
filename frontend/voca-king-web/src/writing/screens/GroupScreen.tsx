/**
 * 그룹 화면: 그룹 안의 스테이지 카드 목록 (원본 gkGroup)
 */
import { Link, Navigate, useParams } from 'react-router-dom';
import { useWriting, levelStats } from '../state';
import { GROUPS, stageNo } from '../groups';
import WkNav from '../components/WkNav';

export default function GroupScreen() {
  const { g } = useParams();
  const { levels, progress } = useWriting();
  const group = GROUPS.find(x => x.id === g);
  if (!group) return <Navigate to="/writing-king" replace />;
  const gl = levels.filter(l => l.group === group.id);
  if (!gl.length) return <Navigate to="/writing-king" replace />;  // 숨긴 그룹

  return (
    <div className="wk-stack">
      <WkNav back={{ to: '/writing-king', label: '로비로' }} crumbs={[{ to: '/writing-king', label: '로비' }, { label: `${group.name} 스테이지` }]} />
      <div className="wk-stack wk-gap-xs">
        <p className="wk-eyebrow">Stages</p>
        <h1 className="wk-display wk-h1">{group.name} 스테이지</h1>
      </div>
      <p className="wk-muted wk-small">스테이지를 고르면 그 스테이지의 Day 목록이 나와요.</p>

      <div className="wk-grades">
        {gl.map(l => {
          const s = levelStats(l, progress);
          return (
            <Link
              key={l.lv}
              to={`/writing-king/stage/${l.lv}`}
              className={`wk-gcard${s.cleared >= s.total ? ' wk-allclear' : ''}`}
              style={{ ['--g' as string]: l.color }}
              aria-label={`${group.name} 스테이지 ${stageNo(l, levels)} Day 목록 보기`}
            >
              <span className="wk-stno">스테이지<b>{stageNo(l, levels)}</b></span>
              <span className="wk-gl">{l.emoji} {l.desc}</span>
              <span className="wk-gp"><span>{s.cleared}/{s.total}</span><span className="wk-st">★{s.stars}</span></span>
              <span className="wk-gcbar"><i style={{ width: `${s.cleared / s.total * 100}%` }} /></span>
              <span className="wk-go">Day {s.total}개 ▶</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
