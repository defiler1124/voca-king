/**
 * 라이팅 효과음 (원본 SFX — Web Audio 합성)
 * 효과음 끄기(SFX 버튼)는 sfxEnabled 로, 배경음악(../sound.ts)과 같은 AudioContext 사용
 */
let sfxOn = true;
export const setSfxEnabled = (on: boolean) => { sfxOn = on; };

let AC: AudioContext | null = null;
let noiseBuf: AudioBuffer | null = null;

export function ac(): AudioContext {
  if (!AC) {
    const C = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    AC = new C();
  }
  if (AC.state === 'suspended') AC.resume().catch(() => {});
  return AC;
}
export const mtof = (m: number) => 440 * Math.pow(2, (m - 69) / 12);

function env(g: GainNode, t: number, a: number, d: number, v: number) {
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(v, t + a);
  g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
}
export function note(f: number, t0: number, dur: number, type: OscillatorType, vol: number, slide?: number | null, dest?: AudioNode) {
  const c = ac(), o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t0);
  if (slide) o.frequency.exponentialRampToValueAtTime(slide, t0 + dur);
  env(g, t0, 0.008, dur, vol); o.connect(g); g.connect(dest ?? c.destination); o.start(t0); o.stop(t0 + dur + 0.05);
}
export function noise(t0: number, dur: number, vol: number, freq: number, type: BiquadFilterType = 'highpass', dest?: AudioNode) {
  const c = ac();
  if (!noiseBuf) { noiseBuf = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const s = c.createBufferSource(); s.buffer = noiseBuf;
  const f = c.createBiquadFilter(); f.type = type; f.frequency.value = freq;
  const g = c.createGain(); env(g, t0, 0.004, dur, vol);
  s.connect(f); f.connect(g); g.connect(dest ?? c.destination); s.start(t0); s.stop(t0 + dur + 0.05);
}
function sfx(fn: (t: number) => void) {
  if (!sfxOn) return;
  try { fn(ac().currentTime + 0.01); } catch { /* 소리 없이 진행 */ }
}
const PENTA = [72, 74, 76, 79, 81, 84, 86, 88, 91, 93, 96, 98, 100];

export const SFX = {
  click: () => sfx(t => note(880, t, 0.04, 'square', 0.035)),
  key: (i: number) => sfx(t => { const m = PENTA[Math.min(Math.max(i, 1) - 1, PENTA.length - 1)]; note(mtof(m), t, 0.13, 'triangle', 0.2); note(mtof(m + 12), t, 0.06, 'sine', 0.05); }),
  keyBad: () => sfx(t => { note(200, t, 0.09, 'square', 0.06, 150); note(150, t + 0.09, 0.14, 'square', 0.06, 95); }),
  wordDone: () => sfx(t => { [84, 88, 91, 96].forEach((m, i) => note(mtof(m), t + i * 0.065, 0.2, 'triangle', 0.15)); noise(t + 0.2, 0.35, 0.025, 7000); }),
  tile: (i: number) => sfx(t => { const m = [67, 69, 72, 74, 76, 79, 81, 84, 86, 88, 91, 93][i % 12]; note(mtof(m), t, 0.09, 'sine', 0.25, mtof(m) * 0.75); noise(t, 0.025, 0.05, 2500, 'bandpass'); }),
  tileBack: () => sfx(t => note(392, t, 0.1, 'sine', 0.16, 220)),
  ok: () => sfx(t => { note(mtof(84), t, 0.1, 'triangle', 0.16); note(mtof(88), t + 0.09, 0.1, 'triangle', 0.16); note(mtof(91), t + 0.18, 0.32, 'triangle', 0.18); note(mtof(96), t + 0.18, 0.32, 'sine', 0.06); noise(t + 0.18, 0.3, 0.02, 8000); }),
  bad: () => sfx(t => { note(mtof(64), t, 0.2, 'sawtooth', 0.05, mtof(63)); note(mtof(60), t + 0.22, 0.45, 'sawtooth', 0.05, mtof(54)); }),
  whoosh: () => sfx(t => { noise(t, 0.35, 0.07, 700, 'bandpass'); note(300, t, 0.3, 'sine', 0.05, 900); }),
  star: (i: number) => sfx(t => { note(mtof(84 + i * 4), t, 0.28, 'triangle', 0.17); note(mtof(96 + i * 4), t, 0.15, 'sine', 0.05); noise(t, 0.15, 0.02, 9000); }),
  fanfare: () => sfx(t => { ([[67, 0, 0.12], [72, 0.13, 0.12], [76, 0.26, 0.12], [79, 0.39, 0.32], [76, 0.74, 0.12], [79, 0.87, 0.6]] as const).forEach(([m, dt, d]) => { note(mtof(m), t + dt, d, 'square', 0.05); note(mtof(m - 12), t + dt, d, 'triangle', 0.08); }); }),
  bigWin: () => sfx(t => {
    for (let i = 0; i < 12; i++) noise(t + i * 0.045, 0.05, 0.05 + i * 0.004, 1400, 'bandpass');
    const t2 = t + 0.6;
    [[72, 76, 79], [77, 81, 84], [79, 83, 86], [84, 88, 91]].forEach((ch, i) => ch.forEach(m => note(mtof(m), t2 + i * 0.2, i === 3 ? 1.0 : 0.18, 'square', 0.04)));
    note(mtof(36), t2 + 0.6, 1.0, 'triangle', 0.2); noise(t2 + 0.6, 0.6, 0.05, 5000);
  }),
};
