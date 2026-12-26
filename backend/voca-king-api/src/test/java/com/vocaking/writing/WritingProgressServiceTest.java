package com.vocaking.writing;

import com.vocaking.entity.User;
import com.vocaking.point.PointService;
import com.vocaking.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.jackson.autoconfigure.JacksonAutoConfiguration;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;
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
        return new WritingDto.StageRequest(s, first, total, wrongs, null, null, null, null);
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
        service.passStage("kid", 9, 1, new WritingDto.StageRequest("spell", null, null, null, null, 2, null, null));
        service.passStage("kid", 1, 1, new WritingDto.StageRequest("spell", null, null, null, java.util.Map.of("I am", 1), null, null, null));
        service.passStage("kid", 1, 1, stage("block", null, null,
                List.of(new WritingDto.WrongItem(0, "am I Tim.", List.of("order"), "tile", 0),
                        new WritingDto.WrongItem(99, "x", List.of("word"), "tile", 0))));  // 없는 문장은 무시
        assertEquals(1, logs.count());
        assertEquals(2, misses.count());
        service.deleteByUserId(student.getId());
        assertEquals(0, logs.count());
        assertEquals(0, misses.count());
    }

    private WritingDto.StageRequest coins(String s, Integer first, Integer total, int correct, int combos) {
        return new WritingDto.StageRequest(s, first, total, null, null, null, correct, combos);
    }

    @Test
    void 정답과_콤보만큼_코인을_준다() {
        WritingDto.StageResponse r = service.passStage("kid", 1, 1, coins("spell", null, null, 10, 2));
        assertEquals(10 + 2 * 5, r.coinAwarded());
        assertEquals(100 + 20, r.coins());   // 입학 선물 100
        assertEquals(120, r.earned());
    }

    @Test
    void 보낸_코인은_가능한_최대치로_제한한다() {
        // 정답 최대 = 문항 수 × 3, 콤보 최대 = 정답 / 5 올림
        WritingDto.StageResponse r = service.passStage("kid", 1, 1, coins("spell", null, null, 100000, 100000));
        assertTrue(r.coinAwarded() < 1000, "과도한 코인 요청은 상한으로 잘림: " + r.coinAwarded());
        WritingDto.StageResponse block = service.passStage("kid", 1, 1, coins("block", null, null, 999, 999));
        assertEquals(8 * 3 + 5 * 5, block.coinAwarded());  // 문장 8개 × 3 = 24, 콤보 최대 ceil(24/5)=5
    }

    @Test
    void 새_별_1개당_10코인() {
        service.passStage("kid", 1, 1, coins("spell", null, null, 0, 0));
        service.passStage("kid", 1, 1, coins("block", null, null, 0, 0));
        assertEquals(20, service.passStage("kid", 1, 1, coins("write", 7, 8, 0, 0)).coinAwarded());  // ★2 → 20
        assertEquals(10, service.passStage("kid", 1, 1, coins("write", 8, 8, 0, 0)).coinAwarded());  // ★2→★3 새 별 1 → 10
        assertEquals(0, service.passStage("kid", 1, 1, coins("write", 8, 8, 0, 0)).coinAwarded());   // 이미 ★3
    }

    @Test
    void 리포트는_오답_실수_최고정답률_틀린문장을_모은다() {
        service.passStage("kid", 1, 1, new WritingDto.StageRequest("spell", null, null, null, java.util.Map.of("I am", 2), null, null, null));
        service.passStage("kid", 1, 1, new WritingDto.StageRequest("block", 7, 8,
                List.of(new WritingDto.WrongItem(5, "students are we", List.of("order"), "tile", 0)), null, null, null, null));
        service.passStage("kid", 1, 1, new WritingDto.StageRequest("write", 7, 8,
                List.of(new WritingDto.WrongItem(5, "we are students", List.of("case", "punct"), "type", 0)), null, null, null, null));
        WritingDto.ReportData r = service.getReport("kid", 1);
        assertEquals(2, r.wrongs().size());
        assertEquals(List.of("case", "punct"), r.wrongs().get(1).t());
        assertEquals(2, r.spell().get("I am"));
        assertEquals(88, r.best().get(1));                 // 7/8 → 88%
        assertEquals("We are students.", r.sentences().get("1-5").get("en").asString());
        assertTrue(r.review().isEmpty());
    }

    @Test
    void 복습_미션은_횟수와_코인을_저장한다() {
        var req = new WritingDto.ReviewRequest(
                List.of(new WritingDto.ReviewItem(1, 5, false), new WritingDto.ReviewItem(1, 2, true),
                        new WritingDto.ReviewItem(1, 99, true)),  // 없는 문장은 무시
                List.of(new WritingDto.ReviewWrong(1, 5, "we are student", List.of("form"), 0),
                        new WritingDto.ReviewWrong(2, 0, "x", List.of(), 0)),  // 문제로 안 나온 문장은 무시
                999, 999);
        WritingDto.ReviewResponse res = service.saveReview("kid", 1, req);
        assertEquals(2 * 3 + 2 * 5, res.coinAwarded());  // 문장 2개 × 3 = 정답 상한 6, 콤보 ≤ ceil(6/5)=2
        WritingDto.ReportData r = service.getReport("kid", 1);
        assertEquals(1, r.review().get("1-5").tries());
        assertEquals(0, r.review().get("1-5").ok());
        assertEquals(1, r.review().get("1-2").ok());
        assertEquals(1, r.wrongs().size());
        assertEquals("rev", r.wrongs().get(0).k());
        assertThrows(IllegalArgumentException.class,
                () -> service.saveReview("kid", 1, new WritingDto.ReviewRequest(List.of(), null, 0, 0)));
    }
}
