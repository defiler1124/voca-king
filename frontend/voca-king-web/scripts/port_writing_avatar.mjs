/**
 * 원본 Writing King HTML의 아바타 그림 코드(PetArt IIFE)를 그대로 떼어 와
 *  1) src/writing/avatar/draw.js  : 화면용 (원본 함수 그대로 + export)
 *  2) backend/.../resources/writing/avatar-items.json : 서버 가격 검증용 아이템 목록
 * 를 만든다. 원본이 바뀌면 다시 실행: node scripts/port_writing_avatar.mjs "<원본 html>"
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const here = path.dirname(fileURLToPath(import.meta.url));
const web = path.resolve(here, '..');
const lines = fs.readFileSync(process.argv[2], 'utf8').split('\n');
const start = lines.findIndex(l => l.startsWith('const {PA,PA_FACE,PA_ROOM,PA_DEFAULT,PA_CROP,paItem,petSVG,roomSVG}=(()=>{'));
const end = lines.findIndex((l, i) => i > start && l.startsWith('return {PA,PA_FACE,PA_ROOM,PA_DEFAULT,PA_CROP,paItem,petSVG,roomSVG};'));
if (start < 0 || end < 0) throw new Error('원본에서 아바타 코드를 찾지 못함');

const body = lines.slice(start + 1, end).join('\n');
const out = `/* eslint-disable */
// @ts-nocheck
/**
 * ⚠️ 자동 생성 파일 — 직접 수정하지 말 것
 * 원본 Writing King HTML의 아바타 그림 코드(애완동물·곤충 친구, 내 방)를 그대로 옮김
 * 다시 만들기: node scripts/port_writing_avatar.mjs "<원본 html>"
 * 그림은 고정 문자열로만 만들어지고 사용자 입력이 들어가지 않음
 */
${body}

export { PA, PA_FACE, PA_ROOM, PA_DEFAULT, PA_CROP, paItem, petSVG, roomSVG };
`;
const drawPath = path.join(web, 'src/writing/avatar/draw.js');
fs.mkdirSync(path.dirname(drawPath), { recursive: true });
fs.writeFileSync(drawPath, out);

const mod = await import(pathToFileURL(drawPath).href + '?t=' + Date.now());
const catalog = {};
for (const c of mod.PA_ORDER ?? [...mod.PA_FACE, ...mod.PA_ROOM]) {
  catalog[c] = { label: mod.PA[c].label, items: mod.PA[c].items.map(it => ({ id: it.id, name: it.name, price: it.p })) };
}
const jsonPath = path.resolve(web, '../../backend/voca-king-api/src/main/resources/writing/avatar-items.json');
fs.writeFileSync(jsonPath, JSON.stringify({ default: mod.PA_DEFAULT, categories: catalog }, null, 1) + '\n');
const n = Object.values(catalog).reduce((a, c) => a + c.items.length, 0);
console.log('draw.js', out.length, 'bytes · items', n, '· categories', Object.keys(catalog).length);
