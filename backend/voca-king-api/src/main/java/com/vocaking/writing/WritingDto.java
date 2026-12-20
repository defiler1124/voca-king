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
}
