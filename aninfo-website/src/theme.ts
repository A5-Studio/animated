import { loadFont } from '@remotion/fonts';
import { staticFile } from 'remotion';

export const FPS = 30;

// AI (An Info) look (segment standard, faqihpedia-askmaps, harness-explained):
// cream paper, soft white cards, serif headlines, grey caption pills, one accent per scene.
export const C = {
  bg: '#F4F1EA',
  paper: '#FBFAF6',
  card: '#FFFFFF',
  ink: '#1F1E1C',
  sub: '#6F6B63',
  faint: '#A9A49A',
  line: '#E7E2D8',
  tag: '#ECE8DF',
  blue: '#1A73E8', // main accent
  blueSoft: '#E8F0FD',
  red: '#EA4335',
  redSoft: '#FDECEA',
  green: '#1E8E3E',
  greenSoft: '#E9F5EC',
  amber: '#F5B400', // highlights
  orange: '#D9774B', // second accent, as in harness-explained
  orangeSoft: '#FBEDE5',
  land: '#DCE8C8',
};

export const SERIF = '"Newsreader", Georgia, serif';
export const SANS = '"Inter", system-ui, sans-serif';
export const MONO = '"JetBrains Mono", "DejaVu Sans Mono", monospace';

loadFont({ family: 'Newsreader', url: staticFile('fonts/newsreader-latin-400-normal.woff2'), weight: '400' });
loadFont({ family: 'Newsreader', url: staticFile('fonts/newsreader-latin-500-normal.woff2'), weight: '500' });
loadFont({ family: 'Inter', url: staticFile('fonts/InterVariable.woff2'), weight: '100 900' });
loadFont({ family: 'JetBrains Mono', url: staticFile('fonts/JetBrainsMono-700.woff2'), weight: '700' });

export const soft = '0 2px 6px rgba(31,30,28,0.06), 0 18px 48px rgba(31,30,28,0.10)';

/** seconds -> frames */
export const s = (sec: number) => Math.round(sec * FPS);

/**
 *  full  - talking head fills the frame
 *  split - visual on top, talking head card below (default)
 *  anim  - visual only, the voice keeps playing under captions (title cards, recap)
 */
export type Mode = 'full' | 'split' | 'anim';

/** frames a layout change takes (12 frames = 0.4 s, per the standard) */
export const MORPH = 12;
