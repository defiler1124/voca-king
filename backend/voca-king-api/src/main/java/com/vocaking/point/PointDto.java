package com.vocaking.point;

import java.time.LocalDateTime;

/**
 * 코인 DTO
 */
public class PointDto {

    /** 내 지갑 */
    public record WalletResponse(int coins, int earned) {}

    /** 관리자: 학생별 코인 (지갑이 아직 없으면 started=false, 0코인) */
    public record UserWalletResponse(Long userId, String username, String name, boolean started, int coins, int earned) {}

    /** 관리자: 지급(+)·차감(-) 요청 */
    public record AdjustRequest(Integer amount, String reason) {}

    /** 내역 */
    public record HistoryResponse(Long id, int amount, int balanceAfter, String source, String reason, String createdBy, LocalDateTime createdAt) {
        static HistoryResponse from(PointHistory h) {
            return new HistoryResponse(h.getId(), h.getAmount(), h.getBalanceAfter(), h.getSource().name(), h.getReason(), h.getCreatedBy(), h.getCreatedAt());
        }
    }
}
