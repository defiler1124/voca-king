/**
 * 셀프테스트 코인 (원본 gkAnswer · gkCoin · gkFloat)
 * - 정답 1개 1코인, 연속 5개 정답마다 +5코인 (틀리면 콤보 0부터)
 * - 화면에는 바로 +1 / +5 를 띄우고, 실제 적립은 단계 통과 때 서버가 한 번에 (정답·콤보 수를 상한으로 검증)
 * - 콤보는 원본처럼 페이지를 떠나기 전까지 단계가 바뀌어도 이어짐
 */
import { SFX } from './sfx';

export const ANSWER_COIN = 1, COMBO_N = 5, COMBO_COIN = 5, STAR_COIN = 10;

/** 한 단계 동안 모은 정답·콤보 수 (단계 통과 때 서버로 보냄) */
export interface CoinTally { correct: number; combos: number }
export const newTally = (): CoinTally => ({ correct: 0, combos: 0 });

/** 화면 코인 숫자 변경 이벤트 (WritingKingApp 이 받아 HUD 를 바로 올림) */
export const COIN_EVENT = 'wk-coin';

let streak = 0;
const root = () => document.querySelector('.writing-king') as HTMLElement | null;

/** 원본 gkFloat: 요소 위로 '+n 코인' 이 떠오름 */
export function coinFloat(el: Element | null | undefined, text: string) {
  const host = root();
  const target = el ?? document.getElementById('wk-coinbig');
  if (!host || !target) return;
  const r = target.getBoundingClientRect();
  if (!r.width && !r.height) return;
  const f = document.createElement('div');
  f.className = 'wk-gfloat';
  f.textContent = text;
  f.style.left = Math.max(8, Math.min(innerWidth - 110, r.left + r.width / 2 - 30)) + 'px';
  f.style.top = Math.max(60, r.top - 6) + 'px';
  host.appendChild(f);
  setTimeout(() => f.remove(), 950);
}

export function coinToast(html: string, ms = 2000) {
  const host = root(); if (!host) return;
  const t = document.createElement('div');
  t.className = 'wk-toast wk-toast-pop';
  t.innerHTML = html;
  host.appendChild(t);
  setTimeout(() => t.remove(), ms);
}

function bump(n: number, el?: Element | null) {
  window.dispatchEvent(new CustomEvent(COIN_EVENT, { detail: n }));
  coinFloat(el, `+${n} 코인`);
}

/** 원본 gkAnswer: 맞히면 1코인 + 5콤보 보너스, 틀리면 콤보 초기화 */
export function answerCoin(tally: CoinTally, ok: boolean, el?: Element | null) {
  if (!ok) { streak = 0; return; }
  tally.correct++; streak++;
  bump(ANSWER_COIN, el);
  if (streak % COMBO_N === 0) {
    tally.combos++;
    const n = streak;
    setTimeout(() => {
      bump(COMBO_COIN, el && el.isConnected ? el : null);
      SFX.star(1);
      coinToast(`🔥 <b>${n}콤보!</b> 보너스 <b>+${COMBO_COIN} 코인</b>`);
    }, 350);
  }
}
