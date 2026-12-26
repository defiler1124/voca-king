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
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;

@DataJpaTest(properties = "spring.jpa.properties.hibernate.dialect=org.hibernate.dialect.H2Dialect")
@Import({WritingAdminService.class, WritingProgressService.class, WritingContentService.class, PointService.class, JacksonAutoConfiguration.class})
class WritingAdminServiceTest {

    @Autowired WritingAdminService admin;
    @Autowired WritingProgressService progress;
    @Autowired PointService pointService;
    @Autowired UserRepository userRepository;

    User kid, kid2;

    @BeforeEach
    void setUp() {
        kid = userRepository.save(User.builder().username("kid").password("x").name("가학생").role(User.Role.STUDENT).build());
        kid2 = userRepository.save(User.builder().username("kid2").password("x").name("나학생").role(User.Role.STUDENT).build());
        userRepository.save(User.builder().username("boss").password("x").name("관리자").role(User.Role.ADMIN).build());
    }

    /** Lv1 Day d 를 끝까지 (쓰기 7/8, 오답 1개) */
    private void finishDay(String who, int lv, int d) {
        progress.passStage(who, lv, d, new WritingDto.StageRequest("spell", null, null, null, Map.of("I am", 1), null, null, null));
        progress.passStage(who, lv, d, new WritingDto.StageRequest("block", 8, 8, List.of(), null, null, null, null));
        progress.passStage(who, lv, d, new WritingDto.StageRequest("write", 7, 8,
                List.of(new WritingDto.WrongItem(5, "we are student", List.of("form"), "type", 0)), null, null, null, null));
    }

    @Test
    void 노출_그룹은_기본_전부이고_일괄_설정된다() {
        assertEquals(new WritingDto.Groups(true, true, true), admin.myGroups("kid"));
        admin.setGroups(new WritingDto.GroupsRequest(List.of(kid.getId(), kid2.getId()), true, false, false), "boss");
        assertEquals(new WritingDto.Groups(true, false, false), admin.myGroups("kid"));
        assertEquals(new WritingDto.Groups(true, false, false), admin.myGroups("kid2"));
        assertThrows(IllegalArgumentException.class,
                () -> admin.setGroups(new WritingDto.GroupsRequest(List.of(kid.getId()), false, false, false), "boss"));
        // 숨긴 그룹 콘텐츠는 학생만 막힘
        admin.checkVisible("kid", 6);
        assertThrows(ResponseStatusException.class, () -> admin.checkVisible("kid", 7));
        admin.checkVisible("boss", 12);
    }

    @Test
    void 학생_목록은_진도를_요약한다() {
        finishDay("kid", 1, 1);
        progress.markSaid("kid2", 1, 1, 0);
        List<WritingDto.AdminStudent> list = admin.listStudents();
        assertEquals(2, list.size());                     // 관리자는 빠짐
        WritingDto.AdminStudent a = list.get(0);
        assertEquals("가학생", a.name());
        assertEquals(1, a.doneDays());
        assertEquals(2, a.stars());                       // 7/8 = 88% → ★2
        assertEquals(88, a.firstAcc());
        assertEquals(1, a.topLevel());
        assertNotNull(list.get(1).lastStudiedAt());       // 따라 말하기만 해도 최근 학습일
        assertEquals(0, list.get(1).doneDays());
    }

    @Test
    void 선생님_한마디는_리포트에_나오고_빈칸이면_지운다() {
        admin.saveComment(kid.getId(), 1, "  잘하고 있어요!  ", "boss");
        assertEquals("잘하고 있어요!", progress.getReport("kid", 1).comment());
        assertEquals("잘하고 있어요!", admin.report(kid.getId(), 1).comment());
        admin.saveComment(kid.getId(), 1, "", "boss");
        assertEquals("", progress.getReport("kid", 1).comment());
        assertThrows(IllegalArgumentException.class, () -> admin.saveComment(kid.getId(), 1, "가".repeat(1001), "boss"));
    }

    @Test
    void 진도_초기화는_범위만_지우고_코인은_남긴다() {
        finishDay("kid", 1, 1);
        finishDay("kid", 1, 2);
        progress.markSaid("kid", 1, 2, 0);
        finishDay("kid", 2, 1);
        int coins = pointService.getOrCreateWallet(kid).getCoins();

        WritingDto.ResetResponse r = admin.reset(kid.getId(), new WritingDto.ResetRequest("DAY", 1, 2));
        assertEquals(1, r.days());
        assertEquals(1, r.said());
        assertEquals(1, r.wrongs());
        assertEquals(List.of("1-1", "2-1"), progress.getMyProgress("kid").stream().map(p -> p.lv() + "-" + p.day()).toList());

        admin.reset(kid.getId(), new WritingDto.ResetRequest("LEVEL", 1, null));
        assertEquals(List.of("2-1"), progress.getMyProgress("kid").stream().map(p -> p.lv() + "-" + p.day()).toList());
        assertTrue(progress.getReport("kid", 1).wrongs().isEmpty());
        assertTrue(progress.getReport("kid", 1).spell().isEmpty());

        admin.reset(kid.getId(), new WritingDto.ResetRequest("ALL", null, null));
        assertTrue(progress.getMyProgress("kid").isEmpty());
        assertEquals(coins, pointService.getOrCreateWallet(kid).getCoins());
        assertThrows(IllegalArgumentException.class, () -> admin.reset(kid.getId(), new WritingDto.ResetRequest("LEVEL", null, null)));
        assertThrows(IllegalArgumentException.class, () -> admin.reset(kid.getId(), new WritingDto.ResetRequest("x", 1, 1)));
    }

    @Test
    void 오답_분석은_유형과_자주_틀린_문장을_센다() {
        finishDay("kid", 1, 1);
        finishDay("kid2", 1, 1);
        WritingDto.ErrorAnalysis all = admin.errors(null);
        assertEquals(2, all.totalWrongs());
        assertEquals(2, all.students());
        assertEquals("form", all.types().get(0).type());
        assertEquals(2, all.types().get(0).count());
        WritingDto.ErrorSentence s = all.sentences().get(0);
        assertEquals("We are students.", s.en());
        assertEquals(2, s.count());
        assertEquals(2, s.students());
        assertEquals(1, admin.errors(kid.getId()).totalWrongs());
    }

    @Test
    void 회원_삭제시_노출설정과_한마디도_정리() {
        admin.setGroups(new WritingDto.GroupsRequest(List.of(kid.getId()), true, false, false), "boss");
        admin.saveComment(kid.getId(), 1, "좋아요", "boss");
        progress.deleteByUserId(kid.getId());
        assertEquals(new WritingDto.Groups(true, true, true), admin.groupsOf(kid.getId()));
        assertEquals("", admin.report(kid.getId(), 1).comment());
    }
}
