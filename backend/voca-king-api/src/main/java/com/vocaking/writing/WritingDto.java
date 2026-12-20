package com.vocaking.writing;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/**
 * 라이팅킹 DTO
 */
public class WritingDto {

    /** 레벨(스테이지) 요약 */
    public record LevelSummary(int lv, String emoji, String color, String desc, String group, List<DaySummary> days) {}

    /** Day 요약 */
    public record DaySummary(int day, String title, int sentenceCount, boolean hasQuiz) {}

    /** 내 Day 진도 (said: 따라 말하기를 마친 문장 순서, 0부터 / firstCorrect·total: 마지막 쓰기 집중 결과) */
    public record DayProgress(int lv, int day, boolean grammarRead, List<Integer> said,
                              boolean spellPassed, boolean blockPassed, boolean done, int stars,
                              Integer firstCorrect, Integer total, LocalDateTime doneAt) {}

    /** 셀프테스트 오답 1건 (s: 문장 순서, a: 학생 답, t: 오답 유형, m: tile/type, r: 라운드) */
    public record WrongItem(int s, String a, List<String> t, String m, int r) {}

    /**
     * 셀프테스트 단계 통과
     * stage: spell(① 퀴즈·스펠링) / block(②) / write(③)
     * firstCorrect·total: 처음 라운드에서 한 번에 맞힌 수 / 전체 (write의 별 계산)
     * spellMiss: 스펠링에서 틀린 덩어리별 횟수, quizMiss: 퀴즈에서 틀린 문제 수
     * correct: 이 단계에서 맞힌 횟수(정답 1코인), combos: 5콤보 보너스 횟수(+5코인)
     */
    public record StageRequest(String stage, Integer firstCorrect, Integer total, List<WrongItem> wrongs,
                               Map<String, Integer> spellMiss, Integer quizMiss, Integer correct, Integer combos) {}

    /**
     * 단계 통과 결과
     * stars 이번 별, prevStars 이전 최고 별 (write) / coinAwarded 이번에 받은 코인, coins·earned 바뀐 지갑
     */
    public record StageResponse(DayProgress progress, int stars, int prevStars, int coinAwarded, int coins, int earned) {}

    /** 따라 말하기 결과 (이번에 받은 코인과 바뀐 지갑) */
    public record SaidResponse(int saidCount, int coinAwarded, int coins, int earned) {}

    /** 아바타: 착용 중(look), 산 아이템("카테고리:아이디"), 지갑 */
    public record AvatarState(Map<String, String> look, List<String> owned, int coins, int earned) {}

    public record AvatarRequest(String category, String itemId) {}

    /* ---------- 레벨 리포트 · 복습 미션 ---------- */

    /** 오답 기록 한 줄 (d: Day 번호, s: 문장 0부터, k: test/rev) */
    public record ReportWrong(int d, int s, String a, List<String> t, String m, String k) {}

    public record ReportReview(int tries, int ok) {}

    /**
     * 레벨 리포트 원자료 (계산은 화면에서 원본 reportData 그대로)
     * spell: 덩어리 → 틀린 횟수, quiz: Day → 틀린 문제 수, review: "d-s" → 복습 기록,
     * best: Day → 쓰기 최고 정답률(%), sentences: "d-s" → 틀린 적 있는 문장 원본(복습 채점용)
     */
    public record ReportData(int lv, List<ReportWrong> wrongs, Map<String, Integer> spell, Map<Integer, Integer> quiz,
                             Map<String, ReportReview> review, Map<Integer, Integer> best,
                             Map<String, com.fasterxml.jackson.databind.JsonNode> sentences, String comment) {}

    /** 복습 미션 결과 (items: 문제로 나온 문장과 한 번에 맞혔는지) */
    public record ReviewItem(int d, int s, boolean first) {}

    public record ReviewWrong(int d, int s, String a, List<String> t, int r) {}

    public record ReviewRequest(List<ReviewItem> items, List<ReviewWrong> wrongs, Integer correct, Integer combos) {}

    public record ReviewResponse(int coinAwarded, int coins, int earned) {}

    /* ---------- 스테이지 그룹 노출 · 관리자 ---------- */

    /** 노출 그룹 (e 초등, m 중등, h 고등) */
    public record Groups(boolean e, boolean m, boolean h) {
        public boolean shows(String g) { return "e".equals(g) ? e : "m".equals(g) ? m : h; }
    }

    public record GroupsRequest(List<Long> userIds, boolean e, boolean m, boolean h) {}

    /** 관리자 학생 목록 한 줄 */
    public record AdminStudent(Long userId, String username, String name, boolean active, Groups groups,
                               int doneDays, int stars, Integer firstAcc, Integer topLevel,
                               java.time.LocalDateTime lastStudiedAt) {}

    public record AdminStudentDetail(Long userId, String username, String name, Groups groups, List<DayProgress> progress) {}

    public record CommentRequest(String comment) {}

    /** 진도 초기화 범위: ALL 전체, LEVEL 레벨, DAY 한 Day */
    public record ResetRequest(String scope, Integer lv, Integer day) {}

    public record ResetResponse(int days, int said, int wrongs, int misses, int reviews) {}

    /** 오답 분석 */
    public record ErrorTypeCount(String type, long count) {}

    public record ErrorSentence(int lv, int day, int s, String en, String ko, long count, long students) {}

    public record ErrorAnalysis(long totalWrongs, long students, List<ErrorTypeCount> types, List<ErrorSentence> sentences) {}
}
