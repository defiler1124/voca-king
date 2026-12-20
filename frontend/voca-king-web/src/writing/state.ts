/**
 * 라이팅킹 공용 상태 (레벨 목록 · 내 진도 · 코인) — WritingKingApp 에서 제공
 */
import { createContext, useContext } from 'react';
import type { AvatarState, WritingDayProgress, WritingLevelSummary } from './api';
import type { Wallet } from '../services/pointApi';

export const dayKey = (lv: number, day: number) => `${lv}-${day}`;

export const emptyDay = (lv: number, day: number): WritingDayProgress => ({
  lv, day, grammarRead: false, said: [], spellPassed: false, blockPassed: false, done: false, stars: 0,
  firstCorrect: null, total: null, doneAt: null,
});

export interface WritingState {
  levels: WritingLevelSummary[];
  progress: Record<string, WritingDayProgress>;
  wallet: Wallet | null;
  setWallet: (w: Wallet) => void;
  /** 아바타 (불러오기 전·실패 시 null → 기본 모습) */
  avatar: AvatarState | null;
  setAvatar: (a: AvatarState) => void;
  /** 한 Day의 진도를 화면에서 바로 반영 (서버 저장은 각 화면에서) */
  patchDay: (lv: number, day: number, patch: Partial<WritingDayProgress>) => void;
}

export const WritingContext = createContext<WritingState>({
  levels: [], progress: {}, wallet: null, setWallet: () => {}, avatar: null, setAvatar: () => {}, patchDay: () => {},
});

export const useWriting = () => useContext(WritingContext);
export const useWritingLevels = () => useContext(WritingContext).levels;

/** 레벨 집계: 완료 Day 수 · 별 합계 · 다음 Day(완료 안 한 첫 Day, 0부터) */
export function levelStats(level: WritingLevelSummary, progress: Record<string, WritingDayProgress>) {
  let cleared = 0, stars = 0, next = -1;
  level.days.forEach((d, i) => {
    const p = progress[dayKey(level.lv, d.day)];
    if (p?.done) cleared++; else if (next < 0) next = i;
    stars += p?.stars ?? 0;
  });
  return { cleared, stars, total: level.days.length, next: next < 0 ? 0 : next };
}
