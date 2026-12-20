package com.vocaking.writing;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * 라이팅 관리자 API (ADMIN 전용)
 */
@Tag(name = "Writing Admin", description = "라이팅킹 관리자 (학생 진도·리포트·노출 그룹·진도 초기화·오답 분석)")
@RestController
@RequestMapping("/api/admin/writing")
@PreAuthorize("hasRole('ADMIN')")
@RequiredArgsConstructor
public class WritingAdminController {

    private final WritingAdminService adminService;

    @Operation(summary = "학생 목록 (라이팅 진도 요약·노출 그룹)")
    @GetMapping("/students")
    public ResponseEntity<List<WritingDto.AdminStudent>> students() {
        return ResponseEntity.ok(adminService.listStudents());
    }

    @Operation(summary = "학생 상세 진도")
    @GetMapping("/students/{userId}")
    public ResponseEntity<WritingDto.AdminStudentDetail> detail(@PathVariable Long userId) {
        return ResponseEntity.ok(adminService.detail(userId));
    }

    @Operation(summary = "학생 레벨 리포트 원자료 + 선생님 한마디")
    @GetMapping("/students/{userId}/report/{lv}")
    public ResponseEntity<WritingDto.ReportData> report(@PathVariable Long userId, @PathVariable int lv) {
        return ResponseEntity.ok(adminService.report(userId, lv));
    }

    @Operation(summary = "선생님 한마디 저장 (빈 칸이면 삭제)")
    @PutMapping("/students/{userId}/comment/{lv}")
    public ResponseEntity<Void> comment(@PathVariable Long userId, @PathVariable int lv, @RequestBody WritingDto.CommentRequest req,
                                        @AuthenticationPrincipal UserDetails admin) {
        adminService.saveComment(userId, lv, req.comment(), admin.getUsername());
        return ResponseEntity.ok().build();
    }

    @Operation(summary = "진도 초기화 (ALL / LEVEL / DAY), 코인·아바타는 그대로")
    @PostMapping("/students/{userId}/reset")
    public ResponseEntity<WritingDto.ResetResponse> reset(@PathVariable Long userId, @RequestBody WritingDto.ResetRequest req) {
        return ResponseEntity.ok(adminService.reset(userId, req));
    }

    @Operation(summary = "스테이지 그룹 노출 설정 (여러 학생 일괄, 최소 한 그룹)")
    @PutMapping("/groups")
    public ResponseEntity<Map<String, Integer>> groups(@RequestBody WritingDto.GroupsRequest req, @AuthenticationPrincipal UserDetails admin) {
        return ResponseEntity.ok(Map.of("updated", adminService.setGroups(req, admin.getUsername())));
    }

    @Operation(summary = "오답 분석 (userId 없으면 전체 학생)")
    @GetMapping("/errors")
    public ResponseEntity<WritingDto.ErrorAnalysis> errors(@RequestParam(required = false) Long userId) {
        return ResponseEntity.ok(adminService.errors(userId));
    }
}
