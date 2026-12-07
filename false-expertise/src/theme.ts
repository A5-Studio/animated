import { loadFont } from '@remotion/fonts';
import { staticFile } from 'remotion';

export const FPS = 30;

/** seconds -> frames */
export const s = (sec: number) => Math.round(sec * FPS);

// public/source.mp4: the 7 clips in file-name order, dead air cut, sped up 1/0.7x,
// voice cleaned and normalized. Times below are seconds on that cut.
export const TOTAL = 1454; // 48.47s

// "Hari Guru" opinion style: heavy sans, white/yellow outlined headlines,
// red pill tags, yellow caption boxes with black text.
export const C = {
  ink: '#0B0B0B',
  white: '#FFFFFF',
  yellow: '#FFD60A',
  red: '#E5232B',
  grey: '#8A8F98',
  green: '#2FD67B',
  blue: '#3DA5FF',
  purple: '#8E7CFF',
};

export const FONT = '"Inter", sans-serif';
loadFont({ family: 'Inter', url: staticFile('fonts/InterVariable.woff2'), weight: '100 900' });

/**
 * Reels / TikTok safe zone on a 1080x1920 canvas. The platform UI covers the
 * top ~250px, the bottom ~440px (caption, music) and the right ~140px
 * (like / comment / share buttons). Every graphic stays inside this box.
 */
export const SAFE = { left: 80, right: 940, top: 250, bottom: 1480 };
export const CX = (SAFE.left + SAFE.right) / 2; // 510

/**
 * How the footage is shown. Each entry starts at the given second and lasts
 * until the next one.
 *  full - talking head, captions and small stickers on top
 *  anim - footage stays behind a dark blur, an animation plays in front
 */
export type Mode = 'full' | 'anim';
export const LAYOUT: [number, Mode][] = [
  [0, 'full'],
  [4.3, 'anim'], // lebih mirip yang mana?
  [17.3, 'full'],
  [20.55, 'anim'], // bias: merasa bisa > kemampuan
  [28.1, 'full'],
  [30.4, 'anim'], // ekspertis butuh fundamental
  [33.6, 'full'],
  [39.0, 'anim'], // mundur sedikit, belajar fundamental
  [46.3, 'full'],
];

/** frames a layout change takes */
export const MORPH = 9;
