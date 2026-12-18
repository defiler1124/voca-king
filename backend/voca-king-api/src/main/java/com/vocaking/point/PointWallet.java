package com.vocaking.point;

import com.vocaking.entity.User;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

/**
 * 코인 지갑 (학생 1명당 1개)
 *
 * coins: 쓸 수 있는 코인, earned: 지금까지 받은 코인 합계 (원본의 Total Coins)
 */
@Entity
@Table(name = "point_wallets")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PointWallet {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;

    /** 쓸 수 있는 코인 */
    @Column(nullable = false)
    @Builder.Default
    private Integer coins = 0;

    /** 지금까지 받은 코인 합계 */
    @Column(nullable = false)
    @Builder.Default
    private Integer earned = 0;

    @CreationTimestamp
    @Column(updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    private LocalDateTime updatedAt;
}
