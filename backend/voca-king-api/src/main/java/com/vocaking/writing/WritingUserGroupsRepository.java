package com.vocaking.writing;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface WritingUserGroupsRepository extends JpaRepository<WritingUserGroups, Long> {
    Optional<WritingUserGroups> findByUserId(Long userId);

    @Modifying
    @Query("DELETE FROM WritingUserGroups g WHERE g.user.id = :userId")
    void deleteByUserId(@Param("userId") Long userId);
}
