import React from 'react';
import { Easing, interpolate, spring } from 'remotion';
import { C, FPS, SANS, SERIF, s, soft } from './theme';

export const pop = (f: number, start: number, stiffness = 180) =>
  spring({ frame: f - start, fps: FPS, config: { damping: 15, stiffness, mass: 0.7 } });

export const out = (f: number, a: number, b: number) =>
  interpolate(f, [a, b], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic) });

export const lin = (f: number, a: number, b: number) =>
  interpolate(f, [a, b], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

/** seconds-based helpers */
export const P = (f: number, t: number, k = 180) => pop(f, s(t), k);
export const O = (f: number, a: number, b: number) => out(f, s(a), s(b));

/** soft entrance at second `t`: fade + 30 px rise over 12 frames */
export const rise = (f: number, t: number, d = 30): React.CSSProperties => {
  const p = out(f, s(t), s(t) + 12);
  return { opacity: p, transform: `translateY(${(1 - p) * d}px)` };
};

/** absolutely positioned by its center */
export const At: React.FC<{ x: number; y: number; s?: number; r?: number; o?: number; children: React.ReactNode }> = ({
  x, y, s = 1, r = 0, o = 1, children,
}) => (
  <div style={{ position: 'absolute', left: 0, top: 0, opacity: o, transform: `translate(${x}px, ${y}px) translate(-50%, -50%) rotate(${r}deg) scale(${s})` }}>
    {children}
  </div>
);

export const Card: React.FC<{ style?: React.CSSProperties; children?: React.ReactNode; r?: number }> = ({ style, children, r = 34 }) => (
  <div style={{ position: 'absolute', background: C.card, borderRadius: r, boxShadow: soft, overflow: 'hidden', fontFamily: SANS, color: C.ink, ...style }}>
    {children}
  </div>
);

/** small grey label */
export const Tag: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <span style={{ display: 'inline-block', fontFamily: SANS, fontSize: 26, fontWeight: 500, color: C.sub, background: C.tag, borderRadius: 10, padding: '6px 14px', whiteSpace: 'nowrap', ...style }}>
    {children}
  </span>
);

/** rounded pill: blue (term), orange (analogy), grey, white, red (problem), green (fix) */
export type Tone = 'blue' | 'orange' | 'grey' | 'white' | 'red' | 'green';
export const Pill: React.FC<{ children: React.ReactNode; tone?: Tone; size?: number; style?: React.CSSProperties }> = ({
  children, tone = 'white', size = 32, style,
}) => {
  const t = {
    blue: { background: C.blue, color: '#fff', boxShadow: '0 10px 28px rgba(26,115,232,0.28)' },
    orange: { background: C.orange, color: '#fff', boxShadow: '0 10px 28px rgba(217,119,75,0.28)' },
    grey: { background: C.tag, color: C.sub },
    white: { background: C.card, color: C.ink, boxShadow: soft },
    red: { background: C.redSoft, color: C.red },
    green: { background: C.greenSoft, color: C.green },
  }[tone];
  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10, borderRadius: 60, padding: `${size * 0.34}px ${size * 0.78}px`, fontFamily: SANS, fontWeight: 650, fontSize: size, whiteSpace: 'nowrap', ...t, ...style }}>
      {children}
    </div>
  );
};

