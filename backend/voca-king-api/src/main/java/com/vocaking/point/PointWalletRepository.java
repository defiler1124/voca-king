package com.vocaking.point;

import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface PointWalletRepository extends JpaRepository<PointWallet, Long> {

    Optional<PointWallet> findByUserId(Long userId);

    /** 지급·차감용 (동시에 두 번 처리되지 않게 잠금) */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT w FROM PointWallet w WHERE w.user.id = :userId")
    Optional<PointWallet> findByUserIdForUpdate(@Param("userId") Long userId);

    void deleteByUserId(Long userId);
}
