package com.vocaking.writing;

import com.vocaking.entity.User;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

/**
 * 라이팅 Day 진도 (학생 × 레벨 × Day 1행)
 * 콘텐츠는 DB가 아닌 levels.json 이라 레벨·Day는 번호로 저장
 */
@Entity
@Table(name = "writing_day_progress", uniqueConstraints = {
    @UniqueConstraint(columnNames = {"user_id", "level_no", "day_no"})
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class WritingDayProgress {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "level_no", nullable = false)
    private Integer levelNo;

    @Column(name = "day_no", nullable = false)
    private Integer dayNo;

    /** STEP 1 문법포인트 학습 */
    @Column(nullable = false)
    @Builder.Default
    private Boolean grammarRead = false;

    /** STEP 3 ① 퀴즈/스펠링 통과 */
    @Column(nullable = false)
    @Builder.Default
    private Boolean spellPassed = false;

    /** STEP 3 ② 블록 게임 통과 */
    @Column(nullable = false)
    @Builder.Default
    private Boolean blockPassed = false;

    /** STEP 3 ③ 쓰기 집중 통과 = Day 완료 */
    @Column(nullable = false)
    @Builder.Default
    private Boolean done = false;

    /** 별 (0~3, 최고 기록) */
    @Column(nullable = false)
    @Builder.Default
    private Integer stars = 0;

    @CreationTimestamp
    @Column(updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    private LocalDateTime updatedAt;
}
