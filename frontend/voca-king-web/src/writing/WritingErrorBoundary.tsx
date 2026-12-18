/**
 * 라이팅킹 오류 경계: 라이팅 화면에서 오류가 나도 그 안에서만 오류 화면 표시
 * (App.tsx에서 미리 불러오므로 가볍게 유지)
 */
import { Component, type ReactNode } from 'react';

interface State {
  hasError: boolean;
}

export default class WritingErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: unknown) {
    console.error('Writing King error', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16, background: '#0B0D1A', color: '#EEF0FF', padding: 24, textAlign: 'center' }}>
          <div style={{ fontSize: 48 }}>😢</div>
          <p style={{ margin: 0, fontSize: 16 }}>라이팅킹을 불러오지 못했어요.</p>
          <button
            onClick={() => window.location.reload()}
            style={{ padding: '12px 20px', borderRadius: 12, border: 'none', background: '#3BD5F5', color: '#0B0D1A', fontWeight: 700, cursor: 'pointer' }}
          >
            다시 시도
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
