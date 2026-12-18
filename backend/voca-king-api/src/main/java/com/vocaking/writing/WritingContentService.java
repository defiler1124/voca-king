package com.vocaking.writing;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.annotation.PostConstruct;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.core.io.ClassPathResource;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.io.InputStream;
import java.util.ArrayList;
import java.util.List;

/**
 * 라이팅킹 학습 콘텐츠
 *
 * 원본 HTML(WritingKing_Lv1-12_final 11_26-1)의 LEVELS 데이터를
 * writing/levels.json 에서 읽어 메모리에 보관 (DB 사용 안 함 → 보카킹 DB와 분리)
 * 원본 갱신 시: scripts/extract_writing_levels.py 로 다시 추출
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class WritingContentService {

    private final ObjectMapper objectMapper;
    private JsonNode levels;

    @PostConstruct
    void load() throws IOException {
        try (InputStream in = new ClassPathResource("writing/levels.json").getInputStream()) {
            levels = objectMapper.readTree(in);
        }
        log.info("라이팅킹 콘텐츠 로드: {}개 레벨", levels.size());
    }

    /** 스테이지 그룹: 초등(Lv1~6) e, 중등(Lv7~9) m, 고등(Lv10~12) h */
    static String groupOf(int lv) {
        return lv <= 6 ? "e" : lv <= 9 ? "m" : "h";
    }

    /** 레벨 목록 (Day 제목만, 문장·문법 내용 제외) */
    public List<WritingDto.LevelSummary> getLevelSummaries() {
        List<WritingDto.LevelSummary> result = new ArrayList<>();
        for (JsonNode level : levels) {
            int lv = level.get("lv").asInt();
            List<WritingDto.DaySummary> days = new ArrayList<>();
            JsonNode dayNodes = level.get("days");
            for (int i = 0; i < dayNodes.size(); i++) {
                JsonNode d = dayNodes.get(i);
                days.add(new WritingDto.DaySummary(i + 1, d.get("t").asText(), d.get("s").size(), d.has("q")));
            }
            result.add(new WritingDto.LevelSummary(
                    lv,
                    level.get("emoji").asText(),
                    level.get("color").asText(),
                    level.get("desc").asText(),
                    groupOf(lv),
                    days));
        }
        return result;
    }

    /** Day 상세 (원본 형식 그대로: t 제목, g 문법포인트 HTML, s 문장, q 퀴즈) */
    public JsonNode getDay(int lv, int day) {
        if (lv < 1 || lv > levels.size()) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "레벨을 찾을 수 없습니다");
        }
        JsonNode days = levels.get(lv - 1).get("days");
        if (day < 1 || day > days.size()) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Day를 찾을 수 없습니다");
        }
        return days.get(day - 1);
    }
}
