/**
 * 듣고 따라 말하기 창 (원본 echoOverlay)
 * 듣기(Listen!) → Your turn! → 목소리가 들리면 칭찬 → 다음 단계
 * 목소리 감지: 마이크 소리 크기(VAD). 마이크를 못 쓰면 "✅ 따라 했어요" 버튼
 */
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { closeMic, sfxOk, speakText, stopSpeaking, wait, waitForVoice, type Mic } from '../speech';
import { bgmHold } from '../sound';

export interface EchoStep {
  text: string;      // 읽어 줄 영어
  show: ReactNode;   // 화면에 보여줄 문장
  ko?: string;
  label?: string;    // 예: "✂️ 1 / 3 덩어리"
}

interface Props {
  steps: EchoStep[];
  micPromise: Promise<Mic> | null;  // 버튼 누른 순간에 켠 마이크 (없으면 버튼으로 진행)
  skipFirst?: boolean;              // 창을 열기 전에 이미 한 번 들려준 경우
  pauseBefore?: number;             // 이 단계 전에 "한 번 더 / 전체 문장으로" 고르기 (덩어리 연습 후)
  onDone: () => void;
  onClose: () => void;
}

const PRAISE = ['Perfect! 💯', 'Nice echo! 🔁', 'Great job! 👏', 'Well done! 💛', 'Super! 🌈', 'Loud and clear! ✨', 'Awesome! 🎉'];
const MANUAL_AFTER_MS = 10000;  // 목소리를 못 잡으면 10초 뒤 "따라 했어요" 버튼도 보여 줌

type Phase = 'listen' | 'say' | 'good' | 'choose';

export default function EchoOverlay({ steps, micPromise, skipFirst, pauseBefore, onDone, onClose }: Props) {
  const [idx, setIdx] = useState(0);
  const [phase, setPhase] = useState<Phase>('listen');
  const [status, setStatus] = useState<ReactNode>('👂 Listen!');
  const [heard, setHeard] = useState('');
  const [talking, setTalking] = useState(false);
  const [manual, setManual] = useState(false);
  const [repFlash, setRepFlash] = useState(0);
  const runRef = useRef(0);
  const curRef = useRef(0);
  const micRef = useRef<Mic | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const manualResolve = useRef<(() => void) | null>(null);
  const chooseResolve = useRef<((again: boolean) => void) | null>(null);
  const N = steps.length;

  const run = async (from: number) => {
    const my = ++runRef.current;
    const live = () => my === runRef.current;
    let mic: Mic | null = null;
    if (micPromise) mic = await micPromise.catch(() => null);
    if (!live()) return;
    micRef.current = mic;

    for (let i = from; i < N; i++) {
      if (!live()) return;
      if (pauseBefore === i) {
        setPhase('choose'); setStatus('👏 덩어리 연습 완료!');
        const again = await new Promise<boolean>(res => { chooseResolve.current = res; });
        chooseResolve.current = null;
        if (!live()) return;
        if (again) { i = -1; continue; }
      }
      setIdx(i); curRef.current = i;
      setPhase('listen'); setHeard(''); setManual(false); setTalking(false);
      setStatus(i === from && !skipFirst ? <>👂 <b>Listen!</b></> : <>👂 <b>Listen again!</b></>);
      const cv = canvasRef.current; if (cv) cv.getContext('2d')?.clearRect(0, 0, cv.width, cv.height);
      await speakText(steps[i].text, true);  // 원본: 창 안에서는 천천히(0.82)
      if (!live()) return;
      await wait(450);
      if (!live()) return;

      setPhase('say'); setStatus(<>🗣️ <b>Your turn!</b> 큰 소리로 따라 해요</>);
      if (mic) {
        setHeard('듣고 있어요…');
        const timer = setTimeout(() => { if (live()) setManual(true); }, MANUAL_AFTER_MS);
        const ok = await Promise.race([
          waitForVoice({ mic, text: steps[i].text, canvas: () => canvasRef.current, alive: live, onTalk: setTalking, onHint: setHeard }),
          new Promise<boolean>(res => { manualResolve.current = () => res(true); }),
        ]);
        clearTimeout(timer);
        if (!ok || !live()) return;
      } else {
        setManual(true);
        await new Promise<void>(res => { manualResolve.current = res; });
        if (!live()) return;
      }
      manualResolve.current = null;

      setPhase('good'); setTalking(false); setHeard(''); setManual(false);
      setStatus(<span className="mic-yay">{PRAISE[Math.floor(Math.random() * PRAISE.length)]}</span>);
      sfxOk();
      curRef.current = i + 1;
      await wait(1300);
    }
    if (!live()) return;
    onDone();
  };

  // 창이 열려 있는 동안(듣기·말하기) 배경음악을 작게 (원본 bgmDuck)
  useEffect(() => { bgmHold(true); return () => bgmHold(false); }, []);

  useEffect(() => {
    run(0);
    return () => {
      runRef.current++;
      stopSpeaking();
      if (micRef.current) closeMic(micRef.current);
      else micPromise?.then(closeMic).catch(() => {});
    };
    // 창이 열릴 때 한 번만 시작
  }, []);

  const repeat = () => {
    if (curRef.current >= N || phase === 'choose') return;
    stopSpeaking();
    setRepFlash(f => f + 1);
    run(curRef.current);
  };

  const close = () => {
    runRef.current++;
    stopSpeaking();
    onClose();
  };

  const step = steps[Math.min(idx, N - 1)];

  return (
    <div className="say-ov" onClick={e => { if (e.target === e.currentTarget) close(); }}>
      <div className={`say-card${phase === 'listen' ? ' listen' : phase === 'say' ? ' say' : ''}`}>
        <button className="say-x" aria-label="닫기" onClick={close}>✕</button>
        <button key={repFlash} className={`say-rep${repFlash ? ' flash' : ''}`} onClick={repeat}>🔁 반복 듣기</button>
        <div className="echo-step">{step.label ?? ''}</div>
        <div className="echo-sent"><b>{step.show}</b>{step.ko && <small>{step.ko}</small>}</div>
        {N > 1 && (
          <div className="say-dots">
            {steps.map((_, j) => <i key={j} className={j < curRef.current ? 'on' : j === idx ? 'cur' : ''} />)}
          </div>
        )}
        <div className="say-st">{status}</div>
        {phase !== 'choose' ? (
          <div className={`mic-box${phase === 'say' ? ' on' : ''}${phase === 'good' ? ' good' : ''}${talking ? ' talk' : ''}`}>
            <span className="mic-big" aria-hidden="true">
              <svg viewBox="0 0 24 24"><rect x="8.5" y="2.5" width="7" height="12" rx="3.5" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3.5M8.5 21.5h7" fill="none" strokeWidth="2" strokeLinecap="round" /></svg>
            </span>
            <canvas className="mic-wave" ref={canvasRef} />
            <div className="mic-heard">
              {manual && phase === 'say'
                ? <button className="vw-ok" onClick={() => manualResolve.current?.()}>✅ 따라 했어요</button>
                : heard}
            </div>
          </div>
        ) : (
          <div className="echo-done">
            <button className="say-btn ck" onClick={() => chooseResolve.current?.(true)}>🔁 한 번 더 연습</button>
            <button className="say-btn mic" onClick={() => chooseResolve.current?.(false)}>➡️ 전체 문장으로 넘어가기</button>
          </div>
        )}
      </div>
    </div>
  );
}
