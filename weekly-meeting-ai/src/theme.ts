import tl from './timeline.json';

export const FPS = 30;
export const OUTRO = 4; // seconds of "Kamu meninggalkan rapat" after the clip
export const CLIP_END = tl.clipEnd;
export const TOTAL = Math.round((CLIP_END + OUTRO) * FPS);

export const C = {
  bg: '#202124',
  tile: '#3c4043',
  tileDark: '#2d2f31',
  text: '#e8eaed',
  sub: '#9aa0a6',
  blue: '#a8c7fa',
  blueSolid: '#1a73e8',
  red: '#ea4335',
  ctrl: '#3c4043',
};

export const FONT = '"Google Sans", "Inter", "Roboto", system-ui, sans-serif';

export type Who = 'kamu' | 'sosmed' | 'copywriter' | 'desainer' | 'performance';

export const PEOPLE: Record<Exclude<Who, 'kamu'>, { name: string; logo: 'claude' | 'chatgpt' }> = {
  sosmed: { name: 'Claude (Sosmed)', logo: 'claude' },
  copywriter: { name: 'Claude (Copywriter)', logo: 'claude' },
  desainer: { name: 'ChatGPT (Desainer)', logo: 'chatgpt' },
  performance: { name: 'Claude (Performance)', logo: 'claude' },
};

// 2x2 grid order, as in the reference
export const GRID: Exclude<Who, 'kamu'>[] = ['sosmed', 'copywriter', 'desainer', 'performance'];

export type Cue = { who: string; text: string; s: number; e: number };
export const USER: Cue[] = tl.user;
export const AI: Cue[] = tl.ai;
export const REACTIONS: { who: string; emoji: string; t: number }[] = tl.reactions;

// Performance never answers; once the designer says "limitnya habis" its tile shows the limit badge
export const LIMIT_AT = AI.find((c) => c.text.startsWith('Kayaknya'))!.e - 0.3;

export const POV = 'POV: weekly meeting, tapi tim marketing-mu isinya AI semua';
export const NOTULEN = 'Notulen weekly: semua KPI hijau 🚀📈✅';
