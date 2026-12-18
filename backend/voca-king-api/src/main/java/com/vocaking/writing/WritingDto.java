package com.vocaking.writing;

import java.util.List;

/**
 * 라이팅킹 DTO
 */
public class WritingDto {

    /** 레벨(스테이지) 요약 */
    public record LevelSummary(int lv, String emoji, String color, String desc, String group, List<DaySummary> days) {}

    /** Day 요약 */
    public record DaySummary(int day, String title, int sentenceCount, boolean hasQuiz) {}

    /** 내 Day 진도 (said: 따라 말하기를 마친 문장 순서, 0부터) */
    public record DayProgress(int lv, int day, boolean grammarRead, List<Integer> said,
                              boolean spellPassed, boolean blockPassed, boolean done, int stars) {}

    /** 따라 말하기 결과 (이번에 받은 코인과 바뀐 지갑) */
    public record SaidResponse(int saidCount, int coinAwarded, int coins, int earned) {}
}
