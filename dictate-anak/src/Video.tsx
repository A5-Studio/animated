import React from 'react';
import { AbsoluteFill, Easing, OffthreadVideo, interpolate, staticFile, useCurrentFrame } from 'remotion';
import EDL from '../scripts/edl.json';
import { CONFUSED, babyAt } from './baby';
import { At, BabySticker, DictatePill, Headline, SoundWave, Tag, lin, pop } from './components';
import { SCENES } from './scenes';
import { Sfx } from './sfx';
import { C, CAP_Y, CX, FONT, FPS, LAYOUT, MORPH, SAFE, TOTAL, s, script } from './theme';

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
/* baby censor: a sticker over the baby's face, confused while      */
/* staring at their dad talking to the phone                           */
/* ------------------------------------------------------------------ */
const BABY_SIZE = 500;
const Baby: React.FC<{ f: number }> = ({ f }) => {
  const sec = f / FPS;
  const { x, y } = babyAt(script(sec));
  const inC = f >= s(CONFUSED[0]) && f < s(CONFUSED[1]);
  // squash-and-swap when the mood changes
  const edge = Math.min(Math.abs(f - s(CONFUSED[0])), Math.abs(f - s(CONFUSED[1])));
  const squash = edge < 5 ? 1 - 0.18 * (1 - edge / 5) : 1;
  const bounce = inC ? 1 + 0.08 * pop(f, s(CONFUSED[0]), 260) - 0.08 : 1;
  return (
    <At x={x - 50} y={y} s={squash * bounce}>
      <BabySticker size={BABY_SIZE} mood={inC ? 1 : 0} f={f} />
    </At>
  );
};

/** "?" marks popping around the confused baby */
const Huh: React.FC<{ f: number }> = ({ f }) => {
  if (f < s(CONFUSED[0]) || f >= s(CONFUSED[1])) return null;
  const { x, y } = babyAt(script(f / FPS));
  const marks: [number, number, number, number][] = [
    [41.35, -310, -60, -14], [42.4, 200, -200, 8], [43.65, -300, 140, -20], [45.15, 230, 60, 12],
  ];
  return (
    <>
      {marks.map(([t, dx, dy, r], i) => {
        if (f < s(t)) return null;
        const p = pop(f, s(t), 260);
        const bob = Math.sin((f - s(t)) / 6 + i) * 6;
        return (
          <At key={i} x={Math.min(SAFE.right - 40, x + dx)} y={Math.max(SAFE.top + 40, y + dy + bob)} s={p} r={r}>
            <Headline size={100} color={i % 2 ? C.white : C.yellow}>?</Headline>
          </At>
        );
      })}
    </>
  );
};

/* ------------------------------------------------------------------ */
/* footage: always there, blurred and darkened under the animations    */
/* ------------------------------------------------------------------ */
const Footage: React.FC<{ f: number; w: number }> = ({ f, w }) => (
  <AbsoluteFill>
    <AbsoluteFill style={{ transform: `scale(${1 + 0.12 * w})`, filter: w > 0.01 ? `blur(${36 * w}px) saturate(${1 - 0.3 * w})` : undefined }}>
      <OffthreadVideo src={staticFile('source.mp4')} style={{ width: 1080, height: 1920 }} />
      <Baby f={f} />
    </AbsoluteFill>
    <AbsoluteFill style={{ background: `rgba(8,8,12,${0.62 * w})` }} />
    <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(0,0,0,0.35) 0%, rgba(0,0,0,0) 30%, rgba(0,0,0,0) 70%, rgba(0,0,0,0.3) 100%)', opacity: 1 - w }} />
  </AbsoluteFill>
);

