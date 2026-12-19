/**
 * 문제 진행 점 (원본 dotsHtml): 맞음 ✓ · 틀림 ✕ · 지금
 */
interface Props {
  queue: number[];
  pos: number;
  answered: boolean;
  round: number;
  firstOK: boolean[];
  solvedRound: (number | null)[];
}

export default function Dots({ queue, pos, answered, round, firstOK, solvedRound }: Props) {
  return (
    <div className="wkt-dots">
      {queue.map((idx, i) => {
        let c = '', m = '';
        if (i < pos || (i === pos && answered)) {
          const ok = round === 0 ? firstOK[idx] : solvedRound[idx] === round;
          c = ok ? 'wkt-ok' : 'wkt-no'; m = ok ? '✓' : '✕';
        } else if (i === pos) c = 'wkt-now';
        return <span key={i} className={`wkt-dot ${c}`}>{m}</span>;
      })}
    </div>
  );
}
