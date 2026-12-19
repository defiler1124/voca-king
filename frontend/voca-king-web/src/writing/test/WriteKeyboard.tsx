/**
 * 쓰기 집중 화면 키보드 (원본 wkbHtml · wkbWire)
 * ⇧ 한 번: 다음 글자만 대문자 · 두 번 빠르게: 대문자 고정. 문장 시작·마침표 뒤는 자동 대문자
 */
import { useRef, useState } from 'react';
import { SFX } from './sfx';

const ROWS: string[][] = [[...'qwertyuiop'], [...'asdfghjkl'], ['SHIFT', ...'zxcvbnm', 'BS'], [',', "'", 'SP', '.', '?', '!']];

interface Props {
  input: React.RefObject<HTMLInputElement | null>;
  value: string;
  setValue: (v: string) => void;
  disabled: boolean;
}

export default function WriteKeyboard({ input, value, setValue, disabled }: Props) {
  const [shift, setShift] = useState(false);
  const [lock, setLock] = useState(false);
  const lastShift = useRef(0);
  const auto = !value.trim() || /[.?!]\s*$/.test(value);
  const upper = shift || lock || auto;

  const insert = (t: string) => {
    const el = input.current;
    const a = el?.selectionStart ?? value.length, b = el?.selectionEnd ?? a;
    const next = value.slice(0, a) + t + value.slice(b);
    setValue(next);
    requestAnimationFrame(() => { try { el?.setSelectionRange(a + t.length, a + t.length); } catch { /* 무시 */ } });
  };

  const press = (k: string, btn: HTMLElement) => {
    if (disabled) return;
    btn.classList.remove('wkt-press'); void btn.offsetWidth; btn.classList.add('wkt-press');
    if (k === 'SHIFT') {
      const now = Date.now();
      if (now - lastShift.current < 350) { setLock(!lock); setShift(false); }
      else if (lock) { setLock(false); setShift(false); }
      else setShift(!shift);
      lastShift.current = now; SFX.click();
      return;
    }
    if (k === 'BS') {
      const el = input.current;
      const a = el?.selectionStart ?? value.length, z = el?.selectionEnd ?? a;
      if (a !== z) { setValue(value.slice(0, a) + value.slice(z)); requestAnimationFrame(() => el?.setSelectionRange(a, a)); }
      else if (a > 0) { setValue(value.slice(0, a - 1) + value.slice(a)); requestAnimationFrame(() => el?.setSelectionRange(a - 1, a - 1)); }
      SFX.tileBack();
      return;
    }
    const ch = k === 'SP' ? ' ' : k;
    insert(/^[a-z]$/.test(ch) && upper ? ch.toUpperCase() : ch);
    if (shift && /^[a-z]$/.test(ch)) setShift(false);
    SFX.key(Math.min(value.length + 1, 12));
  };

  return (
    <div className="wkt-kb wkt-wkb" onMouseDown={e => { if ((e.target as HTMLElement).closest('.wkt-key')) e.preventDefault(); }}>
      {ROWS.map((r, ri) => (
        <div key={ri} className="wkt-kb-row">
          {r.map(k => {
            if (k === 'SHIFT') return <button key={k} type="button" aria-label="대문자" className={`wkt-key wkt-wk-fn${upper ? ' wkt-on' : ''}${lock ? ' wkt-lock' : ''}`} onClick={e => press(k, e.currentTarget)}>⇧</button>;
            if (k === 'BS') return <button key={k} type="button" aria-label="지우기" className="wkt-key wkt-wk-fn" onClick={e => press(k, e.currentTarget)}>⌫</button>;
            if (k === 'SP') return <button key={k} type="button" aria-label="띄어쓰기" className="wkt-key wkt-wk-space" onClick={e => press(k, e.currentTarget)}>space</button>;
            return <button key={k} type="button" className={`wkt-key${/[a-z]/.test(k) ? '' : ' wkt-wk-p'}`} onClick={e => press(k, e.currentTarget)}>{/[a-z]/.test(k) && upper ? k.toUpperCase() : k}</button>;
          })}
        </div>
      ))}
    </div>
  );
}
