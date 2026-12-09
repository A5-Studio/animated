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

// public/source.mp4 is the tightened cut (139.2s); "terima kasih" ends at ~139.0s.
export const END_CARD = 139.2;
export const TOTAL = s(142.5);

/** where the source jumps (seconds in source.mp4): each piece gets its own punch-in */
export const CUTS = [
  5.4, 7.8, 11.533, 18.133, 20.8, 26.6, 32.267, 42.367, 48.933, 51.867, 52.833, 56.1, 64.267, 72.967, 82.667,
  88.033, 93.267, 101.133, 110.167, 117.3, 120.2, 123.667, 133.267,
];

/**
 *  full  - talking head fills the frame
 *  split - illustration on top, talking head card on the bottom
 *  anim  - illustration only, voice keeps playing with captions
 */
export type Mode = 'full' | 'split' | 'anim';
export const LAYOUT: [number, Mode][] = [
  [0, 'full'], // hook: kenapa error disebut bug? beneran ada serangga?
  [11.533, 'split'], // 9 September 1947, Amerika Serikat, Harvard
  [20.8, 'anim'], // Harvard Mark II, segede ruangan, relay
  [32.267, 'split'], // komputer ngadat, ketemu ngengat
  [42.367, 'anim'], // pinset, buku log, "First actual case of bug being found"
  [56.1, 'split'], // Grace Hopper bikin viral
  [72.967, 'split'], // tapi: buku log bukan punya Hopper
  [82.667, 'anim'], // kenapa "actual"? istilahnya udah ada
  [93.267, 'split'], // Edison 1878, surat ke Puskas
  [110.167, 'anim'], // kamus kelistrikan akhir 1800-an
  [117.3, 'full'], // tim Harvard lagi bercanda
  [123.667, 'split'], // ngengat bukan asal-usul istilah bug
  [133.267, 'full'], // like, share, follow, terima kasih
];

/** Safe area shared by TikTok, Reels and the IG feed (1080x1920). Same box as episodes 1 and 2. */
export const SAFE = { left: 60, right: 940, top: 285, bottom: 1500 };
export const SAFE_CX = (SAFE.left + SAFE.right) / 2; // 500

/** frames a layout change takes */
export const MORPH = 14;

/** where scripts/splice.sh inserts the 3s TRIMS bumper (seconds in this render) */
export const BUMPER_AT = 7.8; // right after the hook question, before "jawabannya bisa ya"
