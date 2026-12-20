package com.vocaking.writing;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface WritingAvatarItemRepository extends JpaRepository<WritingAvatarItem, Long> {
    List<WritingAvatarItem> findByUserId(Long userId);

    boolean existsByUserIdAndCategoryAndItemId(Long userId, String category, String itemId);

    @Modifying
    @Query("DELETE FROM WritingAvatarItem i WHERE i.user.id = :userId")
    void deleteByUserId(Long userId);
}
