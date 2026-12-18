/**
 * 라이팅 발음 재생 · 마이크 목소리 감지 (원본 speakP · micEnsure · vadRun)
 * 발음은 보카킹과 같은 TTS(Azure → 브라우저 음성)를 그대로 사용
 */
import { speak, stopSpeaking } from '../utils/tts';

/* ---------- 발음 ---------- */

// 과거형 문맥이면 read를 /red/로 읽기 (원본 PAST_READ · saySentence)
const PAST_READ = /\b(yesterday|last|ago|many times)\b|^Tim read |^I read a book written/i;

export function saySentence(en: string): string {
  return PAST_READ.test(en) ? en.replace(/\bread\b/, 'red') : en;
}

/** 문장(또는 덩어리) 읽기. 끝날 때 resolve (slow: 따라 말하기 창에서 천천히, 원본 0.82배속) */
export function speakText(text: string, slow = false): Promise<void> {
  return speak(text.indexOf(' ') > 0 ? saySentence(text) : text, { slow });
}

export { stopSpeaking };

export const wait = (ms: number) => new Promise<void>(r => setTimeout(r, ms));

/* ---------- 마이크 ---------- */

export interface Mic {
  ctx: AudioContext;
  stream: MediaStream;
  analyser: AnalyserNode;
}

/**
 * 마이크 켜기 — 버튼 누른 그 순간(클릭 처리 안)에서 호출해야 함
 * (iOS는 소리 장치를 누른 순간에만 켜 주므로 AudioContext를 await 전에 먼저 만든다)
 */
export async function openMic(): Promise<Mic> {
  if (!navigator.mediaDevices?.getUserMedia) throw new Error('no-mic');
  const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  const ctx = new AC();
  ctx.resume().catch(() => {});
  let stream: MediaStream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
    });
  } catch (e) {
    ctx.close().catch(() => {});
    throw e;
  }
  if (ctx.state === 'suspended') await ctx.resume().catch(() => {});
  const analyser = ctx.createAnalyser();
  analyser.fftSize = 1024;
  ctx.createMediaStreamSource(stream).connect(analyser);
  return { ctx, stream, analyser };
}

export function closeMic(mic: Mic | null) {
  if (!mic) return;
  mic.stream.getTracks().forEach(t => t.stop());
  mic.ctx.close().catch(() => {});
}

/** 문장 길이에 맞는 말하기 시간(초) 추정 (원본 sylCount · textRef) */
function sylCount(w: string) {
  const s = w.toLowerCase().replace(/[^a-z]/g, '');
  if (!s) return 1;
  const m = s.replace(/e$/, '').match(/[aeiouy]+/g);
  return Math.max(1, m ? m.length : 1);
}
export function textRef(t: string) {
  return t.split(/\s+/).filter(Boolean).reduce((a, w) => a + 0.2 + 0.12 * sylCount(w), 0);
}

/** 파동 그리기 (원본 waveDraw) */
export function drawWave(cv: HTMLCanvasElement, data: Uint8Array | null) {
  const x = cv.getContext('2d');
  if (!x) return;
  const W = (cv.width = cv.clientWidth * 2), H = (cv.height = cv.clientHeight * 2);
  x.clearRect(0, 0, W, H);
  if (!data) return;
  const grad = x.createLinearGradient(0, 0, W, 0);
  grad.addColorStop(0, '#7c5cff'); grad.addColorStop(0.5, '#ff5fa2'); grad.addColorStop(1, '#ffb400');
  for (let k = 0; k < 3; k++) {
    x.beginPath(); x.lineWidth = k === 0 ? 6 : 3; x.strokeStyle = grad; x.globalAlpha = k === 0 ? 1 : 0.35;
    for (let i = 0; i <= 120; i++) {
      const px = (i / 120) * W;
      const di = Math.floor((i / 120) * (data.length - 1));
      const v = ((data[di] - 128) / 128) * 3 * (k === 0 ? 1 : 0.6);
      const py = H / 2 + Math.max(-1, Math.min(1, v)) * H * 0.45;
      if (i) x.lineTo(px, py); else x.moveTo(px, py);
    }
    x.stroke();
  }
  x.globalAlpha = 1;
}

