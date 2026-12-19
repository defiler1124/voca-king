package com.vocaking.writing;

import com.vocaking.entity.User;
import com.vocaking.point.PointService;
import com.vocaking.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.autoconfigure.jackson.JacksonAutoConfiguration;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.context.annotation.Import;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

@DataJpaTest(properties = "spring.jpa.properties.hibernate.dialect=org.hibernate.dialect.H2Dialect")
@Import({WritingProgressService.class, WritingContentService.class, PointService.class, JacksonAutoConfiguration.class})
class WritingProgressServiceTest {

    @Autowired WritingProgressService service;
    @Autowired PointService pointService;
    @Autowired UserRepository userRepository;

    User student;

    @BeforeEach
    void setUp() {
        student = userRepository.save(User.builder().username("kid").password("x").name("학생").role(User.Role.STUDENT).build());
    }

    @Test
    void 처음엔_진도가_없다() {
        assertTrue(service.getMyProgress("kid").isEmpty());
    }

    @Test
    void 문법_학습_완료를_저장한다() {
        service.markGrammarRead("kid", 1, 2);
        service.markGrammarRead("kid", 1, 2);  // 두 번 눌러도 1행
        List<WritingDto.DayProgress> p = service.getMyProgress("kid");
        assertEquals(1, p.size());
        assertEquals(1, p.get(0).lv());
        assertEquals(2, p.get(0).day());
        assertTrue(p.get(0).grammarRead());
        assertFalse(p.get(0).done());
    }

    @Test
    void 따라_말하기는_문장마다_처음_한번만_1코인() {
        WritingDto.SaidResponse r1 = service.markSaid("kid", 1, 1, 0);
        assertEquals(1, r1.coinAwarded());
        assertEquals(101, r1.coins());       // 입학 선물 100 + 1
        assertEquals(101, r1.earned());
        WritingDto.SaidResponse again = service.markSaid("kid", 1, 1, 0);
        assertEquals(0, again.coinAwarded());
        assertEquals(101, again.coins());
        WritingDto.SaidResponse r2 = service.markSaid("kid", 1, 1, 5);
        assertEquals(2, r2.saidCount());
        assertEquals(102, r2.coins());
        WritingDto.DayProgress p = service.getMyProgress("kid").get(0);
        assertEquals(List.of(0, 5), p.said());
        assertFalse(p.grammarRead());
    }

    @Test
    void 없는_문장이나_Day는_거부() {
        assertThrows(ResponseStatusException.class, () -> service.markSaid("kid", 1, 1, 8));
        assertThrows(ResponseStatusException.class, () -> service.markSaid("kid", 1, 99, 0));
        assertThrows(ResponseStatusException.class, () -> service.markGrammarRead("kid", 13, 1));
    }

    @Test
    void 회원_삭제용_정리() {
        service.markGrammarRead("kid", 1, 1);
        service.markSaid("kid", 1, 1, 0);
        service.deleteByUserId(student.getId());
        assertTrue(service.getMyProgress("kid").isEmpty());
    }

    private WritingDto.StageRequest stage(String s, Integer first, Integer total, List<WritingDto.WrongItem> wrongs) {
        return new WritingDto.StageRequest(s, first, total, wrongs, null, null);
    }

    @Test
    void 셀프테스트는_순서대로_통과해야_한다() {
        assertThrows(IllegalArgumentException.class, () -> service.passStage("kid", 1, 1, stage("block", null, null, null)));
        assertThrows(IllegalArgumentException.class, () -> service.passStage("kid", 1, 1, stage("write", 8, 8, null)));
        service.passStage("kid", 1, 1, stage("spell", null, null, null));
        service.passStage("kid", 1, 1, stage("block", null, null, null));
        WritingDto.StageResponse r = service.passStage("kid", 1, 1, stage("write", 8, 8, null));
        assertTrue(r.progress().done());
        assertEquals(3, r.stars());
        assertEquals(0, r.prevStars());
        assertEquals(8, r.progress().firstCorrect());
        assertNotNull(r.progress().doneAt());
    }

    @Test
    void 별은_첫시도_정답률로_정하고_최고기록을_유지한다() {
        service.passStage("kid", 1, 1, stage("spell", null, null, null));
        service.passStage("kid", 1, 1, stage("block", null, null, null));
        assertEquals(1, service.passStage("kid", 1, 1, stage("write", 6, 8, null)).stars());  // 75% → ★1
        WritingDto.StageResponse two = service.passStage("kid", 1, 1, stage("write", 7, 8, null)); // 87.5% → ★2
        assertEquals(2, two.stars());
        assertEquals(1, two.prevStars());
        WritingDto.StageResponse worse = service.passStage("kid", 1, 1, stage("write", 1, 8, null));
        assertEquals(1, worse.stars());
        assertEquals(2, worse.progress().stars(), "최고 별 유지");
    }

    @Test
    void 오답과_스펠링_퀴즈_실수를_저장한다(@Autowired WritingWrongLogRepository logs, @Autowired WritingMissRepository misses) {
        service.passStage("kid", 9, 1, new WritingDto.StageRequest("spell", null, null, null, null, 2));
        service.passStage("kid", 1, 1, new WritingDto.StageRequest("spell", null, null, null, java.util.Map.of("I am", 1), null));
        service.passStage("kid", 1, 1, stage("block", null, null,
                List.of(new WritingDto.WrongItem(0, "am I Tim.", List.of("order"), "tile", 0),
                        new WritingDto.WrongItem(99, "x", List.of("word"), "tile", 0))));  // 없는 문장은 무시
        assertEquals(1, logs.count());
        assertEquals(2, misses.count());
        service.deleteByUserId(student.getId());
        assertEquals(0, logs.count());
        assertEquals(0, misses.count());
    }
}
