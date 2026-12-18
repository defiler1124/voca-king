/**
 * 코인 API (보카킹·라이팅킹 공통)
 */
import api from './api';

export interface Wallet {
  coins: number;   // 쓸 수 있는 코인
  earned: number;  // 지금까지 받은 코인 합계 (Total Coins)
}

export interface UserWallet extends Wallet {
  userId: number;
  username: string;
  name: string;
  started: boolean; // 지갑 생성 여부 (라이팅킹에 처음 들어오면 입학 선물 100코인으로 생성)
}

export interface PointHistoryItem {
  id: number;
  amount: number;
  balanceAfter: number;
  source: 'WRITING' | 'VOCA' | 'SHOP' | 'ADMIN';
  reason: string;
  createdBy: string | null;
  createdAt: string;
}

/** 내 코인 (처음이면 입학 선물 100코인으로 생성) */
export const getMyWallet = async (): Promise<Wallet> => {
  const response = await api.get<Wallet>('/points/me');
  return response.data;
};

/** 관리자: 학생별 코인 */
export const getAllUserWallets = async (): Promise<UserWallet[]> => {
  const response = await api.get<UserWallet[]>('/admin/points');
  return response.data;
};

/** 관리자: 지급(+)·차감(-) */
export const adjustUserPoints = async (userId: number, amount: number, reason: string): Promise<Wallet> => {
  const response = await api.post<Wallet>(`/admin/points/${userId}`, { amount, reason });
  return response.data;
};

/** 관리자: 최근 내역 50건 */
export const getPointHistory = async (userId: number): Promise<PointHistoryItem[]> => {
  const response = await api.get<PointHistoryItem[]>(`/admin/points/${userId}/history`);
  return response.data;
};
