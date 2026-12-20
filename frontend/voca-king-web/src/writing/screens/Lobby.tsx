/**
 * 로비: 인사 + 스테이지 그룹(초등/중등/고등) 선택 (원본 gkHome)
 */
import { Link } from 'react-router-dom';
import { useAuthStore } from '../../stores/authStore';
import { useWriting, levelStats } from '../state';
import { GROUPS, callName } from '../groups';
import { PA_DEFAULT, roomSVG } from '../avatar/draw';

export default function Lobby() {
  const { user } = useAuthStore();
  const { levels, progress, avatar } = useWriting();
  const totalDays = levels.reduce((a, l) => a + l.days.length, 0);

  return (
    <div className="wk-stack wk-gap-lg">
      <section className="wk-ghero">
        <Link to="avatar" className="wk-ghero-pv" aria-label="아바타 꾸미기"
          dangerouslySetInnerHTML={{ __html: roomSVG({ ...PA_DEFAULT, ...(avatar?.look ?? {}) }, 300) }} />
        <div className="wk-stack wk-gap-xs wk-hello-box" style={{ minWidth: 0 }}>
          <h1 className="wk-display wk-hello">
            <span className="wk-hn">{callName(user?.name ?? '')}</span>
            <span className="wk-hl">오늘도 신나게 라이팅 한 판! 🎮</span>
          </h1>
          <p className="wk-muted wk-small" style={{ margin: 0 }}>아바타와 함께 쑥쑥 자라는 내 영작 실력 🌱</p>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <Link to="avatar" className="wk-pastel">아바타 꾸미기</Link>
            <Link to="coins" className="wk-coinguide"><span className="wk-coin" aria-hidden="true">🪙</span> 코인 획득법</Link>
          </div>
        </div>
      </section>

      <div className="wk-sec-h">
        <h2>스테이지 선택</h2>
        <span>{levels.length}개 스테이지 · {totalDays} Day</span>
      </div>

      <div className="wk-groups">
        {GROUPS.map(g => {
          let cleared = 0, total = 0, stars = 0;
          const gl = levels.filter(l => l.group === g.id);
          if (!gl.length) return null;  // 관리자가 숨긴 그룹
          gl.forEach(l => { const s = levelStats(l, progress); cleared += s.cleared; total += s.total; stars += s.stars; });
          return (
            <Link key={g.id} to={`group/${g.id}`} className={`wk-gbtn wk-g-${g.id}`}>
              <span className="wk-gic" dangerouslySetInnerHTML={{ __html: g.icon }} />
              <span className="wk-gbody">
                <span className="wk-gen">{g.en}</span>
                <span className="wk-gname">{g.name} 스테이지 <small>{gl.length}개</small></span>
                <span className="wk-gsub">{g.desc}</span>
                <span className="wk-gprog">
                  <span className="wk-gbar"><i style={{ width: `${total ? Math.round(cleared / total * 100) : 0}%` }} /></span>
                  <span className="wk-gnum">{cleared}/{total} Day · ★{stars}</span>
                </span>
              </span>
              <span className="wk-garr" aria-hidden="true">▶</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
