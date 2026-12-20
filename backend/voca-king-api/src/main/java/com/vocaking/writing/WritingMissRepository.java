package com.vocaking.writing;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface WritingMissRepository extends JpaRepository<WritingMiss, Long> {

    Optional<WritingMiss> findByUserIdAndLevelNoAndKindAndItemKey(Long userId, Integer levelNo, String kind, String itemKey);

    void deleteByUserId(Long userId);

    /** 리포트: 한 레벨의 스펠링·퀴즈 실수 */
    java.util.List<WritingMiss> findByUserIdAndLevelNo(Long userId, Integer levelNo);
}