/** serif headline, words rising one by one from second `t`; "*word" is in the accent colour */
export const Headline: React.FC<{ f: number; t: number; lines: string[]; y: number; size?: number; accent?: string }> = ({
  f, t, lines, y, size = 80, accent = C.blue,
}) => {
  let k = 0;
  return (
    <div style={{ position: 'absolute', left: 90, right: 90, top: y, textAlign: 'center', fontFamily: SERIF, fontWeight: 500, fontSize: size, lineHeight: 1.04, letterSpacing: -2.5, color: C.ink }}>
      {lines.map((line, i) => (
        <div key={i}>
          {line.split(' ').map((w, j) => {
            const p = out(f, s(t) + k * 3, s(t) + k * 3 + 12);
            k++;
            return (
              <span key={j} style={{ display: 'inline-block', opacity: p, transform: `translateY(${(1 - p) * 30}px)`, marginRight: '0.24em' }}>
                {w.startsWith('*') ? <span style={{ color: accent }}>{w.slice(1).replace(/_/g, ' ')}</span> : w.replace(/_/g, ' ')}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
};

/** amber ring around the value being talked about, on the word, off at `b` */
export const Ring: React.FC<{ f: number; a: number; b: number; children: React.ReactNode; pad?: string; r?: number }> = ({ f, a, b, children, pad = '-8px', r = 22 }) => {
  const k = O(f, a, a + 0.27) * (1 - O(f, b, b + 0.2));
  return (
    <div style={{ position: 'relative' }}>
      <div style={{ position: 'absolute', inset: pad, borderRadius: r, background: `rgba(245,180,0,${0.14 * k})`, boxShadow: `0 0 0 ${5 * k}px rgba(245,180,0,${0.9 * k})` }} />
      <div style={{ position: 'relative' }}>{children}</div>
    </div>
  );
};

/* ------------------------------ AI (An Info) segment mark ------------------------------ */
export const AiMark: React.FC<{ size?: number }> = ({ size = 40 }) => (
  <svg width={size} height={size} viewBox="0 0 40 40" style={{ display: 'block', flex: 'none' }}>
    <rect width="40" height="40" rx="11" fill={C.blue} />
    <text x="17.5" y="29" textAnchor="middle" fontFamily='"Newsreader", Georgia, serif' fontSize="25" fontWeight="500" fill="#fff" letterSpacing="-0.5">Ai</text>
    <path d="M31 6.5c.3 2.6 2.3 4.6 4.9 4.9-2.6.3-4.6 2.3-4.9 4.9-.3-2.6-2.3-4.6-4.9-4.9 2.6-.3 4.6-2.3 4.9-4.9z" fill="#fff" />
  </svg>
);

export const SegmentTag: React.FC<{ topic?: string; size?: number }> = ({ topic, size = 26 }) => (
  <span style={{ display: 'inline-flex', alignItems: 'center', gap: size * 0.42, fontFamily: SANS, fontSize: size, fontWeight: 500, color: C.sub, background: C.tag, borderRadius: size * 0.6, padding: `${size * 0.22}px ${size * 0.6}px ${size * 0.22}px ${size * 0.24}px`, whiteSpace: 'nowrap' }}>
    <AiMark size={size * 1.45} />
    <b style={{ color: C.ink, fontWeight: 700 }}>AI · An Info</b>
    {topic && <span>— {topic}</span>}
  </span>
);

/* ------------------------------ line icons (thin ink strokes, soft fills) ------------------------------ */
type Icon = React.FC<{ size?: number; color?: string; fill?: string }>;
const st = { fill: 'none', strokeWidth: 2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };

export const HouseIcon: Icon = ({ size = 80, color = C.ink, fill = C.orangeSoft }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" stroke={color} {...st}>
    <path d="M9 22v19h30V22" fill={fill} />
    <path d="M5 24L24 8l19 16" />
    <path d="M20 41V30h8v11" />
  </svg>
);
export const HotelIcon: Icon = ({ size = 80, color = C.ink, fill = C.blueSoft }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" stroke={color} {...st}>
    <rect x="11" y="6" width="26" height="36" rx="2" fill={fill} />
    <path d="M17 13h4M27 13h4M17 20h4M27 20h4M17 27h4M27 27h4M21 42v-7h6v7M7 42h34" />
  </svg>
);
export const OfficeIcon: Icon = ({ size = 80, color = C.ink, fill = C.tag }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" stroke={color} {...st}>
    <rect x="7" y="16" width="16" height="26" rx="2" fill={fill} />
    <rect x="23" y="6" width="18" height="36" rx="2" fill={fill} />
    <path d="M12 23h6M12 30h6M28 13h8M28 20h8M28 27h8M28 34h8M5 42h38" />
  </svg>
);
export const BoothIcon: Icon = ({ size = 80, color = C.ink, fill = C.greenSoft }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" stroke={color} {...st}>
    <path d="M14 20v22h20V20" fill={fill} />
    <path d="M10 20l14-10 14 10z" />
    <rect x="18" y="24" width="12" height="7" rx="1" />
    <path d="M10 42h28" />
  </svg>
);
export const ServerIcon: Icon = ({ size = 80, color = C.ink, fill = C.blueSoft }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" stroke={color} {...st}>
    {[8, 20, 32].map((y) => (
      <g key={y}>
        <rect x="8" y={y} width="32" height="9" rx="2.5" fill={fill} />
        <path d={`M13 ${y + 4.5}h1M30 ${y + 4.5}h5`} />
      </g>
    ))}
  </svg>
);
export const FileIcon: Icon = ({ size = 40, color = C.ink, fill = '#fff' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" stroke={color} {...st}>
    <path d="M6 3h8l4 4v14H6z" fill={fill} />
    <path d="M14 3v4h4" />
  </svg>
);
export const PinIcon: Icon = ({ size = 70, color = C.red }) => (
  <svg width={size} height={size * 1.3} viewBox="0 0 40 52">
    <path d="M20 51C20 51 4 31 4 19a16 16 0 1 1 32 0c0 12-16 32-16 32z" fill={color} />
    <circle cx="20" cy="19" r="7" fill="#fff" />
  </svg>
);
export const Check: React.FC<{ size?: number; bg?: string }> = ({ size = 34, bg = C.green }) => (
  <svg width={size} height={size} viewBox="0 0 24 24">
    <circle cx="12" cy="12" r="12" fill={bg} />
    <path d="M7 12.5l3.2 3.2L17 8.8" fill="none" stroke="#fff" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
export const Cross: React.FC<{ size?: number; bg?: string }> = ({ size = 34, bg = C.red }) => (
  <svg width={size} height={size} viewBox="0 0 24 24">
    <circle cx="12" cy="12" r="12" fill={bg} />
    <path d="M8 8l8 8M16 8l-8 8" stroke="#fff" strokeWidth={2.6} strokeLinecap="round" />
  </svg>
);
