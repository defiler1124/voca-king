/**
 * 라이팅킹 앱 (/writing-king/**)
 *
 * 보카킹과 분리 원칙:
 * - 라이팅 코드는 src/writing/ 에만 둔다 (App.tsx에서 React.lazy로 이 경로에 들어갈 때만 불러옴)
 * - CSS는 전부 .writing-king 안으로 한정 (writing-king.css)
 * - authStore는 읽기만 한다
 */
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { setSpeechDuckHandler } from '../utils/tts';
import { bgmDuckSpeech, bgmMount, bgmSetSong, bgmUnmount, getSoundPrefs, setSoundPrefs, type SongName } from './sound';
import { SFX } from './test/sfx';
import { useAuthStore } from '../stores/authStore';
import { getAvatar, getMyGroups, getWritingLevels, getWritingProgress, type AvatarState, type WritingDayProgress, type WritingLevelSummary } from './api';
import { getMyWallet, type Wallet } from '../services/pointApi';
import { WritingContext, dayKey, emptyDay } from './state';
import Lobby from './screens/Lobby';
import GroupScreen from './screens/GroupScreen';
import StageScreen from './screens/StageScreen';
import DayHub from './screens/DayHub';
import StudyScreen from './screens/StudyScreen';
import CoinGuide from './screens/CoinGuide';
import AvatarScreen from './screens/AvatarScreen';
import ReportScreen from './report/ReportScreen';
import ReviewScreen from './report/ReviewScreen';
import { COIN_EVENT } from './test/coins';
import './writing-king.css';

const FONT_LINK_ID = 'writing-king-fonts';
const FONT_URL = 'https://fonts.googleapis.com/css2?family=Baloo+2:wght@500;700;800&family=Noto+Sans+KR:wght@400;500;700;800;900&family=Playfair+Display:ital,wght@0,600;0,700;1,500;1,600&family=Noto+Serif+KR:wght@500;600;700&family=Chakra+Petch:wght@500;600;700&family=IBM+Plex+Sans+KR:wght@400;500;600;700&display=swap';

