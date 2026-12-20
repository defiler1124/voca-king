package com.vocaking.writing;

import com.vocaking.entity.User;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

/** 리포트의 복습 미션 기록: 틀렸던 문장을 다시 연습한 횟수·한 번에 맞힌 횟수 (원본 S.rev) */
@Entity
@Table(name = "writing_review",
        uniqueConstraints = @UniqueConstraint(columnNames = {"user_id", "level_no", "day_no", "sentence_idx"}))
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class WritingReview {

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

    @Column(name = "sentence_idx", nullable = false)
    private Integer sentenceIdx;

    @Builder.Default
    @Column(nullable = false)
    private Integer tries = 0;

    /** 복습에서 한 번에 맞힌 횟수 */
    @Builder.Default
    @Column(nullable = false)
    private Integer ok = 0;

    private LocalDateTime lastAt;
}
