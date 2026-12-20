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

/* ---------- 진도 ---------- */

/** 내 Day 진도 (said: 따라 말하기를 마친 문장 순서, 0부터) */
export interface WritingDayProgress {
  lv: number;
  day: number;
  grammarRead: boolean;
  said: number[];
  spellPassed: boolean;
  blockPassed: boolean;
  done: boolean;
  stars: number;
  firstCorrect?: number | null;  // 마지막 쓰기 집중: 한 번에 맞힌 문장 수
  total?: number | null;
  doneAt?: string | null;        // 처음 Day를 끝낸 시각
}

export interface SaidResponse {
  saidCount: number;
  coinAwarded: number;
  coins: number;
  earned: number;
}

export const getWritingProgress = async (): Promise<WritingDayProgress[]> => {
  const response = await api.get<WritingDayProgress[]>('/writing/progress');
  return response.data;
};

export const markGrammarRead = async (lv: number, day: number): Promise<void> => {
  await api.post(`/writing/progress/${lv}/${day}/grammar`);
};

export const markSaid = async (lv: number, day: number, idx: number): Promise<SaidResponse> => {
  const response = await api.post<SaidResponse>(`/writing/progress/${lv}/${day}/said/${idx}`);
  return response.data;
};

/* ---------- 셀프테스트 ---------- */

/** 오답 1건 (s: 문장 순서, a: 학생 답, t: 오답 유형, m: tile/type, r: 라운드) */
export interface WrongItem {
  s: number;
  a: string;
  t: string[];
  m: 'tile' | 'type';
  r: number;
}

export interface StageRequest {
  stage: 'spell' | 'block' | 'write';
  firstCorrect?: number;
  total?: number;
  wrongs?: WrongItem[];
  spellMiss?: Record<string, number>;
  quizMiss?: number;
  /** 이 단계에서 맞힌 횟수 (정답 1코인) · 5콤보 보너스 횟수 (+5코인) — 서버가 상한으로 검증 */
  correct?: number;
  combos?: number;
}

export interface StageResponse {
  progress: WritingDayProgress;
  stars: number;
  prevStars: number;
  /** 이번 단계에서 받은 코인 (정답 + 콤보 + 새 별) */
  coinAwarded: number;
  coins: number;
  earned: number;
}

export const passStage = async (lv: number, day: number, req: StageRequest): Promise<StageResponse> => {
  const response = await api.post<StageResponse>(`/writing/progress/${lv}/${day}/stage`, req);
  return response.data;
};

/* ---------- 아바타 꾸미기 ---------- */

export interface AvatarState {
  /** 착용 중 (카테고리 → 아이템 id) */
  look: Record<string, string>;
  /** 산 아이템 "카테고리:id" (무료 아이템은 없음) */
  owned: string[];
  coins: number;
  earned: number;
}

export const getAvatar = async (): Promise<AvatarState> => (await api.get<AvatarState>('/writing/avatar')).data;
export const equipAvatar = async (category: string, itemId: string): Promise<AvatarState> =>
  (await api.post<AvatarState>('/writing/avatar/equip', { category, itemId })).data;
export const buyAvatar = async (category: string, itemId: string): Promise<AvatarState> =>
  (await api.post<AvatarState>('/writing/avatar/buy', { category, itemId })).data;

/* ---------- 레벨 리포트 · 복습 미션 ---------- */

export interface ReportWrong { d: number; s: number; a: string; t: string[]; m: string; k: 'test' | 'rev' | string }
export interface ReportData {
  lv: number;
  wrongs: ReportWrong[];
  /** 스펠링 덩어리 → 틀린 횟수 */
  spell: Record<string, number>;
  /** Day → 문법 퀴즈에서 틀린 문제 수 */
  quiz: Record<string, number>;
  /** "Day-문장" → 복습 기록 */
  review: Record<string, { tries: number; ok: number }>;
  /** Day → 쓰기 최고 정답률(%) */
  best: Record<string, number>;
  /** "Day-문장" → 틀린 적 있는 문장 원본 */
  sentences: Record<string, WritingSentence>;
  /** 선생님 한마디 (관리자가 작성, 없으면 빈 칸) */
  comment: string;
}
export interface ReviewRequest {
  items: { d: number; s: number; first: boolean }[];
  wrongs: { d: number; s: number; a: string; t: string[]; r: number }[];
  correct: number;
  combos: number;
}

export const getReport = async (lv: number): Promise<ReportData> => (await api.get<ReportData>(`/writing/report/${lv}`)).data;
export const saveReview = async (lv: number, req: ReviewRequest): Promise<{ coinAwarded: number; coins: number; earned: number }> =>
  (await api.post(`/writing/review/${lv}`, req)).data;

/* ---------- 스테이지 그룹 노출 (관리자가 학생별로 설정) ---------- */

export interface WritingGroups { e: boolean; m: boolean; h: boolean }
export const getMyGroups = async (): Promise<WritingGroups> => (await api.get<WritingGroups>('/writing/groups')).data;
