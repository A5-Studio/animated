import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { BODY, C, HEAD } from './theme';

// Cover in the "Hari Guru" layout: red kicker pill, huge two-line headline, face, tilted cards, yellow bottom bar.
// Everything important sits in the middle 1080x1440 (y 240-1680): the profile grid crops covers to 3:4.
// Background is the raw frame at 0.6s (skeptical look), zoomed on the face so the baby stays out of frame.

const stroke = { WebkitTextStroke: '22px #000', paintOrder: 'stroke fill' } as const;

const ToggleRow: React.FC<{ label: string; off?: boolean }> = ({ label, off }) => (
  <div
    style={{
      display: 'flex', alignItems: 'center', justifyContent: 'space-between', border: `4px solid ${C.ink}`, borderRadius: 16,
      padding: '14px 18px', marginBottom: 12, background: off ? '#EDEDED' : '#fff',
    }}
  >
    <div style={{ fontFamily: BODY, fontWeight: 700, fontSize: 30, color: off ? C.grey : C.ink, textDecoration: off ? 'line-through' : 'none' }}>
      {label}
    </div>
    <div style={{ width: 78, height: 44, borderRadius: 22, background: off ? '#C9C9C9' : C.ink, position: 'relative', border: `3px solid ${C.ink}` }}>
      <div style={{ position: 'absolute', top: 4, left: off ? 5 : 39, width: 30, height: 30, borderRadius: 15, background: off ? '#fff' : C.yellow }} />
    </div>
  </div>
);

const MiniChart: React.FC = () => {
  const pts = [0.7, 0.74, 0.7, 0.73, 0.72, 0.48, 0.3, 0.24];
  const w = 340, h = 150;
  const d = pts.map((v, i) => `${i ? 'L' : 'M'}${(i * w) / (pts.length - 1)},${h - 10 - v * (h - 20)}`).join(' ');
  const ox = (4 * w) / (pts.length - 1);
  return (
    <svg width={w} height={h} style={{ overflow: 'visible' }}>
      <line x1={ox} x2={ox} y1={0} y2={h} stroke={C.ink} strokeWidth={4} strokeDasharray="10 8" />
      <text x={ox + 8} y={22} fontFamily={HEAD} fontSize={22} fill={C.ink}>OFF</text>
      <path d={d} fill="none" stroke={C.ink} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={w} cy={h - 10 - 0.24 * (h - 20)} r={12} fill={C.yellow} stroke={C.ink} strokeWidth={4} />
      <line x1={0} x2={w} y1={h} y2={h} stroke={C.ink} strokeWidth={4} />
    </svg>
  );
};

export type ThumbProps = { kicker: string; line1: string; line2: string; bar: string };

// Shrink a headline line so it never runs wider than "IKLANNYA?" at 150px.
const fit = (t: string) => Math.min(150, Math.floor((150 * 9) / Math.max(t.length, 1)));

export const Thumbnail: React.FC<ThumbProps> = ({ kicker, line1, line2, bar }) => (
  <AbsoluteFill style={{ background: C.ink, overflow: 'hidden' }}>
    <Img
      src={staticFile('thumb-face.jpg')}
      style={{ position: 'absolute', width: 1080, height: 1920, transformOrigin: '0 0', transform: 'translate(-87px, -640px) scale(1.4)' }}
    />
    {/* darken the top so the headline pops */}
    <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(0,0,0,.45) 0%, rgba(0,0,0,.1) 38%, rgba(0,0,0,0) 60%, rgba(0,0,0,.55) 85%, rgba(0,0,0,.9) 100%)' }} />

    <AbsoluteFill style={{ alignItems: 'center', top: 300 }}>
      <div
        style={{
          fontFamily: HEAD, fontSize: 52, color: '#fff', background: '#D7262E', border: `6px solid ${C.ink}`, borderRadius: 16,
          padding: '6px 30px', boxShadow: `10px 10px 0 ${C.ink}`, letterSpacing: -0.5,
        }}
      >
        {kicker}
      </div>
      <div style={{ fontFamily: HEAD, lineHeight: 0.98, color: '#fff', textAlign: 'center', marginTop: 50, letterSpacing: -4, ...stroke }}>
        <div style={{ fontSize: fit(line1) }}>{line1}</div>
        <div style={{ fontSize: fit(line2), color: C.yellow }}>{line2}</div>
      </div>
    </AbsoluteFill>

    {/* left: the switch card */}
    <div
      style={{
        position: 'absolute', left: 24, top: 1160, width: 430, background: C.paper, border: `5px solid ${C.ink}`, borderRadius: 26,
        padding: '24px 22px 14px', boxShadow: `12px 12px 0 ${C.ink}`, transform: 'rotate(-7deg)',
      }}
    >
      <div style={{ fontFamily: BODY, fontWeight: 700, fontSize: 20, letterSpacing: 4, color: C.grey, marginBottom: 10 }}>EKSPERIMEN</div>
      <ToggleRow label="Iklan Instagram" off />
      <ToggleRow label="Promo TikTok" />
      <ToggleRow label="Endorse" />
      <div
        style={{
          position: 'absolute', right: -34, top: -30, fontFamily: HEAD, fontSize: 44, background: C.yellow, border: `5px solid ${C.ink}`,
          borderRadius: 10, padding: '2px 16px', transform: 'rotate(12deg)',
        }}
      >
        OFF!
      </div>
    </div>

    {/* right: the metric card */}
    <div
      style={{
        position: 'absolute', right: 26, top: 1200, width: 410, background: C.paper, border: `5px solid ${C.ink}`, borderRadius: 26,
        padding: '22px 30px 26px', boxShadow: `12px 12px 0 ${C.ink}`, transform: 'rotate(6deg)',
      }}
    >
      <div style={{ fontFamily: HEAD, fontSize: 36, marginBottom: 14 }}>Penjualan ↓</div>
      <MiniChart />
    </div>

    <AbsoluteFill style={{ alignItems: 'center', top: 1535 }}>
      <div
        style={{
          fontFamily: HEAD, fontSize: 66, whiteSpace: 'nowrap', background: C.yellow, color: C.ink, border: `7px solid ${C.ink}`, padding: '8px 36px',
          boxShadow: `12px 12px 0 ${C.ink}`, letterSpacing: -2, width: 980, textAlign: 'center',
        }}
      >
        {bar}
      </div>
    </AbsoluteFill>
  </AbsoluteFill>
);
