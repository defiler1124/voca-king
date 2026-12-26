package com.vocaking.point;

import com.vocaking.entity.User;
import com.vocaking.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;
import org.springframework.context.annotation.Import;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

@DataJpaTest(properties = "spring.jpa.properties.hibernate.dialect=org.hibernate.dialect.H2Dialect")
@Import(PointService.class)
class PointServiceTest {

    @Autowired PointService pointService;
    @Autowired UserRepository userRepository;
    @Autowired PointHistoryRepository historyRepository;

    User student;

    @BeforeEach
    void setUp() {
        student = userRepository.save(User.builder().username("kid").password("x").name("학생").role(User.Role.STUDENT).build());
    }

    @Test
    void 처음_조회하면_입학선물_100코인() {
        PointDto.WalletResponse w = pointService.getMyWallet("kid");
        assertEquals(100, w.coins());
        assertEquals(100, w.earned());
        // 두 번째 조회는 다시 지급하지 않음
        assertEquals(100, pointService.getMyWallet("kid").coins());
        List<PointDto.HistoryResponse> h = pointService.getHistory(student.getId());
        assertEquals(1, h.size());
        assertEquals("입학 선물", h.get(0).reason());
    }

    @Test
    void 관리자_지급은_코인과_누적을_늘리고_차감은_코인만_줄인다() {
        pointService.adjust(student.getId(), new PointDto.AdjustRequest(50, "발표 칭찬"), "admin");
        PointDto.WalletResponse after = pointService.adjust(student.getId(), new PointDto.AdjustRequest(-30, "잘못 지급 정정"), "admin");
        assertEquals(120, after.coins());   // 100 + 50 - 30
        assertEquals(150, after.earned());  // 100 + 50
        List<PointDto.HistoryResponse> h = pointService.getHistory(student.getId());
        assertEquals(3, h.size());
        assertEquals(-30, h.get(0).amount());
        assertEquals(120, h.get(0).balanceAfter());
        assertEquals("admin", h.get(0).createdBy());
    }

    @Test
    void 보유보다_많이_차감하거나_사유가_없으면_거부() {
        assertThrows(IllegalArgumentException.class,
                () -> pointService.adjust(student.getId(), new PointDto.AdjustRequest(-101, "과다 차감"), "admin"));
        assertThrows(IllegalArgumentException.class,
                () -> pointService.adjust(student.getId(), new PointDto.AdjustRequest(10, "  "), "admin"));
        assertThrows(IllegalArgumentException.class,
                () -> pointService.adjust(student.getId(), new PointDto.AdjustRequest(0, "영"), "admin"));
        assertEquals(100, pointService.getMyWallet("kid").coins());
    }

    @Test
    void 관리자_목록은_지갑을_만들지_않는다() {
        List<PointDto.UserWalletResponse> list = pointService.getAllUserWallets();
        assertEquals(1, list.size());
        assertFalse(list.get(0).started());
        assertEquals(0, historyRepository.count());
    }

    @Test
    void 회원_삭제용_정리() {
        pointService.adjust(student.getId(), new PointDto.AdjustRequest(5, "테스트"), "admin");
        pointService.deleteByUserId(student.getId());
        assertEquals(0, historyRepository.count());
        assertTrue(pointService.getAllUserWallets().stream().noneMatch(PointDto.UserWalletResponse::started));
    }
}
