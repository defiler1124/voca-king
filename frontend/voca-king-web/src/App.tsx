/**
 * VOCA KING 메인 앱 컴포넌트
 *
 * 라우팅 설정 및 인증 상태 관리
 */
import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useAuthStore } from './stores/authStore';
import { initTTS } from './utils/tts';

// 페이지 컴포넌트
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import HomePage from './pages/HomePage';
import HomePageV2 from './pages/HomePageV2';
import AdminPage from './pages/AdminPage';
import WritingErrorBoundary from './writing/WritingErrorBoundary';
import { writingReturnPath } from './writing/returnPath';

// 라이팅킹: /writing-king 에 들어갈 때만 코드를 불러옴 (보카킹 사용자는 내려받지 않음)
const WritingKingApp = lazy(() => import('./writing/WritingKingApp'));

/**
 * Protected Route 컴포넌트
 * 로그인하지 않은 사용자는 로그인 페이지로 리다이렉트
 */
function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { token, user, checkAuth } = useAuthStore();
  const location = useLocation();

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  if (!token) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  // 인증 확인 중
  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--bg)]">
        <div className="text-[var(--text2)]">로딩 중...</div>
      </div>
    );
  }

  return <>{children}</>;
}

/**
 * Public Route 컴포넌트
 * 이미 로그인한 사용자는 홈으로 리다이렉트
 */
function PublicRoute({ children }: { children: React.ReactNode }) {
  const { token } = useAuthStore();
  const location = useLocation();

  if (token) {
    return <Navigate to={writingReturnPath(location.state) ?? '/'} replace />;
  }

  return <>{children}</>;
}

function App() {
  // TTS 초기화 (모바일 지원)
  useEffect(() => {
    initTTS();
  }, []);

  return (
    <BrowserRouter>
      <Routes>
        {/* 공개 라우트 */}
        <Route
          path="/login"
          element={
            <PublicRoute>
              <LoginPage />
            </PublicRoute>
          }
        />
        <Route
          path="/register"
          element={
            <PublicRoute>
              <RegisterPage />
            </PublicRoute>
          }
        />

        {/* 보호된 라우트 - V2가 기본 */}
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <HomePageV2 />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin"
          element={
            <ProtectedRoute>
              <AdminPage />
            </ProtectedRoute>
          }
        />

        {/* 라이팅킹 (보카킹과 분리된 별도 앱) */}
        <Route
          path="/writing-king/*"
          element={
            <ProtectedRoute>
              <WritingErrorBoundary>
                <Suspense fallback={<div style={{ minHeight: '100vh', background: '#0B0D1A' }} />}>
                  <WritingKingApp />
                </Suspense>
              </WritingErrorBoundary>
            </ProtectedRoute>
          }
        />

        {/* V1 레거시 버전 */}
        <Route
          path="/v1"
          element={
            <ProtectedRoute>
              <HomePage />
            </ProtectedRoute>
          }
        />

        {/* 404 리다이렉트 */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
