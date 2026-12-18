/**
 * 라이팅킹 API (로그인 필요, /api/writing/**)
 */
import api from '../services/api';

export type WritingGroup = 'e' | 'm' | 'h';

export interface WritingDaySummary {
  day: number;
  title: string;
  sentenceCount: number;
  hasQuiz: boolean;
}

export interface WritingLevelSummary {
  lv: number;
  emoji: string;
  color: string;
  desc: string;
  group: WritingGroup;
  days: WritingDaySummary[];
}

/** 원본 형식 그대로의 문장 */
export interface WritingSentence {
  en: string;
  ko: string;
  alts?: string[];   // 허용되는 다른 정답
  sk?: string[];     // 스펠링 연습 덩어리 (Lv1~8)
  ck?: string[];     // 따라 말하기 의미 덩어리 (Lv10~12)
}

/** 원본 형식 그대로의 문법 확인 퀴즈 (Lv9~12) */
export interface WritingQuizItem {
  k: 'blank' | 'pick';
  s: string;
  ko: string;
  a: string;
  d: string[];
  why: string;
}

/** 원본 형식 그대로의 Day (t 제목, g 문법포인트 HTML, s 문장, q 퀴즈) */
export interface WritingDay {
  t: string;
  g: string;
  s: WritingSentence[];
  q?: WritingQuizItem[];
}

export const getWritingLevels = async (): Promise<WritingLevelSummary[]> => {
  const response = await api.get<WritingLevelSummary[]>('/writing/levels');
  return response.data;
};

export const getWritingDay = async (lv: number, day: number): Promise<WritingDay> => {
  const response = await api.get<WritingDay>(`/writing/levels/${lv}/days/${day}`);
  return response.data;
};
