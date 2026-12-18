package com.vocaking.writing;

import com.fasterxml.jackson.databind.JsonNode;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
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
    public ResponseEntity<JsonNode> getDay(@PathVariable int lv, @PathVariable int day) {
        return ResponseEntity.ok(contentService.getDay(lv, day));
    }
}
