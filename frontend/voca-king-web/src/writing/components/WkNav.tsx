/**
 * 돌아가기 버튼 + 현재 위치 (원본 gkNav)
 */
import { Link } from 'react-router-dom';

interface Props {
  back: { to: string; label: string };
  crumbs: { to?: string; label: string }[];
}

export default function WkNav({ back, crumbs }: Props) {
  return (
    <nav className="wk-nav" aria-label="화면 이동">
      <Link className="wk-back" to={back.to}>
        <span className="wk-back-ar" aria-hidden="true">◀</span>
        {back.label}
      </Link>
      <ol className="wk-crumb">
        {crumbs.map((c, i) => (
          <li key={i} aria-current={i === crumbs.length - 1 ? 'page' : undefined}>
            {c.to ? <Link to={c.to}>{c.label}</Link> : c.label}
          </li>
        ))}
      </ol>
    </nav>
  );
}
