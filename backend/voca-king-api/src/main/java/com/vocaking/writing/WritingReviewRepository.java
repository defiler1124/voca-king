package com.vocaking.writing;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.repository.query.Param;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

public interface WritingReviewRepository extends JpaRepository<WritingReview, Long> {
    List<WritingReview> findByUserIdAndLevelNo(Long userId, Integer levelNo);

    Optional<WritingReview> findByUserIdAndLevelNoAndDayNoAndSentenceIdx(Long userId, Integer levelNo, Integer dayNo, Integer sentenceIdx);

    @Modifying
    @Query("DELETE FROM WritingReview r WHERE r.user.id = :userId")
    void deleteByUserId(Long userId);

    /** 관리자 진도 초기화: lv·day 가 null 이면 그 범위 전체 */
    @Modifying
    @Query("DELETE FROM WritingReview x WHERE x.user.id = :userId AND (:lv IS NULL OR x.levelNo = :lv) AND (:day IS NULL OR x.dayNo = :day)")
    int deleteScope(@Param("userId") Long userId, @Param("lv") Integer lv, @Param("day") Integer day);
}
