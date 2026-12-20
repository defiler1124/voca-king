/**
 * 라이팅 배경음악 · 소리 설정 (원본 SONGS · bgmTick · bgmStart · bgmDuck · BGM/SFX 버튼)
 * 곡 3개: 문법포인트·화면 이동 '포근한 산책', 따라 말하기 '통통 마림바', 셀프테스트 '신나는 게임'
 * Web Audio 로 합성 (음원 파일 없음). 발음·마이크 중에는 소리를 줄임.
 * 설정(BGM·SFX 켜짐)은 이 기기에 저장
 */
import { ac, mtof, note, noise, setSfxEnabled } from './test/sfx';

export type SongName = 'grammar' | 'writing' | 'test';

interface Song {
  name: string; bpm: number; lead: OscillatorType; ld: number; lv: number; bass: OscillatorType; bv: number;
  bassAt: number[]; bassLen: number; kick: number[]; snare: number[]; hat: boolean; shaker?: boolean; bell?: boolean; octave?: boolean;
  A: number[]; B: number[]; bA: number[]; bB: number[];
}

const SONGS: Record<SongName, Song> = {
  grammar: { name: '포근한 산책', bpm: 84, lead: 'sine', ld: 0.5, lv: 0.12, bass: 'triangle', bv: 0.11, bassAt: [0, 4], bassLen: 0.7, kick: [0], snare: [], hat: false, bell: true,
    A: [77, 0, 0, 0, 81, 0, 79, 0, 76, 0, 0, 0, 72, 0, 0, 0, 74, 0, 77, 0, 81, 0, 84, 0, 82, 0, 0, 0, 81, 0, 0, 0, 79, 0, 0, 0, 77, 0, 76, 0, 74, 0, 0, 0, 72, 0, 0, 0, 74, 0, 76, 0, 77, 0, 79, 0, 77, 0, 0, 0, 0, 0, 0, 0],
    B: [81, 0, 0, 0, 79, 0, 77, 0, 79, 0, 0, 0, 76, 0, 72, 0, 77, 0, 0, 0, 74, 0, 77, 0, 81, 0, 0, 0, 79, 0, 0, 0, 84, 0, 0, 0, 82, 0, 81, 0, 79, 0, 0, 0, 77, 0, 74, 0, 76, 0, 0, 0, 79, 0, 76, 0, 77, 0, 0, 0, 0, 0, 0, 0],
    bA: [41, 36, 38, 34, 41, 38, 43, 41], bB: [34, 36, 38, 36, 34, 36, 36, 41] },
  writing: { name: '통통 마림바', bpm: 100, lead: 'triangle', ld: 0.14, lv: 0.12, bass: 'triangle', bv: 0.09, bassAt: [0, 2, 4, 6], bassLen: 0.18, kick: [0, 4], snare: [], hat: true, shaker: true,
    A: [79, 0, 83, 86, 0, 83, 79, 0, 81, 0, 84, 88, 0, 84, 81, 0, 83, 0, 86, 91, 0, 86, 83, 0, 81, 0, 79, 0, 78, 0, 79, 0, 79, 0, 83, 86, 0, 83, 79, 0, 76, 0, 79, 84, 0, 79, 76, 0, 74, 0, 78, 81, 0, 78, 74, 0, 79, 0, 0, 0, 74, 0, 79, 0],
    B: [86, 0, 84, 0, 83, 0, 81, 0, 79, 0, 81, 0, 83, 0, 0, 0, 84, 0, 83, 0, 81, 0, 79, 0, 78, 0, 79, 0, 81, 0, 0, 0, 86, 0, 84, 0, 83, 0, 84, 0, 88, 0, 86, 0, 84, 0, 83, 0, 81, 0, 79, 0, 78, 0, 81, 0, 79, 0, 0, 0, 0, 0, 0, 0],
    bA: [43, 45, 47, 38, 43, 36, 38, 43], bB: [36, 43, 36, 38, 36, 40, 38, 43] },
  test: { name: '신나는 게임', bpm: 116, lead: 'triangle', ld: 0.22, lv: 0.1, bass: 'square', bv: 0.05, bassAt: [0, 2, 4, 6], bassLen: 0.2, kick: [0, 4], snare: [2, 6], hat: true, octave: true,
    A: [72, 0, 76, 0, 79, 0, 76, 0, 74, 0, 79, 0, 83, 0, 79, 77, 76, 0, 72, 0, 69, 0, 72, 0, 77, 0, 76, 0, 74, 0, 72, 0, 72, 74, 76, 0, 79, 0, 84, 0, 81, 0, 77, 0, 81, 0, 79, 0, 79, 77, 76, 0, 74, 0, 71, 0, 72, 0, 0, 0, 79, 0, 72, 0],
    B: [77, 0, 81, 0, 84, 0, 81, 0, 79, 0, 83, 0, 86, 0, 83, 0, 81, 79, 76, 0, 72, 0, 76, 0, 74, 0, 79, 0, 77, 76, 74, 0, 77, 79, 81, 0, 84, 0, 81, 0, 83, 0, 79, 0, 74, 0, 79, 0, 84, 0, 79, 0, 76, 0, 72, 0, 74, 0, 0, 0, 71, 0, 74, 0],
    bA: [48, 43, 45, 41, 48, 41, 43, 48], bB: [41, 43, 45, 43, 41, 43, 48, 43] },
};
const FORM = ['A', 'A', 'B', 'A'] as const;
const VOL = 0.45, DUCK_VOL = 0.08;

/* ---------- 설정 (이 기기에 저장) ---------- */

