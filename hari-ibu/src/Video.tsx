import React from 'react';
import { AbsoluteFill, Audio, Easing, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { loadFont } from '@remotion/fonts';
import { COPY } from './copy';
import { Beat, C, FPS, Full, Media, Page, Print, Strip, Words, ramp, stripe } from './parts';

loadFont({ family: 'Cav', url: staticFile('fonts/caveat-latin-wght-normal.woff2'), weight: '400 700' });
loadFont({ family: 'YS', url: staticFile('fonts/young-serif-latin-400-normal.woff2') });

const PINK = stripe('#F0D0D4', '#F7E6E6', 10);
const MUSTARD = stripe('#EBCB8C', '#F8EFDC', 20);
const LAST = 129.2;

const Mosaic: React.FC = () => {
  const f = useCurrentFrame();
  const ids = [0, 2, 3, 4, 5, 6, 7, 9, 13, 14, 15, 17, 20, 21, 23, 24, 22, 25, 27, 28, 29, 30, 31, 32, 33, 36, 38, 40, 41, 42, 43, 44, 45, 46, 49, 51];
  const z = interpolate(f, [0, 5.2 * FPS], [3.1, 1], { extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic) });
  return (
    <AbsoluteFill style={{ background: C.cream }}>
      <div style={{ position: 'absolute', left: -30, top: -40, width: 1140, height: 2000, display: 'grid', gridTemplateColumns: 'repeat(6,1fr)', gridTemplateRows: 'repeat(6,1fr)', gap: 10, transform: `scale(${z})`, transformOrigin: '72% 42%' }}>
        {ids.map((i, k) => (
          <div key={i} style={{ background: C.white, padding: 7, overflow: 'hidden', transform: `rotate(${((k * 37) % 7) - 3}deg)`, boxShadow: '0 4px 12px rgba(50,25,25,.25)' }}>
            <Media id={`p${i}`} pos="50% 40%" />
          </div>
        ))}
      </div>
      <Strip {...COPY.jauh} y={820} at={3.6} size={112} />
    </AbsoluteFill>
  );
};

const Kiss: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Full id="p41" dur={dur} zoom={[1.02, 1.1]} />
      <AbsoluteFill style={{ opacity: ramp(f, 2.2, 3) }}><Full id="p42" dur={dur} zoom={[1.02, 1.1]} /></AbsoluteFill>
      <Strip {...COPY.cinta} at={2.8} y={1500} />
    </AbsoluteFill>
  );
};

