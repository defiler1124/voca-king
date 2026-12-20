/**
 * 코인 획득법 (원본 gkCoins)
 */
import { useWriting } from '../state';
import { Link } from 'react-router-dom';
import WkNav from '../components/WkNav';

const RULES: [string, string, string, string][] = [
  ['✏️', '문제 1개 맞히기', '1코인', '퀴즈 · 스펠링 · 블록 게임 · 쓰기 집중 모두'],
  ['🔥', '연속 5개 맞히기 (콤보)', '+5코인', '5콤보 · 10콤보 · 15콤보… 5개 연속마다 보너스! 틀리면 콤보가 0부터 다시 시작'],
  ['🎤', '문장 1개 따라 말하기', '1코인', '문장마다 처음 한 번'],
  ['⭐', 'Day 클리어 별 1개', '10코인', '별 3개 = 30코인 · 다시 도전해서 별이 늘면 늘어난 만큼 더'],
];

export default function CoinGuide() {
  const { wallet } = useWriting();
  const earned = wallet?.earned ?? 0, coins = wallet?.coins ?? 0;
  return (
    <div className="wk-stack">
      <WkNav back={{ to: '/writing-king', label: '로비로' }} crumbs={[{ to: '/writing-king', label: '로비' }, { label: '코인 획득법' }]} />
      <div className="wk-stack wk-gap-xs">
        <p className="wk-eyebrow">Coins</p>
        <h1 className="wk-display" style={{ fontSize: 30 }}>코인 획득법</h1>
      </div>
      <div className="wk-cstat">
        <div><b>{earned.toLocaleString()}</b><span>Total Coins</span></div>
        <div><b>{coins.toLocaleString()}</b><span>쓸 수 있는 코인</span></div>
        <div><b>{Math.max(0, earned - coins).toLocaleString()}</b><span>사용한 코인</span></div>
      </div>
      <ol className="wk-rules">
        {RULES.map(r => (
          <li key={r[1]}>
            <span className="wk-ric" aria-hidden="true">{r[0]}</span>
            <span className="wk-rt"><b>{r[1]}</b><small>{r[3]}</small></span>
            <span className="wk-rc"><span className="wk-coin" aria-hidden="true">🪙</span>{r[2]}</span>
          </li>
        ))}
      </ol>
      <p className="wk-muted" style={{ margin: 0, fontSize: 13 }}>처음 시작할 때 입학 선물로 100코인을 받아요. 별 3개는 쓰기 집중 첫 시도 만점, 2개는 85% 이상, 1개는 Day 통과예요.</p>
      <Link to="/writing-king/avatar" className="wk-pastel wk-block">모은 코인으로 아바타 꾸미기 ▶</Link>
      <p className="wk-muted" style={{ margin: 0, fontSize: 13 }}>셀프테스트에서 받은 코인은 각 단계를 통과할 때 한꺼번에 저장돼요. 중간에 나가면 그 단계의 코인은 저장되지 않아요.</p>
    </div>
  );
}
