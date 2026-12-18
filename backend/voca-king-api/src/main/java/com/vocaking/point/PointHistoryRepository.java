package com.vocaking.point;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PointHistoryRepository extends JpaRepository<PointHistory, Long> {

    List<PointHistory> findTop50ByUserIdOrderByCreatedAtDescIdDesc(Long userId);

    void deleteByUserId(Long userId);
}
