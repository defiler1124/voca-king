/**
 * 셀프테스트 화면 효과 (원본 keyFly · popBurst · wordCelebrate · comboFx)
 * 효과 요소는 .writing-king 안에 붙여 라이팅 CSS(.writing-king .wkt-...)가 적용되게 함
 */
import { SFX } from './sfx';
import { confetti } from '../speech';

const root = () => document.querySelector('.writing-king') as HTMLElement | null;
const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];

export const PRAISE1 = ['Great! 🎉', 'Good job! 👍', 'Nice! ✨', 'Yay! 🥳', 'Super! 🌟', 'Cool! 😎', 'Well done! 💛'];
export const PRAISE2 = ['Amazing! 🤩', 'Perfect! 💯', '기억력 대장! 🧠', '스펠링 마법사! 🪄', '스펠링 킹! 👑', '박수 짝짝짝! 👏', '머릿속에 쏙! 💡', '우와, 완벽해! 🌈'];

export function fireConfetti(n: number) {
  confetti(root(), n);
}

/** 글자 칸에 '팡!' 터지는 효과 */
export function popBurst(el: Element) {
  const host = root(); if (!host) return;
  const r = el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  const cols = ['#ff5fa2', '#ffcf3f', '#57d16b', '#4fb3ff', '#a77bff', '#ff8a3d'], sh = ['★', '✦', '●', '♥'];
  const ring = document.createElement('div'); ring.className = 'wkt-pop-ring'; ring.style.cssText = `left:${cx}px;top:${cy}px`;
  host.appendChild(ring); setTimeout(() => ring.remove(), 500);
  for (let i = 0; i < 12; i++) {
    const q = document.createElement('div'), ang = (i / 12) * Math.PI * 2 + Math.random() * 0.4, d = 90 + Math.random() * 70;
    q.className = 'wkt-pop-bit'; q.textContent = sh[i % 4];
    q.style.cssText = `left:${cx}px;top:${cy}px;color:${cols[i % 6]};font-size:${18 + Math.random() * 14}px`;
    host.appendChild(q);
    if (q.animate) {
      q.animate([{ transform: 'translate(-50%,-50%) scale(.4)', opacity: 1 }, { transform: `translate(calc(-50% + ${Math.cos(ang) * d}px), calc(-50% + ${Math.sin(ang) * d}px)) scale(1.1) rotate(${Math.random() * 360}deg)`, opacity: 0 }],
        { duration: 520 + Math.random() * 200, easing: 'cubic-bezier(.2,.8,.3,1)' }).onfinish = () => q.remove();
    } else setTimeout(() => q.remove(), 600);
  }
}

