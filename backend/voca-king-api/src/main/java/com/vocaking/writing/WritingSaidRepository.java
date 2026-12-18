package com.vocaking.writing;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface WritingSaidRepository extends JpaRepository<WritingSaid, Long> {

    List<WritingSaid> findByUserId(Long userId);

    boolean existsByUserIdAndLevelNoAndDayNoAndSentenceIdx(Long userId, Integer levelNo, Integer dayNo, Integer sentenceIdx);

    long countByUserIdAndLevelNoAndDayNo(Long userId, Integer levelNo, Integer dayNo);

    void deleteByUserId(Long userId);
}
