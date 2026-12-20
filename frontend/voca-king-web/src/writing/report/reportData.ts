/**
 * 레벨 리포트 계산 (원본 reportData 그대로)
 * 입력: 서버 원자료(오답·실수·복습·최고 정답률) + 내 진도
 */
import type { ReportData, WritingDayProgress, WritingLevelSummary } from '../api';
import type { ErrType } from '../test/grading';
import { dayKey } from '../state';

export interface DayRow { day: number; t: string; p?: WritingDayProgress; best?: number; wrong: number; sents: Set<number> }
export interface SentRow { d: number; s: number; cnt: number; last: string; types: Partial<Record<ErrType, number>> }

export function buildReport(level: WritingLevelSummary, progress: Record<string, WritingDayProgress>, data: ReportData) {
  const log = data.wrongs.filter(e => e.k === 'test');
  let firstSum = 0, nSum = 0, done = 0;
  const dayRows: DayRow[] = level.days.map(d => {
    const p = progress[dayKey(level.lv, d.day)];
    if (p?.done) { done++; firstSum += p.firstCorrect ?? 0; nSum += p.total ?? d.sentenceCount; }
    return { day: d.day, t: d.title, p, best: data.best[d.day], wrong: 0, sents: new Set<number>() };
  });
  const rowOf = (day: number) => dayRows.find(r => r.day === day);
  const typeCount: Partial<Record<ErrType, number>> = {};
  const sentMap: Record<string, SentRow> = {};
  log.forEach(e => {
    e.t.forEach(t => { typeCount[t as ErrType] = (typeCount[t as ErrType] ?? 0) + 1; });
    const row = rowOf(e.d);
    if (row) { row.wrong++; row.sents.add(e.s); }
    const key = `${e.d}-${e.s}`;
    const m = sentMap[key] ?? (sentMap[key] = { d: e.d, s: e.s, cnt: 0, last: '', types: {} });
    m.cnt++;
    if (e.m !== 'blank') m.last = e.a; else if (!m.last) m.last = e.a;
    e.t.forEach(t => { m.types[t as ErrType] = (m.types[t as ErrType] ?? 0) + 1; });
  });
  const types = (Object.entries(typeCount) as [ErrType, number][]).sort((a, b) => b[1] - a[1]);
  const weakDays = dayRows.filter(x => x.wrong > 0)
    .sort((a, b) => b.wrong - a.wrong || (a.best != null && b.best != null ? a.best - b.best : 0)).slice(0, 3);
  // 복습할 수 있는 문장만 (원본 문장이 있는 것)
  const sents = Object.values(sentMap).filter(m => data.sentences[`${m.d}-${m.s}`]).sort((a, b) => b.cnt - a.cnt);
  const good = dayRows.filter(x => x.p?.done && x.best === 100);
  const spell = Object.entries(data.spell).sort((a, b) => b[1] - a[1]).slice(0, 15);
  const quiz = Object.entries(data.quiz).map(([d, c]) => [Number(d), c] as [number, number]).sort((a, b) => b[1] - a[1]).slice(0, 6);
  return {
    quiz, spell, prog: { done, total: level.days.length }, acc: nSum ? Math.round((firstSum / nSum) * 100) : 0,
    types, weakDays, sents, good, rev: data.review, revCount: data.wrongs.length - log.length, totalWrong: log.length,
  };
}

export type Report = ReturnType<typeof buildReport>;
