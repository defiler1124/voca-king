/**
 * 스테이지 화면: CHAPTER(8 Day 단위)별 Day 타일 (원본 gkLevel)
 */
import { Link, Navigate, useParams } from 'react-router-dom';
import { useWriting, levelStats, dayKey } from '../state';
import { groupInfo, stageName } from '../groups';
import WkNav from '../components/WkNav';

const CHAPTER_SIZE = 8;

export default function StageScreen() {
  const { lv } = useParams();
  const { levels, progress } = useWriting();
  const level = levels.find(l => l.lv === Number(lv));
  if (!level) return <Navigate to="/writing-king" replace />;

  const group = groupInfo(level.group);
  const name = stageName(level, levels);
  const s = levelStats(level, progress);
  const chapters = Array.from({ length: Math.ceil(s.total / CHAPTER_SIZE) }, (_, c) => level.days.slice(c * CHAPTER_SIZE, (c + 1) * CHAPTER_SIZE));

  return (
    <div className="wk-stack" style={{ ['--accent' as string]: `color-mix(in srgb, ${level.color} 78%, var(--ink))` }}>
      <WkNav
        back={{ to: `/writing-king/group/${level.group}`, label: `${group.name} 스테이지로` }}
        crumbs={[{ to: '/writing-king', label: '로비' }, { to: `/writing-king/group/${level.group}`, label: `${group.name} 스테이지` }, { label: `${name} · Day 목록` }]}
      />
      <div className="wk-maphead">
        <div className="wk-stack wk-gap-xs">
          <p className="wk-eyebrow">{level.desc}</p>
          <h1 className="wk-display wk-h1">{level.emoji} {name}</h1>
        </div>
        <div className="wk-sum">
          <div>{s.cleared} / {s.total} 클리어</div>
          <div className="wk-st">★ {s.stars} / {s.total * 3}</div>
        </div>
      </div>
      <Link to={`/writing-king/report/${level.lv}`} className="wk-pastel wk-rp-entry">📊 {name} 학습 리포트</Link>
      <p className="wk-muted wk-small">Day를 끝내면 별을 받아요. 별 3개는 쓰기 집중 첫 시도 만점, 2개는 85% 이상이에요. 문법·말하기·쓰기 표시는 그 Day의 STEP 1~3 완료예요.</p>

      {chapters.map((days, c) => (
        <section key={c} className="wk-chapter">
          <h2>CHAPTER {c + 1} · DAY {c * CHAPTER_SIZE + 1}–{c * CHAPTER_SIZE + days.length}</h2>
          <div className="wk-tiles">
            {days.map(d => {
              const p = progress[dayKey(level.lv, d.day)];
              const next = d.day - 1 === s.next && s.cleared < s.total;
              const stars = p?.stars ?? 0;
              return (
                <Link key={d.day} to={`/writing-king/stage/${level.lv}/day/${d.day}`} className={`wk-tile${p?.done ? ' wk-clear' : ''}${next ? ' wk-next' : ''}`}>
                  {next && <span className="wk-tag">NEXT</span>}
                  <span className="wk-dn"><small>Day</small>{String(d.day).padStart(2, '0')}</span>
                  <span className="wk-tp">{d.title}</span>
                  <span className="wk-sr">{[1, 2, 3].map(k => k <= stars ? <b key={k}>★</b> : <span key={k}>★</span>)}</span>
                  <span className="wk-gms">
                    <i className={p?.grammarRead ? 'wk-on' : ''}>문법</i>
                    <i className={(p?.said.length ?? 0) >= d.sentenceCount ? 'wk-on' : ''}>말하기</i>
                    <i className={p?.done ? 'wk-on' : ''}>쓰기</i>
                  </span>
                </Link>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
