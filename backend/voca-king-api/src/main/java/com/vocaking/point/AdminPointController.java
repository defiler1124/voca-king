package com.vocaking.point;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * 관리자 코인 API (/api/admin/** 는 SecurityConfig에서 ADMIN 전용)
 */
@Tag(name = "Admin Point", description = "관리자 코인 관리 API")
@RestController
@RequestMapping("/api/admin/points")
@PreAuthorize("hasRole('ADMIN')")
@RequiredArgsConstructor
public class AdminPointController {

    private final PointService pointService;

    /** GET /api/admin/points — 학생별 코인 */
    @Operation(summary = "학생별 코인 조회")
    @GetMapping
    public ResponseEntity<List<PointDto.UserWalletResponse>> getAll() {
        return ResponseEntity.ok(pointService.getAllUserWallets());
    }

    /** POST /api/admin/points/{userId} — 지급(+)·차감(-) */
    @Operation(summary = "코인 지급·차감", description = "amount가 양수면 지급, 음수면 차감. 사유 필수")
    @PostMapping("/{userId}")
    public ResponseEntity<PointDto.WalletResponse> adjust(
            @PathVariable Long userId,
            @RequestBody PointDto.AdjustRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(pointService.adjust(userId, request, userDetails.getUsername()));
    }

    /** GET /api/admin/points/{userId}/history — 최근 내역 50건 */
    @Operation(summary = "코인 내역 조회")
    @GetMapping("/{userId}/history")
    public ResponseEntity<List<PointDto.HistoryResponse>> getHistory(@PathVariable Long userId) {
        return ResponseEntity.ok(pointService.getHistory(userId));
    }
}
