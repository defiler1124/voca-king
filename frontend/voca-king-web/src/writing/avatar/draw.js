/* eslint-disable */
// @ts-nocheck
/**
 * ⚠️ 자동 생성 파일 — 직접 수정하지 말 것
 * 원본 Writing King HTML의 아바타 그림 코드(애완동물·곤충 친구, 내 방)를 그대로 옮김
 * 다시 만들기: node scripts/port_writing_avatar.mjs "<원본 html>"
 * 그림은 고정 문자열로만 만들어지고 사용자 입력이 들어가지 않음
 */
/* ================= AVATAR: 애완동물 · 곤충 친구 =================
   그래머 킹과 같은 방식: 처음엔 알 하나, 코인으로 친구·모자·장식·벽지와 '내 방' 소품을 사요.
   아바타 칸(120×120)은 머리 중심 (60,60) 반지름 30에 맞춰 그려서 모자·안경·목 장식이 모든 친구에게 맞아요. */
const PA={
  pet:{label:'친구', items:[
    {id:'egg',name:'알',p:0,k:'egg'},
    {id:'chick',name:'병아리',p:60,k:'pet'},{id:'puppy',name:'강아지',p:100,k:'pet'},{id:'kitty',name:'고양이',p:100,k:'pet'},
    {id:'hamster',name:'햄스터',p:120,k:'pet'},{id:'bunny',name:'토끼',p:150,k:'pet'},{id:'goldfish',name:'금붕어',p:160,k:'pet'},
    {id:'turtle',name:'거북이',p:180,k:'pet'},{id:'parrot',name:'앵무새',p:220,k:'pet'},{id:'hedgehog',name:'고슴도치',p:260,k:'pet'},
    {id:'ladybug',name:'무당벌레',p:120,k:'bug'},{id:'snail',name:'달팽이',p:140,k:'bug'},{id:'bee',name:'꿀벌',p:180,k:'bug'},
    {id:'ant',name:'개미',p:150,k:'bug'},{id:'butterfly',name:'나비',p:280,k:'bug'},{id:'dragonfly',name:'잠자리',p:320,k:'bug'},
    {id:'stag',name:'사슴벌레',p:380,k:'bug'},{id:'rhino',name:'장수풍뎅이',p:450,k:'bug'},{id:'firefly',name:'반딧불이',p:520,k:'bug'}]},
  hat:{label:'모자', items:[
    {id:'none',name:'없음',p:0},{id:'ribbon',name:'리본',p:60},{id:'cap',name:'캡모자',p:90},{id:'beanie',name:'비니',p:110},
    {id:'party',name:'파티 모자',p:130},{id:'flower',name:'꽃 화관',p:180},{id:'headphones',name:'헤드폰',p:220},{id:'wizard',name:'마법사 모자',p:350},
    {id:'halo',name:'천사 링',p:450},{id:'crown',name:'왕관',p:900}]},
  acc:{label:'장식', items:[
    {id:'none',name:'없음',p:0},{id:'bell',name:'방울 목걸이',p:50},{id:'bowtie',name:'나비넥타이',p:80},{id:'scarf',name:'목도리',p:120},
    {id:'glasses',name:'동그란 안경',p:100},{id:'sun',name:'선글라스',p:200},{id:'heart',name:'하트 안경',p:160},{id:'star',name:'별 스티커',p:70},
    {id:'medal',name:'금메달',p:300},{id:'cape',name:'망토',p:400}]},
  bg:{label:'벽지', items:[
    {id:'sky',name:'스카이',p:0,c:['#4F7BFF','#7FD6FF']},{id:'mint',name:'민트',p:0,c:['#18B394','#9BF0C9']},{id:'peach',name:'피치',p:60,c:['#FF7E6E','#FFD29B']},
    {id:'lemon',name:'레몬',p:80,c:['#F5B700','#FFF0A6']},{id:'grape',name:'그레이프',p:90,c:['#6D3CFF','#D08BFF']},{id:'forest',name:'숲속',p:120,c:['#1E7A4E','#7AD9A0'],leaf:true},
    {id:'cotton',name:'솜사탕',p:120,c:['#FFB6D9','#B6D8FF']},{id:'ocean',name:'바닷속',p:150,c:['#0077B6','#48CAE4'],bubble:true},{id:'sunset',name:'노을',p:150,c:['#FF4F7B','#FFC94A']},
    {id:'cherry',name:'벚꽃',p:180,c:['#FF8CB8','#FFE4EF'],petals:true},{id:'night',name:'별밤',p:220,c:['#10163A','#3B2D7A'],stars:true},
    {id:'galaxy',name:'갤럭시',p:450,c:['#1A0B3B','#B03AC9'],stars:true,ring:true},{id:'goldrush',name:'골드 러시',p:800,c:['#A56A00','#FFE28A'],shine:true}]},
  home:{label:'집', items:[
    {id:'none',name:'없음',p:0},{id:'wood',name:'나무 집',p:120},{id:'red',name:'빨간 지붕 집',p:150},{id:'tent',name:'텐트',p:160},
    {id:'mush',name:'버섯 집',p:220},{id:'hive',name:'벌집',p:240},{id:'igloo',name:'이글루',p:260},{id:'castle',name:'성',p:700}]},
  bed:{label:'침대', items:[
    {id:'none',name:'없음',p:0},{id:'cushion',name:'쿠션',p:50},{id:'basket',name:'바구니',p:90},{id:'leaf',name:'나뭇잎 침대',p:110},
    {id:'blanket',name:'체크 담요',p:120},{id:'cloud',name:'구름 쿠션',p:200},{id:'royal',name:'왕실 쿠션',p:450}]},
  toy:{label:'장난감', items:[
    {id:'none',name:'없음',p:0},{id:'ball',name:'공',p:40},{id:'bone',name:'뼈다귀',p:50},{id:'yarn',name:'털실',p:60},{id:'wheel',name:'쳇바퀴',p:150},
    {id:'blocks',name:'나무 블록',p:90},{id:'mouse',name:'장난감 쥐',p:80},{id:'rocket',name:'장난감 로켓',p:300}]},
  snack:{label:'간식', items:[
    {id:'none',name:'없음',p:0},{id:'bowl',name:'사료 그릇',p:30},{id:'milk',name:'우유',p:40},{id:'carrot',name:'당근',p:40},{id:'seed',name:'해바라기씨',p:50},
    {id:'apple',name:'사과',p:50},{id:'honey',name:'꿀단지',p:90},{id:'cake',name:'케이크',p:200}]},
  plant:{label:'화분', items:[
    {id:'none',name:'없음',p:0},{id:'pot',name:'새싹 화분',p:40},{id:'cactus',name:'선인장',p:70},{id:'sunflower',name:'해바라기',p:120},
    {id:'monstera',name:'몬스테라',p:150},{id:'mushroom',name:'버섯',p:110},{id:'bamboo',name:'대나무',p:160},{id:'rainbow',name:'무지개 꽃',p:400}]}
};
const PA_FACE=['pet','hat','acc','bg'], PA_ROOM=['home','bed','toy','snack','plant'], PA_ORDER=[...PA_FACE,...PA_ROOM];
const PA_DEFAULT={pet:'egg',hat:'none',acc:'none',bg:'sky',home:'none',bed:'none',toy:'none',snack:'none',plant:'none'};
const PA_CROP={home:'150 20 90 120',bed:'60 100 120 50',toy:'20 100 70 50',snack:'168 100 64 50',plant:'0 30 60 120'};
function paItem(cat,id){ return PA[cat].items.find(x=>x.id===id)||PA[cat].items[0]; }
let paUid=0;
const INK='#1E1B2E';
function eyes(x1,x2,y,r,col){ col=col||INK; return `<circle cx="${x1}" cy="${y}" r="${r}" fill="${col}"/><circle cx="${x2}" cy="${y}" r="${r}" fill="${col}"/><circle cx="${x1+r*.35}" cy="${y-r*.4}" r="${r*.35}" fill="#fff"/><circle cx="${x2+r*.35}" cy="${y-r*.4}" r="${r*.35}" fill="#fff"/>`; }
function smile(y,w){ w=w||6; return `<path d="M${60-w} ${y} Q60 ${y+w*.9} ${60+w} ${y}" stroke="${INK}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`; }
function cheeks(y,c){ return `<ellipse cx="42" cy="${y}" rx="5" ry="3" fill="${c||'#FF8FB1'}" opacity=".55"/><ellipse cx="78" cy="${y}" rx="5" ry="3" fill="${c||'#FF8FB1'}" opacity=".55"/>`; }
function body(c,c2){ return `<ellipse cx="60" cy="116" rx="36" ry="24" fill="${c}"/>${c2?`<ellipse cx="60" cy="118" rx="18" ry="16" fill="${c2}"/>`:''}`; }
/* ---- 친구 그리기 (120×120) ---- */
function petDraw(id,u){
  switch(id){
  case 'egg': return `<ellipse cx="60" cy="74" rx="30" ry="38" fill="#FFF6E0" stroke="#E8D9B0" stroke-width="2"/>
    <path d="M32 70 l8 -6 l7 6 l8 -7 l7 7 l8 -6 l7 6 l8 -6 l6 5" stroke="#C9B37E" stroke-width="2" fill="none" stroke-linejoin="round"/>
    <circle cx="48" cy="86" r="5" fill="#F2C66D" opacity=".6"/><circle cx="72" cy="94" r="4" fill="#F2C66D" opacity=".6"/><circle cx="66" cy="54" r="3.5" fill="#F2C66D" opacity=".6"/>
    ${eyes(52,68,78,2.6)}${smile(85,4)}`;
  case 'chick': return `${body('#FFD84D')}<circle cx="60" cy="60" r="30" fill="#FFE066"/><path d="M56 30 q4 -10 8 0 q4 -8 6 2" fill="#FFD84D"/>
    ${eyes(50,70,58,3.2)}<path d="M54 66 L66 66 L60 73 Z" fill="#FF9F1C"/>${cheeks(68)}<ellipse cx="30" cy="104" rx="9" ry="14" fill="#FFD84D" transform="rotate(25 30 104)"/><ellipse cx="90" cy="104" rx="9" ry="14" fill="#FFD84D" transform="rotate(-25 90 104)"/>`;
  case 'puppy': return `${body('#E8B57A','#FFF1DC')}<circle cx="60" cy="60" r="30" fill="#E8B57A"/>
    <ellipse cx="32" cy="58" rx="10" ry="20" fill="#A0673A" transform="rotate(18 32 58)"/><ellipse cx="88" cy="58" rx="10" ry="20" fill="#A0673A" transform="rotate(-18 88 58)"/>
    <ellipse cx="60" cy="72" rx="15" ry="11" fill="#FFF1DC"/><ellipse cx="60" cy="66" rx="5" ry="3.6" fill="${INK}"/>${eyes(48,72,56,3.4)}
    <path d="M60 70 v4 M54 75 q6 4 12 0" stroke="${INK}" stroke-width="2.2" fill="none" stroke-linecap="round"/><ellipse cx="60" cy="81" rx="4" ry="3" fill="#FF7E9A"/>`;
  case 'kitty': return `${body('#B9BCCB','#F3F0F7')}<path d="M34 46 L38 20 L54 36 Z" fill="#9EA1B3"/><path d="M86 46 L82 20 L66 36 Z" fill="#9EA1B3"/>
    <path d="M38 40 L40 27 L49 36 Z" fill="#FFB3C7"/><path d="M82 40 L80 27 L71 36 Z" fill="#FFB3C7"/><circle cx="60" cy="60" r="30" fill="#B9BCCB"/>
    <path d="M48 36 v8 M60 34 v8 M72 36 v8" stroke="#8D90A3" stroke-width="3" stroke-linecap="round"/>
    <ellipse cx="49" cy="58" rx="3.6" ry="5" fill="${INK}"/><ellipse cx="71" cy="58" rx="3.6" ry="5" fill="${INK}"/><circle cx="50.4" cy="56" r="1.3" fill="#fff"/><circle cx="72.4" cy="56" r="1.3" fill="#fff"/>
    <path d="M57 66 L63 66 L60 70 Z" fill="#FF8FB1"/><path d="M60 70 q-4 5 -8 2 M60 70 q4 5 8 2" stroke="${INK}" stroke-width="2" fill="none" stroke-linecap="round"/>
    <path d="M30 66 h14 M30 72 l14 -3 M90 66 h-14 M90 72 l-14 -3" stroke="#5E6175" stroke-width="1.5" stroke-linecap="round"/>`;
  case 'hamster': return `${body('#F2B66B','#FFF4E2')}<circle cx="36" cy="38" r="9" fill="#E59E4D"/><circle cx="84" cy="38" r="9" fill="#E59E4D"/><circle cx="36" cy="38" r="5" fill="#FFB8C2"/><circle cx="84" cy="38" r="5" fill="#FFB8C2"/>
    <ellipse cx="60" cy="62" rx="33" ry="29" fill="#F2B66B"/><ellipse cx="60" cy="72" rx="26" ry="17" fill="#FFF4E2"/>
    <circle cx="38" cy="70" r="9" fill="#FFF4E2"/><circle cx="82" cy="70" r="9" fill="#FFF4E2"/>${eyes(48,72,58,3.4)}
    <ellipse cx="60" cy="66" rx="3" ry="2.2" fill="#FF7E9A"/><path d="M60 68 v3 M56 72 q4 3 8 0" stroke="${INK}" stroke-width="2" fill="none" stroke-linecap="round"/>${cheeks(70,'#FF8FB1')}`;
  case 'bunny': return `${body('#F7F4FA','#FFE3EC')}<ellipse cx="46" cy="22" rx="8" ry="24" fill="#F7F4FA" transform="rotate(-8 46 22)"/><ellipse cx="74" cy="22" rx="8" ry="24" fill="#F7F4FA" transform="rotate(8 74 22)"/>
    <ellipse cx="46" cy="22" rx="4" ry="17" fill="#FFC2D4" transform="rotate(-8 46 22)"/><ellipse cx="74" cy="22" rx="4" ry="17" fill="#FFC2D4" transform="rotate(8 74 22)"/>
    <circle cx="60" cy="62" r="29" fill="#F7F4FA" stroke="#E7E1EE" stroke-width="1.5"/>${eyes(49,71,60,3.4)}
    <path d="M57 67 L63 67 L60 70.5 Z" fill="#FF8FB1"/><path d="M60 70.5 v3 M55 74 q5 3 10 0" stroke="${INK}" stroke-width="2" fill="none" stroke-linecap="round"/><rect x="57" y="76" width="6" height="5" rx="1.2" fill="#fff" stroke="${INK}" stroke-width="1"/>${cheeks(70)}`;
  case 'goldfish': return `<path d="M60 96 L36 118 L84 118 Z" fill="#FF9E47"/><ellipse cx="60" cy="62" rx="32" ry="29" fill="#FF8A2B"/>
    <path d="M60 33 q14 -14 24 -4 q-8 6 -14 12 Z" fill="#FFB25E"/><path d="M28 70 q-12 6 -10 18 q8 -4 14 -10 Z" fill="#FFB25E"/><path d="M92 70 q12 6 10 18 q-8 -4 -14 -10 Z" fill="#FFB25E"/>
    <path d="M40 74 q6 -4 12 0 M58 82 q6 -4 12 0 M68 70 q6 -4 12 0" stroke="#FFC48A" stroke-width="2" fill="none"/>
    <circle cx="48" cy="56" r="7" fill="#fff"/><circle cx="72" cy="56" r="7" fill="#fff"/>${eyes(49,73,57,3.6)}<ellipse cx="60" cy="72" rx="5" ry="4" fill="#E0611C"/>
    <circle cx="94" cy="36" r="4" fill="none" stroke="#fff" stroke-width="1.8" opacity=".85"/><circle cx="100" cy="24" r="2.6" fill="none" stroke="#fff" stroke-width="1.6" opacity=".8"/>`;
  case 'turtle': return `<ellipse cx="60" cy="112" rx="40" ry="24" fill="#5E9C3A"/><path d="M36 104 l12 -8 l12 8 l12 -8 l12 8 M42 116 h36" stroke="#3F7425" stroke-width="3" fill="none" stroke-linejoin="round"/>
    <path d="M48 96 l12 8 l12 -8" fill="#7AB955"/><circle cx="60" cy="58" r="28" fill="#9FD27A"/>${eyes(49,71,56,3.6)}${smile(66,7)}${cheeks(66,'#FF9FB0')}
    <circle cx="44" cy="44" r="2" fill="#7FB55A"/><circle cx="76" cy="42" r="2.5" fill="#7FB55A"/>`;
  case 'parrot': return `${body('#3FBF5B','#FFD84D')}<path d="M52 30 q-2 -18 8 -22 q-2 10 4 14 q2 -12 12 -12 q-6 8 -4 20 Z" fill="#FF4F5E"/>
    <circle cx="60" cy="60" r="30" fill="#4CD06A"/><ellipse cx="60" cy="52" rx="20" ry="14" fill="#7EE08F"/>
    <circle cx="47" cy="56" r="7" fill="#fff"/><circle cx="73" cy="56" r="7" fill="#fff"/>${eyes(48,74,57,3.2)}
    <path d="M52 64 q8 -6 16 0 q0 14 -8 18 q-8 -6 -8 -18 Z" fill="#FFB238"/><path d="M53 68 q7 4 14 0" stroke="#C97B00" stroke-width="1.6" fill="none"/>`;
  case 'hedgehog': return `${body('#9A6B47','#F3DCC0')}<g fill="#6E4A2F">${[...Array(13)].map((_,i)=>{ const a=Math.PI*(1.05+i*0.068)-Math.PI, r1=30, r2=44, x=60+Math.cos(a-Math.PI/2)*0, cx=60, cy=62;
      const ang=-Math.PI+i*(Math.PI/12); const x1=cx+Math.cos(ang-0.12)*r1, y1=cy+Math.sin(ang-0.12)*r1, x2=cx+Math.cos(ang)*r2, y2=cy+Math.sin(ang)*r2, x3=cx+Math.cos(ang+0.12)*r1, y3=cy+Math.sin(ang+0.12)*r1;
      return `<path d="M${x1.toFixed(1)} ${y1.toFixed(1)} L${x2.toFixed(1)} ${y2.toFixed(1)} L${x3.toFixed(1)} ${y3.toFixed(1)} Z"/>`; }).join('')}</g>
    <circle cx="60" cy="62" r="30" fill="#8A5C3B"/><ellipse cx="60" cy="70" rx="22" ry="19" fill="#F3DCC0"/>${eyes(50,70,64,3.2)}
    <circle cx="60" cy="74" r="3.6" fill="${INK}"/>${smile(79,4)}${cheeks(74)}`;
  case 'ladybug': return `<ellipse cx="60" cy="112" rx="40" ry="26" fill="#E8322F"/><path d="M60 88 V120" stroke="${INK}" stroke-width="3"/>
    <circle cx="44" cy="106" r="6" fill="${INK}"/><circle cx="76" cy="106" r="6" fill="${INK}"/><circle cx="36" cy="118" r="4" fill="${INK}"/><circle cx="84" cy="118" r="4" fill="${INK}"/>
    <path d="M48 36 q-6 -16 -16 -18 M72 36 q6 -16 16 -18" stroke="${INK}" stroke-width="2.6" fill="none" stroke-linecap="round"/><circle cx="32" cy="18" r="4" fill="${INK}"/><circle cx="88" cy="18" r="4" fill="${INK}"/>
    <circle cx="60" cy="60" r="28" fill="#2B2838"/><circle cx="49" cy="58" r="7.5" fill="#fff"/><circle cx="71" cy="58" r="7.5" fill="#fff"/>${eyes(50,72,59,3.6)}
    <path d="M53 70 q7 6 14 0" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round"/>${cheeks(68,'#FF6F8E')}`;
  case 'snail': return `<circle cx="84" cy="96" r="26" fill="#C98A4B"/><path d="M84 96 m-16 0 a16 16 0 1 1 16 16 a11 11 0 1 1 -11 -11 a6 6 0 1 1 6 6" stroke="#8E5A2A" stroke-width="3" fill="none"/>
    <path d="M26 120 Q30 96 46 92 L70 104 L84 120 Z" fill="#B7E08A"/>
    <path d="M44 36 l-6 -20 M62 34 l4 -20" stroke="#9CC86C" stroke-width="3.4" stroke-linecap="round"/><circle cx="38" cy="16" r="4.5" fill="#9CC86C"/><circle cx="66" cy="14" r="4.5" fill="#9CC86C"/>
    <ellipse cx="52" cy="62" rx="24" ry="27" fill="#B7E08A"/>${eyes(44,60,58,3.2)}<path d="M44 70 q6 5 12 0" stroke="${INK}" stroke-width="2.2" fill="none" stroke-linecap="round"/>${cheeks(68).replace(/cx="78"/,'cx="64"').replace(/cx="42"/,'cx="38"')}`;
  case 'bee': return `<ellipse cx="34" cy="92" rx="16" ry="22" fill="#E8F6FF" opacity=".9" transform="rotate(-30 34 92)"/><ellipse cx="86" cy="92" rx="16" ry="22" fill="#E8F6FF" opacity=".9" transform="rotate(30 86 92)"/>
    <ellipse cx="60" cy="114" rx="34" ry="24" fill="#FFC928"/><path d="M30 106 h60 M28 118 h64" stroke="${INK}" stroke-width="7"/>
    <path d="M50 34 q-4 -14 -12 -16 M70 34 q4 -14 12 -16" stroke="${INK}" stroke-width="2.6" fill="none" stroke-linecap="round"/><circle cx="38" cy="18" r="4" fill="${INK}"/><circle cx="82" cy="18" r="4" fill="${INK}"/>
    <circle cx="60" cy="60" r="28" fill="#FFD84D"/>${eyes(49,71,58,3.6)}${smile(68,6)}${cheeks(68)}`;
  case 'ant': return `<ellipse cx="60" cy="116" rx="26" ry="20" fill="#5A2F23"/><path d="M34 104 l-14 -8 M86 104 l14 -8 M34 116 l-16 4 M86 116 l16 4" stroke="#3B1E16" stroke-width="3" stroke-linecap="round"/>
    <path d="M48 36 q-10 -12 -6 -24 M72 36 q10 -12 6 -24" stroke="#3B1E16" stroke-width="2.6" fill="none" stroke-linecap="round"/><circle cx="42" cy="12" r="3.6" fill="#3B1E16"/><circle cx="78" cy="12" r="3.6" fill="#3B1E16"/>
    <ellipse cx="60" cy="62" rx="27" ry="28" fill="#7A3E2C"/>${eyes(49,71,58,4,'#140A08')}<path d="M54 72 q6 4 12 0" stroke="#FFDCCB" stroke-width="2.2" fill="none" stroke-linecap="round"/>${cheeks(68,'#FF7E8E')}`;
  case 'butterfly': return `<path d="M58 70 C20 20 0 50 22 74 C2 96 36 112 56 88 Z" fill="#B48CFF"/><path d="M62 70 C100 20 120 50 98 74 C118 96 84 112 64 88 Z" fill="#FF8FC8"/>
    <circle cx="30" cy="56" r="7" fill="#FFE066"/><circle cx="90" cy="56" r="7" fill="#FFE066"/><circle cx="34" cy="92" r="5" fill="#7FD6FF"/><circle cx="86" cy="92" r="5" fill="#7FD6FF"/>
    <ellipse cx="60" cy="104" rx="8" ry="20" fill="#3B2D5A"/><path d="M54 40 q-6 -14 -14 -16 M66 40 q6 -14 14 -16" stroke="#3B2D5A" stroke-width="2.4" fill="none" stroke-linecap="round"/><circle cx="40" cy="24" r="3.6" fill="#3B2D5A"/><circle cx="80" cy="24" r="3.6" fill="#3B2D5A"/>
    <circle cx="60" cy="60" r="22" fill="#6E58A8"/>${eyes(52,68,58,3)}${smile(66,5).replace(INK,'#fff')}`;
  case 'dragonfly': return `<ellipse cx="26" cy="86" rx="26" ry="8" fill="#DFF6FF" opacity=".9" transform="rotate(-12 26 86)"/><ellipse cx="94" cy="86" rx="26" ry="8" fill="#DFF6FF" opacity=".9" transform="rotate(12 94 86)"/>
    <ellipse cx="28" cy="100" rx="22" ry="7" fill="#DFF6FF" opacity=".85" transform="rotate(10 28 100)"/><ellipse cx="92" cy="100" rx="22" ry="7" fill="#DFF6FF" opacity=".85" transform="rotate(-10 92 100)"/>
    <rect x="52" y="84" width="16" height="40" rx="8" fill="#1E9BA8"/><path d="M52 96 h16 M52 106 h16 M52 116 h16" stroke="#147680" stroke-width="2"/>
    <circle cx="60" cy="62" r="24" fill="#2BB7C4"/><circle cx="44" cy="52" r="13" fill="#6EE3EE"/><circle cx="76" cy="52" r="13" fill="#6EE3EE"/>${eyes(45,77,53,5,'#0E4D55')}${smile(72,6)}`;
  case 'stag': return `<path d="M44 40 C30 26 28 10 38 4 C36 14 42 18 46 18 C44 24 48 30 52 34 Z" fill="#4A2C1C"/><path d="M76 40 C90 26 92 10 82 4 C84 14 78 18 74 18 C76 24 72 30 68 34 Z" fill="#4A2C1C"/>
    <ellipse cx="60" cy="114" rx="38" ry="26" fill="#3A2216"/><path d="M60 88 V122" stroke="#1E110A" stroke-width="2.4"/><ellipse cx="46" cy="104" rx="10" ry="6" fill="#5C3A26" opacity=".7"/>
    <ellipse cx="60" cy="62" rx="30" ry="26" fill="#5C3824"/>${eyes(47,73,60,3.8,'#140A08')}<path d="M52 72 q8 5 16 0" stroke="#F6D8BF" stroke-width="2.4" fill="none" stroke-linecap="round"/><ellipse cx="52" cy="50" rx="8" ry="4" fill="#7A4E34" opacity=".6"/>`;
  case 'rhino': return `<path d="M56 40 C52 22 56 8 68 2 C66 12 68 20 70 26 C72 18 78 14 84 16 C76 22 70 32 66 40 Z" fill="#3A1E12"/>
    <ellipse cx="60" cy="114" rx="40" ry="26" fill="#6E2E1A"/><path d="M60 88 V122" stroke="#3A1E12" stroke-width="2.4"/><ellipse cx="44" cy="104" rx="12" ry="6" fill="#9A4A2E" opacity=".6"/>
    <ellipse cx="60" cy="62" rx="30" ry="26" fill="#8A3A22"/>${eyes(47,73,62,3.8,'#140A08')}<path d="M52 73 q8 5 16 0" stroke="#FFE1CF" stroke-width="2.4" fill="none" stroke-linecap="round"/>${cheeks(70,'#FF8A7A')}`;
  case 'firefly': return `<circle cx="60" cy="110" r="34" fill="#FFF27A" opacity=".35"/><circle cx="60" cy="110" r="24" fill="#FFF27A" opacity=".55"/>
    <ellipse cx="34" cy="92" rx="14" ry="20" fill="#E9E4FF" opacity=".8" transform="rotate(-28 34 92)"/><ellipse cx="86" cy="92" rx="14" ry="20" fill="#E9E4FF" opacity=".8" transform="rotate(28 86 92)"/>
    <ellipse cx="60" cy="112" rx="22" ry="20" fill="#FFF7A8"/><ellipse cx="60" cy="96" rx="22" ry="8" fill="#3B3554"/>
    <path d="M50 36 q-6 -14 -14 -16 M70 36 q6 -14 14 -16" stroke="#3B3554" stroke-width="2.6" fill="none" stroke-linecap="round"/><circle cx="36" cy="20" r="3.8" fill="#FFE066"/><circle cx="84" cy="20" r="3.8" fill="#FFE066"/>
    <circle cx="60" cy="60" r="27" fill="#4A4266"/><path d="M38 52 q22 -18 44 0" fill="#E8463A"/>${eyes(49,71,62,3.6,'#fff')}<circle cx="49" cy="62" r="1.8" fill="${INK}"/><circle cx="71" cy="62" r="1.8" fill="${INK}"/>${smile(71,5).replace(INK,'#fff')}`;
  }
  return '';
}
/* ---- 모자 · 장식 (머리 중심 60,60 / 머리 위 y≈32) ---- */
function hatDraw(id,pet){
  const top= pet==='egg'?38:pet==='bunny'?36:pet==='goldfish'?36:pet==='butterfly'?40:32;
  const t=y=>y+(top-32);
  switch(id){
  case 'ribbon': return `<g transform="translate(74 ${t(36)}) rotate(14)"><path d="M0 0 L-14 -9 L-14 9 Z M0 0 L14 -9 L14 9 Z" fill="#FF5E9A"/><circle r="4" fill="#E0306F"/></g>`;
  case 'cap': return `<path d="M34 ${t(42)} Q34 ${t(18)} 60 ${t(18)} Q86 ${t(18)} 86 ${t(42)} Z" fill="#3B82F6"/><path d="M60 ${t(40)} H100 Q102 ${t(46)} 96 ${t(46)} H60 Z" fill="#2563EB"/><circle cx="60" cy="${t(19)}" r="3" fill="#1E40AF"/>`;
  case 'beanie': return `<path d="M32 ${t(44)} Q32 ${t(14)} 60 ${t(14)} Q88 ${t(14)} 88 ${t(44)} Z" fill="#FF7A59"/><rect x="30" y="${t(38)}" width="60" height="10" rx="5" fill="#E85A3A"/><circle cx="60" cy="${t(12)}" r="7" fill="#FFE2D6"/>`;
  case 'party': return `<path d="M48 ${t(38)} L60 ${t(0)} L72 ${t(38)} Z" fill="#B48CFF"/><path d="M52 ${t(28)} L68 ${t(28)} M55 ${t(18)} L65 ${t(18)}" stroke="#FFE066" stroke-width="3"/><circle cx="60" cy="${t(0)}" r="4" fill="#FF5E9A"/>`;
  case 'flower': return [32,44,56,64,76,88].map((x,i)=>`<circle cx="${x}" cy="${t(34-(i%2)*4)}" r="6" fill="${['#FF8FB1','#FFE066','#B48CFF','#7EE081','#FF8FB1','#7FD6FF'][i]}"/><circle cx="${x}" cy="${t(34-(i%2)*4)}" r="2.2" fill="#fff"/>`).join('');
  case 'headphones': return `<path d="M30 64 Q30 ${t(22)} 60 ${t(22)} Q90 ${t(22)} 90 64" stroke="#2E2B3F" stroke-width="5" fill="none"/><rect x="22" y="54" width="12" height="22" rx="6" fill="#FF5E7E"/><rect x="86" y="54" width="12" height="22" rx="6" fill="#FF5E7E"/>`;
  case 'wizard': return `<path d="M30 ${t(40)} H90 L72 ${t(32)} L58 ${t(-6)} L46 ${t(32)} Z" fill="#4C3AA8"/><path d="M28 ${t(40)} H92" stroke="#3A2B86" stroke-width="5" stroke-linecap="round"/><text x="54" y="${t(26)}" font-size="10" fill="#FFE066">★</text>`;
  case 'halo': return `<ellipse cx="60" cy="${t(16)}" rx="20" ry="6" fill="none" stroke="#FFD84D" stroke-width="4"/>`;
  case 'crown': return `<path d="M38 ${t(38)} L38 ${t(16)} L49 ${t(28)} L60 ${t(10)} L71 ${t(28)} L82 ${t(16)} L82 ${t(38)} Z" fill="#FFC94A" stroke="#C98A00" stroke-width="1.5"/><circle cx="60" cy="${t(26)}" r="3.5" fill="#FF5E7E"/><circle cx="46" cy="${t(31)}" r="2.5" fill="#3BD5F5"/><circle cx="74" cy="${t(31)}" r="2.5" fill="#3BD5F5"/>`;
  }
  return '';
}
function accDraw(id){
  switch(id){
  case 'bell': return `<path d="M36 90 Q60 100 84 90" stroke="#E0306F" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="60" cy="99" r="6" fill="#FFC94A" stroke="#C98A00" stroke-width="1.4"/><path d="M57 101 h6" stroke="#8A5A00" stroke-width="1.4"/>`;
  case 'bowtie': return `<path d="M60 94 L46 86 L46 102 Z M60 94 L74 86 L74 102 Z" fill="#E8322F"/><circle cx="60" cy="94" r="4" fill="#B81E1C"/>`;
  case 'scarf': return `<path d="M34 88 Q60 100 86 88 L86 96 Q60 108 34 96 Z" fill="#3BD5F5"/><path d="M72 98 l4 18 l8 -2 l-4 -18 Z" fill="#2BB0CC"/><path d="M40 92 v6 M50 95 v6 M60 96 v6 M70 95 v6 M80 92 v6" stroke="#fff" stroke-width="2" opacity=".6"/>`;
  case 'glasses': return `<circle cx="48" cy="58" r="9" fill="none" stroke="#2E2B3F" stroke-width="2.6"/><circle cx="72" cy="58" r="9" fill="none" stroke="#2E2B3F" stroke-width="2.6"/><path d="M57 58 h6" stroke="#2E2B3F" stroke-width="2.6"/>`;
  case 'sun': return `<rect x="36" y="50" width="22" height="14" rx="6" fill="#1E1B2E"/><rect x="62" y="50" width="22" height="14" rx="6" fill="#1E1B2E"/><path d="M58 55 h4" stroke="#1E1B2E" stroke-width="3"/><path d="M40 54 l6 0" stroke="#fff" stroke-width="2" opacity=".6" stroke-linecap="round"/>`;
  case 'heart': return `<path d="M48 66 l-10 -9 a5.5 5.5 0 0 1 10 -5 a5.5 5.5 0 0 1 10 5 Z" fill="#FF5E9A" opacity=".9"/><path d="M72 66 l-10 -9 a5.5 5.5 0 0 1 10 -5 a5.5 5.5 0 0 1 10 5 Z" fill="#FF5E9A" opacity=".9"/><path d="M58 57 h4" stroke="#E0306F" stroke-width="2.4"/>`;
  case 'star': return `<path d="M80 70 l2.5 5 5.5 .8 -4 3.9 1 5.5 -5 -2.6 -5 2.6 1 -5.5 -4 -3.9 5.5 -.8 Z" fill="#FFC94A" stroke="#E0A000" stroke-width="1"/>`;
  case 'medal': return `<path d="M50 86 L56 104 M70 86 L64 104" stroke="#3B82F6" stroke-width="5"/><circle cx="60" cy="108" r="8" fill="#FFC94A" stroke="#C98A00" stroke-width="1.6"/><text x="56.5" y="112" font-size="9" font-weight="700" fill="#8A5A00">1</text>`;
  case 'cape': return `<path d="M30 92 Q60 102 90 92 L104 124 L16 124 Z" fill="#E8322F"/><path d="M30 92 Q60 102 90 92" stroke="#FFC94A" stroke-width="3" fill="none"/>`;
  }
  return '';
}
function paBgDecor(bg,u){
  let s='';
  if(bg.stars) s+=[[14,16],[96,22],[30,40],[104,52],[20,92],[100,96],[70,12]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="1.4" fill="#fff" opacity=".85"/>`).join('');
  if(bg.ring) s+=`<ellipse cx="96" cy="24" rx="14" ry="4" fill="none" stroke="#FFD1F5" stroke-width="2" opacity=".7"/><circle cx="96" cy="24" r="6" fill="#F08BFF" opacity=".8"/>`;
  if(bg.petals) s+=[[16,20],[100,30],[24,70],[104,84],[60,10]].map(([x,y])=>`<ellipse cx="${x}" cy="${y}" rx="3.4" ry="2" fill="#fff" opacity=".8" transform="rotate(30 ${x} ${y})"/>`).join('');
  if(bg.bubble) s+=[[16,30,4],[24,14,2.5],[102,40,3.5],[96,20,2]].map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#fff" stroke-width="1.4" opacity=".7"/>`).join('');
  if(bg.leaf) s+=[[14,22],[104,30],[18,88]].map(([x,y])=>`<ellipse cx="${x}" cy="${y}" rx="6" ry="3" fill="#C8F2B0" opacity=".7" transform="rotate(-30 ${x} ${y})"/>`).join('');
  if(bg.shine) s+=`<path d="M0 30 L120 0 L120 14 L0 44 Z" fill="#fff" opacity=".18"/>`;
  return s;
}
function petInner(av){ const p=av.pet; return (av.acc==='cape'?accDraw('cape'):'')+petDraw(p)+(av.acc!=='cape'?accDraw(av.acc):'')+hatDraw(av.hat,p); }
function petSVG(av,size){
  av=Object.assign({},PA_DEFAULT,av); const u='pa'+(++paUid), bg=paItem('bg',av.bg);
  return `<svg viewBox="0 0 120 120" width="${size}" height="${size}" role="img" aria-label="내 친구" style="display:block">
  <defs><linearGradient id="${u}b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${bg.c[0]}"/><stop offset="1" stop-color="${bg.c[1]}"/></linearGradient>
  <clipPath id="${u}c"><rect width="120" height="120" rx="26"/></clipPath></defs>
  <g clip-path="url(#${u}c)"><rect width="120" height="120" fill="url(#${u}b)"/>${paBgDecor(bg,u)}${petInner(av)}</g></svg>`;
}
/* ---- 내 방 (240×150) ---- */
function homeDraw(id){
  switch(id){
  case 'wood': return `<path d="M164 70 L198 40 L232 70 Z" fill="#A0673A"/><rect x="170" y="68" width="56" height="48" fill="#D9A066"/><path d="M170 80 h56 M170 92 h56 M170 104 h56" stroke="#B9824C" stroke-width="1.5"/><path d="M188 116 v-22 a10 10 0 0 1 20 0 v22 Z" fill="#5A3A22"/>`;
  case 'red': return `<path d="M162 72 L198 38 L234 72 Z" fill="#E8463A"/><rect x="170" y="70" width="56" height="46" fill="#FFF3DD"/><path d="M188 116 v-20 a10 10 0 0 1 20 0 v20 Z" fill="#3B82F6"/><rect x="176" y="78" width="10" height="10" fill="#7FD6FF"/><rect x="210" y="78" width="10" height="10" fill="#7FD6FF"/>`;
  case 'tent': return `<path d="M164 116 L198 44 L232 116 Z" fill="#FFB238"/><path d="M198 44 L188 116 L208 116 Z" fill="#E08A00"/><path d="M198 44 L198 116" stroke="#C97000" stroke-width="2"/><path d="M196 44 l10 -8" stroke="#8E5A2A" stroke-width="2"/><path d="M206 36 l8 4 l-8 4 Z" fill="#E8463A"/>`;
  case 'mush': return `<rect x="182" y="78" width="32" height="38" rx="6" fill="#FFF3DD"/><path d="M160 80 Q160 44 198 44 Q236 44 236 80 Z" fill="#E8463A"/><circle cx="182" cy="62" r="6" fill="#fff"/><circle cx="210" cy="56" r="7" fill="#fff"/><circle cx="224" cy="72" r="4" fill="#fff"/><path d="M190 116 v-14 a8 8 0 0 1 16 0 v14 Z" fill="#8E5A2A"/>`;
  case 'hive': return `<ellipse cx="198" cy="84" rx="30" ry="34" fill="#FFC928"/><path d="M170 70 h56 M168 84 h60 M170 98 h56" stroke="#E0A000" stroke-width="3"/><ellipse cx="198" cy="104" rx="8" ry="6" fill="#5A3A00"/><path d="M198 50 v-10" stroke="#8E5A2A" stroke-width="3"/>`;
  case 'igloo': return `<path d="M164 116 Q164 56 202 56 Q240 56 240 116 Z" fill="#EAF6FF"/><path d="M168 96 h68 M172 78 h60 M190 58 v20 M214 58 v20 M180 78 v18 M202 78 v18 M224 78 v18" stroke="#B9D9F0" stroke-width="1.6"/><path d="M190 116 v-14 a10 10 0 0 1 20 0 v14 Z" fill="#5A7A99"/>`;
  case 'castle': return `<rect x="166" y="60" width="64" height="56" fill="#C9CFE8"/><path d="M166 60 v-8 h8 v8 h8 v-8 h8 v8 h8 v-8 h8 v8 h8 v-8 h8 v8 h8 v-8 h8 v8" fill="#C9CFE8" stroke="#C9CFE8"/><rect x="162" y="36" width="16" height="80" fill="#AEB6D8"/><rect x="218" y="36" width="16" height="80" fill="#AEB6D8"/><path d="M160 36 L170 20 L180 36 Z M216 36 L226 20 L236 36 Z" fill="#6D3CFF"/><path d="M188 116 v-24 a10 10 0 0 1 20 0 v24 Z" fill="#5A3A22"/><path d="M226 20 v-8 l8 3 l-8 3" fill="#FF5E7E" stroke="#555" stroke-width=".8"/>`;
  }
  return '';
}
function bedDraw(id){
  switch(id){
  case 'cushion': return `<ellipse cx="120" cy="134" rx="54" ry="12" fill="#FF8FB1"/><ellipse cx="120" cy="130" rx="46" ry="8" fill="#FFB3CC"/>`;
  case 'basket': return `<path d="M68 122 h104 l-8 22 h-88 Z" fill="#C98A4B"/><path d="M72 128 h96 M76 136 h88" stroke="#8E5A2A" stroke-width="2"/><ellipse cx="120" cy="122" rx="52" ry="6" fill="#E8B57A"/>`;
  case 'leaf': return `<path d="M64 136 Q120 108 176 136 Q120 150 64 136 Z" fill="#5FB83A"/><path d="M70 136 Q120 128 170 136" stroke="#3E8A22" stroke-width="2" fill="none"/>`;
  case 'blanket': return `<rect x="66" y="124" width="108" height="20" rx="6" fill="#4C8DFF"/><path d="M84 124 v20 M102 124 v20 M120 124 v20 M138 124 v20 M156 124 v20 M66 134 h108" stroke="#FFE066" stroke-width="3" opacity=".7"/>`;
  case 'cloud': return `<g fill="#F4F7FF"><circle cx="82" cy="132" r="12"/><circle cx="104" cy="126" r="16"/><circle cx="130" cy="126" r="16"/><circle cx="156" cy="132" r="12"/><rect x="80" y="130" width="80" height="14" rx="7"/></g>`;
  case 'royal': return `<ellipse cx="120" cy="134" rx="58" ry="13" fill="#8F5BFF"/><ellipse cx="120" cy="129" rx="50" ry="8" fill="#B79CFF"/><path d="M64 134 h112" stroke="#FFC94A" stroke-width="3" stroke-dasharray="4 4"/><circle cx="64" cy="134" r="4" fill="#FFC94A"/><circle cx="176" cy="134" r="4" fill="#FFC94A"/>`;
  }
  return '';
}
function toyDraw(id){
  switch(id){
  case 'ball': return `<circle cx="44" cy="132" r="11" fill="#FF5E7E"/><path d="M33 132 h22 M44 121 Q52 132 44 143" stroke="#fff" stroke-width="2.4" fill="none"/>`;
  case 'bone': return `<g transform="rotate(-12 44 134)"><rect x="32" y="130" width="24" height="7" rx="3.5" fill="#FFF3DD"/><circle cx="31" cy="130" r="4.5" fill="#FFF3DD"/><circle cx="31" cy="137" r="4.5" fill="#FFF3DD"/><circle cx="57" cy="130" r="4.5" fill="#FFF3DD"/><circle cx="57" cy="137" r="4.5" fill="#FFF3DD"/></g>`;
  case 'yarn': return `<circle cx="44" cy="132" r="11" fill="#B48CFF"/><path d="M35 126 Q44 134 53 126 M34 134 Q44 142 54 134 M38 122 Q48 130 50 142" stroke="#8F5BFF" stroke-width="1.6" fill="none"/><path d="M54 138 Q66 146 76 140" stroke="#B48CFF" stroke-width="2" fill="none"/>`;
  case 'wheel': return `<circle cx="42" cy="120" r="22" fill="none" stroke="#3BD5F5" stroke-width="5"/><circle cx="42" cy="120" r="3" fill="#3BD5F5"/><path d="M42 120 L28 146 M42 120 L56 146 M24 146 h36" stroke="#8A8FA3" stroke-width="3"/>`;
  case 'blocks': return `<rect x="26" y="130" width="14" height="14" fill="#FF5E7E"/><rect x="42" y="130" width="14" height="14" fill="#3BD5F5"/><rect x="34" y="116" width="14" height="14" fill="#FFC94A"/><text x="30" y="141" font-size="10" font-weight="700" fill="#fff">A</text><text x="46" y="141" font-size="10" font-weight="700" fill="#fff">B</text><text x="38" y="127" font-size="10" font-weight="700" fill="#fff">C</text>`;
  case 'mouse': return `<ellipse cx="44" cy="136" rx="13" ry="8" fill="#A0A4B8"/><circle cx="34" cy="130" r="4" fill="#FFB3C7"/><circle cx="34" cy="136" r="1.4" fill="${INK}"/><path d="M57 138 Q68 142 70 132" stroke="#FF8FB1" stroke-width="2" fill="none"/>`;
  case 'rocket': return `<g transform="rotate(-20 44 128)"><path d="M44 106 Q54 118 52 140 H36 Q34 118 44 106 Z" fill="#F4F7FF"/><circle cx="44" cy="122" r="4" fill="#3BD5F5"/><path d="M36 134 l-6 8 h6 Z M52 134 l6 8 h-6 Z" fill="#FF5E7E"/><path d="M40 140 l4 8 l4 -8 Z" fill="#FFC94A"/></g>`;
  }
  return '';
}
function snackDraw(id){
  switch(id){
  case 'bowl': return `<path d="M178 128 h40 l-5 14 h-30 Z" fill="#3B82F6"/><ellipse cx="198" cy="128" rx="20" ry="4" fill="#C98A4B"/><circle cx="192" cy="126" r="2" fill="#8E5A2A"/><circle cx="200" cy="125" r="2" fill="#8E5A2A"/><circle cx="206" cy="127" r="2" fill="#8E5A2A"/>`;
  case 'milk': return `<path d="M188 142 v-20 l4 -8 h12 l4 8 v20 Z" fill="#F4F7FF" stroke="#B9C2D9" stroke-width="1.2"/><rect x="188" y="124" width="20" height="9" fill="#3BD5F5"/><path d="M192 114 h12" stroke="#B9C2D9" stroke-width="2"/>`;
  case 'carrot': return `<path d="M186 140 L208 120 L212 126 Z" fill="#FF8A2B"/><path d="M208 120 l6 -8 M210 122 l8 -4 M209 121 l2 -10" stroke="#3FBF5B" stroke-width="2.6" stroke-linecap="round"/>`;
  case 'seed': return [[188,138],[196,134],[204,138],[200,142],[192,142],[208,132]].map(([x,y])=>`<ellipse cx="${x}" cy="${y}" rx="3" ry="5" fill="#3B3554" transform="rotate(30 ${x} ${y})"/><path d="M${x-1} ${y-3} l2 6" stroke="#E8E4F6" stroke-width="1"/>`).join('');
  case 'apple': return `<circle cx="198" cy="132" r="11" fill="#E8322F"/><path d="M198 121 v-6" stroke="#6E4A2F" stroke-width="2"/><ellipse cx="203" cy="116" rx="5" ry="2.6" fill="#3FBF5B"/><ellipse cx="194" cy="128" rx="3" ry="4" fill="#fff" opacity=".4"/>`;
  case 'honey': return `<path d="M186 142 q-2 -18 4 -22 h16 q6 4 4 22 Z" fill="#FFB238"/><rect x="188" y="114" width="20" height="7" rx="2" fill="#C97B00"/><text x="190" y="135" font-size="8" font-weight="700" fill="#8A5A00">HONEY</text><path d="M188 120 q2 8 6 4" stroke="#FFD84D" stroke-width="2" fill="none"/>`;
  case 'cake': return `<rect x="182" y="124" width="32" height="18" rx="3" fill="#FFE2EC"/><path d="M182 124 q8 6 16 0 q8 6 16 0" fill="#FF8FB1"/><rect x="196" y="110" width="4" height="12" fill="#7FD6FF"/><path d="M198 104 q3 3 0 6 q-3 -3 0 -6" fill="#FFC94A"/><circle cx="190" cy="120" r="2.2" fill="#E8322F"/><circle cx="206" cy="120" r="2.2" fill="#E8322F"/>`;
  }
  return '';
}
function plantDraw(id){
  switch(id){
  case 'pot': return `<path d="M14 124 h28 l-4 20 h-20 Z" fill="#C8642E"/><path d="M28 124 q-12 -16 -4 -26 q6 10 4 26 Z M28 124 q12 -14 8 -24 q-8 8 -8 24 Z" fill="#5FB83A"/>`;
  case 'cactus': return `<path d="M14 126 h28 l-4 18 h-20 Z" fill="#E08A5B"/><rect x="22" y="80" width="12" height="46" rx="6" fill="#3FA35C"/><path d="M22 102 h-6 a4 4 0 0 1 -4 -4 v-10" stroke="#3FA35C" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M34 96 h6 a4 4 0 0 0 4 -4 v-8" stroke="#3FA35C" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="28" cy="78" r="4" fill="#FF8FB1"/>`;
  case 'sunflower': return `<path d="M14 126 h28 l-4 18 h-20 Z" fill="#5A7A99"/><path d="M28 126 V64" stroke="#3FA35C" stroke-width="4"/><ellipse cx="20" cy="98" rx="8" ry="4" fill="#5FB83A" transform="rotate(-30 20 98)"/>${[...Array(12)].map((_,i)=>`<ellipse cx="28" cy="50" rx="4" ry="11" fill="#FFC928" transform="rotate(${i*30} 28 62)"/>`).join('')}<circle cx="28" cy="62" r="8" fill="#6E4A2F"/>`;
  case 'monstera': return `<path d="M12 124 h32 l-5 20 h-22 Z" fill="#F4F7FF" stroke="#C9CFE8"/><path d="M28 124 Q8 100 12 76 Q30 88 28 124 Z" fill="#2E8F4E"/><path d="M28 124 Q50 104 48 80 Q30 94 28 124 Z" fill="#3FA35C"/><path d="M28 124 Q26 96 30 70 Q38 98 28 124 Z" fill="#5FB83A"/><path d="M16 90 l6 4 M44 92 l-6 4" stroke="#1E7A4E" stroke-width="2"/>`;
  case 'mushroom': return `<rect x="22" y="120" width="10" height="24" rx="3" fill="#FFF3DD"/><path d="M8 122 Q8 98 27 98 Q46 98 46 122 Z" fill="#B48CFF"/><circle cx="20" cy="110" r="4" fill="#fff"/><circle cx="34" cy="106" r="3" fill="#fff"/><rect x="38" y="132" width="7" height="12" rx="2" fill="#FFF3DD"/><path d="M33 134 Q33 124 41 124 Q49 124 49 134 Z" fill="#FF8FB1"/>`;
  case 'bamboo': return `<path d="M14 128 h30 l-4 16 h-22 Z" fill="#8E5A2A"/>${[20,30,38].map((x,i)=>`<rect x="${x}" y="${50+i*10}" width="6" height="${78-i*10}" rx="2" fill="#7AB955"/><path d="M${x} ${70+i*6} h6 M${x} ${94+i*4} h6" stroke="#4E8A30" stroke-width="2"/><ellipse cx="${x+10}" cy="${56+i*10}" rx="8" ry="3" fill="#5FB83A" transform="rotate(-25 ${x+10} ${56+i*10})"/>`).join('')}`;
  case 'rainbow': return `<path d="M14 126 h28 l-4 18 h-20 Z" fill="#F4F7FF" stroke="#C9CFE8"/><path d="M28 126 V84" stroke="#3FA35C" stroke-width="4"/>${['#FF5E7E','#FFC94A','#7EE081','#3BD5F5','#B48CFF'].map((c,i)=>`<ellipse cx="28" cy="70" rx="5" ry="13" fill="${c}" transform="rotate(${i*72} 28 80)"/>`).join('')}<circle cx="28" cy="80" r="6" fill="#fff"/>`;
  }
  return '';
}
function roomSVG(av,w,vb){
  av=Object.assign({},PA_DEFAULT,av); const u='pr'+(++paUid), bg=paItem('bg',av.bg);
  const box=vb||'0 0 240 150', h=vb?Math.round(w*(+vb.split(' ')[3])/(+vb.split(' ')[2])):Math.round(w*150/240);
  return `<svg viewBox="${box}" width="${w}" height="${h}" role="img" aria-label="내 방" style="display:block;max-width:100%;height:auto">
  <defs><linearGradient id="${u}b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${bg.c[0]}"/><stop offset="1" stop-color="${bg.c[1]}"/></linearGradient>
  <linearGradient id="${u}f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C98A5B"/><stop offset="1" stop-color="#9A6440"/></linearGradient>
  <clipPath id="${u}c"><rect width="240" height="150" rx="18"/></clipPath></defs>
  <g clip-path="url(#${u}c)"><rect width="240" height="150" fill="url(#${u}b)"/>
  <g transform="scale(2 1.25)">${paBgDecor(bg,u)}</g>
  <rect x="0" y="114" width="240" height="36" fill="url(#${u}f)"/><path d="M0 114 H240" stroke="#7A4E30" stroke-width="2"/>
  ${[30,80,130,180,230].map(x=>`<path d="M${x} 116 v34" stroke="#8A5A38" stroke-width="1" opacity=".5"/>`).join('')}
  ${plantDraw(av.plant)}${homeDraw(av.home)}${bedDraw(av.bed)}
  <g transform="translate(78 34) scale(.7)">${petInner(av)}</g>
  ${toyDraw(av.toy)}${snackDraw(av.snack)}</g></svg>`;
}


export { PA, PA_FACE, PA_ROOM, PA_DEFAULT, PA_CROP, paItem, petSVG, roomSVG };
