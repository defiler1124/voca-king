package com.vocaking.writing;

import com.vocaking.entity.User;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

/** 라이팅킹 아바타: 지금 착용 중인 친구·꾸미기·내 방 (학생당 1행) */
@Entity
@Table(name = "writing_avatar")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class WritingAvatar {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;

    /** 착용 정보 JSON (예: {"pet":"puppy","hat":"crown",...}) — 카테고리가 늘어도 컬럼 변경 없음 */
    @Column(name = "look", nullable = false, length = 400)
    private String look;

    @UpdateTimestamp
    private LocalDateTime updatedAt;
}
