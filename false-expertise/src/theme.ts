import { loadFont } from '@remotion/fonts';
import { staticFile } from 'remotion';

export const FPS = 30;

// public/source.mp4: the 7 clips in file-name order, dead air cut, sped up 1.07x,
// voice cleaned and normalized.
//
// Cue times in this project are written in "script seconds": seconds on the
// first cut, which was sped up 1/0.7x. s() maps them onto the current cut
// segment by segment (same cuts, only the speed differs), so the cues stay on
// the same words whatever the speed. Rows: [script second, current second]
// where each cut segment starts; scripts/edl.json has the current cut.
const SCRIPT_SPEED = 1 / 0.7;
const SPEED = 1.07;
const SEGS: [number, number][] = [
  [0, 0],
  [3.767, 5.0],
  [4.6, 6.133],
  [4.967, 6.6],
  [7.133, 9.5],
  [9.933, 13.233],
  [14.267, 19.0],
  [17.3, 23.067],
  [20.6, 27.467],
  [23.667, 31.533],
  [26.733, 35.6],
  [28.167, 37.5],
  [30.3, 40.333],
  [31.5, 41.933],
  [33.633, 44.767],
  [35.3, 47.0],
  [36.667, 48.8],
  [37.567, 50.0],
  [38.933, 51.8],
  [42.4, 56.433],
  [46.333, 61.7],
];

/** script seconds -> frames on the current cut */
export const s = (sec: number) => {
  let i = 0;
  while (i + 1 < SEGS.length && sec >= SEGS[i + 1][0]) i++;
  return Math.round((SEGS[i][1] + ((sec - SEGS[i][0]) * SCRIPT_SPEED) / SPEED) * FPS);
};

export const TOTAL = 1936; // 64.53s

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
