import React from 'react';
import { Html5Audio, Sequence, staticFile } from 'remotion';
import { LAYOUT, s } from './theme';

/*
 * Soft sound effects under the voice, on the same seconds the animations use.
 * Files come from scripts/sfx.py. The final mix is normalized to -14 LUFS
 * afterwards (see README), so these volumes are relative to the voice.
 */
type Kind = 'pop' | 'whoosh' | 'thud' | 'ding' | 'tick';
const VOL: Record<Kind, number> = { pop: 0.06, whoosh: 0.08, thud: 0.1, ding: 0.06, tick: 0.03 };

const POPS = [
  0.07, 0.17, 0.3, // hook
  4.75, 7.28, // A / B options
  10.2, 11.43, 12.42, 13.37, // AI = Premiere / CapCut / AE
  15.0, 15.64, 16.65, // skills
  17.4, 28.25, 34.75, 36.8, 37.68, 37.92, // stickers
  22.6, 23.84, 24.88, 26.6, // bias blocks
  31.85, // ekspertis
  39.2, 40.4, 41.1, 41.5, // mundur, fundamental
  44.4, 46.4, // crowd, CTA
];
const THUDS = [13.9, 26.0, 32.9];
const DINGS = [33.2, 45.75];

const CUES: [number, Kind][] = [
  ...LAYOUT.slice(1).map(([t]) => [s(t) - 5, 'whoosh'] as [number, Kind]),
  ...POPS.map((t) => [s(t), 'pop'] as [number, Kind]),
  ...THUDS.map((t) => [s(t), 'thud'] as [number, Kind]),
  ...DINGS.map((t) => [s(t), 'ding'] as [number, Kind]),
  // the crowd filling in (scenes.tsx: 43.5s + 0.025s per person)
  ...Array.from({ length: 5 }, (_, i) => [s(43.5) + i * 3, 'tick'] as [number, Kind]),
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
