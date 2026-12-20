package com.vocaking.writing;

import com.vocaking.entity.User;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

/** 레벨 리포트 "선생님 한마디" — 관리자만 작성 (결정 사항 5) */
@Entity
@Table(name = "writing_report_comments", uniqueConstraints = @UniqueConstraint(columnNames = {"user_id", "level_no"}))
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class WritingReportComment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "level_no", nullable = false)
    private Integer levelNo;

    @Column(nullable = false, length = 1000)
    private String comment;

    @Column(length = 50)
    private String updatedBy;

    @UpdateTimestamp
    private LocalDateTime updatedAt;
}
