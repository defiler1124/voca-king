/**
 * 라이팅 관리자 API (ADMIN 전용)
 */
import api from './api';
import type { ReportData, WritingDayProgress, WritingGroups } from '../writing/api';

export interface WritingAdminStudent {
  userId: number;
  username: string;
  name: string;
  active: boolean;
  groups: WritingGroups;
  doneDays: number;
  stars: number;
  firstAcc: number | null;
  topLevel: number | null;
  lastStudiedAt: string | null;
}
export interface WritingAdminDetail { userId: number; username: string; name: string; groups: WritingGroups; progress: WritingDayProgress[] }
export interface WritingResetResult { days: number; said: number; wrongs: number; misses: number; reviews: number }
export interface WritingErrorAnalysis {
  totalWrongs: number;
  students: number;
  types: { type: string; count: number }[];
  sentences: { lv: number; day: number; s: number; en: string; ko: string; count: number; students: number }[];
}

const base = '/admin/writing';
export const getWritingStudents = async () => (await api.get<WritingAdminStudent[]>(`${base}/students`)).data;
export const getWritingStudent = async (userId: number) => (await api.get<WritingAdminDetail>(`${base}/students/${userId}`)).data;
export const getWritingStudentReport = async (userId: number, lv: number) => (await api.get<ReportData>(`${base}/students/${userId}/report/${lv}`)).data;
export const saveWritingComment = async (userId: number, lv: number, comment: string) => { await api.put(`${base}/students/${userId}/comment/${lv}`, { comment }); };
export const resetWritingProgress = async (userId: number, scope: 'ALL' | 'LEVEL' | 'DAY', lv?: number, day?: number) =>
  (await api.post<WritingResetResult>(`${base}/students/${userId}/reset`, { scope, lv, day })).data;
export const setWritingGroups = async (userIds: number[], g: WritingGroups) =>
  (await api.put<{ updated: number }>(`${base}/groups`, { userIds, ...g })).data;
export const getWritingErrors = async (userId?: number) =>
  (await api.get<WritingErrorAnalysis>(`${base}/errors`, { params: userId ? { userId } : undefined })).data;
