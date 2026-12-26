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

import static org.junit.jupiter.api.Assertions.*;

@DataJpaTest(properties = "spring.jpa.properties.hibernate.dialect=org.hibernate.dialect.H2Dialect")
@Import({WritingAvatarService.class, AvatarCatalog.class, PointService.class, WritingProgressService.class,
        WritingContentService.class, JacksonAutoConfiguration.class})
class WritingAvatarServiceTest {

    @Autowired WritingAvatarService service;
    @Autowired WritingProgressService progressService;
    @Autowired AvatarCatalog catalog;
    @Autowired UserRepository userRepository;
    @Autowired WritingAvatarItemRepository itemRepository;

    User student;

    @BeforeEach
    void setUp() {
        student = userRepository.save(User.builder().username("kid").password("x").name("학생").role(User.Role.STUDENT).build());
    }

    private WritingDto.AvatarRequest item(String c, String id) { return new WritingDto.AvatarRequest(c, id); }

    @Test
    void 원본_아이템_목록을_읽는다() {
        assertEquals(91, catalog.itemCount());
        assertEquals(9, catalog.categories().size());
        assertEquals(900, catalog.find("hat", "crown").orElseThrow().price());
    }

    @Test
    void 처음엔_알과_기본_벽지() {
        WritingDto.AvatarState s = service.getState("kid");
        assertEquals("egg", s.look().get("pet"));
        assertEquals("sky", s.look().get("bg"));
        assertTrue(s.owned().isEmpty());
        assertEquals(100, s.coins());
    }

    @Test
    void 사면_코인이_줄고_바로_착용() {
        WritingDto.AvatarState s = service.buy("kid", item("pet", "puppy"));  // 100코인
        assertEquals(0, s.coins());
        assertEquals(100, s.earned());   // 누적은 그대로
        assertEquals("puppy", s.look().get("pet"));
        assertEquals(java.util.List.of("pet:puppy"), s.owned());
    }

    @Test
    void 코인이_부족하면_못산다() {
        assertThrows(IllegalArgumentException.class, () -> service.buy("kid", item("hat", "crown")));  // 900
        assertEquals(100, service.getState("kid").coins());
        assertTrue(service.getState("kid").owned().isEmpty());
    }

    @Test
    void 이미_산_아이템과_무료_아이템은_다시_못산다() {
        service.buy("kid", item("hat", "ribbon"));  // 60
        assertThrows(IllegalArgumentException.class, () -> service.buy("kid", item("hat", "ribbon")));
        assertThrows(IllegalArgumentException.class, () -> service.buy("kid", item("bg", "mint")));  // 무료
        assertEquals(40, service.getState("kid").coins());
    }

    @Test
    void 없는_아이템은_거부() {
        assertThrows(IllegalArgumentException.class, () -> service.buy("kid", item("pet", "dragon")));
        assertThrows(IllegalArgumentException.class, () -> service.equip("kid", item("weapon", "sword")));
    }

    @Test
    void 착용은_보유하거나_무료인_아이템만() {
        assertThrows(IllegalArgumentException.class, () -> service.equip("kid", item("pet", "puppy")));
        assertEquals("mint", service.equip("kid", item("bg", "mint")).look().get("bg"));
        service.buy("kid", item("hat", "ribbon"));
        service.equip("kid", item("hat", "none"));
        assertEquals("ribbon", service.equip("kid", item("hat", "ribbon")).look().get("hat"));
        assertEquals("mint", service.getState("kid").look().get("bg"));  // 다른 칸은 유지
    }

    @Test
    void 회원_삭제_시_아바타도_삭제() {
        service.buy("kid", item("hat", "ribbon"));
        progressService.deleteByUserId(student.getId());
        assertTrue(itemRepository.findByUserId(student.getId()).isEmpty());
    }
}