/** 누른 키의 글자가 칸으로 날아가 들어가는 효과 */
export function keyFly(btn: Element | null, slot: HTMLElement | null, ch: string) {
  if (!slot) return;
  slot.classList.add('wkt-wait');
  const land = () => { slot.classList.remove('wkt-wait', 'wkt-pop'); void slot.offsetWidth; slot.classList.add('wkt-pop'); popBurst(slot); };
  const host = root();
  if (!btn || !host || !document.body.animate) { land(); return; }
  const a = btn.getBoundingClientRect(), b = slot.getBoundingClientRect();
  const f = document.createElement('div'); f.className = 'wkt-key-fly'; f.textContent = ch;
  f.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px`;
  host.appendChild(f);
  const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2), lift = Math.min(-60, dy * 0.35 - 40), spin = (Math.random() < 0.5 ? -1 : 1) * 200;
  const an = f.animate([{ transform: 'translate(0,0) scale(1) rotate(0deg)' }, { transform: `translate(${dx * 0.5}px,${dy * 0.5 + lift}px) scale(1.35) rotate(${spin / 2}deg)`, offset: 0.55 }, { transform: `translate(${dx}px,${dy}px) scale(.9) rotate(${spin}deg)` }],
    { duration: 330, easing: 'cubic-bezier(.3,.6,.4,1)' });
  let done = false;
  const boom = () => {
    if (done) return; done = true; land(); f.classList.add('wkt-boom');
    const bx = f.animate([{ transform: `translate(${dx}px,${dy}px) scale(.9)`, opacity: 1 }, { transform: `translate(${dx}px,${dy}px) scale(3.2)`, opacity: 0.9, offset: 0.55 }, { transform: `translate(${dx}px,${dy}px) scale(5)`, opacity: 0 }], { duration: 340, easing: 'ease-out' });
    bx.onfinish = () => f.remove(); setTimeout(() => f.remove(), 600);
  };
  an.onfinish = boom; setTimeout(boom, 700);
}

/** 덩어리·문장 완성 축하 (lv 2 = 안 보고 한 번에) */
export function wordCelebrate(lv: number, anchor: Element | null, card: Element | null) {
  if (lv >= 2) SFX.wordDone(); else SFX.ok();
  const host = root(); if (!host) return;
  if (anchor) { anchor.classList.remove('wkt-wave'); void (anchor as HTMLElement).offsetWidth; anchor.classList.add('wkt-wave'); }
  const r = anchor ? anchor.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight / 2, width: 0, height: 0 };
  const box = document.createElement('div'); box.className = 'wkt-wc wkt-lv' + lv;
  box.style.left = r.left + r.width / 2 + 'px'; box.style.top = r.top + r.height / 2 + 'px';
  box.innerHTML = '<div class="wkt-wc-ring"></div><div class="wkt-wc-ring wkt-r2"></div><div class="wkt-wc-txt"></div>';
  (box.querySelector('.wkt-wc-txt') as HTMLElement).textContent = pick(lv >= 2 ? PRAISE2 : PRAISE1);
  const em = lv >= 2 ? ['🌟', '💖', '🎉', '👑', '🌈', '💎', '🍭'] : ['⭐', '✨', '💛', '🎈', '💗'], n = lv >= 2 ? 22 : 12;
  for (let i = 0; i < n; i++) {
    const q = document.createElement('span'); q.className = 'wkt-wc-p'; q.textContent = pick(em);
    const a = Math.PI * 2 * i / n + Math.random() * 0.3, d = (lv >= 2 ? 130 : 90) + Math.random() * 60;
    q.style.setProperty('--dx', Math.cos(a) * d + 'px'); q.style.setProperty('--dy', Math.sin(a) * d + 'px'); q.style.fontSize = 18 + Math.random() * 16 + 'px';
    box.appendChild(q);
  }
  host.appendChild(box); setTimeout(() => box.remove(), 1500);
  if (card) { card.classList.remove('wkt-yay'); void (card as HTMLElement).offsetWidth; card.classList.add('wkt-yay'); }
  fireConfetti(lv >= 2 ? 30 : 10);
}

/** 콤보 효과 (스펠링 덩어리 연속 성공) */
export function comboFx(n: number) {
  const host = root(); if (!host) return;
  const tier = n >= 8 ? 3 : n >= 5 ? 2 : 1;
  const msg = tier === 3 ? pick(['🌈 스펠링 왕 탄생!', '👑 전설이 되는 중!', '🦄 아무도 못 말려!']) : tier === 2 ? pick(['⚡ 눈부신 실력!', '🚀 하늘까지 날아올라!', '🌟 멈출 수가 없어!']) : pick(['🔥 신난다!', '💪 계속 가 보자!', '✨ 점점 빨라져!', '🎵 리듬 탔어!']);
  const box = document.createElement('div'); box.className = 'wkt-cfx wkt-t' + tier;
  box.innerHTML = `<div class="wkt-cfx-rays"></div><div class="wkt-cfx-core"><div class="wkt-cfx-n">${n}</div><div class="wkt-cfx-l">COMBO!</div><div class="wkt-cfx-m"></div></div>`;
  (box.querySelector('.wkt-cfx-m') as HTMLElement).textContent = msg;
  const em = tier === 3 ? ['🌈', '👑', '💎', '🌟', '🦄'] : tier === 2 ? ['⚡', '🌟', '💥', '✨'] : ['🔥', '⭐', '✨'];
  for (let i = 0; i < 10 + tier * 6; i++) {
    const q = document.createElement('span'); q.className = 'wkt-cfx-p'; q.textContent = pick(em);
    const a = Math.random() * Math.PI * 2, rr = 110 + Math.random() * 120;
    q.style.setProperty('--dx', Math.cos(a) * rr + 'px'); q.style.setProperty('--dy', Math.sin(a) * rr + 'px'); q.style.animationDelay = Math.random() * 0.15 + 's';
    box.appendChild(q);
  }
  host.appendChild(box); SFX.ok(); if (tier >= 2) fireConfetti(30 * tier);
  setTimeout(() => box.remove(), 1700);
}
