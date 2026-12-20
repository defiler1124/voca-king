package com.vocaking.writing;

import org.springframework.data.jpa.repository.JpaRepository;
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
}
