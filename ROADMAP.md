# VOCA KING 프로젝트 로드맵

## 프로젝트 개요
영어 단어 학습 웹 애플리케이션 (Spring Boot + MySQL + React)

- **백엔드**: Spring Boot 3.x + Spring Security + JPA + MySQL
- **프론트엔드**: React 18 + TypeScript + Tailwind CSS
- **배포**: Vercel (프론트엔드) + Railway (백엔드/MySQL)

---

## Phase 1: 개발 환경 설정 및 기본 구조

### 1.1 백엔드 환경 설정
- [ ] Spring Boot 3.x 프로젝트 생성 (Gradle)
- [ ] MySQL 연결 설정 (로컬 개발용)
- [ ] JPA 엔티티 설계
  - User (id, email, password, role, createdAt)
  - Level (id, name, color, orderIndex)
  - Day (id, levelId, dayNumber)
  - Word (id, dayId, english, korean, orderIndex)
  - QuizResult (id, userId, dayId, score, createdAt)
- [ ] Swagger/OpenAPI 문서 설정

### 1.2 프론트엔드 환경 설정
- [ ] Vite + React + TypeScript 프로젝트 생성
- [ ] Tailwind CSS 설정
- [ ] React Router 설정
- [ ] Axios HTTP 클라이언트 설정
- [ ] 전역 상태 관리 (Zustand)

### 1.3 공통
- [ ] Docker Compose 개발 환경 (MySQL)
- [ ] 환경변수 관리 (.env)
- [ ] Git 저장소 초기화

---

## Phase 2: 인증 시스템 구현

### 2.1 백엔드 인증
- [ ] Spring Security 설정
- [ ] JWT 토큰 인증 구현
- [ ] 회원가입 API (POST /api/auth/register)
- [ ] 로그인 API (POST /api/auth/login)
- [ ] 비밀번호 암호화 (BCrypt)
- [ ] 역할 기반 접근 제어 (ADMIN, STUDENT)

### 2.2 프론트엔드 인증
- [ ] 로그인 페이지 UI
- [ ] 회원가입 페이지 UI
- [ ] JWT 토큰 저장 (localStorage)
- [ ] 인증 상태 관리
- [ ] Protected Route 구현
- [ ] 자동 로그아웃 (토큰 만료)

---

## Phase 3: 단어 관리 시스템 (관리자)

### 3.1 백엔드 API
- [ ] 레벨 CRUD API
- [ ] Day CRUD API
- [ ] 단어 CRUD API
- [ ] 단어 일괄 등록 API (CSV/Excel 지원)
- [ ] 관리자 권한 검증 미들웨어

### 3.2 관리자 대시보드
- [ ] 관리자 레이아웃
- [ ] 레벨 관리 페이지
- [ ] Day별 단어 입력/수정 페이지
- [ ] 단어 일괄 업로드 기능
- [ ] 사용자 관리 페이지

---

## Phase 4: 학습 기능 구현

### 4.1 백엔드 API
- [ ] 레벨/Day별 단어 조회 API
- [ ] 학습 진도 저장 API
- [ ] 퀴즈 결과 저장 API
- [ ] 통계 조회 API

### 4.2 프론트엔드 학습 UI
- [ ] 메인 학습 페이지
- [ ] 레벨 선택 UI
- [ ] Day 그리드 UI
- [ ] 단어 리스트 뷰
- [ ] 단어 카드 뷰
- [ ] 플래시카드 (스와이프) 뷰
- [ ] 4지선다 퀴즈 기능
- [ ] 학습 진도 표시

### 4.3 TTS (Text-to-Speech)
- [ ] Web Speech API 기본 구현
- [ ] ResponsiveVoice.js 연동 (무료, 더 자연스러운 발음)
- [ ] 발음 재생 버튼 UI

---

## Phase 5: UI/UX 완성

### 5.1 반응형 디자인
- [ ] 모바일 최적화
- [ ] 태블릿/데스크톱 레이아웃
- [ ] PWA 설정 (오프라인 지원)

### 5.2 사용자 경험
- [ ] 로딩 상태 표시
- [ ] 에러 핸들링
- [ ] 토스트 알림
- [ ] 다크모드 지원

---

## Phase 6: 무료 배포 (Railway/Render)

### 6.1 백엔드 배포
- [ ] Railway 계정 생성
- [ ] MySQL 데이터베이스 생성 (Railway)
- [ ] Spring Boot 애플리케이션 배포
- [ ] 환경변수 설정
- [ ] HTTPS 설정

### 6.2 프론트엔드 배포
- [ ] Vercel 또는 Netlify 계정 생성
- [ ] React 앱 빌드 및 배포
- [ ] API 연동 확인
- [ ] 도메인 연결 (무료 서브도메인)

### 6.3 테스트
- [ ] 전체 기능 테스트
- [ ] 모바일 브라우저 테스트
- [ ] 성능 테스트

---


## 기술 스택 상세

### 백엔드
```
- Java 17+
- Spring Boot 3.2.x
- Spring Security 6.x
- Spring Data JPA
- MySQL 8.x
- Gradle
- Lombok
- JWT (jjwt)
- Swagger/OpenAPI 3.0
```

### 프론트엔드
```
- Node.js 18+
- React 18
- TypeScript
- Vite
- Tailwind CSS
- React Router 6
- Zustand (상태관리)
- Axios
- ResponsiveVoice.js (TTS)
```

### 무료 배포 플랫폼
```
- 백엔드: Railway (무료 티어: 월 500시간)
- 프론트엔드: Vercel (무료: 무제한)
- 데이터베이스: Railway MySQL (무료: 1GB)
```

---

## 예상 디렉토리 구조

```
voca-king/
├── backend/
│   └── voca-king-api/
│       ├── src/main/java/com/vocaking/
│       │   ├── config/           # Security, CORS 설정
│       │   ├── controller/       # REST API 컨트롤러
│       │   ├── dto/              # 요청/응답 DTO
│       │   ├── entity/           # JPA 엔티티
│       │   ├── repository/       # JPA 레포지토리
│       │   ├── service/          # 비즈니스 로직
│       │   └── security/         # JWT, 인증 관련
│       └── src/main/resources/
│           └── application.yml
│
├── frontend/
│   └── voca-king-web/
│       ├── src/
│       │   ├── components/       # 공통 컴포넌트
│       │   ├── pages/            # 페이지 컴포넌트
│       │   ├── hooks/            # 커스텀 훅
│       │   ├── stores/           # Zustand 스토어
│       │   ├── services/         # API 호출
│       │   ├── types/            # TypeScript 타입
│       │   └── utils/            # 유틸리티
│       └── package.json
│
├── docs/                         # 문서
├── docker-compose.yml            # 로컬 개발용
└── ROADMAP.md
```

---

## TTS 옵션 비교

| 서비스 | 무료 한도 | 음질 | 설치 |
|--------|----------|------|------|
| Web Speech API | 무제한 | 보통 | 내장 |
| ResponsiveVoice.js | 무제한(비상업) | 좋음 | CDN |
| Google Cloud TTS | 월 400만자 | 최고 | API키 |

**권장**: ResponsiveVoice.js (비상업용 무료, UK/US 영어 지원)

---

## 무료 배포 방법 요약

