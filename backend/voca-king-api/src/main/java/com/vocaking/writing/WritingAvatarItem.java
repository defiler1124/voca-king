package com.vocaking.writing;

import com.vocaking.entity.User;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

/** 라이팅킹 아바타: 코인으로 산 아이템 (무료 아이템은 저장하지 않음) */
@Entity
@Table(name = "writing_avatar_items",
        uniqueConstraints = @UniqueConstraint(columnNames = {"user_id", "category", "item_id"}))
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class WritingAvatarItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(nullable = false, length = 10)
    private String category;

    @Column(name = "item_id", nullable = false, length = 20)
    private String itemId;

    /** 산 가격 (나중에 가격이 바뀌어도 기록 유지) */
    @Column(nullable = false)
    private Integer price;

    @CreationTimestamp
    @Column(updatable = false)
    private LocalDateTime createdAt;
}
