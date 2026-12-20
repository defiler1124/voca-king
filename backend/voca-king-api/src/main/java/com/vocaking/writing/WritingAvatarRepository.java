package com.vocaking.writing;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

import java.util.Optional;

public interface WritingAvatarRepository extends JpaRepository<WritingAvatar, Long> {
    Optional<WritingAvatar> findByUserId(Long userId);

    @Modifying
    @Query("DELETE FROM WritingAvatar a WHERE a.user.id = :userId")
    void deleteByUserId(Long userId);
}
