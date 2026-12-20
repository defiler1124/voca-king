package com.vocaking.writing;

import com.fasterxml.jackson.databind.JsonNode;
import com.vocaking.entity.User;
import com.vocaking.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.*;

/**
 * 라이팅 관리자 기능: 학생 진도·리포트·선생님 한마디, 스테이지 그룹 노출, 진도 초기화, 오답 분석
 * 진도 초기화는 관리자만 (결정 사항 4). 코인·아바타는 지우지 않음 (코인 탭에서 지급·차감)
 */
@Service
@RequiredArgsConstructor
@Transactional
public class WritingAdminService {

    static final int MAX_COMMENT = 1000;
    static final int TOP_SENTENCES = 30;

    private final UserRepository userRepository;
    private final WritingDayProgressRepository progressRepository;
    private final WritingSaidRepository saidRepository;
    private final WritingWrongLogRepository wrongLogRepository;
    private final WritingMissRepository missRepository;
    private final WritingReviewRepository reviewRepository;
    private final WritingUserGroupsRepository groupsRepository;
    private final WritingReportCommentRepository commentRepository;
    private final WritingProgressService progressService;
    private final WritingContentService contentService;

    /* ---------- 스테이지 그룹 노출 ---------- */

    @Transactional(readOnly = true)
    public WritingDto.Groups groupsOf(Long userId) {
        return groupsRepository.findByUserId(userId)
                .map(g -> new WritingDto.Groups(g.getShowElementary(), g.getShowMiddle(), g.getShowHigh()))
                .orElse(new WritingDto.Groups(true, true, true));
    }

    @Transactional(readOnly = true)
    public WritingDto.Groups myGroups(String username) {
        return groupsOf(findUser(username).getId());
    }

