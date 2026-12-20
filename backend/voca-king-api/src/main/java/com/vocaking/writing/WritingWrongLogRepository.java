package com.vocaking.writing;

import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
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
}