export default function WritingKingApp() {
  const { user, logout } = useAuthStore();
  const [levels, setLevels] = useState<WritingLevelSummary[] | null>(null);
  const [error, setError] = useState(false);
  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [avatar, setAvatar] = useState<AvatarState | null>(null);
  const [progress, setProgress] = useState<Record<string, WritingDayProgress>>({});

  // 원본과 같은 글꼴 (라이팅에 들어올 때만 추가)
  useEffect(() => {
    if (!document.getElementById(FONT_LINK_ID)) {
      const link = document.createElement('link');
      link.id = FONT_LINK_ID;
      link.rel = 'stylesheet';
      link.href = FONT_URL;
      document.head.appendChild(link);
    }
  }, []);

  // 배경음악: 라이팅에 있는 동안만 (원본 bgmStart · 발음 중 줄이기)
  const [sound, setSound] = useState(getSoundPrefs);
  useEffect(() => {
    bgmMount();
    setSpeechDuckHandler(bgmDuckSpeech);
    return () => { setSpeechDuckHandler(null); bgmUnmount(); };
  }, []);
  const toggleSound = (k: 'bgm' | 'sfx') => {
    setSoundPrefs({ [k]: !sound[k] });
    setSound(getSoundPrefs());
    if (k === 'sfx') SFX.click();
  };

  // 화면에 맞는 곡 · 초등(Lv1~6) 화면은 밝고 말랑한 분위기 (원본 bgmSetSong · gkKid)
  const { pathname } = useLocation();
  const song: SongName = /\/study\/speak/.test(pathname) ? 'writing' : /\/study\/test|\/review$/.test(pathname) ? 'test' : 'grammar';
  useEffect(() => { bgmSetSong(song); }, [song]);
  const stageLv = Number(pathname.match(/\/stage\/(\d+)/)?.[1] ?? 0);
  const kid = /\/group\/e$/.test(pathname) || (stageLv >= 1 && stageLv <= 6);

  // 탭 제목 (나갈 때 원래대로)
  useEffect(() => {
    const prev = document.title;
    document.title = 'Writing King';
    return () => { document.title = prev; };
  }, []);

  useEffect(() => {
    // 관리자가 숨긴 그룹(초등·중등·고등)의 스테이지는 목록에서 뺌 (설정을 못 불러오면 전부 보임)
    Promise.all([getWritingLevels(), getMyGroups().catch(() => null)])
      .then(([all, g]) => setLevels(g && (g.e || g.m || g.h) ? all.filter(l => g[l.group]) : all))
      .catch(() => setError(true));
    getWritingProgress()
      .then(list => setProgress(Object.fromEntries(list.map(p => [dayKey(p.lv, p.day), p]))))
      .catch(() => {});  // 진도를 못 불러와도 학습은 가능
    // 코인은 못 불러오거나 형식이 달라도 학습은 계속
    getMyWallet().then(w => { if (typeof w?.earned === 'number') setWallet(w); }).catch(() => {});
    getAvatar().then(a => { if (a?.look) setAvatar(a); }).catch(() => {});  // 못 불러오면 기본 모습
  }, []);

  // 셀프테스트 정답·콤보 코인: 화면 숫자를 바로 올리고, 단계 통과 때 서버 값으로 맞춤
  const [bumpN, setBumpN] = useState(0);
  useEffect(() => {
    const on = (e: Event) => {
      const n = (e as CustomEvent<number>).detail;
      setWallet(w => (w ? { coins: w.coins + n, earned: w.earned + n } : w));
      setBumpN(k => k + 1);
    };
    window.addEventListener(COIN_EVENT, on);
    return () => window.removeEventListener(COIN_EVENT, on);
  }, []);

  const patchDay = useCallback((lv: number, day: number, patch: Partial<WritingDayProgress>) => {
    setProgress(prev => {
      const k = dayKey(lv, day);
      return { ...prev, [k]: { ...(prev[k] ?? emptyDay(lv, day)), ...patch } };
    });
  }, []);

  const state = useMemo(
    () => ({ levels: levels ?? [], progress, wallet, setWallet, avatar, setAvatar, patchDay }),
    [levels, progress, wallet, avatar, patchDay],
  );

  return (
    <div className={`writing-king${kid ? ' wk-kid' : ''}`}>
      <header className="wk-hud">
        <div className="wk-hud-in">
          <div className="wk-hudl">
            <p className="wk-brand">Writing King<span>by 플로우어학원</span></p>
            <div className="wk-snds">
              <button type="button" className="wk-snd" aria-pressed={sound.bgm} aria-label={`배경음악 ${sound.bgm ? '끄기' : '켜기'}`} onClick={() => toggleSound('bgm')}>BGM</button>
              <button type="button" className="wk-snd" aria-pressed={sound.sfx} aria-label={`효과음 ${sound.sfx ? '끄기' : '켜기'}`} onClick={() => toggleSound('sfx')}>SFX</button>
            </div>
          </div>
          <div className="wk-hudr">
            <div className="wk-player">
              <span className="wk-plabel">플레이어:</span>
              <b>{user?.name}</b>
              <button type="button" className="wk-logout" onClick={() => { if (window.confirm('로그아웃할까요?')) logout(); }}>로그아웃</button>
            </div>
            {wallet && (
              <Link to="/writing-king/coins" className="wk-coinbig" id="wk-coinbig" aria-label={`Total Coins ${wallet.earned} · 코인 획득법 보기`}>
                <span className="wk-coin" aria-hidden="true">🪙</span>
                <b key={bumpN} className={bumpN ? 'wk-bump' : undefined}>{wallet.earned.toLocaleString()}</b>
                <small>Total Coins</small>
              </Link>
            )}
          </div>
        </div>
      </header>

      <main className="wk-main">
        {error ? (
          <p className="wk-muted wk-center">학습 내용을 불러오지 못했어요. 잠시 후 새로고침해 주세요.</p>
        ) : !levels ? (
          <p className="wk-muted wk-center">불러오는 중…</p>
        ) : (
          <WritingContext.Provider value={state}>
            <Routes>
              <Route index element={<Lobby />} />
              <Route path="group/:g" element={<GroupScreen />} />
              <Route path="stage/:lv" element={<StageScreen />} />
              <Route path="stage/:lv/day/:day" element={<DayHub />} />
              <Route path="stage/:lv/day/:day/study/:tab" element={<StudyScreen />} />
              <Route path="coins" element={<CoinGuide />} />
              <Route path="avatar" element={<AvatarScreen />} />
              <Route path="report/:lv" element={<ReportScreen />} />
              <Route path="report/:lv/review" element={<ReviewScreen />} />
              <Route path="*" element={<Navigate to="/writing-king" replace />} />
            </Routes>
          </WritingContext.Provider>
        )}
      </main>

      <footer className="wk-foot">
        <div className="wk-foot-brand">👑 Writing King by 플로우어학원</div>
        <div className="wk-foot-legal">© 2026 플로우어학원. All Rights Reserved.</div>
      </footer>
    </div>
  );
}
