package com.vocaking.writing;

import com.vocaking.entity.User;
import jakarta.persistence.*;
import lombok.*;

/**
 * 스펠링 연습에서 틀린 덩어리 · 문법 퀴즈에서 틀린 Day 집계 (레벨 리포트용, 원본 spellLog · quizLog)
 */
@Entity
@Table(name = "writing_miss", uniqueConstraints = {
    @UniqueConstraint(columnNames = {"user_id", "level_no", "kind", "item_key"})
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class WritingMiss {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "level_no", nullable = false)
    private Integer levelNo;

    /** SPELL(덩어리) / QUIZ(Day) */
    @Column(nullable = false, length = 10)
    private String kind;

    /** SPELL: 틀린 덩어리 글자, QUIZ: Day 번호 */
    @Column(name = "item_key", nullable = false, length = 200)
    private String itemKey;

    @Column(nullable = false)
    @Builder.Default
    private Integer missCount = 0;
}
