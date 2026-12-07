import React from 'react';
import { AbsoluteFill, Easing, OffthreadVideo, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { At, CapBox, Headline, Tag, lin, pop } from './components';
import { SCENES } from './scenes';
import { Sfx } from './sfx';
import { C, CX, FONT, LAYOUT, MORPH, SAFE, TOTAL, s } from './theme';

/** 0 = full footage, 1 = dark blurred footage behind an animation */
const animWeight = (f: number) => {
  let i = 0;
  while (i + 1 < LAYOUT.length && f >= s(LAYOUT[i + 1][0])) i++;
  const cur = LAYOUT[i][1] === 'anim' ? 1 : 0;
  if (i === 0) return cur;
  const prev = LAYOUT[i - 1][1] === 'anim' ? 1 : 0;
  const start = s(LAYOUT[i][0]);
  const t = interpolate(f, [start - MORPH / 2, start + MORPH / 2], [0, 1], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic),
  });
  return prev + (cur - prev) * t;
};

/* ------------------------------------------------------------------ */
/* footage: always there, blurred and darkened under the animations    */
/* ------------------------------------------------------------------ */
const Footage: React.FC<{ w: number }> = ({ w }) => {
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ transform: `scale(${1 + 0.12 * w})` }}>
        <OffthreadVideo src={staticFile('source.mp4')} style={{ width: 1080, height: 1920, filter: w > 0.01 ? `blur(${36 * w}px) saturate(${1 - 0.3 * w})` : undefined }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: `rgba(8,8,12,${0.62 * w})` }} />
      {/* soft top gradient so headlines stay readable over the footage */}
      <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(0,0,0,0.35) 0%, rgba(0,0,0,0) 35%, rgba(0,0,0,0) 62%, rgba(0,0,0,0.35) 100%)', opacity: 1 - w }} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* animations                                                          */
/* ------------------------------------------------------------------ */
const Stage: React.FC<{ f: number; w: number }> = ({ f, w }) => (
  <AbsoluteFill style={{ opacity: w }}>
    {SCENES.map((sc, i) => {
      const a = s(sc.from);
      const b = s(sc.to);
      if (f < a - 2 || f > b + 8) return null;
      // quick swap between scenes that follow each other inside one animation block
      const out = lin(f, b - 2, b + 6);
      const inn = lin(f, a - 2, a + 6);
      return (
        <AbsoluteFill key={i} style={{ opacity: Math.min(inn, 1 - out), transform: `translateY(${(1 - inn) * 30 - out * 30}px)` }}>
          <sc.C f={f} />
        </AbsoluteFill>
      );
    })}
  </AbsoluteFill>
);

/* ------------------------------------------------------------------ */
/* hook title + stickers over the full-frame footage                   */
/* ------------------------------------------------------------------ */
const Hook: React.FC<{ f: number; o: number }> = ({ f, o }) => {
  const out = lin(f, s(4.0), s(4.35));
  if (out >= 1) return null;
  return (
    <AbsoluteFill style={{ opacity: o * (1 - out) }}>
      <At x={CX} y={300} s={pop(f, 2)} r={-2}>
        <Tag size={40}>Opini · False expertise</Tag>
      </At>
      <At x={CX} y={420} s={pop(f, 5)}>
        <Headline size={108}>Merasa bisa</Headline>
      </At>
      <At x={CX} y={540} s={pop(f, 9)}>
        <Headline size={108} color={C.yellow}>karena AI?</Headline>
      </At>
    </AbsoluteFill>
  );
};

type Pop = { a: number; b: number; x: number; y: number; r: number; node: React.ReactNode };
const POPS: Pop[] = [
  { a: 17.4, b: 20.5, x: CX, y: 320, r: -3, node: <Tag size={44}>Overthinking-ku</Tag> },
  { a: 28.25, b: 30.35, x: CX, y: 320, r: 2, node: <Tag bg={C.green} color={C.ink} size={48}>Coba pakai AI? Boleh!</Tag> },
  { a: 34.75, b: 39.0, x: CX, y: 310, r: -3, node: <Tag bg={C.yellow} color={C.ink} size={46}>Lagi excited?</Tag> },
  { a: 36.8, b: 39.0, x: CX - 250, y: 440, r: -4, node: <Tag bg={C.white} color={C.ink} size={40}>Video</Tag> },
  { a: 37.68, b: 39.0, x: CX, y: 450, r: 3, node: <Tag bg={C.white} color={C.ink} size={40}>Web</Tag> },
  { a: 37.92, b: 39.0, x: CX + 240, y: 440, r: -2, node: <Tag bg={C.white} color={C.ink} size={40}>App</Tag> },
];

const Pops: React.FC<{ f: number; o: number }> = ({ f, o }) => (
  <>
    {POPS.map((p, i) => {
      const a = s(p.a);
      const b = s(p.b);
      if (f < a || f > b) return null;
      const out = lin(f, b - 5, b);
      return (
        <At key={i} x={p.x} y={p.y} s={pop(f, a, 230) * (1 - 0.3 * out)} r={p.r} o={o * (1 - out)}>
          {p.node}
        </At>
      );
    })}
  </>
);