const KEY = 'wk-sound';
export interface SoundPrefs { bgm: boolean; sfx: boolean }
function load(): SoundPrefs {
  try { const v = JSON.parse(localStorage.getItem(KEY) || '{}'); return { bgm: v.bgm !== false, sfx: v.sfx !== false }; } catch { return { bgm: true, sfx: true }; }
}
let prefs = load();
setSfxEnabled(prefs.sfx);
export const getSoundPrefs = () => prefs;
export function setSoundPrefs(p: Partial<SoundPrefs>) {
  prefs = { ...prefs, ...p };
  try { localStorage.setItem(KEY, JSON.stringify(prefs)); } catch { /* 저장 못 해도 이번 접속에는 적용 */ }
  setSfxEnabled(prefs.sfx);
  if (!prefs.bgm) bgmStop(); else bgmStart();
}

/* ---------- 배경음악 엔진 ---------- */

const BGM = { on: false, active: false, timer: 0 as number, step: 0, next: 0, song: 'grammar' as SongName, gain: null as GainNode | null, lp: null as BiquadFilterNode | null };
let speaking = false, hold = false;

function tick() {
  const c = ac();
  while (BGM.next < c.currentTime + 0.15) {
    const SG = SONGS[BGM.song], sec = FORM[Math.floor(BGM.step / 64) % 4], st = BGM.step % 64, bar = Math.floor(st / 8), e = st % 8, t = BGM.next;
    const m = SG[sec][st], root = (sec === 'A' ? SG.bA : SG.bB)[bar];
    const gain = BGM.gain!, lp = BGM.lp!;
    if (m) { note(mtof(m), t, SG.ld, SG.lead, SG.lv, null, gain); if (SG.bell) note(mtof(m + 12), t, SG.ld * 0.6, 'sine', 0.025, null, gain); }
    if (SG.bassAt.includes(e)) note(mtof(root + (SG.octave && (e === 2 || e === 6) ? 12 : 0)), t, SG.bassLen, SG.bass, SG.bv, null, lp);
    if (SG.bell && e === 0) [4, 7].forEach(iv => note(mtof(root + 24 + iv), t, 1.2, 'sine', 0.018, null, gain));
    if (SG.kick.includes(e)) note(130, t, 0.12, 'sine', SG.bell ? 0.12 : 0.26, 45, gain);
    if (SG.snare.includes(e)) noise(t, 0.09, 0.05, 1800, 'highpass', gain);
    if (SG.hat) noise(t, 0.02, SG.shaker ? 0.03 : 0.02, SG.shaker ? 6000 : 9000, 'highpass', gain);
    BGM.step++; BGM.next += 60 / SG.bpm / 2;
  }
}

/** 원본 bgmStart: 화면을 처음 누른 뒤부터 (브라우저 자동 재생 제한) */
export function bgmStart() {
  if (!BGM.active || !prefs.bgm || BGM.on || document.hidden) return;
  try {
    const c = ac();
    if (!BGM.gain) {
      BGM.gain = c.createGain(); BGM.gain.gain.value = VOL; BGM.gain.connect(c.destination);
      BGM.lp = c.createBiquadFilter(); BGM.lp.type = 'lowpass'; BGM.lp.frequency.value = 900; BGM.lp.connect(BGM.gain);
    }
    applyDuck();
    BGM.next = c.currentTime + 0.12; BGM.on = true; BGM.timer = window.setInterval(tick, 40);
  } catch { /* 소리 없이 진행 */ }
}
export function bgmStop() { BGM.on = false; clearInterval(BGM.timer); }

/** 원본 bgmSetSong: 곡이 바뀌면 처음부터, 살짝 키우며 시작 */
export function bgmSetSong(name: SongName) {
  if (BGM.song === name) return;
  BGM.song = name; BGM.step = 0;
  if (BGM.on && BGM.gain) {
    try {
      const c = ac(), g = BGM.gain.gain;
      g.cancelScheduledValues(c.currentTime); g.setValueAtTime(0.0001, c.currentTime); g.linearRampToValueAtTime(speaking || hold ? DUCK_VOL : VOL, c.currentTime + 0.8);
      BGM.next = c.currentTime + 0.15;
    } catch { /* 무시 */ }
  }
}
export const songName = (name: SongName) => SONGS[name].name;

function applyDuck() {
  try { if (BGM.gain) BGM.gain.gain.setTargetAtTime(speaking || hold ? DUCK_VOL : VOL, ac().currentTime, 0.08); } catch { /* 무시 */ }
}
/** 발음(TTS) 중 */
export function bgmDuckSpeech(on: boolean) { speaking = on; applyDuck(); }
/** 따라 말하기 창(마이크 듣는 중) */
export function bgmHold(on: boolean) { hold = on; applyDuck(); }

/* ---------- 라이팅 화면에 들어올 때 켜고, 나갈 때 끔 ---------- */

const audioSession = () => (navigator as unknown as { audioSession?: { type: string } }).audioSession;
const onVisible = () => { if (document.hidden) bgmStop(); else bgmStart(); };
const onPointer = () => bgmStart();

export function bgmMount() {
  BGM.active = true;
  // iOS 무음 스위치가 켜져 있어도 소리가 나게 (iOS 17+ 지원 브라우저에서만)
  try { const s = audioSession(); if (s) s.type = 'playback'; } catch { /* 무시 */ }
  document.addEventListener('visibilitychange', onVisible);
  document.addEventListener('pointerdown', onPointer);
  document.addEventListener('keydown', onPointer);
}
export function bgmUnmount() {
  BGM.active = false;
  bgmStop();
  speaking = false; hold = false;
  try { const s = audioSession(); if (s) s.type = 'auto'; } catch { /* 무시 */ }  // 보카킹은 원래대로
  document.removeEventListener('visibilitychange', onVisible);
  document.removeEventListener('pointerdown', onPointer);
  document.removeEventListener('keydown', onPointer);
}
