package com.vocaking.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

/**
 * 발음 음성 저장 (Azure TTS 결과 재사용)
 *
 * 같은 문장·음성·속도·음질이면 Azure를 다시 부르지 않고 이 행의 mp3를 돌려줌
 * → 재배포·재시작해도 유지되어 Azure 무료 한도(월 50만 자)를 아낌
 */
@Entity
@Table(name = "tts_audio")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TtsAudio {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** SHA-256(음성|속도|음질|소문자 문장) */
    @Column(name = "cache_key", nullable = false, unique = true, length = 64)
    private String cacheKey;

    @Column(nullable = false, length = 300)
    private String text;

    @Column(nullable = false, length = 50)
    private String voice;

    @Column(nullable = false, length = 10)
    private String rate;

    @Column(nullable = false, length = 50)
    private String format;

    /** mp3 (최대 16MB → MySQL MEDIUMBLOB) */
    @Lob
    @Column(nullable = false, length = 16_777_215)
    private byte[] audio;

    @CreationTimestamp
    @Column(updatable = false)
    private LocalDateTime createdAt;
}