    /** 숨긴 그룹의 레벨이면 403 (학생 화면에서 주소로 직접 들어와도 막음, 관리자는 통과) */
    @Transactional(readOnly = true)
    public void checkVisible(String username, int lv) {
        User user = findUser(username);
        if (user.getRole() == User.Role.ADMIN) return;
        if (!groupsOf(user.getId()).shows(WritingContentService.groupOf(lv))) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "선생님이 아직 열지 않은 스테이지예요");
        }
    }

    /** 여러 학생 한 번에 적용, 최소 한 그룹은 노출 */
    public int setGroups(WritingDto.GroupsRequest req, String adminName) {
        if (!req.e() && !req.m() && !req.h()) throw new IllegalArgumentException("최소 한 그룹은 보이게 해야 해요");
        if (req.userIds() == null || req.userIds().isEmpty()) throw new IllegalArgumentException("학생을 선택해 주세요");
        int n = 0;
        for (Long id : new LinkedHashSet<>(req.userIds())) {
            User user = userRepository.findById(id).orElseThrow(() -> new IllegalArgumentException("학생을 찾을 수 없습니다"));
            WritingUserGroups g = groupsRepository.findByUserId(id).orElseGet(() -> WritingUserGroups.builder().user(user).build());
            g.setShowElementary(req.e());
            g.setShowMiddle(req.m());
            g.setShowHigh(req.h());
            g.setUpdatedBy(adminName);
            groupsRepository.save(g);
            n++;
        }
        return n;
    }

    /* ---------- 학생 목록·상세 ---------- */

    @Transactional(readOnly = true)
    public List<WritingDto.AdminStudent> listStudents() {
        Map<Long, List<WritingDayProgress>> byUser = new HashMap<>();
        for (WritingDayProgress p : progressRepository.findAll()) byUser.computeIfAbsent(p.getUser().getId(), k -> new ArrayList<>()).add(p);
        Map<Long, LocalDateTime> lastSaid = new HashMap<>();
        for (WritingSaid s : saidRepository.findAll()) lastSaid.merge(s.getUser().getId(), s.getCreatedAt(), WritingAdminService::later);

        List<WritingDto.AdminStudent> result = new ArrayList<>();
        for (User u : userRepository.findAll()) {
            if (u.getRole() != User.Role.STUDENT) continue;
            List<WritingDayProgress> ps = byUser.getOrDefault(u.getId(), List.of());
            int done = 0, stars = 0, firstSum = 0, nSum = 0;
            Integer top = null;
            LocalDateTime last = lastSaid.get(u.getId());
            for (WritingDayProgress p : ps) {
                if (Boolean.TRUE.equals(p.getDone())) {
                    done++;
                    stars += p.getStars();
                    if (p.getFirstCorrect() != null && p.getTotal() != null) { firstSum += p.getFirstCorrect(); nSum += p.getTotal(); }
                }
                top = top == null ? p.getLevelNo() : Math.max(top, p.getLevelNo());
                last = later(last, p.getUpdatedAt());
            }
            result.add(new WritingDto.AdminStudent(u.getId(), u.getUsername(), u.getName(), Boolean.TRUE.equals(u.getActive()),
                    groupsOf(u.getId()), done, stars, nSum > 0 ? Math.round(firstSum * 100f / nSum) : null, top, last));
        }
        result.sort(Comparator.comparing(WritingDto.AdminStudent::name));
        return result;
    }

    @Transactional(readOnly = true)
    public WritingDto.AdminStudentDetail detail(Long userId) {
        User u = student(userId);
        return new WritingDto.AdminStudentDetail(u.getId(), u.getUsername(), u.getName(), groupsOf(u.getId()), progressService.progressOf(u));
    }

    /** 학생 리포트 (숨긴 그룹 기록도 조회 가능) */
    @Transactional(readOnly = true)
    public WritingDto.ReportData report(Long userId, int lv) {
        return progressService.reportOf(student(userId), lv);
    }

    /** 선생님 한마디 저장 (빈 칸이면 삭제) */
    public void saveComment(Long userId, int lv, String text, String adminName) {
        contentService.getDay(lv, 1);
        User u = student(userId);
        String c = text == null ? "" : text.strip();
        if (c.length() > MAX_COMMENT) throw new IllegalArgumentException("선생님 한마디는 " + MAX_COMMENT + "자까지 쓸 수 있어요");
        Optional<WritingReportComment> found = commentRepository.findByUserIdAndLevelNo(userId, lv);
        if (c.isEmpty()) { found.ifPresent(commentRepository::delete); return; }
        WritingReportComment rc = found.orElseGet(() -> WritingReportComment.builder().user(u).levelNo(lv).build());
        rc.setComment(c);
        rc.setUpdatedBy(adminName);
        commentRepository.save(rc);
    }

    /* ---------- 진도 초기화 ---------- */

    public WritingDto.ResetResponse reset(Long userId, WritingDto.ResetRequest req) {
        student(userId);
        String scope = req.scope() == null ? "" : req.scope();
        Integer lv = null, day = null;
        switch (scope) {
            case "ALL" -> { }
            case "LEVEL" -> { lv = req.lv(); contentService.getDay(require(lv, "레벨"), 1); }
            case "DAY" -> { lv = req.lv(); day = req.day(); contentService.getDay(require(lv, "레벨"), require(day, "Day")); }
            default -> throw new IllegalArgumentException("초기화 범위를 골라 주세요");
        }
        int days = progressRepository.deleteScope(userId, lv, day);
        int said = saidRepository.deleteScope(userId, lv, day);
        int wrongs = wrongLogRepository.deleteScope(userId, lv, day);
        int reviews = reviewRepository.deleteScope(userId, lv, day);
        int misses = day == null ? missRepository.deleteScope(userId, lv) : missRepository.deleteQuizDay(userId, lv, String.valueOf(day));
        return new WritingDto.ResetResponse(days, said, wrongs, misses, reviews);
    }

    /* ---------- 오답 분석 ---------- */

    @Transactional(readOnly = true)
    public WritingDto.ErrorAnalysis errors(Long userId) {
        List<WritingWrongLog> logs = wrongLogRepository.findForAnalysis(userId);
        Map<String, Long> types = new HashMap<>();
        Map<String, long[]> sent = new HashMap<>();             // key → [count]
        Map<String, Set<Long>> sentStudents = new HashMap<>();
        Set<Long> students = new HashSet<>();
        for (WritingWrongLog w : logs) {
            students.add(w.getUser().getId());
            if (!w.getErrorTypes().isBlank()) for (String t : w.getErrorTypes().split(",")) types.merge(t, 1L, Long::sum);
            String k = w.getLevelNo() + "-" + w.getDayNo() + "-" + w.getSentenceIdx();
            sent.computeIfAbsent(k, x -> new long[1])[0]++;
            sentStudents.computeIfAbsent(k, x -> new HashSet<>()).add(w.getUser().getId());
        }
        List<WritingDto.ErrorTypeCount> typeList = types.entrySet().stream()
                .sorted(Map.Entry.<String, Long>comparingByValue().reversed())
                .map(e -> new WritingDto.ErrorTypeCount(e.getKey(), e.getValue())).toList();
        List<WritingDto.ErrorSentence> sentList = new ArrayList<>();
        sent.entrySet().stream()
                .sorted((a, b) -> Long.compare(b.getValue()[0], a.getValue()[0]))
                .limit(TOP_SENTENCES)
                .forEach(e -> {
                    String[] p = e.getKey().split("-");
                    int lv = Integer.parseInt(p[0]), day = Integer.parseInt(p[1]), s = Integer.parseInt(p[2]);
                    JsonNode node = sentence(lv, day, s);
                    if (node == null) return;
                    sentList.add(new WritingDto.ErrorSentence(lv, day, s, node.path("en").asText(), node.path("ko").asText(),
                            e.getValue()[0], sentStudents.get(e.getKey()).size()));
                });
        return new WritingDto.ErrorAnalysis(logs.size(), students.size(), typeList, sentList);
    }

    /* ---------- 공통 ---------- */

    private JsonNode sentence(int lv, int day, int s) {
        try {
            JsonNode arr = contentService.getDay(lv, day).get("s");
            return arr != null && s >= 0 && s < arr.size() ? arr.get(s) : null;
        } catch (ResponseStatusException e) {
            return null;
        }
    }

    private static int require(Integer v, String what) {
        if (v == null) throw new IllegalArgumentException(what + "을(를) 골라 주세요");
        return v;
    }

    private static LocalDateTime later(LocalDateTime a, LocalDateTime b) {
        if (a == null) return b;
        if (b == null) return a;
        return a.isAfter(b) ? a : b;
    }

    private User student(Long userId) {
        return userRepository.findById(userId).orElseThrow(() -> new IllegalArgumentException("학생을 찾을 수 없습니다"));
    }

    private User findUser(String username) {
        return userRepository.findByUsername(username).orElseThrow(() -> new IllegalArgumentException("사용자를 찾을 수 없습니다"));
    }
}