/* ------------------------------------------------------------------ */
/* animations                                                          */
/* ------------------------------------------------------------------ */
const Stage: React.FC<{ f: number; w: number }> = ({ f, w }) => (
  <AbsoluteFill style={{ opacity: w }}>
    {SCENES.map((sc, i) => {
      const a = s(sc.from);
      const b = s(sc.to);
      if (f < a - 2 || f > b + 8) return null;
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
/* stickers over the full-frame footage                                */
/* ------------------------------------------------------------------ */
const Eye: React.FC = () => (
  <svg width="60" height="40" viewBox="0 0 60 40" style={{ marginRight: 10, verticalAlign: 'middle' }}>
    <path d="M3 20 Q30 -6 57 20 Q30 46 3 20 Z" fill={C.white} stroke={C.ink} strokeWidth="5" />
    <circle cx="30" cy="20" r="9" fill={C.ink} />
  </svg>
);

type Pop = { a: number; b: number; x: number; y: number; r: number; node: (f: number) => React.ReactNode };
const POPS: Pop[] = [
  // prompt panjang, deskriptif, detail
  { a: 11.6, b: 16.85, x: CX, y: 310, r: -3, node: () => <Tag size={36}>Prompt ke AI</Tag> },
  { a: 14.06, b: 16.85, x: CX - 250, y: 440, r: -5, node: () => <Tag bg={C.white} color={C.ink} size={32}>Panjang</Tag> },
  { a: 15.03, b: 16.85, x: CX + 10, y: 455, r: 3, node: () => <Tag bg={C.white} color={C.ink} size={32}>Deskriptif</Tag> },
  { a: 16.4, b: 16.85, x: CX + 270, y: 440, r: -2, node: () => <Tag bg={C.white} color={C.ink} size={32}>Detail</Tag> },
  // takut keganggu fokus jagain anak
  { a: 21.0, b: 23.2, x: CX, y: 320, r: 2, node: () => <Tag bg={C.yellow} color={C.ink} size={36}>Fokus jagain anak</Tag> },
  // makanya dictate ngebantu banget
  { a: 23.5, b: 25.0, x: CX, y: 320, r: 0, node: (f) => <DictatePill f={f} scale={0.75} label="Dictate" /> },
  { a: 24.5, b: 25.0, x: CX, y: 460, r: -3, node: () => <Tag bg={C.green} color={C.ink} size={36}>Ngebantu banget</Tag> },
  // menjelaskan semua tanpa teralihkan pandangan
  { a: 29.3, b: 34.3, x: CX, y: 320, r: 0, node: (f) => <DictatePill f={f} scale={0.7} /> },
  { a: 32.15, b: 34.3, x: CX, y: 460, r: -2, node: () => <Tag bg={C.yellow} color={C.ink} size={34}><Eye />Mata tetap ke anak</Tag> },
  // tapi kalau aku lagi dictate…
  { a: 39.25, b: 41.1, x: CX, y: 320, r: 0, node: (f) => <DictatePill f={f} scale={0.75} label="Dictate" /> },
  { a: 43.6, b: 46.25, x: CX, y: 320, r: -2, node: () => <Tag size={34}>Bapak ngomong sama siapa?</Tag> },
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
          {p.node(f)}
        </At>
      );
    })}
  </>
);

/** sound waves next to the dad's voice while he dictates (full layout only) */
const VoiceWaves: React.FC<{ f: number; o: number }> = ({ f, o }) => {
  const on: [number, number][] = [[23.3, 25.0], [39.3, 41.1]];
  const r = on.find(([a, b]) => f >= s(a) && f < s(b));
  if (!r) return null;
  const p = pop(f, s(r[0]) + 4, 220) * (1 - lin(f, s(r[1]) - 5, s(r[1])));
  return (
    <>
      <At x={170} y={760} s={p} o={o} r={-8}><SoundWave f={f} bars={4} w={110} h={120} seed={3} /></At>
      <At x={850} y={760} s={p} o={o} r={8}><SoundWave f={f} bars={4} w={110} h={120} seed={7} /></At>
    </>
  );
};

