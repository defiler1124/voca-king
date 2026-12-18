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
}
