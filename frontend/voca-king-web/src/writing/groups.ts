/**
 * 스테이지 그룹 (원본 GK_GROUPS · GK_GINFO)
 * 초등 Lv1~6, 중등 Lv7~9, 고등 Lv10~12
 */
import type { WritingGroup, WritingLevelSummary } from './api';

export interface GroupInfo {
  id: WritingGroup;
  name: string;
  en: string;
  desc: string;
  icon: string; // 원본 SVG (고정 문자열)
}

export const GROUPS: GroupInfo[] = [
  {
    id: 'e', name: '초등', en: 'Elementary', desc: '짧은 문장부터 차근차근, 문장 만드는 힘을 길러요',
    icon: '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="6" y="30" width="24" height="24" rx="5" fill="#FF8A5B"/><rect x="34" y="30" width="24" height="24" rx="5" fill="#4DA3FF"/><rect x="20" y="8" width="24" height="24" rx="5" fill="#FFC93C"/><text x="18" y="48" text-anchor="middle" font-family="Baloo 2,Arial Black,sans-serif" font-weight="800" font-size="17" fill="#fff">A</text><text x="46" y="48" text-anchor="middle" font-family="Baloo 2,Arial Black,sans-serif" font-weight="800" font-size="17" fill="#fff">C</text><text x="32" y="26" text-anchor="middle" font-family="Baloo 2,Arial Black,sans-serif" font-weight="800" font-size="17" fill="#7A4A00">B</text></svg>',
  },
  {
    id: 'm', name: '중등', en: 'Middle School', desc: '관계사 · 분사 · 가정법으로 문장을 길고 정확하게',
    icon: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M32 18c-7-5-16-6-24-4v34c8-2 17-1 24 4 7-5 16-6 24-4V14c-8-2-17-1-24 4z" fill="#4DA3FF"/><path d="M32 18v34" stroke="#1B5FA8" stroke-width="2.5"/><path d="M14 24c5-1 9 0 13 2M14 31c5-1 9 0 13 2M37 26c4-2 8-3 13-2M37 33c4-2 8-3 13-2" stroke="#D8ECFF" stroke-width="2.2" stroke-linecap="round" fill="none"/></svg>',
  },
  {
    id: 'h', name: '고등', en: 'High School', desc: '긴 문장 · 서술형 영작까지 완성해요',
    icon: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M32 12 4 25l28 13 28-13z" fill="#B48CFF"/><path d="M16 31v11c0 5 8 9 16 9s16-4 16-9V31l-16 7z" fill="#7B55D6"/><path d="M54 27v15" stroke="#FFC93C" stroke-width="3" stroke-linecap="round"/><circle cx="54" cy="44" r="3.5" fill="#FFC93C"/></svg>',
  },
];

export const groupInfo = (id: WritingGroup) => GROUPS.find(g => g.id === id) ?? GROUPS[0];

/** 그룹 안에서 몇 번째 스테이지인지 (1부터) */
export function stageNo(level: WritingLevelSummary, levels: WritingLevelSummary[]): number {
  return levels.filter(l => l.group === level.group).findIndex(l => l.lv === level.lv) + 1;
}

/** 예: "초등 스테이지 1" */
export function stageName(level: WritingLevelSummary, levels: WritingLevelSummary[]): string {
  return `${groupInfo(level.group).name} 스테이지 ${stageNo(level, levels)}`;
}

/** 이름 부르기: 받침 있으면 "아,", 없으면 "야," (원본 callName) */
export function callName(name: string): string {
  const nm = name.trim();
  if (!nm) return '';
  const c = nm.charCodeAt(nm.length - 1);
  if (c >= 0xac00 && c <= 0xd7a3) return nm + ((c - 0xac00) % 28 ? '아,' : '야,');
  return nm + ',';
}
