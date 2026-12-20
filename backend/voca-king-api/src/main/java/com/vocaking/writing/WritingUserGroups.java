package com.vocaking.writing;

import com.vocaking.entity.User;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

/** 학생별 스테이지 그룹(초등·중등·고등) 노출 설정 — 행이 없으면 전부 노출 */
@Entity
@Table(name = "writing_user_groups")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class WritingUserGroups {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;

    @Builder.Default
    @Column(nullable = false)
    private Boolean showElementary = true;

    @Builder.Default
    @Column(nullable = false)
    private Boolean showMiddle = true;

    @Builder.Default
    @Column(nullable = false)
    private Boolean showHigh = true;

    @Column(length = 50)
    private String updatedBy;

    @UpdateTimestamp
    private LocalDateTime updatedAt;
}
