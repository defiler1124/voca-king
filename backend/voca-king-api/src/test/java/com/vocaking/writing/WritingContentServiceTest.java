package com.vocaking.writing;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

class WritingContentServiceTest {

    private WritingContentService service;

    @BeforeEach
    void setUp() throws Exception {
        service = new WritingContentService(new ObjectMapper());
        service.load();
    }

    @Test
    void 원본과_같은_건수를_읽는다() {
        List<WritingDto.LevelSummary> levels = service.getLevelSummaries();
        assertEquals(12, levels.size());
        assertEquals(224, levels.stream().mapToInt(l -> l.days().size()).sum());
        assertEquals(1792, levels.stream().flatMap(l -> l.days().stream()).mapToInt(WritingDto.DaySummary::sentenceCount).sum());
    }

    @Test
    void 스테이지_그룹을_나눈다() {
        List<WritingDto.LevelSummary> levels = service.getLevelSummaries();
        assertEquals(6, levels.stream().filter(l -> l.group().equals("e")).count());
        assertEquals(3, levels.stream().filter(l -> l.group().equals("m")).count());
        assertEquals(3, levels.stream().filter(l -> l.group().equals("h")).count());
    }

    @Test
    void Day_상세는_원본_형식이다() {
        JsonNode day = service.getDay(1, 1);
        assertEquals("be동사 am / is / are", day.get("t").asText());
        assertEquals(8, day.get("s").size());
        assertTrue(day.get("g").asText().contains("Grammar Point"));
        assertEquals(10, service.getDay(9, 1).get("q").size());
    }

    @Test
    void 없는_레벨이나_Day는_404() {
        assertThrows(ResponseStatusException.class, () -> service.getDay(13, 1));
        assertThrows(ResponseStatusException.class, () -> service.getDay(1, 9));
        assertThrows(ResponseStatusException.class, () -> service.getDay(0, 1));
    }
}
