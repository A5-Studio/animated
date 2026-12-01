import React from 'react';
import { Easing, interpolate, spring } from 'remotion';
import { BODY, BORDER, C, FPS, HEAD, s, shadow } from './theme';

export const pop = (f: number, start: number, stiffness = 180) =>
  spring({ frame: f - start, fps: FPS, config: { damping: 13, stiffness, mass: 0.7 } });

export const out = (f: number, a: number, b: number) =>
  interpolate(f, [a, b], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic) });

export const lin = (f: number, a: number, b: number) =>
  interpolate(f, [a, b], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

/** seconds-based helpers: entrance spring at second `t` */
export const P = (f: number, t: number, k = 180) => pop(f, s(t), k);
export const O = (f: number, a: number, b: number) => out(f, s(a), s(b));

/** absolutely positioned by its center */
export const At: React.FC<{ x: number; y: number; s?: number; r?: number; o?: number; children: React.ReactNode }> = ({
  x, y, s = 1, r = 0, o = 1, children,
}) => (
  <div style={{ position: 'absolute', left: 0, top: 0, opacity: o, transform: `translate(${x}px, ${y}px) translate(-50%, -50%) rotate(${r}deg) scale(${s})` }}>
    {children}
  </div>
);

export const Box: React.FC<{ bg?: string; pad?: string | number; radius?: number; sh?: number; style?: React.CSSProperties; children?: React.ReactNode }> = ({
  bg = C.white, pad = '24px 30px', radius = 22, sh = 12, style, children,
}) => (
  <div style={{ background: bg, border: `${BORDER}px solid ${C.ink}`, borderRadius: radius, boxShadow: shadow(sh), padding: pad, color: C.ink, fontFamily: BODY, boxSizing: 'border-box', ...style }}>
    {children}
  </div>
);

export const Sticker: React.FC<{ bg: string; size?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ bg, size = 34, children, style }) => (
  <Box bg={bg} pad="10px 22px" radius={14} sh={7} style={{ fontFamily: HEAD, fontSize: size, whiteSpace: 'nowrap', textTransform: 'uppercase', ...style }}>
    {children}
  </Box>
);

/** yellow marker behind the word being said (the neobrutal version of the standard's amber ring) */
export const Mark: React.FC<{ on: number; bg?: string; children: React.ReactNode }> = ({ on, bg = C.yellow, children }) => (
  <span style={{ position: 'relative', display: 'inline-block' }}>
    <span style={{ position: 'absolute', inset: '-2px -10px', background: bg, border: `4px solid ${C.ink}`, borderRadius: 10, transform: `scaleX(${on})`, transformOrigin: 'left center' }} />
    <span style={{ position: 'relative' }}>{children}</span>
  </span>
);

/* ------------------------------ AI (An Info) segment mark ------------------------------ */
/** blue rounded square, white serif "Ai", a small sparkle (kept as-is so the segment is recognisable) */
export const AiMark: React.FC<{ size?: number }> = ({ size = 40 }) => (
  <svg width={size} height={size} viewBox="0 0 40 40" style={{ display: 'block', flex: 'none' }}>
    <rect x="1.5" y="1.5" width="37" height="37" rx="10" fill={C.aiBlue} stroke={C.ink} strokeWidth="3" />
    <text x="17.5" y="29" textAnchor="middle" fontFamily='Georgia, serif' fontSize="24" fontWeight="500" fill="#fff" letterSpacing="-0.5">Ai</text>
    <path d="M31 6.5c.3 2.6 2.3 4.6 4.9 4.9-2.6.3-4.6 2.3-4.9 4.9-.3-2.6-2.3-4.6-4.9-4.9 2.6-.3 4.6-2.3 4.9-4.9z" fill="#fff" />
  </svg>
);

export const SegmentTag: React.FC<{ topic?: string; size?: number }> = ({ topic, size = 30 }) => (
  <Box bg={C.white} pad={`${size * 0.2}px ${size * 0.6}px ${size * 0.2}px ${size * 0.22}px`} radius={size * 0.6} sh={6}
    style={{ display: 'inline-flex', alignItems: 'center', gap: size * 0.42, fontSize: size, fontWeight: 600, whiteSpace: 'nowrap', borderWidth: 4 }}>
    <AiMark size={size * 1.5} />
    <b style={{ fontFamily: HEAD, fontWeight: 400 }}>AI · An Info</b>
    {topic && <span>— {topic}</span>}
  </Box>
);