### Railway 배포 (백엔드)
1. https://railway.app 가입
2. "New Project" → "Deploy from GitHub repo"
3. 환경변수 설정:
   - `SPRING_DATASOURCE_URL`
   - `SPRING_DATASOURCE_USERNAME`
   - `SPRING_DATASOURCE_PASSWORD`
   - `JWT_SECRET`
4. 자동 배포 완료

### Vercel 배포 (프론트엔드)
1. https://vercel.com 가입
2. "Import Project" → GitHub 연결
3. 환경변수: `VITE_API_URL` 설정
4. 자동 배포 완료

---

## 현재 진행 상황

### Phase 1: 개발 환경 설정 ✅ 완료
- [x] Spring Boot 3.x 프로젝트 생성 (Gradle)
- [x] JPA 엔티티 설계 (User, Level, Day, Word, QuizResult)
- [x] Vite + React + TypeScript 프로젝트 생성
- [x] Tailwind CSS 설정
- [x] Docker Compose 개발 환경 (MySQL)
- [x] Git 저장소 초기화

### Phase 2: 인증 시스템 ✅ 완료
- [x] Spring Security + JWT 인증 구현
- [x] 회원가입/로그인 API
- [x] 로그인/회원가입 페이지 UI
- [x] Protected Route 구현
- [x] Zustand 상태 관리

### Phase 3: 단어 관리 ✅ 완료
- [x] 레벨/Day/단어 CRUD API
- [x] 관리자 단어 관리 페이지

### Phase 4: 학습 기능 ✅ 완료
- [x] 메인 학습 페이지
- [x] 리스트/카드/플래시카드 뷰
- [x] ResponsiveVoice.js TTS 연동

### 배포 설정 ✅ 완료
- [x] Railway 배포용 Dockerfile
- [x] Vercel 배포용 설정

---

## 다음 단계

**배포 준비 완료!** 아래 단계를 따라 무료 배포를 진행하세요.

### 1. 로컬 테스트
```bash
# 백엔드 실행 (H2 인메모리 DB 사용)
cd backend/voca-king-api
./gradlew bootRun

# 프론트엔드 실행 (별도 터미널)
cd frontend/voca-king-web
npm install
npm run dev
```

### 2. GitHub 저장소 생성
```bash
cd /Users/yunkh7/workspaces/flowEng/voca-king
git remote add origin https://github.com/YOUR_USERNAME/voca-king.git
git branch -M main
git push -u origin main
```

### 3. Railway 배포 (백엔드)
1. https://railway.app 가입 (GitHub 연동)
2. "New Project" → "Deploy from GitHub repo" → voca-king/backend/voca-king-api 선택
3. "Add MySQL" 클릭하여 DB 추가
4. 환경변수 설정:
   - `SPRING_PROFILES_ACTIVE=prod`
   - `JWT_SECRET=your-super-secret-key-at-least-32-characters`
