package com.vocaking.writing;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.repository.query.Param;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.jpa.repository.Modifying;

import java.util.Optional;

public interface WritingMissRepository extends JpaRepository<WritingMiss, Long> {

    Optional<WritingMiss> findByUserIdAndLevelNoAndKindAndItemKey(Long userId, Integer levelNo, String kind, String itemKey);

    void deleteByUserId(Long userId);

    /** 리포트: 한 레벨의 스펠링·퀴즈 실수 */
    java.util.List<WritingMiss> findByUserIdAndLevelNo(Long userId, Integer levelNo);

    /** 관리자 진도 초기화: lv·day 가 null 이면 그 범위 전체 */
    @Modifying
    @Query("DELETE FROM WritingMiss x WHERE x.user.id = :userId AND (:lv IS NULL OR x.levelNo = :lv)")
    int deleteScope(@Param("userId") Long userId, @Param("lv") Integer lv);

    /** Day 초기화: 그 Day 의 문법 퀴즈 실수 (스펠링 실수는 Day 구분이 없어 레벨 단위로만 지움) */
    @Modifying
    @Query("DELETE FROM WritingMiss x WHERE x.user.id = :userId AND x.levelNo = :lv AND x.kind = 'QUIZ' AND x.itemKey = :day")
    int deleteQuizDay(@Param("userId") Long userId, @Param("lv") Integer lv, @Param("day") String day);
}
