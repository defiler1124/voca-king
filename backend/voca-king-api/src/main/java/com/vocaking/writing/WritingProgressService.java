package com.vocaking.writing;

import com.vocaking.entity.User;
import com.vocaking.point.PointDto;
import com.vocaking.point.PointHistory;
import com.vocaking.point.PointService;
import com.vocaking.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.*;

/**
 * 라이팅 진도 서비스 (Day 진도, 따라 말하기 완료 문장)
 */
@Service
@RequiredArgsConstructor
@Transactional
public class WritingProgressService {

    /** 따라 말하기: 문장마다 처음 한 번 */
    static final int SAY_COIN = 1;

    private final WritingDayProgressRepository progressRepository;
    private final WritingSaidRepository saidRepository;
    private final WritingContentService contentService;
    private final UserRepository userRepository;
    private final PointService pointService;

    /** 내 진도 전체 (기록이 있는 Day만) */
    @Transactional(readOnly = true)
    public List<WritingDto.DayProgress> getMyProgress(String username) {
        User user = findUser(username);
        Map<String, WritingDayProgress> days = new HashMap<>();
        for (WritingDayProgress p : progressRepository.findByUserId(user.getId())) {
            days.put(key(p.getLevelNo(), p.getDayNo()), p);
        }
        Map<String, List<Integer>> said = new TreeMap<>();
        for (WritingSaid s : saidRepository.findByUserId(user.getId())) {
            said.computeIfAbsent(key(s.getLevelNo(), s.getDayNo()), k -> new ArrayList<>()).add(s.getSentenceIdx());
        }
        Set<String> keys = new TreeSet<>(days.keySet());
        keys.addAll(said.keySet());

        List<WritingDto.DayProgress> result = new ArrayList<>();
        for (String k : keys) {
            String[] parts = k.split("-");
            int lv = Integer.parseInt(parts[0]), day = Integer.parseInt(parts[1]);
            WritingDayProgress p = days.get(k);
            List<Integer> s = said.getOrDefault(k, List.of()).stream().sorted().toList();
            result.add(new WritingDto.DayProgress(lv, day,
                    p != null && p.getGrammarRead(), s,
                    p != null && p.getSpellPassed(), p != null && p.getBlockPassed(),
                    p != null && p.getDone(), p != null ? p.getStars() : 0));
        }
        return result;
    }

    /** STEP 1 문법포인트 학습 완료 */
    public void markGrammarRead(String username, int lv, int day) {
        contentService.getDay(lv, day);  // 없는 레벨·Day면 404
        User user = findUser(username);
        WritingDayProgress p = getOrCreate(user, lv, day);
        p.setGrammarRead(true);
    }

    /** STEP 2 문장 따라 말하기 완료 (문장마다 처음 한 번만 1코인) */
    public WritingDto.SaidResponse markSaid(String username, int lv, int day, int idx) {
        int count = contentService.getDay(lv, day).get("s").size();
        if (idx < 0 || idx >= count) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "문장을 찾을 수 없습니다");
        }
        User user = findUser(username);
        int coinAwarded = 0;
        PointDto.WalletResponse wallet;
        if (!saidRepository.existsByUserIdAndLevelNoAndDayNoAndSentenceIdx(user.getId(), lv, day, idx)) {
            saidRepository.save(WritingSaid.builder().user(user).levelNo(lv).dayNo(day).sentenceIdx(idx).build());
            wallet = pointService.award(user, SAY_COIN, PointHistory.Source.WRITING,
                    "따라 말하기 Lv" + lv + " Day " + day + " 문장 " + (idx + 1));
            coinAwarded = SAY_COIN;
        } else {
            var w = pointService.getOrCreateWallet(user);
            wallet = new PointDto.WalletResponse(w.getCoins(), w.getEarned());
        }
        int saidCount = (int) saidRepository.countByUserIdAndLevelNoAndDayNo(user.getId(), lv, day);
        return new WritingDto.SaidResponse(saidCount, coinAwarded, wallet.coins(), wallet.earned());
    }

    /** 회원 삭제 시 라이팅 진도 삭제 */
    public void deleteByUserId(Long userId) {
        saidRepository.deleteByUserId(userId);
        progressRepository.deleteByUserId(userId);
    }

    private WritingDayProgress getOrCreate(User user, int lv, int day) {
        return progressRepository.findByUserIdAndLevelNoAndDayNo(user.getId(), lv, day)
                .orElseGet(() -> progressRepository.save(
                        WritingDayProgress.builder().user(user).levelNo(lv).dayNo(day).build()));
    }

    private User findUser(String username) {
        return userRepository.findByUsername(username)
                .orElseThrow(() -> new IllegalArgumentException("사용자를 찾을 수 없습니다"));
    }

    private static String key(int lv, int day) {
        return String.format("%02d-%02d", lv, day);
    }
}