5. 배포 완료 후 제공되는 URL 복사 (예: https://xxx.railway.app)

### 4. Vercel 배포 (프론트엔드)
1. https://vercel.com 가입 (GitHub 연동)
2. "Import Project" → voca-king/frontend/voca-king-web 선택
3. 환경변수 설정:
   - `VITE_API_URL=https://xxx.railway.app` (Railway URL)
4. "Deploy" 클릭
5. 배포 완료! (예: https://voca-king.vercel.app)

---

# VOCA KING V2 리뉴얼 로드맵

> **목표**: 기존 서비스에 영향 없이 새로운 UI/UX와 게임형 학습 기능 추가
> **참조**: `VOCAKING_v8_11_16_스펠링추가.html`

---

## V2 프로젝트 구조 전략

### 기존 서비스 보존
- 현재 `HomePage.tsx` → 그대로 유지 (`/` 또는 `/classic` 라우트)
- 새 버전 → `/v2` 라우트로 분리
- 회원 정보 및 학습 기록 DB는 공유 (users, word_attempts, quiz_results)

### 새로운 파일 구조
```
frontend/voca-king-web/src/
├── pages/
│   ├── HomePage.tsx          # 기존 (유지)
│   ├── HomePageV2.tsx        # 새 버전 메인
│   └── ...
├── components/v2/
│   ├── Header.tsx            # 새 헤더 (숲 테마)
│   ├── LevelBar.tsx          # 레벨 선택 바
│   ├── DaySelector.tsx       # Day 선택기
│   ├── TabNav.tsx            # 탭 네비게이션
│   ├── WordCard.tsx          # 단어 카드
│   ├── FlashCard.tsx         # 플래시카드
│   ├── GameScreen.tsx        # 게임 스크린 컨테이너
│   ├── games/
│   │   ├── FlashGame.tsx     # 플래시카드 게임
│   │   ├── MatchGame.tsx     # 바나나 던지기 게임
│   │   ├── PopGame.tsx       # 동물 낙하산 구출
│   │   └── ListenGame.tsx    # 리스닝 퀴즈
│   ├── TimerBar.tsx          # 타이머 퓨즈 바
│   └── MusicPlayer.tsx       # 배경음악 플레이어
├── styles/
│   └── v2-theme.css          # 새 테마 CSS (숲/지도 스타일)
├── assets/
│   ├── sounds/               # 효과음
│   ├── music/                # 배경음악
│   └── svg/                  # SVG 아트워크
└── hooks/
    ├── useSound.ts           # 효과음 훅
    ├── useBackgroundMusic.ts # BGM 훅
    └── useGameTimer.ts       # 게임 타이머 훅
```

---

## V2 Phase 1: 기반 설정 (1-2일)

### 1.1 라우팅 설정
- [ ] `/v2` 라우트 추가 (App.tsx)
- [ ] `HomePageV2.tsx` 생성 (빈 껍데기)
- [ ] 기존 서비스 `/` 유지

### 1.2 새 테마 CSS 이식
- [ ] `v2-theme.css` 생성
- [ ] CSS 변수 정의 (숲 테마 색상)
  ```css
  :root {
    --hs: #2b7a1f;
    --bg: #7fd04a;
    --primary: #33a852;
    --accent: #ff8a1d;
  }
  ```
- [ ] 배경 SVG 장면

### 1.3 공통 컴포넌트
- [ ] `Header.tsx` - 새 헤더 (브랜드 배지, 타이틀)
- [ ] `TabNav.tsx` - 탭 버튼
- [ ] `DaySelector.tsx` - Day 선택 바

---

## V2 Phase 2: 기본 학습 기능 (2-3일)

### 2.1 발음연습 탭
- [ ] 새 디자인 단어 카드 (숲 테마)
- [ ] 기존 Azure TTS 연동
- [ ] 재생 중 카드 하이라이트

### 2.2 파이널테스트 탭
- [ ] 새 디자인 퀴즈 UI
- [ ] 랜덤 문제 출제 (기존 로직 재사용)
- [ ] 결과 화면 새 디자인

### 2.3 API 연동
- [ ] 기존 `api.ts` 재사용
- [ ] 학습 기록 저장 (LISTEN, FLASH, QUIZ)

---

## V2 Phase 3: 셀프테스트 게임 허브 (3-4일)

### 3.1 게임 허브 UI
- [ ] `SelfTestHub.tsx` - 4개 게임 스테이지 선택 화면
- [ ] 게임 카드 UI (아이콘, 설명, 별점)
  - Stage 1: 플래시카드 (보라색)
  - Stage 2: 바나나 던지기 (초록색)
  - Stage 3: 동물 구출 (하늘색)
  - Stage 4: 리스닝 퀴즈 (청록색)

### 3.2 게임 공통 시스템
- [ ] `GameScreen.tsx` - 전체화면 게임 컨테이너
- [ ] `TimerBar.tsx` - 퓨즈 바 타이머
  - 초록 → 노랑 → 빨강 단계
  - 불꽃/폭탄 애니메이션
- [ ] `useGameTimer.ts` - 타이머 로직 훅
- [ ] 카운트다운 오버레이 (3, 2, 1, GO!)

---

## V2 Phase 4: 게임 개발 - Stage 1 & 2 (3-4일)

### 4.1 Stage 1: 플래시카드 게임
- [ ] `FlashGame.tsx`
- [ ] 카드 탭하여 뜻 보기
- [ ] 좌우 네비게이션
- [ ] 진행률 점 표시
- [ ] 완료 시 결과 화면

### 4.2 Stage 2: 바나나 던지기 (매칭 게임)
- [ ] `MatchGame.tsx`
- [ ] 원숭이 캐릭터 SVG
- [ ] 바나나 2개 (한글 뜻) 떨어지는 애니메이션
- [ ] 영어 단어 표시 → 맞는 바나나 터치
- [ ] 정답: 원숭이가 먹는 애니메이션
- [ ] 오답: 화난 애니메이션 + 페널티

---

## V2 Phase 5: 게임 개발 - Stage 3 & 4 (3-4일)

### 5.1 Stage 3: 동물 낙하산 구출
- [ ] `PopGame.tsx`
- [ ] 동물 + 낙하산 SVG 아트
- [ ] 한글 뜻 제시 → 맞는 영어 단어 동물 터치
- [ ] 정답: 환호 애니메이션 + 스파클
- [ ] 오답: 화난 표정 + 흔들림
- [ ] 시간 내 구출 못하면 떨어짐

### 5.2 Stage 4: 리스닝 퀴즈
- [ ] `ListenGame.tsx`
- [ ] TTS로 영어 발음 재생
- [ ] 4지선다 한글 뜻 선택
- [ ] 정답/오답 피드백

---

## V2 Phase 6: 사운드 시스템 (1-2일)

### 6.1 효과음
- [ ] `useSound.ts` 훅 구현
- [ ] 효과음 파일 추가
  - 정답: `correct.mp3`
  - 오답: `wrong.mp3`
  - 클릭: `click.mp3`
  - 카운트다운: `countdown.mp3`
  - 게임 완료: `complete.mp3`

### 6.2 배경음악
- [ ] `MusicPlayer.tsx` 컴포넌트
- [ ] `useBackgroundMusic.ts` 훅
- [ ] BGM 선택 UI (바텀시트)
- [ ] 볼륨 조절
- [ ] 자동 재생 옵션

---

## V2 Phase 7: 애니메이션 & 폴리싱 (2-3일)

### 7.1 애니메이션
- [ ] 카드 등장 애니메이션
- [ ] 타이머 바 애니메이션 (stripe 움직임)
- [ ] 폭탄 흔들림 (위험 상태)
- [ ] 불꽃 애니메이션
- [ ] 정답/오답 피드백 애니메이션
- [ ] 결과 화면 이모지 바운스

### 7.2 SVG 아트워크
- [ ] 동물 캐릭터 (원숭이, 펭귄 등)
- [ ] 낙하산, 바나나
- [ ] 폭탄 & 불꽃
- [ ] 배경 장식

### 7.3 UI 폴리싱
- [ ] 터치 피드백
- [ ] 스크롤 부드러움
- [ ] 모바일 최적화

---

## V2 Phase 8: 테스트 & 배포 (1-2일)

### 8.1 테스트
- [ ] 기존 서비스 (`/`) 정상 작동 확인
- [ ] 새 버전 (`/v2`) 테스트
- [ ] 모바일 테스트 (iOS, Android)
- [ ] 학습 기록 저장 확인

### 8.2 배포
- [ ] Vercel 배포 (자동)
- [ ] 사용자 피드백 수집

---

## V2 기술 스택 추가

### 프론트엔드
- **Howler.js** 또는 **use-sound**: 효과음/배경음악
- **Framer Motion** (선택): 고급 애니메이션

### 에셋
- SVG 아트워크 (HTML에서 추출)
- MP3 효과음/배경음악 파일

---

## V2 주의사항

1. **기존 서비스 보존**: 새 버전은 `/v2` 라우트로 개발
2. **회원 정보 공유**: 로그인/인증은 기존 시스템 사용
3. **학습 기록 호환**: 기존 AttemptType (LISTEN, FLASH, QUIZ) 유지
4. **TTS**: 기존 Azure TTS API 재사용
5. **점진적 배포**: 완성 후 메인 페이지로 전환 가능

---

## V2 예상 일정

| Phase | 내용 | 예상 기간 |
|-------|------|----------|
| 1 | 기반 설정 | 1-2일 |
| 2 | 기본 학습 기능 | 2-3일 |
| 3 | 셀프테스트 게임 허브 | 3-4일 |
| 4 | 게임 Stage 1 & 2 | 3-4일 |
| 5 | 게임 Stage 3 & 4 | 3-4일 |
| 6 | 사운드 시스템 | 1-2일 |
| 7 | 애니메이션 & 폴리싱 | 2-3일 |
| 8 | 테스트 & 배포 | 1-2일 |
| **총** | | **16-24일** |

---

## 참조 파일

- **디자인 참조**: `/Users/yunkh7/Downloads/VOCAKING_v8_11_16_스펠링추가.html`
- **프로젝트 가이드**: `CLAUDE.md`
- **현재 메인 페이지**: `frontend/voca-king-web/src/pages/HomePage.tsx`

---

# WRITING KING 개발 로드맵

> **목표**: voca-king에 영향 없이 영어 라이팅 학습 웹(writing-king)을 추가하고, 회원 DB와 캐릭터 꾸미기 포인트를 함께 쓴다
> **원본(기준)**: `/Users/yunkh7/Downloads/WritingKing_Lv1-12_final 11_26-1.html` (2026-11-28 분석)
> **기준 문서**: 위 원본 HTML만 기준으로 함. 10월 기획서(`docs/WRITE_KING_기획서.md`)는 사용하지 않음 (2026-11-29 결정)
> **상태**: 로드맵만 확정, 개발 착수 전

---

## 원본 HTML 분석 요약

### 파일 구성
- 단일 HTML 약 3MB, 3,112줄 (CSS 약 950줄, JS 약 2,080줄)
- 학습 데이터 `LEVELS`가 1034번째 줄 한 줄에 JSON으로 들어 있음 (약 2.1MB)
- 모든 진행 기록은 `localStorage`(`writingking_12lv_v2`) 한 곳에 저장 → 서버/회원 개념 없음
- 원래 Claude 아티팩트로 만들어져 `window.claude.use('dictation' | 'downloads')`를 쓰는 부분이 있음 → 우리 웹에서는 동작하지 않으므로 대체 필요

### 학습 데이터 (`LEVELS`)

| 항목 | 수량 |
|------|------|
| 레벨 | 12개 |
| Day | 224개 (Lv1~4: 8개, Lv5~8: 16개, Lv9~12: 32개) |
| 문장 | 1,792개 (Day당 8문장) |
| 문법 퀴즈 | 1,280문항 (Lv9~12만, Day당 10문항) |
| 문법포인트 HTML | 약 1.5MB (Day당 평균 7KB, 최대 13KB) |

**레벨 → 스테이지 표시 이름**: 초등 스테이지 1~6 (Lv1~6), 중등 스테이지 1~3 (Lv7~9), 고등 스테이지 1~3 (Lv10~12)

**Day 구조**
```
Day
├── t   : 제목 (예: "be동사 am / is / are", Lv12는 "학교생활 (My School Life)")
├── g   : 문법포인트 HTML (설명 카드, 단어 뜻, 예문 ▶ 재생 버튼 포함)
├── s[] : 문장 8개
│    ├── en   : 정답 영어 문장
│    ├── ko   : 한글 뜻 (문제로 제시)
│    ├── alts : 허용되는 다른 정답 (600문장)
│    ├── sk   : 스펠링 연습용 덩어리 (Lv1~8)
│    └── ck   : 따라 말하기용 의미 덩어리 (Lv10~12 긴 문장)
└── q[] : 문법 확인 퀴즈 (Lv9~12)
     ├── k   : blank(빈칸 고르기) / pick(올바른 문장 고르기)
     ├── s, ko, a(정답), d(오답 보기 1~3개), why(해설)
```

문장 길이: Lv1 평균 4.5단어 → Lv12 평균 15.9단어 (최대 23단어)

### 화면 흐름
```
인트로(이름 입력, 입학 선물 100코인)
 └─ 로비: 내 방(아바타) · 코인 · 초등/중등/고등 그룹 (진행률, 별 개수)
     └─ 그룹: 스테이지 카드 목록
         └─ 스테이지: CHAPTER(8 Day 단위) · Day 타일(별 3개, 문법/말하기/쓰기 완료 표시, NEXT)
             └─ Day 허브: STEP 1 · STEP 2 · STEP 3 카드 (완료 시 도장)
                 └─ 학습 화면 (탭 3개)
```
- 레벨, Day 잠금 없음 (아무 Day나 시작 가능)
- Day 안의 셀프테스트 ①→②→③만 순서 잠금
- Lv1~6 화면은 `kid` 모드(더 큰 글씨/귀여운 스타일)

### STEP 1 · 문법포인트
- Day의 `g` HTML을 그대로 표시, 예문 ▶ 버튼으로 TTS 재생
- "따라 말하기" 탭으로 넘어가면 문법 학습 완료로 기록 (`gram`)

### STEP 2 · 따라 말하기
- 문장 8개 카드, 누르면: 듣기 → (천천히) 한 번 더 → "Your turn!" → 목소리 감지되면 칭찬 → 다음
- Lv10~12 긴 문장(`ck`)은 덩어리별로 따라 한 뒤 문장 전체를 따라 함
- 목소리 판정 3단계: 마이크 음량 감지(VAD) → 음성 인식(문장 단어 80% 이상 들리면 통과) → 둘 다 안 되면 "✅ 따라 했어요" 버튼
- 문장마다 처음 한 번 MISSION CLEAR 도장 + 1코인
- 발음 보정: `read`(과거형 문맥이면 red), `live/lives` 등

### STEP 3 · 셀프테스트 (Day 완료 조건)

| 단계 | 대상 | 방식 | 통과 기준 |
|------|------|------|-----------|
| ① 문법 확인 퀴즈 | Lv9~12 | 10문항 4지선다(blank) / 2~4지선다(pick), 해설 표시 | 틀린 문제는 "퀴즈 복수전" 라운드에서 다 맞힐 때까지 |
| ① 문장 spelling 연습 | Lv1~8 | 덩어리(`sk`)마다 보고 2번 + 안 보고 1번 타이핑 (화면 키보드 + 물리 키보드), 글자만 입력(띄어쓰기·부호·대문자 자동) | 안 보고 틀리면 다시 보고 2번부터 |
| ② 블록 게임 | 전체 | 섞인 단어 블록을 순서대로 눌러 문장 완성 | 틀리면 맞은 앞부분(초록) 유지하고 바로 재도전, 처음 틀린 문장은 끝나고 복수전 |
| ③ 쓰기 집중 | 전체 | 한글 뜻 보고 영어 문장 직접 입력 (전용 화면 키보드), 힌트: 첫 글자 / 듣기 | 틀린 문장은 복수전에서 다 맞힐 때까지 → **Day 완료** |

- **별**: ③ 쓰기 집중 첫 시도 정답률 100% → ★3, 85% 이상 → ★2, 그 외 ★1 (최고 기록 유지)
- **Day 완료 인증서**: 이름, 별, 완료 시각 → 스크린샷 찍어 선생님/부모님께 보여주는 용도
- **레벨 클리어**: Day 전부 완료 시 축하 모달 + 레벨 리포트 안내

### 채점 엔진 (그대로 옮겨야 하는 핵심 로직)
- **정답 판정**: 앞뒤 공백·연속 공백 정리, 따옴표 통일, 축약형 펼치기(don't → do not, I'm → I am 등), 쉼표 무시 후 `en` 또는 `alts` 중 하나와 일치
- **차이 표시**: 단어 단위 LCS로 정답 문장에서 틀린 단어에 밑줄
- **설명 문장**: 대소문자, 문장부호, 철자(Levenshtein 40% 이내), 빠진 단어, 불필요한 단어, 어순만 다름을 구분해 한국어로 안내
- **오답 유형 13가지** (리포트용): 단어 형태 변화, be동사, 조동사·부정어, 관사, 전치사, 대명사·관계사, 어순, 빠뜨림, 불필요한 단어, 철자, 대소문자, 문장부호, 단어 선택 (불규칙 동사표 포함)

### 코인(포인트) 규칙

| 규칙 | 코인 |
|------|------|
| 시작 선물 | 100 |
| 문제 1개 정답 (퀴즈·스펠링 덩어리·블록·쓰기) | 1 |
| 연속 5개 정답 (5·10·15콤보…) | +5 |
| 문장 따라 말하기 (문장마다 처음 1회) | 1 |
| Day 클리어 새 별 1개 | 10 (다시 도전해 별이 늘면 늘어난 만큼) |

- `coins`(쓸 수 있는 코인)과 `earned`(Total Coins, 누적 획득)를 따로 관리

### 아바타(캐릭터 꾸미기)
- 처음엔 **알**, 코인으로 친구와 아이템을 사서 착용
- 카테고리 9개, 아이템 약 100개 (가격 0~900코인)
  - 친구·꾸미기: 친구(동물 9 + 곤충 9), 모자 10, 장식 10, 벽지 13
  - 내 방: 집 8, 침대 7, 장난감 8, 간식 8, 화분 8
- 그림은 전부 코드로 그린 SVG (`petSVG`, `roomSVG`) → 이미지 파일 없이 이식 가능
- 아이템 누르면 미리보기 → 보유 시 즉시 착용, 미보유 시 구매 버튼

### 학습 리포트 (레벨 단위, 부모님 공유용)
- KPI: 완료 Day, 첫 도전 정답률, 틀린 적 있는 문장 수, 어려워한 단어 수
- 종합 의견(자동 생성 문장), 실수 유형 막대 그래프, 집중 연습 필요 Day 3개, 자주 틀린 문장 12개(학생 답 포함), 퀴즈/스펠링에서 어려워한 부분, 잘한 Day, 가정 지도 팁
- "선생님 한마디" 입력칸 (현재는 학생 기기에서 직접 입력), 부모님 확인란
- PDF 저장(html2pdf), 인쇄, "많이 틀린 문장 다시 연습하기"(복습 미션 → 결과는 리포트 복습 횟수에 반영)

### 사운드
- 효과음 약 14종 (Web Audio 합성)
- 배경음악 3곡: 문법포인트 / 따라말하기 / 셀프테스트 탭마다 다른 곡, 발음 중 볼륨 낮춤(`bgmDuck`)
- TTS: 브라우저 음성 사용 (미국 여성 음성 우선, 인도 영어 제외)

### 원본에 없는 것 (우리가 새로 만들어야 하는 것)
- 로그인·회원 연동, 서버 저장 (기기 바꾸면 기록이 사라지는 문제 해결)
- **관리자 기능 전체** (원본에는 관리자 화면이 없음)

---

## 기존 voca-king 관리자 기능 검토

### 현재 구성
- 탭: 레벨 / Day / 단어 / 회원 / 통계 / 게임진도
- 권한: `ADMIN`, `STUDENT` 두 가지 (선생님·반 개념 없음)
- 통계: 학생마다 count 쿼리 여러 번 실행 (학생 수가 늘면 느려짐)

### 라이팅 추가 전에 정리할 점
1. **회원 삭제 시 `game_progress`를 지우지 않음**: `AdminController.deleteUser`는 `word_attempts`, `quiz_results`만 지움 → 게임 진도가 있는 학생은 외래키 때문에 삭제 실패 가능. 라이팅 테이블까지 생기면 문제가 커지므로 먼저 정리
2. **기록 쌓임**: `word_attempts`는 발음 한 번 누를 때마다 1건이 쌓여 10만 건을 넘었음(2026-11-28 전체 삭제). 라이팅은 키 입력·시도 단위 로그를 남기지 않고 오답과 단계 결과만 저장
3. **학생 이름**: 원본은 인트로에서 이름을 입력하지만, 로그인한 회원 이름(`users.name`)을 사용

---

## 구조 방향

```
voca-king/
├── backend/voca-king-api/             ← 서버 하나 유지 (회원·JWT 공유)
│   └── com.vocaking
│       ├── (기존 단어 학습)             ← 수정 최소화
│       ├── point/                     ← 코인 지갑·내역·아바타 (두 서비스 공통)
│       └── writing/                   ← 라이팅 전용 (API: /api/writing/**)
└── frontend/voca-king-web/            ← 앱 하나에 라이팅 경로 추가 (2026-11-29 결정)
    └── src/
        ├── (기존 보카킹 화면)            ← App.tsx 경로 추가 외에는 수정하지 않음
        ├── pages/SelectPage.tsx       ← 로그인 후 보카킹 / 라이팅킹 선택
        └── writing/                   ← 라이팅 코드 전부 (/writing-king/**)
```

### 화면 흐름
```
/login → 로그인 성공 → /select (선택 화면)
                         ├─ 보카킹   → /               (기존 화면 그대로)
                         └─ 라이팅킹 → /writing-king   (같은 앱, 로그인 유지)
```
- 같은 앱·같은 도메인이라 로그인 토큰(`localStorage`의 `token`)을 그대로 사용 → 다시 로그인할 필요 없음
- Vercel 프로젝트는 기존 `voca-king-web` 하나로 배포

### 보카킹에 영향 주지 않기 위한 규칙
| 위험 | 규칙 |
|------|------|
| 스타일 섞임 (원본에 `body`, `:root` 전역 CSS가 많음) | 라이팅 CSS는 전부 `.writing-king` 최상위 클래스 안으로 한정 |
| 문서 전체 이벤트가 남음 (키보드·클릭·화면 전환) | 라이팅 화면을 벗어날 때 모두 해제 (`useEffect` 정리 함수) |
| 배경음악 두 개 동시 재생 | 라이팅 화면을 나갈 때 라이팅 음악 정지 |
| 보카킹 로딩이 느려짐 | `/writing-king`은 들어갈 때만 불러오기 (`React.lazy`) |
| 라이팅 오류로 전체 화면 멈춤 | 라이팅 영역에 오류 경계(Error Boundary) |
| 빌드 실패로 배포 막힘 | 푸시 전 `npm run build` 확인 (실패해도 Vercel은 이전 배포 유지) |
| 저장 데이터 이름 충돌 | 라이팅 `localStorage` 키는 `writing-` 접두어 |
| 공통 파일 실수 수정 | 커밋 전 바뀐 파일 목록 확인, `authStore`는 읽기만 |

- 새 테이블은 `writing_`, `point_` 접두어, 기존 테이블은 변경하지 않음 (`ddl-auto: update`는 새 테이블만 추가)
- 채점 엔진은 프레임워크와 무관한 TypeScript 모듈로 옮기고, 원본과 같은 결과가 나오는지 테스트로 확인

### DB 설계 (초안)

**콘텐츠**
| 테이블 | 주요 컬럼 |
|--------|----------|
| `writing_levels` | lv, emoji, color, description, group(초/중/고), sort |
| `writing_days` | level_id, day_number, title, grammar_html |
| `writing_sentences` | day_id, seq, en, ko, alts(JSON), spell_chunks(JSON), echo_chunks(JSON) |
| `writing_quiz_items` | day_id, seq, kind(blank/pick), sentence, ko, answer, distractors(JSON), why |

**학습 기록**
| 테이블 | 주요 컬럼 | 비고 |
|--------|----------|------|
| `writing_day_progress` | user, day, grammar_read, spell_passed, block_passed, done, stars, best, first_correct, total, plays, first_ever, done_at | 학생×Day 1행 |
| `writing_said` | user, sentence, said_at | 따라 말하기 완료 문장 |
| `writing_wrong_log` | user, sentence, answer, error_types, mode(tile/type), round, kind(test/review), created_at | 리포트용, 학생×레벨 최대 1,500건 유지(원본과 동일) |
| `writing_miss_stats` | user, level, kind(spell/quiz), key(덩어리 또는 Day), count | 집계값만 저장 |
| `writing_review_stats` | user, sentence, tries, ok, last_at | 복습 미션 결과 |
| `writing_report_comments` | user, level, comment, teacher_id, updated_at | 선생님 한마디 |
| `writing_user_groups` | user, show_elementary, show_middle, show_high, updated_by, updated_at | 학생별 스테이지 그룹 노출 설정 (행이 없으면 전부 노출) |

**TTS 음성 저장 (공통)**
| 테이블 | 주요 컬럼 |
|--------|----------|
| `tts_audio` | text_hash(고유), text, voice, audio(mp3), created_at |

### TTS 비용 계획 (2026-11-29 조사, Azure 공식 가격 API 기준)
| 요금제 | 가격 |
|--------|------|
| F0 (무료, 현재 사용) | Neural 월 50만 자 무료, 초과 시 그 달은 발음 안 나옴 |
| S0 (종량제) | Neural 100만 자당 $15 |
| Neural HD | 100만 자당 $22 |

- 라이팅킹 전체 발음 대상: 서로 다른 문장·덩어리·예문 약 4,600개, 약 15만 자
- **저장 없이 매번 생성**: 학생 1명 Day 1개 ≈ 3,000자 → 41명 × 월 20 Day ≈ 월 250만 자 → 무료 한도 1주 내 소진, S0 기준 월 약 $37
- **DB에 저장해 재사용**: 전체를 한 번 만드는 데 약 15만 자(첫 달 무료 한도 안) → 이후 거의 0, 학생 수가 늘어도 비용 증가 없음
- 현재 `TtsService`는 메모리에만 최대 1,000개 저장 → 재배포마다 지워지고 라이팅 4,600개를 다 담지 못하므로 DB 저장으로 변경 필요
- 저장 용량: mp3 약 100MB 안팎 예상 (Railway MySQL 볼륨)
- 원본 HTML의 발음 보정(`read` → red 등)은 저장 키를 만들기 전에 적용 (보정된 문장 기준으로 저장)

**포인트·아바타 (공통)**
| 테이블 | 주요 컬럼 |
|--------|----------|
| `point_wallets` | user, coins(잔액), earned(누적) |
| `point_history` | user, amount(+/-), source(WRITING/VOCA/SHOP/ADMIN), reason, ref, created_at |
| `avatar_owned` | user, category, item_id |
| `avatar_equipped` | user, pet, hat, acc, bg, home, bed, toy, snack, plant |

- 아이템 목록과 가격은 SVG 그림과 함께 프론트 코드에 두고, 서버는 같은 가격표로 구매를 검증
- `point_history`는 Day·단계 단위로만 기록 (정답 1개마다 1건씩 쌓지 않음)

### 학생별 스테이지 그룹 노출 설정 (원본에 없는 추가 기능, 2026-11-29 요청)
로비의 "스테이지 선택"에 나오는 초등 / 중등 / 고등 그룹을 학생마다 다르게 보여준다.

- **기본값**: 세 그룹 모두 노출 (원본과 동일). 설정 행이 없는 학생은 전부 보임
- **관리자**: 학생별로 초등·중등·고등 노출 여부를 체크박스로 선택, 여러 학생 한 번에 적용 가능. 최소 한 그룹은 노출되어야 저장
- **학생 화면에 반영할 곳**
  - 로비 그룹 카드: 숨긴 그룹은 카드 자체를 표시하지 않음
  - 로비 상단 "12개 스테이지 · 224 Day" 개수: 노출된 그룹 기준으로 계산
  - Day 완료 후 "다음 스테이지로", 레벨 클리어 모달의 "다음 스테이지 시작": 다음 레벨이 숨긴 그룹이면 버튼 숨김 (예: 초등만 노출된 학생은 초등 6 완료 후 중등 1로 넘어가지 않음)
  - 주소를 직접 입력해 숨긴 그룹의 스테이지·Day로 들어오면 로비로 돌려보냄
- **서버 검증**: 숨긴 그룹의 Day 콘텐츠 조회·단계 결과 제출 API는 거부 (화면만 숨기는 것이 아니라 서버에서도 막음)
- **기존 기록**: 그룹을 숨겨도 진도·별·코인·오답 기록은 지우지 않음. 다시 노출하면 이어서 진행. 관리자 진도·리포트 화면에서는 숨긴 그룹 기록도 조회 가능

### 코인 부정 방지
- 원본은 정답 순간마다 브라우저에서 코인을 더하지만, 서버 방식에서는 **단계를 마칠 때 결과를 한 번에 제출** (정답 수, 콤보 수, 통과 여부)
- 서버가 단계의 문항 수로 최대 코인을 계산해 그 이상은 지급하지 않음
- 별 보상은 서버가 `writing_day_progress`의 이전 별과 비교해 늘어난 만큼만 지급

---

## 결정이 필요한 사항 (개발 착수 전)

| # | 항목 | 제안 |
|---|------|------|
| 1 | ~~writing-king 도메인과 로그인 공유 방식~~ | ✅ 결정(2026-11-29): voca-king-web 안에 `/writing-king` 경로로 추가, 로그인 후 선택 화면 |
| 2 | 포인트를 voca-king과 합칠지 | ⏸ 보류(2026-11-29): 라이팅킹 개발 완료 후 다시 검토. 그때까지 코인은 라이팅킹에서만 적립·사용하되, 나중에 합칠 수 있게 `point_` 테이블은 공통 구조(`source` 컬럼)로 만들어 둠 |
| 3 | ~~시작 코인~~ | ✅ 결정(2026-11-29): **입학 선물 100코인으로 시작** (원본과 동일). 기존 회원도 라이팅킹에 처음 들어올 때 1회 지급 |
| 4 | ~~학생의 "진행기록 초기화" 버튼~~ | ✅ 결정(2026-11-29): **관리자만 초기화 가능**. 학생 로비의 "진행기록 초기화" 버튼은 제거 |
| 5 | ~~선생님 한마디 작성 주체~~ | ✅ 결정(2026-11-29): **관리자 화면에서만 작성**. 학생 리포트에서는 읽기 전용(입력칸 제거) |
| 6 | ~~반(클래스)·선생님 권한~~ | ✅ 결정(2026-11-29): **관리자(ADMIN) 하나로 운영**, 반·선생님 권한은 만들지 않음 |
| 7 | ~~AI 문법 교정·자유 작문~~ | ✅ 결정(2026-11-29): **하지 않음**. 원본에 없는 기능이며 10월 기획서는 사용하지 않음. 채점은 원본의 규칙 기반 채점만 사용 |
| 8 | ~~TTS~~ | ✅ 결정(2026-11-29): **기존 Azure TTS 재사용 + 음성 DB 저장(재사용) + F0 무료 요금제 유지**. 월 50만 자를 넘기 시작하면 S0(종량제)로 전환. 실패 시 브라우저 음성 |

---

## Writing Phase 0: 사전 정리 (1일)
- [x] 결정 사항 확정 (1, 3~8 확정 / 2는 라이팅킹 완료 후 검토)
- [x] **TTS 음성 DB 저장** (결정 사항 8, 아래 "TTS 비용 계획" 참고) — 2026-12-18 완료: `tts_audio`(키=SHA-256(음성|속도|음질|소문자 문장)), 메모리 300개 + DB, 음질 48kbps(`azure.speech.format`로 변경 가능), 글자 제한 100→300자(라이팅 긴 문장 잘림 수정), `slow=true`(−25%)로 따라 말하기 천천히 듣기
  - `tts_audio` 테이블: 문장 해시(정규화한 문장 + 음성 이름), 원문, 음성 이름, mp3, 생성일
  - `TtsService`: 메모리 저장 → DB 저장으로 변경 (재배포·재시작해도 유지, 1,000개 제한 제거)
  - 보카킹 발음도 같은 저장소를 쓰므로 보카킹 비용도 함께 줄어듦 → 보카킹 발음 회귀 확인
- [x] 회원 삭제 시 `game_progress` 등 관련 데이터 함께 삭제하도록 수정 (2026-12-10, 실제 삭제 실패 발생 후 수정)
- [ ] 원본 HTML에서 `LEVELS` 추출 스크립트 작성 (원본이 갱신될 때 다시 쓸 수 있게)

## Writing Phase 1: 공통 포인트·아바타 (2-3일)
- [x] `point_wallets`, `point_history` 엔티티/API (2026-12-18, `com.vocaking.point`)
- [ ] `avatar_owned`, `avatar_equipped` 엔티티/API
- [x] 지갑 조회(지갑이 없으면 입학 선물 100코인으로 생성, `point_history`에 1회 기록) — `GET /api/points/me`
- [ ] 아이템 구매(가격 검증·잔액 차감), 착용 변경 API
- [x] 관리자용 지갑 조회·지급/차감 API (사유 필수) + 관리자 화면 "🪙 코인" 탭 (지급은 보유·누적 증가, 차감은 보유만 감소, 최근 내역 50건)
- [x] 회원 삭제 시 포인트 데이터 삭제

## Writing Phase 2: 콘텐츠 DB + 가져오기 (2-3일)
> 2026-12-18: 1차는 DB 대신 `resources/writing/levels.json`(원본 추출) + `GET /api/writing/levels`, `/levels/{lv}/days/{day}`로 제공 (보카킹 DB와 분리). 관리자 콘텐츠 편집이 필요해지면 DB로 이전
- [ ] `writing_levels`, `writing_days`, `writing_sentences`, `writing_quiz_items` 엔티티
- [ ] 추출한 JSON을 DB에 넣는 초기화 (`DataInitializer`처럼 비어 있을 때만)
- [ ] 콘텐츠 조회 API: 레벨 목록, 레벨별 Day 목록, Day 상세(문법 HTML·문장·퀴즈)
- [x] `writing_user_groups` 엔티티, 내 노출 그룹 조회 API(`GET /api/writing/groups`), 숨긴 그룹 콘텐츠 접근 거부(Day 상세 403)
- [ ] 건수 검증: 12레벨 / 224 Day / 1,792문장 / 1,280문항

## Writing Phase 3: 앱 골격 (3-4일)
- [ ] 로그인 후 선택 화면(`/select`): 보카킹 / 라이팅킹
- [ ] `/writing-king/**` 경로 추가 (`React.lazy` + 오류 경계), 라이팅 코드는 `src/writing/`에만
- [ ] 원본 CSS 테마 이식 (그래머킹 디자인, 다크 모드, kid 모드) → `.writing-king` 안으로 한정
- [ ] 화면: 로비 → 그룹 → 스테이지(CHAPTER·Day 타일) → Day 허브, 상단 HUD(이름·코인·BGM/SFX), 빵부스러기 내비게이션
- [x] 로비 그룹 카드·스테이지/Day 개수를 학생의 노출 그룹 기준으로 표시, 숨긴 그룹 주소 직접 접근 시 로비로 이동
- [ ] 로비 하단 "진행기록 초기화" 버튼은 만들지 않음 (결정 사항 4: 관리자만 초기화)
- [ ] 보카킹 화면 회귀 확인 (스타일·키 입력·배경음악)

## Writing Phase 4: STEP 1 문법포인트 · STEP 2 따라 말하기 (3-4일)
> 2026-12-18 완료: 진도 저장(`writing_day_progress`, `writing_said`, `GET /api/writing/progress`), 로비·스테이지·Day 허브에 실제 진도 표시
- [x] 문법 HTML 표시, 예문 ▶ 재생 (현재 콘텐츠는 원본 추출본이라 그대로 표시. 관리자 편집 기능을 만들 때 허용 태그 필터 추가)
- [x] 문법 학습 완료 기록 (따라말하기로 넘어갈 때, 원본 gkGram과 동일)
- [x] 따라 말하기: Listen → Listen again → Your turn → 칭찬, `ck` 덩어리 흐름(한 번 더 / 전체 문장 선택)
- [x] 목소리 판정: 마이크 VAD → 마이크를 못 쓰면 "✅ 따라 했어요" 버튼. 원본과 달리 목소리를 10초 못 잡으면 버튼도 함께 표시 (Web Speech 음성 인식 단계는 생략)
- [x] 발음 보정(과거형 read), 문장별 첫 완료 시 1코인 (`point_history`에 문장 단위 기록)
- [x] "천천히 한 번 더 듣기": 따라 말하기 창 안에서는 `slow=true`(SSML rate −25%)로 재생 (2026-12-18)
- [ ] 초등(Lv1~6) kid 모드 스타일, 배경음악·효과음 (Phase 10)

## Writing Phase 5: STEP 3 셀프테스트 + 채점 엔진 (5-7일)
> 2026-12-19 완료. 화면 클래스는 보카킹 스펠링 게임 CSS와 이름이 겹쳐(sp-slot, kb 등 33개) 원본 CSS를 `wkt-` 접두어로 자동 변환해 사용 (`frontend/voca-king-web/scripts/port_writing_test_css.py` → `src/writing/selftest.css`)
- [x] 채점 엔진 TS 모듈(`src/writing/test/grading.ts`): 원본과 11만 6천여 건 비교해 차이 0 (`scripts/check-writing-grading/run.sh`)
- [x] ① 문법 확인 퀴즈 (Lv9~12) + 퀴즈 복수전
- [x] ① 문장 spelling 연습 (Lv1~8): 보고 2번·안 보고 1번, 화면/물리 키보드(한글 상태 대응), 글자 날아가기·콤보 효과
- [x] ② 블록 게임: 맞은 앞부분 유지 재도전, 2번 틀리면 "정답 보고 넘어가기", 복수전
- [x] ③ 쓰기 집중: 전용 화면 키보드, 첫 글자/듣기 힌트, 복수전
- [x] 단계 잠금(①→②→③, 서버에서도 확인), `POST /api/writing/progress/{lv}/{day}/stage`, 별(★1~3) 계산, 오답 로그(`writing_wrong_log`, 학생×레벨 1,500건)·스펠링/퀴즈 실수(`writing_miss`) 저장
- [x] Day 완료 인증서(이름·별·완료 시각·결과표), 레벨 클리어 안내, 완료 화면 다시 보기

## Writing Phase 6: 보상·완료 화면 (2-3일)
> 2026-12-19 완료. 정답·콤보 코인은 화면에 바로 +1/+5로 보여주고, 실제 적립은 단계 통과 때 서버가 한 번에 (중간에 나가면 그 단계 코인은 적립 안 됨)
- [x] 코인 지급: 정답 1코인, 5콤보마다 +5 (콤보는 단계가 바뀌어도 이어짐), 새 별 1개당 10코인. 서버 상한: 정답 ≤ 문항 수×3, 콤보 ≤ 정답/5 올림, 별 코인은 이전 최고 별과 비교
- [x] Day 완료 보상 상자(MISSION CLEAR 도장·별·이번에 받은 코인·Total Coins), 인증서, 레벨 클리어 안내, 다음 Day/스테이지 이동
- [x] 다음 스테이지가 숨긴 그룹이면 버튼 숨김 (숨긴 그룹 레벨은 학생 화면 목록에서 빠짐)
- [x] 코인 획득법 화면 (`/writing-king/coins`, 상단 코인·로비 버튼에서 이동)

## Writing Phase 7: 아바타 꾸미기 (3-4일)
> 2026-12-20 완료. 그림 코드는 원본을 그대로 떼어 옴(`frontend/voca-king-web/scripts/port_writing_avatar.mjs` → `src/writing/avatar/draw.js`, 직접 수정 금지). 같은 스크립트가 서버 가격표 `resources/writing/avatar-items.json`(9종류 91개)도 만듦
- [x] `petSVG`, `roomSVG`와 아이템 그림 이식 (원본 함수 그대로, SVG 문자열)
- [x] 상점 화면(`/writing-king/avatar`): 친구·꾸미기 / 내 방 카테고리 탭, 미리보기, 구매(바로 착용), 착용 변경
- [x] 서버: `writing_avatar`(착용 JSON), `writing_avatar_items`(산 아이템·가격), 가격·보유는 서버 기준, 코인 차감(`PointService.spend`, 지갑 잠금)과 보유 기록 한 트랜잭션, 회원 삭제 시 정리
- [x] 로비 "내 방" 표시 + 아바타 꾸미기·코인 획득법 버튼

## Writing Phase 8: 학습 리포트 (2-3일)
> 2026-12-20 완료 (선생님 한마디 표시는 Phase 9 관리자 기능 때 연결)
- [x] 레벨 리포트 API `GET /api/writing/report/{lv}`: 서버는 원자료(오답·스펠링/퀴즈 실수·복습·최고 정답률·틀린 문장 원본)만 주고, 계산은 화면에서 원본 reportData 그대로 (`src/writing/report/reportData.ts`)
- [x] 리포트 화면(`/writing-king/report/:lv`), PDF 저장(html2pdf.js, 누를 때만 내려받음), 인쇄(리포트 종이만)
- [x] 입구: 스테이지 화면 "📊 학습 리포트" 버튼, 레벨 클리어 시 "🏆 레벨 리포트 보기", 레벨 완료 후 Day 완료 화면 "📊 학습 리포트 보기"
- [x] 학생 이름은 로그인 회원 이름 사용 (원본의 이름·한마디 입력칸 제거)
- [x] "선생님 한마디"는 관리자가 쓴 내용을 읽기 전용으로 표시 (결정 사항 5)
- [x] 많이 틀린 문장 복습 미션(상위 10개, 쓰기 집중 방식, 복수전) → `POST /api/writing/review/{lv}`: 문장별 복습 횟수·성공(`writing_review`), 오답(kind rev), 정답·콤보 코인(상한 검증), 회원 삭제 시 정리

## Writing Phase 9: 관리자 기능 (4-5일)
voca-king 관리자 페이지(`AdminPage.tsx`)에 라이팅 메뉴를 추가 (회원이 같으므로 한 화면에서 관리)
- [ ] **콘텐츠 관리**: 레벨/Day/문장/퀴즈 수정, 문법 HTML 편집 + 미리보기
- [ ] **원본 갱신 가져오기**: 새 원본 HTML의 JSON을 올리면 변경 내용 확인 후 반영 (원본이 계속 버전업되므로 필수)
- [x] **학생 진도**: 학생별 레벨·Day 완료, 별, 첫 도전 정답률, 최근 학습일 (관리자 ✍️ 라이팅 탭, 2026-12-20)
- [x] **학생 리포트**: 학생 리포트 보기·PDF, 레벨별 선생님 한마디 작성·수정 (`writing_report_comments`, 관리자만 저장 가능, 학생 리포트에 그대로 표시)
- [x] **오답 분석**: 전체/학생별 오답 유형 분포, 자주 틀리는 문장 상위 30개
- [x] **포인트 관리**: 학생별 코인 잔액·내역, 지급/차감(사유 기록) (🪙 코인 탭)
- [x] **진도 초기화**: 관리자만 가능 (결정 사항 4). 스펠링 실수는 Day 구분이 없어 Day 초기화 때는 남고 레벨·전체 초기화 때 지움. 학생별로 전체 / 레벨 / Day 단위 선택, 실행 전 확인 창
  - 지우는 것: Day 진도·별, 문법 학습·따라 말하기 기록, 오답·복습 기록
  - 코인·아바타는 진도 초기화로 지우지 않고 **포인트 관리**에서 따로 조정 (지급/차감 내역이 남도록)
- [x] **스테이지 그룹 노출 설정**: 학생 목록에서 초등·중등·고등 체크박스 (기본 전부 체크), 여러 학생 일괄 적용, 최소 1개 그룹 필수 (`writing_user_groups`)

## Writing Phase 10: 사운드·폴리싱 (2-3일)
> 2026-12-20 완료. 원본 BGM은 음원 파일이 아니라 Web Audio 합성이라 `<audio>` 방식 대신 원본 엔진 그대로 이식 (`src/writing/sound.ts`)
- [x] 효과음 14종(이미 이식, SFX 끄기 연결), 배경음악 3곡(문법·화면 이동 '포근한 산책', 따라 말하기 '통통 마림바', 셀프테스트·복습 '신나는 게임'), 발음·따라 말하기 중 음악 줄이기
- [x] 상단 BGM·SFX 켜기/끄기 버튼 (이 기기에 저장), 라이팅을 나가면 음악 멈춤, iOS 무음 스위치 대응(iOS 17+ audioSession)
- [x] 초등(Lv1~6) 화면 밝고 말랑한 분위기 (원본 body.kid → `.writing-king.wk-kid`, 기기 다크 모드면 어두운 초록)
- [x] 도장·콘페티 애니메이션, 반응형 (각 단계에서 이식 완료)
- [ ] 아이폰·패드 실기기 확인 (사용자 확인 필요)

## Writing Phase 11: 테스트·배포 (2-3일)
- [ ] 채점 엔진 결과를 원본 HTML과 비교 (레벨별 샘플 문장)
- [ ] 모바일(iOS/Android) 마이크·TTS·배경음악 확인
- [ ] Railway(백엔드) 배포 후 voca-king 기존 기능 회귀 확인
- [ ] voca-king-web Vercel 배포 후 `/writing-king` 동작과 보카킹 기존 화면 동시 확인

---

## Writing 예상 일정

| Phase | 내용 | 예상 기간 |
|-------|------|----------|
| 0 | 사전 정리 | 1일 |
| 1 | 공통 포인트·아바타 API | 2-3일 |
| 2 | 콘텐츠 DB + 가져오기 | 2-3일 |
| 3 | 앱 골격 | 3-4일 |
| 4 | 문법포인트 · 따라 말하기 | 3-4일 |
| 5 | 셀프테스트 + 채점 엔진 | 5-7일 |
| 6 | 보상·완료 화면 | 2-3일 |
| 7 | 아바타 꾸미기 | 3-4일 |
| 8 | 학습 리포트 | 2-3일 |
| 9 | 관리자 기능 | 4-5일 |
| 10 | 사운드·폴리싱 | 2-3일 |
| 11 | 테스트·배포 | 2-3일 |
| **총** | | **31-43일** |


---

## Writing 주의사항

1. **voca-king 보호**: 기존 테이블·API는 수정하지 않고 추가만. 공통 코드(회원 삭제 등)를 고칠 때는 voca-king 회귀 확인
2. **원본 우선**: 화면·게임 규칙·채점·문구는 원본 HTML과 동일하게. 원본이 갱신되면 가져오기 기능으로 반영
3. **기록 최소화**: 시도·키 입력 단위 로그 금지, 단계 결과와 오답만 저장
4. **코인은 서버가 계산**: 브라우저가 보낸 값은 최대치 검증 후 반영
5. **문법 HTML**: 관리자만 수정 가능, 표시할 때 허용 태그만 남김
6. **같은 앱 격리**: "보카킹에 영향 주지 않기 위한 규칙" 표를 매 작업마다 확인