interface VadOptions {
  mic: Mic;
  text: string;
  canvas: () => HTMLCanvasElement | null;
  alive: () => boolean;
  onTalk: (talking: boolean) => void;
  onHint: (msg: string) => void;
}

/**
 * 목소리 감지 (원본 vadRun): 주변 소음보다 큰 소리가 문장 길이만큼 이어졌다가 멈추면 통과
 * 통과하면 true, 중간에 그만두면 false
 */
export function waitForVoice(o: VadOptions): Promise<boolean> {
  return new Promise(resolve => {
    const an = o.mic.analyser, buf = new Uint8Array(an.fftSize);
    const ref = textRef(o.text), long = ref > 0.9;
    const minV = Math.min(2.4, Math.max(0.15, ref * 0.5)), quietEnd = long ? 0.7 : 0.35, maxV = Math.max(1.2, ref * 1.2), reset = long ? 2.5 : 1.5;
    let last = performance.now(); const t0 = last;
    let floor = 0, nf = 0, voiced = 0, quiet = 0, raf = 0;
    const loop = (now: number) => {
      if (!o.alive()) { cancelAnimationFrame(raf); resolve(false); return; }
      const dt = Math.min(0.1, (now - last) / 1000); last = now;
      an.getByteTimeDomainData(buf);
      let sum = 0; for (let i = 0; i < buf.length; i++) { const v = (buf[i] - 128) / 128; sum += v * v; }
      const rms = Math.sqrt(sum / buf.length);
      const cv = o.canvas(); if (cv) drawWave(cv, buf);
      if (now - t0 < 300) { raf = requestAnimationFrame(loop); return; }
      if (now - t0 < 900) { floor += rms; nf++; raf = requestAnimationFrame(loop); return; }
      const base = Math.min(0.04, nf ? floor / nf : 0.01), th = Math.max(0.03, base * 2.6);
      const talking = rms > th;
      if (talking) { voiced += dt; quiet = 0; } else if (voiced > 0) quiet += dt;
      o.onTalk(talking);
      if (voiced > 0.15) o.onHint('🗣️ 잘 들려요!');
      if (voiced >= minV && (quiet >= quietEnd || voiced >= maxV)) { o.onTalk(false); resolve(true); return; }
      if (quiet > reset && voiced < minV) { if (voiced > 0.1) o.onHint('🗣️ 끝까지 말해 볼까요?'); voiced = 0; quiet = 0; }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
  });
}

/* ---------- 효과음 · 콘페티 ---------- */

let sfxCtx: AudioContext | null = null;
function ctx() {
  if (!sfxCtx) {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    sfxCtx = new AC();
  }
  if (sfxCtx.state === 'suspended') sfxCtx.resume().catch(() => {});
  return sfxCtx;
}
const mtof = (m: number) => 440 * Math.pow(2, (m - 69) / 12);
function note(f: number, t: number, dur: number, type: OscillatorType, vol: number) {
  const c = ctx(), o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + dur + 0.05);
}

/** 정답 소리 (원본 SFX.ok) */
export function sfxOk() {
  try {
    const t = ctx().currentTime + 0.01;
    note(mtof(84), t, 0.1, 'triangle', 0.16);
    note(mtof(88), t + 0.09, 0.1, 'triangle', 0.16);
    note(mtof(91), t + 0.18, 0.32, 'triangle', 0.18);
    note(mtof(96), t + 0.18, 0.32, 'sine', 0.06);
  } catch { /* 소리 없이 진행 */ }
}

/** 이모지 콘페티 (원본 confetti) — .writing-king 안에 붙여 스타일 범위 유지 */
export function confetti(root: HTMLElement | null, n = 24) {
  if (!root) return;
  const em = ['🎉', '⭐', '✨', '🎊', '🌟', '💛', '🏆'];
  for (let i = 0; i < n; i++) {
    const c = document.createElement('div');
    c.className = 'wk-confetti';
    c.textContent = em[i % em.length];
    c.style.left = Math.random() * 100 + 'vw';
    c.style.animationDuration = 1.6 + Math.random() * 1.4 + 's';
    c.style.animationDelay = Math.random() * 0.3 + 's';
    root.appendChild(c);
    setTimeout(() => c.remove(), 3500);
  }
}