type S = { t: number; kind: 'fade' | 'page' | 'cut'; el: (dur: number) => React.ReactNode };
// t = detik mulai, mengikuti frasa lagu (chorus 42.6, bagian hening 71, chorus akhir 85)
const SCENES: S[] = [
  { t: 0, kind: 'cut', el: (d) => <Full id="p0" dur={d} pos="58% 50%" zoom={[1.25, 1.05]} origin="55% 45%"><Strip {...COPY.garis} at={1.8} /></Full> },
  { t: 6.9, kind: 'page', el: () => (
    <Page bg={C.blush}>
      <Print id="p2" x={400} y={420} w={690} h={520} r={-4} at={0.3} tape={0} />
      <Print id="p6" x={640} y={930} w={680} h={720} r={3} at={1.9} tape={2} />
      <Beat y={1310} at={2.6} dur={3.6} />
      <Words {...COPY.detak} y={1520} at={2} />
    </Page>) },
  { t: 14.8, kind: 'page', el: () => (
    <Page bg={C.cream}>
      <Print id="p5" x={610} y={620} w={760} h={960} r={2.5} at={0.3} tape={1} pos="50% 60%" />
      <Print id="p4" x={290} y={1150} w={440} h={640} r={-5} at={1.9} tape={0} pos="0% 60%" />
      <Words {...COPY.jalan} y={1530} at={2.2} />
    </Page>) },
  { t: 21.9, kind: 'page', el: () => (
    <Page bg={PINK}>
      <Print id="v8" x={275} y={450} w={450} h={620} r={-4} at={0.2} tape={2} pos="50% 0%" rate={0.8} />
      <Print id="p9" x={800} y={520} w={450} h={560} r={4} at={1.1} tape={1} pos="50% 30%" />
      <Print id="p7" x={560} y={1090} w={700} h={680} r={-1.5} at={2} tape={0} pos="50% 85%" />
      <Words {...COPY.kontrol} y={1480} at={2} />
    </Page>) },
  { t: 28.6, kind: 'page', el: () => (
    <Page bg={C.cream}>
      <Print id="v11" x={430} y={680} w={700} h={1080} r={-2.5} at={0.2} tape={0} rate={0.5} from={0.5} pos="50% 20%" />
      <Print id="p13" x={820} y={1130} w={410} h={620} r={5} at={1.9} tape={1} pos="60% 45%" />
      <Words {...COPY.belajar} y={1520} at={1.8} />
    </Page>) },
  { t: 35.25, kind: 'fade', el: (d) => <Full id="p14" dur={d} pos="68% 50%"><Strip {...COPY.genggam} at={0.9} y={1430} size={112} /></Full> },
  { t: 38.9, kind: 'fade', el: (d) => <Full id="p17" dur={d} origin="45% 25%"><Strip {...COPY.berani} at={0.8} y={1440} /></Full> },
  { t: 42.6, kind: 'cut', el: () => (
    <Page bg={PINK}>
      <Print id="p20" x={540} y={760} w={920} h={1150} r={-1.5} at={-1} tape={1} />
      <Words {...COPY.bertemu} y={1440} at={1.6} size={124} />
    </Page>) },
  { t: 49.7, kind: 'fade', el: (d) => <Full id="p22" dur={d} pos="55% 50%" zoom={[1, 1.12]} origin="55% 40%"><Strip {...COPY.lahir} at={1.4} y={1440} /></Full> },
  { t: 58.3, kind: 'page', el: () => (
    <Page bg={MUSTARD}>
      <Print id="p23" x={330} y={460} w={560} h={680} r={-3} at={0.2} tape={2} pos="60% 50%" />
      <Print id="p24" x={800} y={600} w={460} h={580} r={4} at={1} tape={0} />
      <Print id="p27" x={300} y={1120} w={460} h={600} r={3} at={1.8} tape={0} pos="40% 60%" />
      <Print id="p26" x={780} y={1190} w={480} h={580} r={-3} at={2.6} tape={2} pos="50% 75%" />
      <Words {...COPY.bulan} y={1540} at={2} />
    </Page>) },
  { t: 65.6, kind: 'page', el: () => (
    <Page bg={C.blush}>
      <Print id="p29" x={400} y={630} w={690} h={960} r={-2.5} at={0.2} tape={1} pos="50% 65%" />
      <Print id="p30" x={800} y={1120} w={460} h={640} r={4} at={1.3} tape={2} pos="35% 50%" />
      <Words {...COPY.keluarga} y={1500} at={1.6} />
    </Page>) },
  { t: 71.2, kind: 'fade', el: (d) => (
    <Full id="v35" dur={d} rate={0.8} zoom={[1, 1.08]}>
      <Strip lines={COPY.lihat.beats[0]} at={0.9} out={3.2} y={1450} />
      <Strip lines={COPY.lihat.beats[1]} at={4.3} out={6.8} y={1500} />
      <Strip lines={COPY.lihat.beats[2]} at={7.7} y={1450} />
    </Full>) },
  { t: 81.6, kind: 'fade', el: (d) => <Full id="p46" dur={d} pos="60% 50%" origin="50% 45%"><Strip {...COPY.diam} at={0.8} y={1540} /></Full> },
  { t: 85.1, kind: 'page', el: () => (
    <Page bg={PINK}>
      <Print id="p33" x={360} y={560} w={600} h={860} r={-3} at={0.1} tape={2} pos="50% 35%" />
      <Print id="p32" x={830} y={440} w={410} h={580} r={4} at={0.9} tape={1} pos="50% 30%" />
      <Print id="p31" x={810} y={1070} w={440} h={620} r={-3} at={1.7} tape={0} pos="45% 30%" />
      <Print id="p36" x={310} y={1230} w={450} h={500} r={3} at={2.5} tape={1} pos="50% 30%" />
      <Words {...COPY.terima} y={1540} at={1.6} />
    </Page>) },
  { t: 92.1, kind: 'page', el: () => (
    <Page bg={C.cream}>
      <Print id="v48" x={390} y={620} w={640} h={940} r={-2} at={0.1} tape={0} pos="0% 40%" />
      <Print id="p52" x={850} y={520} w={380} h={520} r={5} at={1} tape={1} pos="40% 60%" />
      <Print id="p37" x={610} y={1200} w={820} h={500} r={2} at={1.9} tape={2} pos="50% 100%" />
      <Words {...COPY.kamu} y={1530} at={1.6} size={94} />
    </Page>) },
  { t: 99.1, kind: 'fade', el: (d) => <Kiss dur={d} /> },
  { t: 106.2, kind: 'fade', el: (d) => <Full id="v47" dur={d} zoom={[1, 1.05]}><Strip {...COPY.beruntung} at={1.1} y={1420} /></Full> },
  { t: 112.9, kind: 'fade', el: () => <Mosaic /> },
  { t: 120.1, kind: 'fade', el: () => (
    <Page bg={C.blush}>
      <Print id="p51" x={540} y={720} w={860} h={1060} r={-1.5} at={0.1} tape={0} pos="50% 60%" />
      <Words date={COPY.akhir.date} lines={COPY.akhir.lines} y={1280} at={1} size={128} />
      <Words lines={[COPY.akhir.sign]} y={1600} at={3.2} size={68} />
      <Beat y={1765} at={3.4} dur={2.4} heart />
    </Page>) },
];

