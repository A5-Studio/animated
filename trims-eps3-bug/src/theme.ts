import { loadFont } from '@remotion/fonts';
import { staticFile } from 'remotion';

export const FPS = 30;

/*
 * TRIMS palette (Faqihpedia segment kit): sambal orange, egg-yolk yellow,
 * rice white and ink. Same tokens as faqihpedia-artipedia (TRIMS episode 1).
 */
export const C = {
  bg: '#FFF6E8', // nasi
  ink: '#111111',
  white: '#FFFFFF',
  yellow: '#FFD600', // kuning telur
  pink: '#FF7AC6',
  blue: '#FFC59A', // peach tint
  green: '#FFE68A', // light yolk tint
  orange: '#FF8A3D', // sambal, the TRIMS colour
  purple: '#B69CFF',
  red: '#FF5A5A',
  claude: '#D97757', // the Claude logo tile
};

export const BORDER = 6;
export const shadow = (n = 12) => `${n}px ${n}px 0 ${C.ink}`;

export const HEAD = '"Archivo Black", sans-serif';
export const BODY = '"Space Grotesk", sans-serif';

loadFont({ family: 'Archivo Black', url: staticFile('fonts/ArchivoBlack.woff2') });
loadFont({ family: 'Space Grotesk', url: staticFile('fonts/SpaceGrotesk.woff2'), weight: '300 700' });

/** seconds -> frames */
export const s = (sec: number) => Math.round(sec * FPS);

// public/source.mp4 is the tightened cut (138.5s), audio locked to video per piece.
export const END_CARD = 138.467;
export const TOTAL = s(141.767);

/** where the source jumps (seconds in source.mp4): each piece gets its own punch-in */
export const CUTS = [
  5.333, 7.733, 11.467, 18.033, 20.667, 26.433, 32.067, 42.167, 48.7, 51.567, 52.467, 55.7, 63.833, 72.5, 82.2,
  87.567, 92.767, 100.633, 109.633, 116.7, 119.567, 122.967, 132.533,
];

/**
 *  full  - talking head fills the frame
 *  split - illustration on top, talking head card on the bottom
 *  anim  - illustration only, voice keeps playing with captions
 */
export type Mode = 'full' | 'split' | 'anim';
export const LAYOUT: [number, Mode][] = [
  [0, 'full'], // hook: kenapa error disebut bug? beneran ada serangga?
  [11.467, 'split'], // 9 September 1947, Amerika Serikat, Harvard
  [20.667, 'anim'], // Harvard Mark II, segede ruangan, relay
  [32.067, 'split'], // komputer ngadat, ketemu ngengat
  [42.167, 'anim'], // pinset, buku log, "First actual case of bug being found"
  [55.7, 'split'], // Grace Hopper bikin viral
  [72.5, 'split'], // tapi: buku log bukan punya Hopper
  [82.2, 'anim'], // kenapa "actual"? istilahnya udah ada
  [92.767, 'split'], // Edison 1878, surat ke Puskas
  [109.633, 'anim'], // kamus kelistrikan akhir 1800-an
  [116.7, 'full'], // tim Harvard lagi bercanda
  [122.967, 'split'], // ngengat bukan asal-usul istilah bug
  [132.533, 'full'], // like, share, follow, terima kasih
];

/** Safe area shared by TikTok, Reels and the IG feed (1080x1920). Same box as episodes 1 and 2. */
export const SAFE = { left: 60, right: 940, top: 285, bottom: 1500 };
export const SAFE_CX = (SAFE.left + SAFE.right) / 2; // 500

/** frames a layout change takes */
export const MORPH = 14;

/** where scripts/splice.sh inserts the 3s TRIMS bumper (seconds in this render) */
export const BUMPER_AT = 7.733; // right after the hook question, before "jawabannya bisa ya"
