package com.vocaking.point;

import com.vocaking.entity.User;
import com.vocaking.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

/**
 * 코인 지갑 서비스
 *
 * - 지갑은 처음 조회할 때 입학 선물 100코인으로 만들어짐 (내역 1건 기록)
 * - 관리자 지급·차감은 모두 내역에 사유와 처리한 관리자를 남김
 */
@Service
@RequiredArgsConstructor
@Transactional
public class PointService {

    static final int START_COIN = 100;
    static final int MAX_ADJUST = 100_000;

    private final PointWalletRepository walletRepository;
    private final PointHistoryRepository historyRepository;
    private final UserRepository userRepository;

    /** 지갑 조회 (없으면 입학 선물 100코인으로 생성) */
    public PointWallet getOrCreateWallet(User user) {
        return walletRepository.findByUserId(user.getId()).orElseGet(() -> {
            PointWallet wallet = walletRepository.save(PointWallet.builder()
                    .user(user).coins(START_COIN).earned(START_COIN).build());
            historyRepository.save(PointHistory.builder()
                    .user(user).amount(START_COIN).balanceAfter(START_COIN)
                    .source(PointHistory.Source.WRITING).reason("입학 선물").build());
            return wallet;
        });
    }

    /** 내 지갑 */
    public PointDto.WalletResponse getMyWallet(String username) {
        User user = findUser(username);
        PointWallet wallet = getOrCreateWallet(user);
        return new PointDto.WalletResponse(wallet.getCoins(), wallet.getEarned());
    }

    /** 관리자: 학생별 코인 (지갑을 만들지 않고 조회만) */
    @Transactional(readOnly = true)
    public List<PointDto.UserWalletResponse> getAllUserWallets() {
        Map<Long, PointWallet> wallets = walletRepository.findAll().stream()
                .collect(Collectors.toMap(w -> w.getUser().getId(), Function.identity()));
        return userRepository.findAll().stream()
                .filter(u -> u.getRole() == User.Role.STUDENT)
                .map(u -> {
                    PointWallet w = wallets.get(u.getId());
                    return new PointDto.UserWalletResponse(u.getId(), u.getUsername(), u.getName(),
                            w != null, w != null ? w.getCoins() : 0, w != null ? w.getEarned() : 0);
                })
                .toList();
    }

    /**
     * 관리자: 지급(+)·차감(-)
     * 지급은 쓸 수 있는 코인과 누적(earned)을 모두 늘리고, 차감은 쓸 수 있는 코인만 줄임 (아바타 구매와 같은 방식)
     */
    public PointDto.WalletResponse adjust(Long userId, PointDto.AdjustRequest request, String adminUsername) {
        Integer amount = request.amount();
        String reason = request.reason() == null ? "" : request.reason().trim();
        if (amount == null || amount == 0) {
            throw new IllegalArgumentException("지급하거나 차감할 코인을 입력해 주세요");
        }
        if (Math.abs(amount) > MAX_ADJUST) {
            throw new IllegalArgumentException("한 번에 " + MAX_ADJUST + "코인까지만 조정할 수 있습니다");
        }
        if (reason.isEmpty()) {
            throw new IllegalArgumentException("사유를 입력해 주세요");
        }
        if (reason.length() > 200) {
            throw new IllegalArgumentException("사유는 200자까지 입력할 수 있습니다");
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("사용자를 찾을 수 없습니다"));
        getOrCreateWallet(user);
        PointWallet wallet = walletRepository.findByUserIdForUpdate(userId).orElseThrow();

        int newCoins = wallet.getCoins() + amount;
        if (newCoins < 0) {
            throw new IllegalArgumentException("보유 코인(" + wallet.getCoins() + ")보다 많이 차감할 수 없습니다");
        }
        wallet.setCoins(newCoins);
        if (amount > 0) {
            wallet.setEarned(wallet.getEarned() + amount);
        }
        historyRepository.save(PointHistory.builder()
                .user(user).amount(amount).balanceAfter(newCoins)
                .source(PointHistory.Source.ADMIN).reason(reason).createdBy(adminUsername).build());
        return new PointDto.WalletResponse(wallet.getCoins(), wallet.getEarned());
    }

    /**
     * 학습 보상 지급 (예: 따라 말하기 1문장 1코인)
     * 쓸 수 있는 코인과 누적 코인을 함께 늘리고 내역을 남김
     */
    public PointDto.WalletResponse award(User user, int amount, PointHistory.Source source, String reason) {
        if (amount <= 0) {
            throw new IllegalArgumentException("보상 코인은 1 이상이어야 합니다");
        }
        getOrCreateWallet(user);
        PointWallet wallet = walletRepository.findByUserIdForUpdate(user.getId()).orElseThrow();
        wallet.setCoins(wallet.getCoins() + amount);
        wallet.setEarned(wallet.getEarned() + amount);
        historyRepository.save(PointHistory.builder()
                .user(user).amount(amount).balanceAfter(wallet.getCoins())
                .source(source).reason(reason).build());
        return new PointDto.WalletResponse(wallet.getCoins(), wallet.getEarned());
    }

    /**
     * 코인 사용 (예: 아바타 구매) — 쓸 수 있는 코인만 줄이고 누적(earned)은 그대로
     * 지갑 행을 잠가서 동시에 두 번 사도 잔액이 음수가 되지 않음
     */
    public PointDto.WalletResponse spend(User user, int amount, PointHistory.Source source, String reason) {
        if (amount <= 0) {
            throw new IllegalArgumentException("사용할 코인은 1 이상이어야 합니다");
        }
        getOrCreateWallet(user);
        PointWallet wallet = walletRepository.findByUserIdForUpdate(user.getId()).orElseThrow();
        if (wallet.getCoins() < amount) {
            throw new IllegalArgumentException("코인이 부족해요 (필요 " + amount + " · 보유 " + wallet.getCoins() + ")");
        }
        wallet.setCoins(wallet.getCoins() - amount);
        historyRepository.save(PointHistory.builder()
                .user(user).amount(-amount).balanceAfter(wallet.getCoins())
                .source(source).reason(reason).build());
        return new PointDto.WalletResponse(wallet.getCoins(), wallet.getEarned());
    }

    /** 관리자: 최근 내역 50건 */
    @Transactional(readOnly = true)
    public List<PointDto.HistoryResponse> getHistory(Long userId) {
        return historyRepository.findTop50ByUserIdOrderByCreatedAtDescIdDesc(userId).stream()
                .map(PointDto.HistoryResponse::from)
                .toList();
    }

    /** 회원 삭제 시 코인 데이터 삭제 */
    public void deleteByUserId(Long userId) {
        historyRepository.deleteByUserId(userId);
        walletRepository.deleteByUserId(userId);
    }

    private User findUser(String username) {
        return userRepository.findByUsername(username)
                .orElseThrow(() -> new IllegalArgumentException("사용자를 찾을 수 없습니다"));
    }
}
