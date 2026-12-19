package com.vocaking.writing;

import com.vocaking.entity.User;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

/**
 * 블록 게임·쓰기 집중 오답 기록 (레벨 리포트용, 원본 S.log)
 * 학생 × 레벨당 최근 1,500건까지만 보관
 */
@Entity
@Table(name = "writing_wrong_log", indexes = {
    @Index(name = "idx_writing_wrong_user_level", columnList = "user_id, level_no")
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class WritingWrongLog {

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

    /** 학생이 쓴(만든) 답 (최대 160자) */
    @Column(nullable = false, length = 160)
    private String answer;

    /** 오답 유형 (쉼표 구분, 예: form,article) */
    @Column(nullable = false, length = 120)
    private String errorTypes;

    /** tile(블록) / type(쓰기) */
    @Column(nullable = false, length = 10)
    private String mode;

    /** 0 = 처음, 1~ = 복수전 라운드 */
    @Column(nullable = false)
    private Integer roundNo;

    /** test(셀프테스트) / rev(복습) */
    @Column(nullable = false, length = 10)
    private String kind;

    @CreationTimestamp
    @Column(updatable = false)
    private LocalDateTime createdAt;
}
