import React from 'react';
import { Audio, Sequence, staticFile } from 'remotion';
import { DING, POPS, TYPING, WHOOSH } from './scenes';
import { TEAM_LEAVE } from './meet';
import { SNAP, s } from './theme';

/* very quiet sound effects under the voice (AI An Info standard): no music bed */
type Kind = 'pop' | 'whoosh' | 'ding' | 'tick';
const VOL: Record<Kind, number> = { pop: 0.05, whoosh: 0.07, ding: 0.06, tick: 0.025 };

const CUES: [number, Kind][] = [
  [s(1.0), 'whoosh'], // TikTok screenshot in
  [s(2.25), 'pop'], // 100K ring
  [s(SNAP) - 3, 'whoosh'], // the snap: layout change
  ...WHOOSH.map((t) => [s(t) - 3, 'whoosh'] as [number, Kind]),
  ...POPS.map((t) => [s(t), 'pop'] as [number, Kind]),
  ...DING.map((t) => [s(t), 'ding'] as [number, Kind]),
  ...TYPING.flatMap(([a, b]) => Array.from({ length: Math.floor((b - a) / 0.16) }, (_, i) => [s(a) + i * 5, 'tick'] as [number, Kind])),
];

/** AI tiles leave inside the inserted pause: already output frames */
const LEAVES: [number, Kind][] = TEAM_LEAVE.map((t) => [s(t), 'tick']);

/** toOut maps a source frame to its output frame (the inserted pause shifts later cues) */
export const Sfx: React.FC<{ toOut: (fr: number) => number }> = ({ toOut }) => (
  <>
    {[...CUES.map(([fr, k]) => [toOut(fr), k] as [number, Kind]), ...LEAVES].map(([fr, k], i) => (
      <Sequence key={i} from={Math.max(0, fr)} durationInFrames={45} layout="none">
        <Audio src={staticFile(`sfx/${k}.wav`)} volume={VOL[k]} />
      </Sequence>
    ))}
  </>
);
