package com.vocaking.writing;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface WritingDayProgressRepository extends JpaRepository<WritingDayProgress, Long> {

    List<WritingDayProgress> findByUserId(Long userId);

    Optional<WritingDayProgress> findByUserIdAndLevelNoAndDayNo(Long userId, Integer levelNo, Integer dayNo);

    void deleteByUserId(Long userId);

    List<WritingDayProgress> findByUserIdAndLevelNo(Long userId, Integer levelNo);
}