/* ------------------------------ flat icons (ink outlines) ------------------------------ */
const sw = 3;
export const House: React.FC<{ w?: number; fill?: string; roof?: string }> = ({ w = 200, fill = C.white, roof = C.red }) => (
  <svg width={w} height={w} viewBox="0 0 100 100">
    <rect x="18" y="45" width="64" height="48" fill={fill} stroke={C.ink} strokeWidth={sw} />
    <path d="M8 48 L50 12 L92 48 Z" fill={roof} stroke={C.ink} strokeWidth={sw} strokeLinejoin="round" />
    <rect x="42" y="66" width="16" height="27" fill={C.yellow} stroke={C.ink} strokeWidth={sw} />
    <rect x="25" y="56" width="12" height="12" fill={C.blue} stroke={C.ink} strokeWidth={sw} />
    <rect x="63" y="56" width="12" height="12" fill={C.blue} stroke={C.ink} strokeWidth={sw} />
  </svg>
);

export const Tower: React.FC<{ w?: number; fill?: string; floors?: number; label?: string }> = ({ w = 160, fill = C.purple, floors = 6, label }) => {
  const h = 30 + floors * 16;
  return (
    <svg width={w} height={(w * (h + 6)) / 100} viewBox={`0 0 100 ${h + 6}`}>
      <rect x="12" y="4" width="76" height={h} fill={fill} stroke={C.ink} strokeWidth={sw} />
      {Array.from({ length: floors }).map((_, r) =>
        [0, 1, 2].map((c) => <rect key={`${r}${c}`} x={22 + c * 22} y={label ? 26 + r * 16 : 14 + r * 16} width="13" height="9" fill={C.white} stroke={C.ink} strokeWidth={2} />),
      )}
      {label && <text x="50" y="19" textAnchor="middle" fontFamily='"Archivo Black"' fontSize="11" fill={C.ink}>{label}</text>}
    </svg>
  );
};

export const Booth: React.FC<{ w?: number }> = ({ w = 110 }) => (
  <svg width={w} height={w * 1.1} viewBox="0 0 100 110">
    <path d="M10 30 L50 8 L90 30 Z" fill={C.orange} stroke={C.ink} strokeWidth={sw} strokeLinejoin="round" />
    <rect x="18" y="30" width="64" height="76" fill={C.white} stroke={C.ink} strokeWidth={sw} />
    <rect x="28" y="42" width="44" height="24" fill={C.blue} stroke={C.ink} strokeWidth={sw} />
    <rect x="40" y="74" width="20" height="32" fill={C.yellow} stroke={C.ink} strokeWidth={sw} />
  </svg>
);

/** a rack server: a computer that keeps the site's files */
export const ServerBox: React.FC<{ w?: number }> = ({ w = 220 }) => (
  <svg width={w} height={w * 1.15} viewBox="0 0 100 115">
    {[0, 1, 2].map((i) => (
      <g key={i}>
        <rect x="6" y={6 + i * 35} width="88" height="30" rx="5" fill={i === 1 ? C.green : C.white} stroke={C.ink} strokeWidth={sw} />
        <circle cx="20" cy={21 + i * 35} r="4" fill={C.ink} />
        <rect x="32" y={18 + i * 35} width="40" height="6" rx="3" fill={C.ink} />
        <circle cx="82" cy={21 + i * 35} r="3.5" fill={C.red} stroke={C.ink} strokeWidth={1.5} />
      </g>
    ))}
  </svg>
);

/** map pin */
export const Pin: React.FC<{ size?: number; color?: string }> = ({ size = 70, color = C.red }) => (
  <svg width={size} height={size * 1.3} viewBox="0 0 40 52">
    <path d="M20 49C20 49 5 31 5 19a15 15 0 1 1 30 0c0 12-15 30-15 30z" fill={color} stroke={C.ink} strokeWidth={3} />
    <circle cx="20" cy="19" r="6" fill={C.white} stroke={C.ink} strokeWidth={2.5} />
  </svg>
);

export const Check: React.FC<{ size?: number }> = ({ size = 50 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24">
    <circle cx="12" cy="12" r="10.5" fill={C.green} stroke={C.ink} strokeWidth={2} />
    <path d="M7 12.5l3.2 3.2L17 8.8" fill="none" stroke={C.ink} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const Cross: React.FC<{ size?: number }> = ({ size = 50 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24">
    <circle cx="12" cy="12" r="10.5" fill={C.red} stroke={C.ink} strokeWidth={2} />
    <path d="M8 8l8 8M16 8l-8 8" stroke={C.ink} strokeWidth={2.6} strokeLinecap="round" />
  </svg>
);