const Enter: React.FC<{ kind: S['kind']; children: React.ReactNode }> = ({ kind, children }) => {
  const f = useCurrentFrame();
  if (kind === 'cut') return <AbsoluteFill>{children}</AbsoluteFill>;
  if (kind === 'fade') return <AbsoluteFill style={{ opacity: ramp(f, 0, 0.9, Easing.inOut(Easing.quad)) }}>{children}</AbsoluteFill>;
  const p = ramp(f, 0, 0.9, Easing.inOut(Easing.cubic));
  return <AbsoluteFill style={{ transform: `translateX(${(1 - p) * 1180}px) rotate(${(1 - p) * 4}deg)`, boxShadow: p < 1 ? '-20px 0 60px rgba(40,20,20,.35)' : 'none' }}>{children}</AbsoluteFill>;
};

export const HariIbu: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  // gelap sesaat sebelum chorus, lalu putih lembut saat bertemu
  const black = Math.max(1 - t / 1.6, interpolate(t, [41.7, 42.4, 42.59, 42.6], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }), (t - LAST + 2) / 1.8, 0);
  const white = interpolate(t, [42.59, 42.6, 44], [0, 0.9, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <Audio src={staticFile('song.wav')} volume={(x) => interpolate(x / FPS, [LAST - 2.5, LAST], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })} />
      {SCENES.map((s, i) => {
        const next = SCENES[i + 1]?.t ?? LAST;
        const tail = SCENES[i + 1] && SCENES[i + 1].kind !== 'cut' ? 0.95 : 0;
        const from = Math.round(s.t * FPS);
        return (
          <Sequence key={i} from={from} durationInFrames={Math.round((next + tail) * FPS) - from}>
            <Enter kind={s.kind}>{s.el(next + tail - s.t)}</Enter>
          </Sequence>
        );
      })}
      <AbsoluteFill style={{ background: '#FFF6EE', opacity: white }} />
      <AbsoluteFill style={{ background: '#0d0a0a', opacity: Math.min(1, black) }} />
    </AbsoluteFill>
  );
};
