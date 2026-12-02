import React from 'react';
import { Audio, Sequence, staticFile } from 'remotion';
import { TEAM_LEAVE } from './meet';
import { DING, POPS, SENDS, THUD, TICKS, TYPING, WHOOSH } from './scenes';
import { FPS, HOLDS, SNAP, s } from './theme';

/* sound effects under the voice, no music bed: audible but well below the voice */
type Kind = 'pop' | 'whoosh' | 'ding' | 'tick' | 'thud';
const VOL: Record<Kind, number> = { pop: 0.11, whoosh: 0.1, ding: 0.1, tick: 0.06, thud: 0.13 };

/** cues in source frames (shifted by the pauses through toOut) */
const CUES: [number, Kind][] = [
  [s(1.0), 'whoosh'], // TikTok card slides into the Kamu tile
  [s(2.4), 'pop'], // 100K ring
  [s(SNAP) - 3, 'whoosh'], // the snap: layout change
  ...WHOOSH.map((t) => [s(t) - 3, 'whoosh'] as [number, Kind]),
  ...POPS.map((t) => [s(t), 'pop'] as [number, Kind]),
  ...TICKS.map((t) => [s(t), 'tick'] as [number, Kind]),
  ...SENDS.map((t) => [s(t) - 2, 'whoosh'] as [number, Kind]),
  ...DING.map((t) => [s(t), 'ding'] as [number, Kind]),
  ...THUD.map((t) => [s(t), 'thud'] as [number, Kind]),
  ...TYPING.flatMap(([a, b]) => Array.from({ length: Math.floor((b - a) / 0.16) }, (_, i) => [s(a) + i * 5, 'tick'] as [number, Kind])),
];

/** output frame where a pause starts */
const holdStart = (id: string) => {
  const h = HOLDS.find((x) => x.id === id)!;
  return Math.round(h.at * FPS) + HOLDS.filter((x) => x.at < h.at).reduce((a, x) => a + x.f, 0);
};
const READ = HOLDS.find((h) => h.id === 'read')!;

/** cues already in output frames: inside the pauses */
const OUT_CUES: [number, Kind][] = [
  ...TEAM_LEAVE.map((t) => [s(t), 'tick'] as [number, Kind]), // AI tiles leave
  [holdStart('read') + 2, 'whoosh'], // head out, list grows
  [holdStart('read') + READ.f - 10, 'whoosh'], // head back
  [holdStart('thumb') + 3, 'tick'], // tap the thumbnail
  [holdStart('thumb') + 27, 'ding'], // safe zone ok
];

/** toOut maps a source frame to its output frame (the inserted pauses shift later cues) */
export const Sfx: React.FC<{ toOut: (fr: number) => number }> = ({ toOut }) => (
  <>
    {[...CUES.map(([fr, k]) => [toOut(fr), k] as [number, Kind]), ...OUT_CUES].map(([fr, k], i) => (
      <Sequence key={i} from={Math.max(0, fr)} durationInFrames={45} layout="none">
        <Audio src={staticFile(`sfx/${k}.wav`)} volume={VOL[k]} />
      </Sequence>
    ))}
  </>
);
