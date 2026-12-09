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
  0.1, 3, 5.583, 6.383, // hook
  8.483, 9.383, // iya, tapi juga nggak
  11.697, 13.997, 15.377, 17.157, 18.613, // date and place
  21.407, 23.667, 28.393, 28.893, 28.993, 29.093, 29.193, 29.293, 29.393, 30.693, // Mark II, relays
  32.407, 32.607, 34.307, 36.907, 41.447, 41.707, // jammed, the moth
  43.387, 45.007, 48.92, 52.567, // log book
  57.57, 58.37, 59.97, 62.53, 66.403, 68.563, 71.103, // Hopper
  72.57, 73.85, 75.23, 77.09, 78.15, 78.59, 79.79, // not hers
  82.77, 84.33, 86.19, 88.177, 90.597, // actual
  93.417, 94.977, 99.637, 101.273, 104.873, 107.613, 109.113, // Edison
  110.263, 112.203, 113.363, 114.503, // dictionary
  118.67, 120.847, // the joke
  123.657, 125.097, 129.237, 131.177, // origin
  134.353, // outro
];
const THUDS = [33.607, 77.09, 124.337, 137.853];
const DINGS = [17.157, 54.467, 90.977];
// TRIMS rule: a spoon-on-plate "ting" whenever a fact lands
const TINGS = [15.377, 25.167, 40.887, 48.92, 58.59, 94.277, 101.273, 114.503, 129.237];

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
  [s(97.917), 'whoosh'],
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
