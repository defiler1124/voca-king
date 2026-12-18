/**
 * 로그인 후 돌아갈 라이팅킹 주소
 * 로그인 전에 /writing-king 으로 왔던 경우만 그 주소를 돌려주고, 그 외(보카킹·관리자)는 null → 기존 동작 유지
 */
export function writingReturnPath(state: unknown): string | null {
  const from = (state as { from?: string } | null)?.from;
  return from && from.startsWith('/writing-king') ? from : null;
}
