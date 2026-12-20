package com.vocaking.writing;

import com.fasterxml.jackson.databind.JsonNode;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * 라이팅킹 API 컨트롤러 (로그인 사용자만, SecurityConfig의 anyRequest().authenticated() 적용)
 */
@Tag(name = "Writing", description = "라이팅킹 API")
@RestController
@RequestMapping("/api/writing")
@RequiredArgsConstructor
public class WritingController {

    private final WritingContentService contentService;
    private final WritingProgressService progressService;
    private final WritingAvatarService avatarService;
    private final WritingAdminService adminService;

    /**
     * 레벨 목록
     *
     * GET /api/writing/levels
     */
    @Operation(summary = "라이팅 레벨 목록", description = "12개 레벨과 Day 제목 목록을 조회합니다")
    @GetMapping("/levels")
    public ResponseEntity<List<WritingDto.LevelSummary>> getLevels() {
        return ResponseEntity.ok(contentService.getLevelSummaries());
    }

    /**
     * Day 상세
     *
     * GET /api/writing/levels/{lv}/days/{day}
     */
    @Operation(summary = "라이팅 Day 상세", description = "문법포인트·문장·퀴즈를 조회합니다")
    @GetMapping("/levels/{lv}/days/{day}")
    public ResponseEntity<JsonNode> getDay(@PathVariable int lv, @PathVariable int day, @AuthenticationPrincipal UserDetails userDetails) {
        JsonNode node = contentService.getDay(lv, day);
        adminService.checkVisible(userDetails.getUsername(), lv);  // 숨긴 그룹 스테이지는 403
        return ResponseEntity.ok(node);
    }

    /**
     * 내 진도
     *
     * GET /api/writing/progress
     */
    @Operation(summary = "내 라이팅 진도", description = "기록이 있는 Day의 문법·따라 말하기·셀프테스트 진도")
    @GetMapping("/progress")
    public ResponseEntity<List<WritingDto.DayProgress>> getMyProgress(@AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(progressService.getMyProgress(userDetails.getUsername()));
    }

    /**
     * STEP 1 문법포인트 학습 완료
     *
     * POST /api/writing/progress/{lv}/{day}/grammar
     */
    @Operation(summary = "문법포인트 학습 완료")
    @PostMapping("/progress/{lv}/{day}/grammar")
    public ResponseEntity<Void> markGrammarRead(@PathVariable int lv, @PathVariable int day,
                                                @AuthenticationPrincipal UserDetails userDetails) {
        progressService.markGrammarRead(userDetails.getUsername(), lv, day);
        return ResponseEntity.ok().build();
    }

    /**
     * STEP 2 문장 따라 말하기 완료 (문장마다 처음 한 번 1코인)
     *
     * POST /api/writing/progress/{lv}/{day}/said/{idx}
     */
    @Operation(summary = "따라 말하기 완료", description = "문장마다 처음 한 번만 1코인 지급")
    @PostMapping("/progress/{lv}/{day}/said/{idx}")
    public ResponseEntity<WritingDto.SaidResponse> markSaid(@PathVariable int lv, @PathVariable int day, @PathVariable int idx,
                                                            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(progressService.markSaid(userDetails.getUsername(), lv, day, idx));
    }

    /**
     * STEP 3 셀프테스트 단계 통과 (spell → block → write)
     *
     * POST /api/writing/progress/{lv}/{day}/stage
     */
    @Operation(summary = "셀프테스트 단계 통과", description = "①퀴즈·스펠링 → ②블록 → ③쓰기 순서. 쓰기 통과 시 Day 완료와 별 계산, 오답 기록 저장")
    @PostMapping("/progress/{lv}/{day}/stage")
    public ResponseEntity<WritingDto.StageResponse> passStage(@PathVariable int lv, @PathVariable int day,
                                                              @RequestBody WritingDto.StageRequest request,
                                                              @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(progressService.passStage(userDetails.getUsername(), lv, day, request));
    }

    @Operation(summary = "내 아바타 (착용 중 · 산 아이템 · 코인)")
    @GetMapping("/avatar")
    public ResponseEntity<WritingDto.AvatarState> getAvatar(@AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(avatarService.getState(userDetails.getUsername()));
    }

    @Operation(summary = "갖고 있는 아이템(무료 포함)으로 바꾸기")
    @PostMapping("/avatar/equip")
    public ResponseEntity<WritingDto.AvatarState> equipAvatar(@RequestBody WritingDto.AvatarRequest request,
                                                              @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(avatarService.equip(userDetails.getUsername(), request));
    }

    @Operation(summary = "코인으로 아이템을 사고 바로 착용 (가격은 서버 기준)")
    @PostMapping("/avatar/buy")
    public ResponseEntity<WritingDto.AvatarState> buyAvatar(@RequestBody WritingDto.AvatarRequest request,
                                                            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(avatarService.buy(userDetails.getUsername(), request));
    }

    @Operation(summary = "레벨 리포트 원자료 (오답·스펠링/퀴즈 실수·복습·최고 정답률)")
    @GetMapping("/report/{lv}")
    public ResponseEntity<WritingDto.ReportData> getReport(@PathVariable int lv, @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(progressService.getReport(userDetails.getUsername(), lv));
    }

    @Operation(summary = "복습 미션 결과 저장 (+ 정답·콤보 코인)")
    @PostMapping("/review/{lv}")
    public ResponseEntity<WritingDto.ReviewResponse> saveReview(@PathVariable int lv, @RequestBody WritingDto.ReviewRequest request,
                                                                @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(progressService.saveReview(userDetails.getUsername(), lv, request));
    }

    @Operation(summary = "내 스테이지 그룹 노출 설정 (e 초등, m 중등, h 고등)")
    @GetMapping("/groups")
    public ResponseEntity<WritingDto.Groups> getMyGroups(@AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(adminService.myGroups(userDetails.getUsername()));
    }
}
