/** draw.js(원본 아바타 그림 코드, 자동 생성) 타입 */
export type AvatarCategory = 'pet' | 'hat' | 'acc' | 'bg' | 'home' | 'bed' | 'toy' | 'snack' | 'plant';
export type AvatarLook = Record<AvatarCategory, string>;
export interface AvatarItem { id: string; name: string; p: number; k?: string; c?: string[] }
export const PA: Record<AvatarCategory, { label: string; items: AvatarItem[] }>;
export const PA_FACE: AvatarCategory[];
export const PA_ROOM: AvatarCategory[];
export const PA_DEFAULT: AvatarLook;
export const PA_CROP: Partial<Record<AvatarCategory, string>>;
export function paItem(cat: AvatarCategory, id: string): AvatarItem;
export function petSVG(av: Partial<AvatarLook>, size: number): string;
export function roomSVG(av: Partial<AvatarLook>, w: number, vb?: string): string;
