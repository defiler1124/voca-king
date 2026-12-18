/**
 * STEP 2 따라 말하기 (원본 renderWritingList)
 * 문장 카드를 누르면 듣고 따라 말하기 창 → 마치면 MISSION CLEAR 도장 + 문장마다 처음 1코인
 * Lv10~12 긴 문장(ck)은 의미 덩어리로 하나씩 따라 한 뒤 문장 전체를 따라 함
 */
import { useRef, useState } from 'react';
import { useWriting, dayKey } from '../state';
import { markSaid, type WritingSentence } from '../api';
import { openMic, speakText, confetti, type Mic } from '../speech';
import EchoOverlay, { type EchoStep } from '../components/EchoOverlay';

interface Props {
  lv: number;
  day: number;
  sentences: WritingSentence[];
}

interface Open {
  idx: number;
  steps: EchoStep[];
  pauseBefore?: number;
  skipFirst?: boolean;
  mic: Promise<Mic> | null;
}

export default function SpeakPanel({ lv, day, sentences }: Props) {
  const { progress, patchDay, setWallet } = useWriting();
  const said = progress[dayKey(lv, day)]?.said ?? [];
  const [played, setPlayed] = useState<Set<number>>(new Set());
  const [open, setOpen] = useState<Open | null>(null);
  const [playing, setPlaying] = useState<number | null>(null);
  const [stamping, setStamping] = useState<number | null>(null);
  const [floatCoin, setFloatCoin] = useState<number | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  const start = (idx: number) => {
    if (open || playing !== null) return;
    const s = sentences[idx];
    // 마이크는 누른 순간에 켜야 브라우저가 허락함
    const mic = openMic();
    mic.catch(() => {});
    setPlayed(p => new Set(p).add(idx));
    if (s.ck && s.ck.length) {
      const steps: EchoStep[] = s.ck.map((c, i) => ({
        text: c,
        show: s.ck!.map((x, j) => <span key={j} className={j === i ? 'ck-on' : 'ck-off'}>{x} </span>),
        ko: s.ko,
        label: `✂️ ${i + 1} / ${s.ck!.length} 덩어리`,
      }));
      steps.push({ text: s.en, show: s.en, ko: s.ko, label: '🏁 이제 문장 전체를 따라 말해요' });
      setOpen({ idx, steps, pauseBefore: s.ck.length, mic });
    } else {
      // 먼저 한 번 들려주고 창을 엶 (창에서 한 번 더 듣기)
      setPlaying(idx);
      speakText(s.en).finally(() => {
        setPlaying(null);
        setOpen({ idx, steps: [{ text: s.en, show: s.en, ko: s.ko }], skipFirst: true, mic });
      });
    }
  };

  const done = (idx: number) => {
    setOpen(null);
    setStamping(idx);
    setTimeout(() => setStamping(null), 700);
    confetti(rootRef.current?.closest('.writing-king') as HTMLElement | null, 30);
    if (!said.includes(idx)) patchDay(lv, day, { said: [...said, idx] });
    markSaid(lv, day, idx)
      .then(r => {
        setWallet({ coins: r.coins, earned: r.earned });
        if (r.coinAwarded > 0) {
          setFloatCoin(idx);
          setTimeout(() => setFloatCoin(null), 1000);
        }
      })
      .catch(() => {});
  };

  const progressPct = Math.round((played.size / sentences.length) * 100);
  const allSaid = sentences.every((_, i) => said.includes(i));

  return (
    <div className="wk-speak" ref={rootRef}>
      <div className="card">
        <strong>🔊 발음을 듣고 따라 말하며 외워보세요!</strong>
        <div className="progress-bar"><div className="progress-fill" style={{ width: `${progressPct}%` }} /></div>
        {allSaid && <p className="wk-mission">✅ MISSION CLEAR · 모든 문장을 따라 말했어요!</p>}
      </div>

      {sentences.map((s, idx) => {
        const isSaid = said.includes(idx);
        return (
          <div
            key={idx}
            className={`card sentence-card${isSaid ? ' said' : ''}${stamping === idx ? ' stamping' : ''}`}
            onClick={e => { if (!(e.target as HTMLElement).closest('button')) start(idx); }}
          >
            <div className="sentence-text">
              <div className="en">{idx + 1}. {s.en}</div>
              <div className="ko">{s.ko}</div>
            </div>
            <button className={`say-main${playing === idx ? ' playing' : ''}`} aria-label="따라 말하기" onClick={() => start(idx)}>
              <span className="sm-ic">🎤</span>
              <span className="sm-tx">따라<br />말하기</span>
            </button>
            <div className="mc-stamp" aria-label="미션 클리어">
              <span className="mc-top">MISSION</span>
              <span className="mc-mid">CLEAR</span>
              <span className="mc-bot">★ 따라 말하기 ★</span>
            </div>
            {floatCoin === idx && <span className="wk-float">+1 코인</span>}
          </div>
        );
      })}

      {open && (
        <EchoOverlay
          key={open.idx}
          steps={open.steps}
          micPromise={open.mic}
          skipFirst={open.skipFirst}
          pauseBefore={open.pauseBefore}
          onDone={() => done(open.idx)}
          onClose={() => setOpen(null)}
        />
      )}
    </div>
  );
}
