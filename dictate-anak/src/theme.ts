import { loadFont } from '@remotion/fonts';
import { staticFile } from 'remotion';

export const FPS = 30;

// public/source.mp4: 7 good takes (IMG_5919…5930), dead air cut, sped up 1.07x,
// voice cleaned and normalized. All cue times are seconds on this cut
// (scripts/edl.json has the cut and the word timings).
export const s = (sec: number) => Math.round(sec * FPS);

export const TOTAL = 1553; // 51.77s

// "Hari Guru" opinion style: heavy sans, white/yellow outlined headlines,
// red pill tags, yellow boxes with black text.
export const C = {
  ink: '#0B0B0B',
  white: '#FFFFFF',
  yellow: '#FFD60A',
  red: '#E5232B',
  grey: '#8A8F98',
  green: '#2FD67B',
  blue: '#3DA5FF',
  purple: '#8E7CFF',
  skin: '#F4C9A0',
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

/** CapCut-style captions sit here (centre line); animations stay above y ~1080 */
export const CAP_Y = 1190;

/**
 * How the footage is shown. Each entry starts at the given second and lasts
 * until the next one.
 *  full - talking head, captions and small stickers on top
 *  anim - footage stays behind a dark blur, an animation plays in front
 */
export type Mode = 'full' | 'anim';
export const LAYOUT: [number, Mode][] = [
  [0, 'full'],
  [4.25, 'anim'], // dictate / voice to text
  [10.4, 'full'],
  [16.9, 'anim'], // ngetik pakai tangan: ribet, makan waktu
  [20.7, 'full'],
  [25.05, 'anim'], // brief & revisi ke Claude lewat suara
  [29.2, 'full'],
  [34.4, 'anim'], // dua tangan bebas
  [39.1, 'full'],
];

/** frames a layout change takes */
export const MORPH = 9;
