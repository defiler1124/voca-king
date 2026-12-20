/**
 * 아바타 꾸미기 (원본 gkAvatar · avPick · avBuy)
 * 아이템을 누르면 미리 보기 → 갖고 있거나 무료면 바로 바뀜, 아니면 아래 바에서 코인으로 구매(바로 착용)
 * 가격·보유 확인과 코인 차감은 서버가 함
 */
import { Fragment, useState } from 'react';
import { buyAvatar, equipAvatar } from '../api';
import { useWriting } from '../state';
import WkNav from '../components/WkNav';
import { PA, PA_CROP, PA_DEFAULT, PA_FACE, PA_ROOM, paItem, petSVG, roomSVG, type AvatarCategory, type AvatarLook } from '../avatar/draw';
import { SFX } from '../test/sfx';
import { coinToast } from '../test/coins';

const SUB: Record<string, string> = { egg: '처음 친구', pet: '동물 친구', bug: '곤충 친구' };

function errorMessage(e: unknown) {
  const m = (e as { response?: { data?: { error?: string } } })?.response?.data?.error;
  return m || '저장하지 못했어요. 인터넷 연결을 확인해 주세요.';
}

export default function AvatarScreen() {
  const { avatar, setAvatar, wallet, setWallet } = useWriting();
  const [cat, setCat] = useState<AvatarCategory>('pet');
  const [preview, setPreview] = useState<{ cat: AvatarCategory; id: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const av: AvatarLook = { ...PA_DEFAULT, ...(avatar?.look ?? {}) } as AvatarLook;
  const owned = new Set(avatar?.owned ?? []);
  const coins = avatar?.coins ?? wallet?.coins ?? 0;
  const earned = wallet?.earned ?? avatar?.earned ?? 0;
  const isOwned = (c: AvatarCategory, id: string) => paItem(c, id).p === 0 || owned.has(`${c}:${id}`);
  const look = preview ? { ...av, [preview.cat]: preview.id } : av;
  const pv = preview && paItem(preview.cat, preview.id);
  const isRoom = PA_ROOM.includes(cat);

  const apply = (s: Awaited<ReturnType<typeof equipAvatar>>) => {
    setAvatar(s);
    setWallet({ coins: s.coins, earned: s.earned });
  };

  const pick = async (id: string) => {
    if (busy) return;
    SFX.click();
    if (!isOwned(cat, id)) { setPreview({ cat, id }); return; }
    setPreview(null);
    if (av[cat] === id) return;
    const before = avatar;
    if (avatar) setAvatar({ ...avatar, look: { ...avatar.look, [cat]: id } });  // 바로 바뀐 것처럼
    setBusy(true);
    try { apply(await equipAvatar(cat, id)); }
    catch (e) { if (before) setAvatar(before); coinToast(errorMessage(e), 2600); }
    finally { setBusy(false); }
  };

  const buy = async () => {
    if (!preview || !pv || busy) return;
    setBusy(true);
    try {
      apply(await buyAvatar(preview.cat, preview.id));
      setPreview(null);
      SFX.star(2);
      coinToast(`<b>${pv.name}</b> 구매 완료! 바로 바꿨어요.`);
    } catch (e) {
      SFX.keyBad();
      coinToast(errorMessage(e), 2600);
    } finally { setBusy(false); }
  };

  let prevK: string | undefined;
  return (
    <div className="wk-stack" style={{ ['--accent' as string]: '#B48CFF' }}>
      <WkNav back={{ to: '/writing-king', label: '로비로' }} crumbs={[{ to: '/writing-king', label: '로비' }, { label: '아바타 꾸미기' }]} />
      <div className="wk-room">
        <div className="wk-room-pv" dangerouslySetInnerHTML={{ __html: roomSVG(look, 420) }} />
        <div className="wk-stack wk-gap-xs" style={{ minWidth: 0 }}>
          <p className="wk-eyebrow">My friend · My room</p>
          <h1 className="wk-display" style={{ fontSize: 28 }}>아바타 꾸미기</h1>
          <p className="wk-muted" style={{ margin: 0, fontSize: 13 }}>
            아이템을 누르면 미리 볼 수 있어요. 보유한 아이템은 바로 바뀌어요. 강아지·고양이 같은 <b>동물 친구</b>와 무당벌레·장수풍뎅이 같은 <b>곤충 친구</b>를 모으고, <b>내 방</b>도 꾸며 보세요!
          </p>
          <p className="wk-avcoins">
            <span className="wk-coin" aria-hidden="true">🪙</span>
            <span>쓸 수 있는 코인 <span style={{ color: 'var(--gold)' }}>{coins.toLocaleString()}</span></span>
            <small>(Total Coins {earned.toLocaleString()})</small>
          </p>
        </div>
      </div>

      {preview && pv && (
        <div className="wk-buybar">
          <span>{PA[preview.cat].label} · <b>{pv.name}</b></span>
          <span style={{ display: 'flex', gap: 8 }}>
            <button type="button" className="wk-btn wk-ghost" onClick={() => { SFX.click(); setPreview(null); }}>취소</button>
            <button type="button" className="wk-btn wk-buy" disabled={busy || coins < pv.p} onClick={buy}>
              {coins < pv.p ? `코인 부족 (${pv.p})` : busy ? '구매 중…' : `${pv.p}코인 구매`}
            </button>
          </span>
        </div>
      )}

      {([['친구 · 꾸미기', PA_FACE], ['내 방', PA_ROOM]] as const).map(([gl, cs]) => (
        <div key={gl} className="wk-catgrp">
          <span className="wk-gl">{gl}</span>
          <div className="wk-cats" role="tablist">
            {cs.map(c => (
              <button key={c} type="button" role="tab" aria-selected={c === cat} className={`wk-cat${c === cat ? ' wk-on' : ''}`}
                onClick={() => { SFX.click(); setCat(c); setPreview(null); }}>{PA[c].label}</button>
            ))}
          </div>
        </div>
      ))}

      <div className="wk-avgrid">
        {PA[cat].items.map(it => {
          const own = isOwned(cat, it.id), eq = av[cat] === it.id, sel = preview?.cat === cat && preview.id === it.id;
          const mini = { ...av, [cat]: it.id };
          const head = cat === 'pet' && it.k && it.k !== prevK ? <p className="wk-avsub">{SUB[it.k] ?? ''}</p> : null;
          prevK = it.k;
          return (
            <Fragment key={it.id}>
            {head}
            <button type="button" aria-label={it.name} onClick={() => pick(it.id)}
              className={`wk-avi${isRoom ? ' wk-desk' : ''}${eq ? ' wk-eq' : ''}${sel ? ' wk-sel' : ''}`}>
              <span dangerouslySetInnerHTML={{ __html: isRoom ? roomSVG(mini, 96, PA_CROP[cat]) : petSVG(mini, 64) }} />
              <span className="wk-nm">{it.name}</span>
              <span className="wk-pr">{eq ? '사용 중' : own ? '보유' : <><span className="wk-coin" aria-hidden="true">🪙</span>{it.p}</>}</span>
            </button>
            </Fragment>
          );
        })}
      </div>
    </div>
  );
}