/** closing call to action: a comment bubble */
const Cta: React.FC<{ f: number }> = ({ f }) => {
  const a = s(46.45);
  if (f < a) return null;
  const p = pop(f, a, 200);
  const dots = Math.floor((f - a) / 6) % 4;
  const showB = f >= s(49.5);
  return (
    <At x={CX} y={380} s={p} r={-2}>
      <div style={{ position: 'relative' }}>
        <div style={{ background: C.white, border: `6px solid ${C.ink}`, borderRadius: 34, padding: '24px 36px', boxShadow: `0 10px 0 ${C.ink}`, fontFamily: FONT, fontWeight: 900, fontSize: 40, textTransform: 'uppercase', textAlign: 'center', lineHeight: 1.08 }}>
          Kebiasaan gadget kamu<br />berubah sejak punya bayi?
          <div style={{ marginTop: 12, fontSize: 34, color: C.red, opacity: showB ? 1 : 0.0 }}>Tulis di komentar{'.'.repeat(dots)}<span style={{ opacity: 0 }}>{'.'.repeat(3 - dots)}</span></div>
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
/* CapCut-style captions: 1-3 words, white outlined, the spoken word    */
/* turns yellow and pops                                               */
/* ------------------------------------------------------------------ */
type W = { a: number; b: number; t: string };
const CHUNKS: W[][] = (() => {
  const raw = (EDL as unknown as { words: [number, number, string, string][] }).words;
  const ws: (W & { clip: string })[] = [];
  for (const [a, b, t, clip] of raw) {
    const prev = ws[ws.length - 1];
    if (prev && (t.startsWith('-') || prev.t === 'nge')) {
      prev.t += t; prev.b = b; continue;
    }
    ws.push({ a, b, t, clip });
  }
  const out: W[][] = [];
  let cur: (W & { clip: string })[] = [];
  const flush = () => { if (cur.length) out.push(cur); cur = []; };
  ws.forEach((w, i) => {
    const prev = cur[cur.length - 1];
    if (prev && (w.clip !== prev.clip || w.a - prev.b > 0.35 || /[,.?!]$/.test(prev.t) || cur.length >= 3 ||
      cur.map((x) => x.t).join(' ').length + w.t.length > 20)) flush();
    cur.push(w);
    if (i === ws.length - 1) flush();
  });
  return out;
})();

const clean = (t: string) => t.replace(/[,.]$/, '').toUpperCase();

/**
 * Caption line that keeps clear of the baby sticker: above it when there is
 * room (down to the dad's chin, y >= 820), otherwise
 * below it. Averaged over +-6 frames so it glides.
 */
const R_STICK = BABY_SIZE / 2;
const stickerY = (k: number) => babyAt(script(Math.max(0, k) / FPS)).y;
const capMode = (k: number) => (stickerY(k) - R_STICK - 60 >= 820 ? 'above' : 'below');
const capFor = (k: number, mode: string) => {
  const y = stickerY(k);
  return mode === 'above' ? Math.min(CAP_Y, y - R_STICK - 60) : Math.min(SAFE.bottom - 10, y + R_STICK + 60);
};
/** smoothed inside one mode; switching above <-> below jumps, so it never slides across the sticker */
const capY = (f: number, w: number) => {
  const mode = capMode(f);
  let sum = 0;
  let n = 0;
  for (let k = -6; k <= 6; k++) {
    if (capMode(f + k) !== mode) continue;
    sum += capFor(f + k, mode); n++;
  }
  const y = sum / n;
  return y + (CAP_Y - y) * w;
};

const Captions: React.FC<{ f: number; w: number }> = ({ f, w }) => {
  const sec = f / FPS;
  let i = -1;
  for (let k = 0; k < CHUNKS.length; k++) if (sec >= CHUNKS[k][0].a - 0.05) i = k;
  if (i < 0) return null;
  const ch = CHUNKS[i];
  const end = Math.min(ch[ch.length - 1].b + 0.45, i + 1 < CHUNKS.length ? CHUNKS[i + 1][0].a - 0.05 : 99);
  if (sec > end) return null;
  const p = pop(f, Math.round((ch[0].a - 0.05) * FPS), 380);
  return (
    <At x={CX} y={capY(f, w)} s={0.7 + 0.3 * p}>
      <div style={{ display: 'flex', gap: 18, whiteSpace: 'nowrap', fontFamily: FONT, fontWeight: 900, fontSize: 60, letterSpacing: -1, lineHeight: 1 }}>
        {ch.map((w, k) => {
          const on = sec >= w.a - 0.04 && (k === ch.length - 1 || sec < ch[k + 1].a - 0.04);
          const wp = on ? pop(f, Math.round((w.a - 0.04) * FPS), 420) : 0;
          return (
            <span key={k} style={{
              color: on ? C.yellow : C.white, WebkitTextStroke: `11px ${C.ink}`, paintOrder: 'stroke fill',
              textShadow: `0 5px 0 ${C.ink}`, display: 'inline-block', transform: `scale(${1 + 0.06 * wp}) rotate(${on ? -2 * wp : 0}deg)`,
            }}>{clean(w.t)}</span>
          );
        })}
      </div>
    </At>
  );
};

/** debug: draw the safe zone (set to true while editing) */
const SHOW_SAFE = false;

export const DictateAnak: React.FC = () => {
  const f = useCurrentFrame();
  const w = animWeight(f);
  const fadeOut = 1 - lin(f, TOTAL - 6, TOTAL);
  return (
    <AbsoluteFill style={{ background: C.ink }}>
      <AbsoluteFill style={{ opacity: fadeOut }}>
        <Footage f={f} w={w} />
        <Huh f={f} />
        <Stage f={f} w={w} />
        <Pops f={f} o={1 - w} />
        <VoiceWaves f={f} o={1 - w} />
        <Cta f={f} />
        <Captions f={f} w={w} />
        {SHOW_SAFE && (
          <div style={{ position: 'absolute', left: SAFE.left, top: SAFE.top, width: SAFE.right - SAFE.left, height: SAFE.bottom - SAFE.top, border: '4px dashed #0f0', boxSizing: 'border-box' }} />
        )}
      </AbsoluteFill>
      <Sfx />
    </AbsoluteFill>
  );
};
