package com.vocaking.writing;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.vocaking.entity.User;
import com.vocaking.point.PointDto;
import com.vocaking.point.PointHistory;
import com.vocaking.point.PointService;
import com.vocaking.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;

/**
 * 라이팅킹 아바타 꾸미기 (원본 gkAvatar · avPick · avBuy)
 * - 무료(0코인) 아이템은 처음부터 보유, 나머지는 코인으로 사면 바로 착용
 * - 가격·보유 여부는 서버가 확인, 코인 차감과 보유 기록은 한 트랜잭션
 */
@Service
@RequiredArgsConstructor
@Transactional
public class WritingAvatarService {

    private final AvatarCatalog catalog;
    private final WritingAvatarRepository avatarRepository;
    private final WritingAvatarItemRepository itemRepository;
    private final PointService pointService;
    private final UserRepository userRepository;
    private final ObjectMapper mapper;

    public WritingDto.AvatarState getState(String username) {
        User user = findUser(username);
        var w = pointService.getOrCreateWallet(user);
        return state(user, readLook(user), w.getCoins(), w.getEarned());
    }

    /** 보유한 아이템(또는 무료 아이템)으로 바꾸기 */
    public WritingDto.AvatarState equip(String username, WritingDto.AvatarRequest req) {
        User user = findUser(username);
        AvatarCatalog.Item item = findItem(req);
        if (item.price() > 0 && !itemRepository.existsByUserIdAndCategoryAndItemId(user.getId(), item.category(), item.id())) {
            throw new IllegalArgumentException("아직 갖고 있지 않은 아이템이에요");
        }
        Map<String, String> look = readLook(user);
        look.put(item.category(), item.id());
        saveLook(user, look);
        var w = pointService.getOrCreateWallet(user);
        return state(user, look, w.getCoins(), w.getEarned());
    }

    /** 코인으로 사고 바로 착용 */
    public WritingDto.AvatarState buy(String username, WritingDto.AvatarRequest req) {
        User user = findUser(username);
        AvatarCatalog.Item item = findItem(req);
        if (item.price() <= 0) throw new IllegalArgumentException("무료 아이템은 살 필요가 없어요");
        if (itemRepository.existsByUserIdAndCategoryAndItemId(user.getId(), item.category(), item.id())) {
            throw new IllegalArgumentException("이미 갖고 있는 아이템이에요");
        }
        PointDto.WalletResponse wallet = pointService.spend(user, item.price(), PointHistory.Source.SHOP,
                "아바타 구매 · " + catalog.label(item.category()) + " · " + item.name());
        itemRepository.save(WritingAvatarItem.builder()
                .user(user).category(item.category()).itemId(item.id()).price(item.price()).build());
        Map<String, String> look = readLook(user);
        look.put(item.category(), item.id());
        saveLook(user, look);
        return state(user, look, wallet.coins(), wallet.earned());
    }

    /** 회원 삭제 시 */
    public void deleteByUserId(Long userId) {
        itemRepository.deleteByUserId(userId);
        avatarRepository.deleteByUserId(userId);
    }

    private WritingDto.AvatarState state(User user, Map<String, String> look, int coins, int earned) {
        List<String> owned = itemRepository.findByUserId(user.getId()).stream()
                .map(i -> i.getCategory() + ":" + i.getItemId()).sorted().toList();
        return new WritingDto.AvatarState(look, owned, coins, earned);
    }

    private AvatarCatalog.Item findItem(WritingDto.AvatarRequest req) {
        if (req == null) throw new IllegalArgumentException("아이템을 골라 주세요");
        return catalog.find(req.category(), req.itemId())
                .orElseThrow(() -> new IllegalArgumentException("없는 아이템이에요"));
    }

    /** 착용 정보: 기본값 위에 저장된 값 (목록에 없는 값은 버림) */
    private Map<String, String> readLook(User user) {
        Map<String, String> look = new LinkedHashMap<>(catalog.defaults());
        avatarRepository.findByUserId(user.getId()).ifPresent(a -> {
            try {
                Map<String, String> saved = mapper.readValue(a.getLook(), new TypeReference<Map<String, String>>() {});
                saved.forEach((c, id) -> { if (catalog.find(c, id).isPresent()) look.put(c, id); });
            } catch (JsonProcessingException ignored) {
                // 깨진 값이면 기본값
            }
        });
        return look;
    }

    private void saveLook(User user, Map<String, String> look) {
        String json;
        try {
            json = mapper.writeValueAsString(look);
        } catch (JsonProcessingException e) {
            throw new IllegalStateException(e);
        }
        WritingAvatar a = avatarRepository.findByUserId(user.getId())
                .orElseGet(() -> WritingAvatar.builder().user(user).build());
        a.setLook(json);
        avatarRepository.save(a);
    }

    private User findUser(String username) {
        return userRepository.findByUsername(username)
                .orElseThrow(() -> new IllegalArgumentException("사용자를 찾을 수 없습니다"));
    }
}