/** closing call to action: a comment bubble */
const Cta: React.FC<{ f: number }> = ({ f }) => {
  const a = s(46.4);
  if (f < a) return null;
  const p = pop(f, a, 200);
  const dots = Math.floor((f - a) / 6) % 4;
  return (
    <At x={CX} y={400} s={p} r={-2}>
      <div style={{ position: 'relative' }}>
        <div style={{ background: C.white, border: `6px solid ${C.ink}`, borderRadius: 34, padding: '26px 40px', boxShadow: `0 10px 0 ${C.ink}`, fontFamily: FONT, fontWeight: 900, fontSize: 58, textTransform: 'uppercase', textAlign: 'center', lineHeight: 1.05 }}>
          Punya pendapat lain?
          <div style={{ marginTop: 14, fontSize: 44, color: C.red }}>Tulis di komentar{'.'.repeat(dots)}<span style={{ opacity: 0 }}>{'.'.repeat(3 - dots)}</span></div>
        </div>
        <svg width="80" height="60" viewBox="0 0 80 60" style={{ position: 'absolute', left: 90, bottom: -50 }}>
          <path d="M4 0 L76 0 L14 56 Z" fill={C.white} stroke={C.ink} strokeWidth="6" strokeLinejoin="round" />
          <rect x="0" y="-8" width="80" height="10" fill={C.white} />
        </svg>
      </div>
    </At>
  );
};

/* ------------------------------------------------------------------ */
/* captions (always on, inside the safe zone)                          */
/* ------------------------------------------------------------------ */
const CAPS: [number, string][] = [
  [0.0, 'Menurut kalian,'],
  [0.72, 'ngedit video *pakai AI*'],
  [1.6, 'seperti ini…'],
  [2.22, 'dibandingkan era sebelum AI,'],
  [3.91, 'lebih mirip *yang mana?*'],
  [4.72, 'Mirip orang yang bisa'],
  [5.77, '*menyuruh* orang lain'],
  [6.38, 'ngeditin video,'],
  [7.28, 'atau mirip orang'],
  [8.29, 'yang bisa pakai *tool baru*'],
  [9.24, 'untuk ngedit video.'],
  [9.93, 'Sejajar sama orang'],
  [10.67, 'yang bisa ngedit pakai *Premiere*,'],
  [11.91, 'pakai *CapCut*,'],
  [12.82, 'pakai *After Effects*,'],
  [13.87, '*beda-beda.*'],
  [14.27, 'Berlaku juga buat *programming*,'],
  [15.64, '*data analis*,'],
  [16.47, 'atau skill-skill yang lain.'],
  [17.3, 'Pertanyaan tadi datang'],
  [18.13, 'dari *overthinking-ku*,'],
  [18.83, 'yang aku merasa'],
  [19.54, 'di era AI ini'],
  [20.6, 'ada sebuah *bias*'],
  [21.48, 'yang kita *merasa*'],
  [22.39, 'kita bisa melakukan sesuatu,'],
  [23.84, 'bisa menyelesaikan masalah'],
  [24.75, 'atau bisa membuat sesuatu'],
  [25.62, 'yang sebenarnya *di luar*'],
  [26.33, 'dari *kemampuan* kita'],
  [27.48, 'secara pribadi.'],
  [28.17, 'Ga ada yang salah'],
  [28.7, 'emang mencoba'],
  [29.3, 'membuat sesuatu dengan AI,'],
  [30.45, 'tapi harus selalu disadari'],
  [31.52, 'kalau *ekspertis* itu'],
  [32.37, 'selalu datang dari'],
  [32.89, '*fundamental* yang kuat.'],
  [33.6, 'Kalau kalian lagi'],
  [34.32, 'merasakan *excitement*,'],
  [35.48, 'bisa bikin sesuatu pakai AI,'],
  [36.81, '*video* pakai AI,'],
  [37.68, '*web* atau *app* pakai AI'],
  [38.37, 'atau yang lain,'],
  [39.1, 'mungkin boleh kalian'],
  [39.68, '*mundur sedikit*'],
  [40.35, 'buat belajar *fundamental*'],
  [41.13, 'dari apa-apa yang kalian bikin itu.'],
  [42.4, 'Soalnya ngeri'],
  [42.9, 'kalau nanti kita'],
  [43.55, 'lebih banyak melihat'],
  [44.15, 'orang yang *merasa bisa*'],
  [45.07, 'daripada orang'],
  [45.7, 'yang *beneran bisa.*'],
  [46.33, 'Kalau punya pendapat lain,'],
  [47.32, 'boleh ya'],
  [47.92, 'tulis di *komentar*'],
];

const CAP_Y = 1395; // box bottom stays above SAFE.bottom (1480)

const Captions: React.FC<{ f: number }> = ({ f }) => {
  let i = -1;
  for (let k = 0; k < CAPS.length; k++) if (f >= s(CAPS[k][0])) i = k;
  if (i < 0) return null;
  const a = s(CAPS[i][0]);
  const p = pop(f, a, 320);
  return (
    <At x={CX} y={CAP_Y} s={0.88 + 0.12 * p}>
      <CapBox text={CAPS[i][1]} />
    </At>
  );
};

/** debug: draw the safe zone (set to true while editing) */
const SHOW_SAFE = false;

export const FalseExpertise: React.FC = () => {
  const f = useCurrentFrame();
  const w = animWeight(f);
  const fadeOut = 1 - lin(f, TOTAL - 6, TOTAL);
  return (
    <AbsoluteFill style={{ background: C.ink }}>
      <AbsoluteFill style={{ opacity: fadeOut }}>
        <Footage w={w} />
        <Stage f={f} w={w} />
        <Hook f={f} o={1 - w} />
        <Pops f={f} o={1 - w} />
        <Cta f={f} />
        <Captions f={f} />
        {SHOW_SAFE && (
          <div style={{ position: 'absolute', left: SAFE.left, top: SAFE.top, width: SAFE.right - SAFE.left, height: SAFE.bottom - SAFE.top, border: '4px dashed #0f0', boxSizing: 'border-box' }} />
        )}
      </AbsoluteFill>
      <Sfx />
    </AbsoluteFill>
  );
};
