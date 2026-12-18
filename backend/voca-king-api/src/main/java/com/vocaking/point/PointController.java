package com.vocaking.point;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

/**
 * 내 코인 API (로그인 사용자)
 */
@Tag(name = "Point", description = "코인 API")
@RestController
@RequestMapping("/api/points")
@RequiredArgsConstructor
public class PointController {

    private final PointService pointService;

    /**
     * 내 코인 (처음이면 입학 선물 100코인으로 지갑 생성)
     *
     * GET /api/points/me
     */
    @Operation(summary = "내 코인 조회")
    @GetMapping("/me")
    public ResponseEntity<PointDto.WalletResponse> getMyWallet(@AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(pointService.getMyWallet(userDetails.getUsername()));
    }
}
