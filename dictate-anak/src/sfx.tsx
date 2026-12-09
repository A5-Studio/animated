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
  4.4, 4.65, 5.2, 5.84, // dictate, voice -> text
  6.7, 9.0, // phone, baby
  11.6, 14.06, 15.03, 16.4, // prompt tags
  17.2, 19.95, // prompt card, makan waktu
  21.0, 23.5, 24.5, // fokus, dictate pill, ngebantu
  25.2, 25.85, 27.6, // chat, bubbles
  29.3, 32.15, // pill, mata ke anak
  34.6, 35.1, 35.35, 35.6, // mic, checks
  39.25, 41.35, 42.4, 43.6, 43.65, 45.15, // dictate, ??? marks
  46.45, // CTA
];
const THUDS = [19.42, 37.95, 38.35];
const DINGS = [8.4, 28.65, 49.5];

const CUES: [number, Kind][] = [
  ...LAYOUT.slice(1).map(([t]) => [s(t) - 5, 'whoosh'] as [number, Kind]),
  ...POPS.map((t) => [s(t), 'pop'] as [number, Kind]),
  ...THUDS.map((t) => [s(t), 'thud'] as [number, Kind]),
  ...DINGS.map((t) => [s(t), 'ding'] as [number, Kind]),
  // typing on the keyboard
  ...Array.from({ length: 8 }, (_, i) => [s(17.5) + i * 6, 'tick'] as [number, Kind]),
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
