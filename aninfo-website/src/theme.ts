import { loadFont } from '@remotion/fonts';
import { staticFile } from 'remotion';

export const FPS = 30;

/*
 * AI (An Info) segment rules (structure, editing, captions, segment mark, safe areas),
 * drawn in the neobrutalist look of push-notification-id / faqihpedia-27:
 * cream grid paper, thick ink borders, hard offset shadows, flat bright fills.
 */
export const C = {
  bg: '#FFF1C9',
  ink: '#111111',
  white: '#FFFFFF',
  yellow: '#FFD600',
  pink: '#FF7AC6',
  blue: '#5AC8FF',
  green: '#7CF29A',
  orange: '#FF8A3D',
  purple: '#B69CFF',
  red: '#FF5A5A',
  aiBlue: '#1A73E8', // the AI (An Info) mark keeps its own blue
};

export const BORDER = 6;
export const shadow = (n = 12, c = C.ink) => `${n}px ${n}px 0 ${c}`;

export const HEAD = '"Archivo Black", sans-serif';
export const BODY = '"Space Grotesk", sans-serif';

loadFont({ family: 'Archivo Black', url: staticFile('fonts/ArchivoBlack.woff2') });
loadFont({ family: 'Space Grotesk', url: staticFile('fonts/SpaceGrotesk.woff2'), weight: '300 700' });

/** seconds -> frames */
export const s = (sec: number) => Math.round(sec * FPS);

// public/source.mp4 is the tightened cut from scripts/cut.py (99.1 s)
export const TOTAL = s(99.1);

/**
 *  full  - talking head fills the frame (turn and outro)
 *  split - visual on top, talking head card below (default)
 *  anim  - visual only, the voice keeps playing under captions (title cards, recap)
 */
export type Mode = 'full' | 'split' | 'anim';

/** frames a layout change takes (12 frames = 0.4 s, per the standard) */
export const MORPH = 12;
