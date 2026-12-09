import React from 'react';
import { Html5Audio, Sequence, staticFile } from 'remotion';
import { BUMPER_AT, END_CARD, LAYOUT, s } from './theme';

/*
 * Subtle sound effects under the voice. Times are the same source.mp4
 * seconds the scenes use. Files come from scripts/sfx.py.
 */
type Kind = 'pop' | 'whoosh' | 'thud' | 'ding' | 'tick' | 'ting';
const VOL: Record<Kind, number> = { pop: 0.05, whoosh: 0.07, thud: 0.08, ding: 0.05, tick: 0.025, ting: 0.06 };

const POPS = [
  0.1, 3.0, 5.6, 6.4, // hook
  8.5, 9.4, // iya, tapi juga nggak
  11.7, 14.0, 15.38, 17.16, 18.6, // date and place
  21.4, 23.66, 28.4, 28.9, 29.0, 29.1, 29.2, 29.3, 29.4, 30.7, // Mark II, relays
  32.4, 32.6, 34.3, 36.9, 41.44, 41.7, // jammed, the moth
  43.38, 45.0, 48.92, 52.58, // log book
  57.6, 58.4, 60.0, 62.56, 66.42, 68.58, 71.12, // Hopper
  72.6, 73.88, 75.26, 77.12, 78.18, 78.62, 79.82, // not hers
  82.8, 84.36, 86.22, 88.2, 90.62, // actual
  93.44, 95.0, 99.66, 101.28, 104.88, 107.62, 109.12, // Edison
  110.28, 112.22, 113.38, 114.52, // dictionary
  118.7, 120.88, // the joke
  123.7, 125.14, 129.28, 131.22, // origin
  134.4, // outro
];
const THUDS = [33.6, 77.12, 124.38, 137.9];
const DINGS = [17.16, 54.48, 91.0];
// TRIMS rule: a spoon-on-plate "ting" whenever a fact lands
const TINGS = [15.38, 25.16, 40.88, 48.92, 58.62, 94.3, 101.28, 114.52, 129.28];

const CUES: [number, Kind][] = [
  ...LAYOUT.slice(1).filter(([t]) => t !== BUMPER_AT).map(([t]) => [s(t) - 5, 'whoosh'] as [number, Kind]),
  ...POPS.map((t) => [s(t), 'pop'] as [number, Kind]),
  ...THUDS.map((t) => [s(t), 'thud'] as [number, Kind]),
  ...DINGS.map((t) => [s(t), 'ding'] as [number, Kind]),
  ...TINGS.map((t) => [s(t), 'ting'] as [number, Kind]),
  // end card: whoosh in, then the closing ting
  [s(END_CARD) - 4, 'whoosh'],
  [s(END_CARD) + 14, 'ting'],
  // envelope flight Edison -> Puskas
  [s(97.94), 'whoosh'],
];

export const Sfx: React.FC = () => (
  <>
    {CUES.map(([from, kind], i) => (
      <Sequence key={i} from={Math.max(0, from)} durationInFrames={30} layout="none">
        <Html5Audio src={staticFile(`sfx/${kind}.wav`)} volume={VOL[kind]} />
      </Sequence>
    ))}
  </>
);
