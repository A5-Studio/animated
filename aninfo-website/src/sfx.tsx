import React from 'react';
import { Html5Audio, Sequence, staticFile } from 'remotion';
import { LAYOUT, OUT, RECAP, RECAP_AT, RECAP_STEP, SCENES } from './scenes';
import { s } from './theme';

/*
 * Very quiet sound effects under the voice, no music bed (AI An Info standard):
 * a whoosh on layout/scene changes, pops on stickers, ticks on typing, a ding on the recap.
 * Times are seconds of public/source.mp4, the same cues the scenes use.
 */
type Kind = 'pop' | 'whoosh' | 'ding' | 'tick';
const VOL: Record<Kind, number> = { pop: 0.04, whoosh: 0.05, ding: 0.045, tick: 0.025 };

const changes = Array.from(new Set([...LAYOUT.slice(1).map(([t]) => t), ...SCENES.slice(1).map((sc) => sc.from)]));

const CUES: [number, Kind][] = [
  ...changes.map((t) => [s(t) - 4, 'whoosh'] as [number, Kind]),
  [s(3.3), 'pop'], // "pakai analogi ini"
  ...[4.6, 8.4, 9.1, 9.9, 11.9].map((t) => [s(t), 'pop'] as [number, Kind]), // website = bangunan, building types
  [s(13.6), 'pop'], // the house
  [s(16.6), 'pop'], // tanah = server
  ...[22.0, 22.9, 24.1].map((t) => [s(t), 'pop'] as [number, Kind]), // files
  [s(28.6), 'pop'], // HOSTING
  [s(34.3), 'pop'],
  [s(38.6), 'pop'], // dibagi-bagi
  [s(40.6), 'pop'], // hosting = developer
  ...Array.from({ length: 8 }, (_, i) => [s(42.4 + i * 0.45), 'tick'] as [number, Kind]), // plots taken
  [s(50.4), 'pop'], // pin
  ...[52.3, 53.8].map((t) => [s(t), 'tick'] as [number, Kind]),
  [s(59.1), 'pop'], // susah dihafal
  [s(62.9), 'pop'], // koordinat = IP
  ...Array.from({ length: 6 }, (_, i) => [s(65.6) + i * 6, 'tick'] as [number, Kind]), // typing the IP
  [s(68.4), 'pop'], // susah diingat
  [s(72.6), 'whoosh'], // wrapped
  [s(75.0), 'pop'], // DOMAIN
  ...Array.from({ length: 7 }, (_, i) => [s(75.9) + i * 6, 'tick'] as [number, Kind]), // typing the URL
  [s(77.6), 'ding'], // gampang diingat
  [s(82.5), 'pop'],
  [s(86.2), 'pop'], // domain = alamat
  ...RECAP.map((_, i) => [s(RECAP_AT + 0.4 + i * RECAP_STEP), 'pop'] as [number, Kind]),
  [s(RECAP_AT + 0.4 + RECAP.length * RECAP_STEP), 'ding'],
  ...[OUT.ngerti, OUT.komentar, OUT.like, OUT.follow].map((t) => [s(t), 'pop'] as [number, Kind]),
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
