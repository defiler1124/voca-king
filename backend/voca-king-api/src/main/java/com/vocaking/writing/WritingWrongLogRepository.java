package com.vocaking.writing;

import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface WritingWrongLogRepository extends JpaRepository<WritingWrongLog, Long> {

    long countByUserIdAndLevelNo(Long userId, Integer levelNo);

    /** 오래된 순 id (보관 한도 넘은 것 지우기) */
    @Query("SELECT w.id FROM WritingWrongLog w WHERE w.user.id = :userId AND w.levelNo = :levelNo ORDER BY w.id ASC")
    List<Long> findOldestIds(@Param("userId") Long userId, @Param("levelNo") Integer levelNo, Pageable pageable);

    void deleteByUserId(Long userId);

    /** 리포트: 한 레벨의 오답 기록 (오래된 순) */
    List<WritingWrongLog> findByUserIdAndLevelNoOrderByIdAsc(Long userId, Integer levelNo);

    /** 관리자 진도 초기화: lv·day 가 null 이면 그 범위 전체 */
    @Modifying
    @Query("DELETE FROM WritingWrongLog x WHERE x.user.id = :userId AND (:lv IS NULL OR x.levelNo = :lv) AND (:day IS NULL OR x.dayNo = :day)")
    int deleteScope(@Param("userId") Long userId, @Param("lv") Integer lv, @Param("day") Integer day);

    /** 관리자 오답 분석 (학생 지정 없으면 전체) */
    @Query("SELECT w FROM WritingWrongLog w WHERE (:userId IS NULL OR w.user.id = :userId)")
    List<WritingWrongLog> findForAnalysis(@Param("userId") Long userId);
}
