import React from 'react';
import { Easing, interpolate, useCurrentFrame } from 'remotion';
import timing from './timing.json';
import { CAP_FONT, GREEN, YELLOW, s } from './theme';

type W = { w: string; s: number; e: number; scene: number; take: number };
type Page = { words: W[]; from: number; to: number };

const MAX_WORDS = 3;
const MAX_CHARS = 17;

/** CapCut-style pages: 1-3 words, break after punctuation and between takes */
const pages: Page[] = (() => {
  const ws = timing.words as W[];
  const out: Page[] = [];
  let cur: W[] = [];
  const flush = () => {
    if (cur.length) out.push({ words: cur, from: cur[0].s, to: cur[cur.length - 1].e });
    cur = [];
  };
  ws.forEach((w, i) => {
    const len = cur.reduce((a, x) => a + x.w.length + 1, 0) + w.w.length;
    if (cur.length && (cur.length >= MAX_WORDS || len > MAX_CHARS || cur[0].take !== w.take)) flush();
    cur.push(w);
    const next = ws[i + 1];
    if (/[,.!?]$/.test(w.w) || !next || next.s - w.e > 0.35) flush();
  });
  // each page stays until the next one starts, unless there is a real pause
  out.forEach((p, i) => {
    const n = out[i + 1];
    p.to = n && n.from - p.to < 0.6 ? n.from : p.to + 0.3;
  });
  return out;
})();

const ACCENT = (w: string) => /MPASI|FamFest|Nutriclub|@nutriclub_id|Parent|Circle|Dimple|Migu/.test(w);

export const Captions: React.FC<{ y: (t: number) => number }> = ({ y }) => {
  const f = useCurrentFrame();
  const t = f / 30;
  const page = pages.find((p) => t >= p.from - 0.02 && t < p.to);
  if (!page) return null;
  const pf = f - s(page.from);
  const pop = interpolate(pf, [0, 4, 7], [0.72, 1.07, 1], { extrapolateRight: 'clamp', easing: Easing.out(Easing.quad) });
  const op = interpolate(pf, [0, 2], [0, 1], { extrapolateRight: 'clamp' });
  return (
    <div
      style={{
        position: 'absolute', left: 60, right: 60, top: y(t), transform: `translateY(-50%) scale(${pop})`,
        opacity: op, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', columnGap: 26, rowGap: 6,
        fontFamily: CAP_FONT, fontWeight: 900, fontSize: page.words.some((w) => w.w.length >= 14) ? 66 : 80, lineHeight: 1.12, textAlign: 'center',
      }}
    >
      {page.words.map((w, i) => {
        const active = t >= w.s - 0.03 && (t < w.e + 0.05 || i === page.words.length - 1 || t < page.words[i + 1].s);
        const spoken = t >= w.s - 0.03;
        const k = active ? interpolate(f - s(w.s), [0, 3, 6], [1, 1.14, 1.08], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) : 1;
        const color = active ? (ACCENT(w.w) ? GREEN : YELLOW) : '#FFFFFF';
        return (
          <span
            key={i}
            style={{
              display: 'inline-block', transform: `scale(${k})`, color, opacity: spoken ? 1 : 0.92,
              WebkitTextStroke: '10px #000', margin: '0 6px', paintOrder: 'stroke fill',
              textShadow: '0 7px 0 rgba(0,0,0,0.85), 0 0 24px rgba(0,0,0,0.45)',
            }}
          >
            {w.w}
          </span>
        );
      })}
    </div>
  );
};
