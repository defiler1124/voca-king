package com.vocaking.writing;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface WritingReportCommentRepository extends JpaRepository<WritingReportComment, Long> {
    Optional<WritingReportComment> findByUserIdAndLevelNo(Long userId, Integer levelNo);

    @Modifying
    @Query("DELETE FROM WritingReportComment c WHERE c.user.id = :userId")
    void deleteByUserId(@Param("userId") Long userId);
}
