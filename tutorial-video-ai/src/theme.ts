import { loadFont } from '@remotion/fonts';
import { staticFile } from 'remotion';
import tl from './timeline.json';

export const FPS = 30;
export const TOTAL_S = tl.total;
/** quiet lead-in before the first word, so players that swallow the first moment do not cut "Tutorial" */
export const LEAD = 15;
/**
 * Pauses inserted into the source timeline (seconds of public/source.mp4). During a pause the source clock stops
 * (scene cues freeze) while the talking head plays the quiet frames after `at` slowly (`rate`).
 *   bye   - after "...biar makin bisa diandalkan.": the team answers and leaves
 *   read  - after the extra tools list: time to read their functions
 *   thumb - after "...bikinin thumbnail.": the thumbnail opens in the phone
 */
export const HOLDS: { id: string; at: number; f: number; rate: number }[] = [
  { id: 'bye', at: 7.4, f: 111, rate: 0.12 },
  { id: 'read', at: 48.95, f: 120, rate: 0.12 }, // head hidden, list enlarged
  { id: 'thumb', at: 109.72, f: 75, rate: 0.15 },
];
export const HOLD_AT = HOLDS[0].at;
export const HOLD_F = HOLDS[0].f;
/** the team's reply, in output seconds (after the lead-in) */
export const BYE_AT = HOLD_AT + 0.12;
export const BYE_LEN = 3.24; // public/voices/bye.wav: Sosmed 0.00, Copywriter 0.97, Desainer 2.25 s
const HOLD_SUM = HOLDS.reduce((a, h) => a + h.f, 0);
export const TOTAL = Math.round(TOTAL_S * FPS) + LEAD + HOLD_SUM;

/** output frame (after the lead-in) -> source frame */
export const toSrc = (o: number) => {
  let shift = 0;
  for (const h of HOLDS) {
    const at = Math.round(h.at * FPS);
    if (o - shift < at) return o - shift;
    if (o - shift < at + h.f) return at;
    shift += h.f;
  }
  return o - shift;
};
/** source frame -> output frame (after the lead-in); add LEAD for a composition frame */
export const toOut = (src: number) => src + HOLDS.filter((h) => src >= Math.round(h.at * FPS)).reduce((a, h) => a + h.f, 0);
/** composition frame for a source time in seconds (for <Sequence from>) */
export const seqFrom = (sec: number) => LEAD + toOut(Math.round(sec * FPS));
/** seconds into a hold (o: output frame after the lead-in), or -1 outside it */
export const holdT = (id: string, o: number) => {
  const h = HOLDS.find((x) => x.id === id)!;
  const start = Math.round(h.at * FPS) + HOLDS.filter((x) => x.at < h.at).reduce((a, x) => a + x.f, 0);
  return o >= start && o < start + h.f ? (o - start) / FPS : -1;
};

// AI · An Info look (same tokens as aninfo-website)
export const C = {
  bg: '#F4F1EA',
  paper: '#FBFAF6',
  card: '#FFFFFF',
  ink: '#1F1E1C',
  sub: '#6F6B63',
  faint: '#A9A49A',
  line: '#E7E2D8',
  tag: '#ECE8DF',
  blue: '#1A73E8',
  blueSoft: '#E8F0FD',
  red: '#EA4335',
  redSoft: '#FDECEA',
  green: '#1E8E3E',
  greenSoft: '#E9F5EC',
  amber: '#F5B400',
  orange: '#D9774B',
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

/** the finger snap in the voice track: Meet layout before it, tutorial layout after */
export const SNAP = 10.26;
/** "Kita ganti layout biar makin lega": the Meet tile grows */
export const GROW = 7.6;

export const PARTS: { id: string; name: string; s: number; e: number }[] = tl.parts.map(
  (p: { id: string; s: number; e: number }) => ({ ...p, name: p.id[0].toUpperCase() + p.id.slice(1) }),
);

/*
 * TikTok / Reels safe area (same numbers as aninfo-website cover check):
 * nothing above y 260 (top tabs) or below y 1600 (caption + handle),
 * keep left of x 840 from mid-screen down (action buttons); the top strip may reach x 960.
 */
export const SAFE = { l: 60, r: 840, rTop: 960, t: 260, b: 1600 };

/** talking head after the snap: rounded square, bottom left */
export const HEAD = { x: 60, y: 1166, w: 420, h: 420, r: 64 };
/** content area above the head */
export const AREA = { x: 60, y: 330, w: 780, h: 800 };
/** phone mockup on the right, text column on the left */
export const PHONE = { x: 470, y: 300, w: 400, h: 866 };
export const SIDE = { x: 60, y: 340, w: 380 };
