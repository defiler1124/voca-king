package com.vocaking.writing;

import com.vocaking.entity.User;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

/**
 * STEP 2 따라 말하기를 마친 문장 (문장마다 처음 1번만 기록 → 1코인)
 */
@Entity
@Table(name = "writing_said", uniqueConstraints = {
    @UniqueConstraint(columnNames = {"user_id", "level_no", "day_no", "sentence_idx"})
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class WritingSaid {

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

    /** Day 안의 문장 순서 (0부터) */
    @Column(name = "sentence_idx", nullable = false)
    private Integer sentenceIdx;

    @CreationTimestamp
    @Column(updatable = false)
    private LocalDateTime createdAt;
}
