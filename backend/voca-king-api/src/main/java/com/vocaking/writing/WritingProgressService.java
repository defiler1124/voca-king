package com.vocaking.writing;

import com.vocaking.entity.User;
import com.vocaking.point.PointDto;
import com.vocaking.point.PointHistory;
import com.vocaking.point.PointService;
import com.vocaking.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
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
    /** 오답 기록 보관 한도 (학생 × 레벨) */
    static final int MAX_WRONG_LOGS = 1500;
    /** 셀프테스트 보상 (원본 규칙): 정답 1코인, 5콤보마다 +5, Day 완료 새 별 1개당 10 */
    static final int ANSWER_COIN = 1, COMBO_N = 5, COMBO_COIN = 5, STAR_COIN = 10;
    /** 한 문항을 한 단계에서 맞힐 수 있는 최대 횟수 (첫 라운드·바로 재도전·복수전) */
    static final int MAX_CORRECT_PER_ITEM = 3;

    private final WritingDayProgressRepository progressRepository;
    private final WritingSaidRepository saidRepository;
    private final WritingWrongLogRepository wrongLogRepository;
    private final WritingMissRepository missRepository;
    private final WritingAvatarRepository avatarRepository;
    private final WritingAvatarItemRepository avatarItemRepository;
    private final WritingReviewRepository reviewRepository;
    private final WritingUserGroupsRepository groupsRepository;
    private final WritingReportCommentRepository commentRepository;
    /** 복습 미션 한 번에 나오는 최대 문장 수 (원본: 많이 틀린 문장 10개) */
    static final int MAX_REVIEW_ITEMS = 10;
    private final WritingContentService contentService;
    private final UserRepository userRepository;
    private final PointService pointService;

    /** 내 진도 전체 (기록이 있는 Day만) */
    @Transactional(readOnly = true)
    public List<WritingDto.DayProgress> getMyProgress(String username) {
        return progressOf(findUser(username));
    }

    /** 한 학생의 진도 전체 (관리자 학생 상세에서도 사용) */
    @Transactional(readOnly = true)
    public List<WritingDto.DayProgress> progressOf(User user) {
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
            result.add(toDto(lv, day, p, s));
        }
        return result;
    }

    /**
     * STEP 3 셀프테스트 단계 통과 (①→②→③ 순서 확인)
     * ③ 쓰기 집중 통과 = Day 완료, 별: 첫 시도 100% ★3 · 85% 이상 ★2 · 그 외 ★1 (최고 기록 유지, 원본 gkGrantPass)
     */
    public WritingDto.StageResponse passStage(String username, int lv, int day, WritingDto.StageRequest req) {
        int sentenceCount = contentService.getDay(lv, day).get("s").size();  // 없는 레벨·Day면 404
        User user = findUser(username);
        WritingDayProgress p = getOrCreate(user, lv, day);
        String stage = req.stage() == null ? "" : req.stage();
        int prevStars = p.getStars();
        int stars = prevStars;

        switch (stage) {
            case "spell" -> {
                p.setSpellPassed(true);
                if (req.spellMiss() != null) {
                    req.spellMiss().forEach((chunk, count) -> addMiss(user, lv, "SPELL", chunk, count));
                }
                if (req.quizMiss() != null && req.quizMiss() > 0) {
                    addMiss(user, lv, "QUIZ", String.valueOf(day), req.quizMiss());
                }
            }
            case "block" -> {
                if (!p.getSpellPassed()) throw new IllegalArgumentException("① 단계를 먼저 통과해야 해요");
                p.setBlockPassed(true);
            }
            case "write" -> {
                if (!p.getBlockPassed()) throw new IllegalArgumentException("② 블록 게임을 먼저 통과해야 해요");
                int total = req.total() != null && req.total() > 0 ? req.total() : sentenceCount;
                int first = Math.max(0, Math.min(total, req.firstCorrect() == null ? 0 : req.firstCorrect()));
                double ratio = (double) first / total;
                stars = ratio == 1 ? 3 : ratio >= 0.85 ? 2 : 1;
                int rate = (int) Math.round(ratio * 100);
                LocalDateTime now = LocalDateTime.now();
                p.setDone(true);
                p.setStars(Math.max(prevStars, stars));
                p.setFirstCorrect(first);
                p.setTotal(total);
                p.setBest(Math.max(p.getBest() == null ? 0 : p.getBest(), rate));
                if (p.getFirstEver() == null) p.setFirstEver(rate);
                p.setPlays((p.getPlays() == null ? 0 : p.getPlays()) + 1);
                if (p.getDoneAt() == null) p.setDoneAt(now);
                p.setLastDoneAt(now);
            }
            default -> throw new IllegalArgumentException("알 수 없는 단계입니다");
        }

        if (req.wrongs() != null && !req.wrongs().isEmpty()) {
            saveWrongs(user, lv, day, sentenceCount, req.wrongs());
        }

        // 코인: 브라우저가 보낸 정답·콤보 수는 이 단계에서 가능한 최대치로 제한 (부정 방지)
        int items = "spell".equals(stage) ? spellItemCount(lv, day) : sentenceCount;
        int correct = Math.max(0, Math.min(req.correct() == null ? 0 : req.correct(), items * MAX_CORRECT_PER_ITEM));
        int combos = Math.max(0, Math.min(req.combos() == null ? 0 : req.combos(), (correct + COMBO_N - 1) / COMBO_N));
        int newStars = "write".equals(stage) ? Math.max(0, stars - prevStars) : 0;
        int coinAwarded = correct * ANSWER_COIN + combos * COMBO_COIN + newStars * STAR_COIN;
        PointDto.WalletResponse wallet;
        if (coinAwarded > 0) {
            String reason = String.format("셀프테스트 Lv%d Day %d %s · 정답 %d%s%s", lv, day, STAGE_NAMES.get(stage), correct,
                    combos > 0 ? " · 콤보 " + combos : "", newStars > 0 ? " · 새 별 " + newStars : "");
            wallet = pointService.award(user, coinAwarded, PointHistory.Source.WRITING, reason);
        } else {
            var w = pointService.getOrCreateWallet(user);
            wallet = new PointDto.WalletResponse(w.getCoins(), w.getEarned());
        }
        List<Integer> said = saidRepository.findByUserId(user.getId()).stream()
                .filter(s -> s.getLevelNo() == lv && s.getDayNo() == day)
                .map(WritingSaid::getSentenceIdx).sorted().toList();
        return new WritingDto.StageResponse(toDto(lv, day, p, said), stars, prevStars, coinAwarded, wallet.coins(), wallet.earned());
    }

    private static final Map<String, String> STAGE_NAMES = Map.of("spell", "①", "block", "② 블록", "write", "③ 쓰기");

    /** ① 단계 문항 수: 문법 퀴즈가 있으면 퀴즈 수, 없으면 스펠링 덩어리 수 */
    private int spellItemCount(int lv, int day) {
        var d = contentService.getDay(lv, day);
        if (d.has("q") && d.get("q").size() > 0) return d.get("q").size();
        int chunks = 0;
        for (var s : d.get("s")) chunks += s.has("sk") && s.get("sk").size() > 0 ? s.get("sk").size() : 1;
        return chunks;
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
        wrongLogRepository.deleteByUserId(userId);
        missRepository.deleteByUserId(userId);
        saidRepository.deleteByUserId(userId);
        progressRepository.deleteByUserId(userId);
        avatarItemRepository.deleteByUserId(userId);
        reviewRepository.deleteByUserId(userId);
        avatarRepository.deleteByUserId(userId);
        groupsRepository.deleteByUserId(userId);
        commentRepository.deleteByUserId(userId);
    }

    /** 레벨 리포트 원자료 (원본 reportData 의 입력) */
    @Transactional(readOnly = true)
    public WritingDto.ReportData getReport(String username, int lv) {
        return reportOf(findUser(username), lv);
    }

    /** 한 학생의 레벨 리포트 원자료 + 선생님 한마디 (관리자 학생 리포트에서도 사용) */
    @Transactional(readOnly = true)
    public WritingDto.ReportData reportOf(User user, int lv) {
        contentService.getDay(lv, 1);  // 없는 레벨이면 404
        List<WritingDto.ReportWrong> wrongs = new ArrayList<>();
        Map<String, com.fasterxml.jackson.databind.JsonNode> sentences = new LinkedHashMap<>();
        for (WritingWrongLog w : wrongLogRepository.findByUserIdAndLevelNoOrderByIdAsc(user.getId(), lv)) {
            List<String> types = w.getErrorTypes().isBlank() ? List.of() : List.of(w.getErrorTypes().split(","));
            wrongs.add(new WritingDto.ReportWrong(w.getDayNo(), w.getSentenceIdx(), w.getAnswer(), types, w.getMode(), w.getKind()));
            String k = w.getDayNo() + "-" + w.getSentenceIdx();
            if (!sentences.containsKey(k)) {
                var s = sentenceOf(lv, w.getDayNo(), w.getSentenceIdx());
                if (s != null) sentences.put(k, s);
            }
        }
        Map<String, Integer> spell = new LinkedHashMap<>();
        Map<Integer, Integer> quiz = new TreeMap<>();
        for (WritingMiss m : missRepository.findByUserIdAndLevelNo(user.getId(), lv)) {
            if ("SPELL".equals(m.getKind())) spell.put(m.getItemKey(), m.getMissCount());
            else if ("QUIZ".equals(m.getKind())) {
                try { quiz.merge(Integer.parseInt(m.getItemKey()), m.getMissCount(), Integer::sum); } catch (NumberFormatException ignored) { }
            }
        }
        Map<String, WritingDto.ReportReview> review = new LinkedHashMap<>();
        for (WritingReview r : reviewRepository.findByUserIdAndLevelNo(user.getId(), lv)) {
            review.put(r.getDayNo() + "-" + r.getSentenceIdx(), new WritingDto.ReportReview(r.getTries(), r.getOk()));
        }
        Map<Integer, Integer> best = new TreeMap<>();
        for (WritingDayProgress p : progressRepository.findByUserIdAndLevelNo(user.getId(), lv)) {
            if (p.getBest() != null) best.put(p.getDayNo(), p.getBest());
        }
        String comment = commentRepository.findByUserIdAndLevelNo(user.getId(), lv).map(WritingReportComment::getComment).orElse("");
        return new WritingDto.ReportData(lv, wrongs, spell, quiz, review, best, sentences, comment);
    }

    /**
     * 복습 미션 결과 저장 (원본 review 완료): 문장별 복습 횟수·한 번에 맞힘, 오답(kind rev), 정답·콤보 코인
     * 문장은 실제로 있는 것만, 코인은 문항 수 기준 상한
     */
    public WritingDto.ReviewResponse saveReview(String username, int lv, WritingDto.ReviewRequest req) {
        contentService.getDay(lv, 1);
        User user = findUser(username);
        List<WritingDto.ReviewItem> items = req.items() == null ? List.of() : req.items().stream()
                .filter(it -> sentenceOf(lv, it.d(), it.s()) != null).distinct().limit(MAX_REVIEW_ITEMS).toList();
        if (items.isEmpty()) throw new IllegalArgumentException("복습할 문장이 없어요");
        LocalDateTime now = LocalDateTime.now();
        for (WritingDto.ReviewItem it : items) {
            WritingReview r = reviewRepository.findByUserIdAndLevelNoAndDayNoAndSentenceIdx(user.getId(), lv, it.d(), it.s())
                    .orElseGet(() -> WritingReview.builder().user(user).levelNo(lv).dayNo(it.d()).sentenceIdx(it.s()).build());
            r.setTries(r.getTries() + 1);
            if (it.first()) r.setOk(r.getOk() + 1);
            r.setLastAt(now);
            reviewRepository.save(r);
        }
        Set<String> asked = new HashSet<>();
        items.forEach(it -> asked.add(it.d() + "-" + it.s()));
        if (req.wrongs() != null) {
            for (WritingDto.ReviewWrong w : req.wrongs()) {
                if (!asked.contains(w.d() + "-" + w.s())) continue;
                String answer = w.a() == null ? "" : w.a();
                String types = w.t() == null ? "" : String.join(",", w.t());
                wrongLogRepository.save(WritingWrongLog.builder()
                        .user(user).levelNo(lv).dayNo(w.d()).sentenceIdx(w.s())
                        .answer(answer.length() > 160 ? answer.substring(0, 160) : answer)
                        .errorTypes(types.length() > 120 ? types.substring(0, 120) : types)
                        .mode("type").roundNo(Math.max(0, w.r())).kind("rev").build());
            }
            trimWrongs(user, lv);
        }
        int correct = Math.max(0, Math.min(req.correct() == null ? 0 : req.correct(), items.size() * MAX_CORRECT_PER_ITEM));
        int combos = Math.max(0, Math.min(req.combos() == null ? 0 : req.combos(), (correct + COMBO_N - 1) / COMBO_N));
        int coin = correct * ANSWER_COIN + combos * COMBO_COIN;
        PointDto.WalletResponse wallet;
        if (coin > 0) {
            wallet = pointService.award(user, coin, PointHistory.Source.WRITING,
                    String.format("복습 미션 Lv%d · 정답 %d%s", lv, correct, combos > 0 ? " · 콤보 " + combos : ""));
        } else {
            var w = pointService.getOrCreateWallet(user);
            wallet = new PointDto.WalletResponse(w.getCoins(), w.getEarned());
        }
        return new WritingDto.ReviewResponse(coin, wallet.coins(), wallet.earned());
    }

    /** 문장 원본 (없으면 null) */
    private com.fasterxml.jackson.databind.JsonNode sentenceOf(int lv, int day, int idx) {
        try {
            var s = contentService.getDay(lv, day).get("s");
            return s != null && idx >= 0 && idx < s.size() ? s.get(idx) : null;
        } catch (ResponseStatusException e) {
            return null;
        }
    }

    private void trimWrongs(User user, int lv) {
        long over = wrongLogRepository.countByUserIdAndLevelNo(user.getId(), lv) - MAX_WRONG_LOGS;
        if (over > 0) {
            wrongLogRepository.deleteAllById(wrongLogRepository.findOldestIds(user.getId(), lv, PageRequest.of(0, (int) over)));
        }
    }

    /** 오답 저장 (학생 × 레벨당 최근 1,500건 유지, 원본과 동일) */
    private void saveWrongs(User user, int lv, int day, int sentenceCount, List<WritingDto.WrongItem> wrongs) {
        for (WritingDto.WrongItem w : wrongs) {
            if (w.s() < 0 || w.s() >= sentenceCount) continue;
            String answer = w.a() == null ? "" : w.a();
            String types = w.t() == null ? "" : String.join(",", w.t());
            wrongLogRepository.save(WritingWrongLog.builder()
                    .user(user).levelNo(lv).dayNo(day).sentenceIdx(w.s())
                    .answer(answer.length() > 160 ? answer.substring(0, 160) : answer)
                    .errorTypes(types.length() > 120 ? types.substring(0, 120) : types)
                    .mode("tile".equals(w.m()) ? "tile" : "type")
                    .roundNo(Math.max(0, w.r()))
                    .kind("test")
                    .build());
        }
        long over = wrongLogRepository.countByUserIdAndLevelNo(user.getId(), lv) - MAX_WRONG_LOGS;
        if (over > 0) {
            wrongLogRepository.deleteAllById(wrongLogRepository.findOldestIds(user.getId(), lv, PageRequest.of(0, (int) over)));
        }
    }

    private void addMiss(User user, int lv, String kind, String key, Integer count) {
        if (key == null || key.isBlank() || count == null || count <= 0) return;
        String k = key.length() > 200 ? key.substring(0, 200) : key;
        WritingMiss miss = missRepository.findByUserIdAndLevelNoAndKindAndItemKey(user.getId(), lv, kind, k)
                .orElseGet(() -> missRepository.save(WritingMiss.builder().user(user).levelNo(lv).kind(kind).itemKey(k).build()));
        miss.setMissCount(miss.getMissCount() + count);
    }

    private static WritingDto.DayProgress toDto(int lv, int day, WritingDayProgress p, List<Integer> said) {
        return new WritingDto.DayProgress(lv, day,
                p != null && p.getGrammarRead(), said,
                p != null && p.getSpellPassed(), p != null && p.getBlockPassed(),
                p != null && p.getDone(), p != null ? p.getStars() : 0,
                p != null ? p.getFirstCorrect() : null, p != null ? p.getTotal() : null,
                p != null ? p.getDoneAt() : null);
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
