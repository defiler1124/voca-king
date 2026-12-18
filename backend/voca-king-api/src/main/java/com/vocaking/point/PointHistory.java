package com.vocaking.point;

import com.vocaking.entity.User;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

/**
 * 코인 지급·차감 내역 (지갑이 바뀔 때마다 1건)
 */
@Entity
@Table(name = "point_history", indexes = {
    @Index(name = "idx_point_history_user", columnList = "user_id, created_at")
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PointHistory {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    /** 변화량 (+ 지급, - 차감) */
    @Column(nullable = false)
    private Integer amount;

    /** 변경 후 쓸 수 있는 코인 */
    @Column(nullable = false)
    private Integer balanceAfter;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20, columnDefinition = "varchar(20)")
    private Source source;

    /** 사유 (예: 입학 선물, 관리자 지급 사유) */
    @Column(nullable = false, length = 200)
    private String reason;

    /** 관리자 조정이면 처리한 관리자 아이디 */
    @Column(length = 50)
    private String createdBy;

    @CreationTimestamp
    @Column(updatable = false)
    private LocalDateTime createdAt;

    public enum Source {
        WRITING,  // 라이팅킹 학습 보상 (입학 선물 포함)
        VOCA,     // 보카킹 (코인 통합 결정 후 사용)
        SHOP,     // 아바타 구매
        ADMIN     // 관리자 지급·차감
    }
}
