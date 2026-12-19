package com.vocaking.writing;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface WritingMissRepository extends JpaRepository<WritingMiss, Long> {

    Optional<WritingMiss> findByUserIdAndLevelNoAndKindAndItemKey(Long userId, Integer levelNo, String kind, String itemKey);

    void deleteByUserId(Long userId);
}
