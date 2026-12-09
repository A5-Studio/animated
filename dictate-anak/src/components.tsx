import React from 'react';
import { Easing, interpolate, spring } from 'remotion';
import { C, FONT, FPS } from './theme';
import LEVEL from './level.json';

/* ------------------------------------------------------------------ */
/* animation helpers                                                   */
/* ------------------------------------------------------------------ */
export const pop = (f: number, start: number, stiffness = 200) =>
  spring({ frame: f - start, fps: FPS, config: { damping: 12, stiffness, mass: 0.7 } });

export const ease = (f: number, a: number, b: number) =>
  interpolate(f, [a, b], [0, 1], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic),
  });

export const lin = (f: number, a: number, b: number) =>
  interpolate(f, [a, b], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

/** absolutely positioned by its center */
export const At: React.FC<{
  x: number; y: number; s?: number; r?: number; o?: number; children: React.ReactNode;
}> = ({ x, y, s = 1, r = 0, o = 1, children }) => (
  <div
    style={{
      position: 'absolute', left: 0, top: 0, opacity: o,
      transform: `translate(${x}px, ${y}px) translate(-50%, -50%) rotate(${r}deg) scale(${s})`,
    }}
  >
    {children}
  </div>
);

/* ------------------------------------------------------------------ */
/* "Hari Guru" type                                                    */
/* ------------------------------------------------------------------ */

/** big outlined headline: white (or yellow) fill, thick black stroke, hard shadow */
export const Headline: React.FC<{ color?: string; size?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({
  color = C.white, size = 92, children, style,
}) => (
  <div
    style={{
      fontFamily: FONT, fontWeight: 900, fontSize: size, lineHeight: 1.02, color, textTransform: 'uppercase',
      textAlign: 'center', whiteSpace: 'nowrap', letterSpacing: -1,
      WebkitTextStroke: `${Math.round(size * 0.16)}px ${C.ink}`, paintOrder: 'stroke fill',
      textShadow: `0 ${Math.round(size * 0.07)}px 0 ${C.ink}`,
      ...style,
    }}
  >
    {children}
  </div>
);

/** red pill tag, like "SPESIAL HARI GURU" */
export const Tag: React.FC<{ bg?: string; color?: string; size?: number; children: React.ReactNode }> = ({
  bg = C.red, color = C.white, size = 38, children,
}) => (
  <div
    style={{
      background: bg, color, fontFamily: FONT, fontWeight: 900, fontSize: size, textTransform: 'uppercase',
      padding: `${size * 0.22}px ${size * 0.6}px`, borderRadius: size * 0.4, border: `5px solid ${C.ink}`,
      whiteSpace: 'nowrap', boxShadow: `0 6px 0 ${C.ink}`, letterSpacing: 0.5,
    }}
  >
    {children}
  </div>
);

/** yellow box with black text, like "AKU MALAH TAKUT…"; "*word*" turns red */
export const CapBox: React.FC<{ text: string; size?: number; bg?: string }> = ({ text, size = 54, bg = C.yellow }) => (
  <div
    style={{
      background: bg, color: C.ink, fontFamily: FONT, fontWeight: 900, fontSize: size, lineHeight: 1.12,
      textTransform: 'uppercase', padding: '14px 26px 16px', border: `5px solid ${C.ink}`, borderRadius: 10,
      textAlign: 'center', maxWidth: 820, boxShadow: `0 7px 0 ${C.ink}`, letterSpacing: -0.5,
    }}
  >
    {text.split('*').map((part, i) => (
      <span key={i} style={i % 2 ? { color: C.red } : undefined}>{part}</span>
    ))}
  </div>
);

/** white card used inside the animations */
export const Card: React.FC<{ bg?: string; w?: number; h?: number; pad?: string; style?: React.CSSProperties; children?: React.ReactNode }> = ({
  bg = C.white, w, h, pad = '22px 28px', style, children,
}) => (
  <div
    style={{
      background: bg, width: w, height: h, padding: pad, border: `6px solid ${C.ink}`, borderRadius: 24,
      boxShadow: `0 10px 0 ${C.ink}`, boxSizing: 'border-box', fontFamily: FONT, color: C.ink, ...style,
    }}
  >
    {children}
  </div>
);

/** little person: head + body */
export const Person: React.FC<{ color?: string; size?: number; stroke?: string }> = ({ color = C.white, size = 100, stroke = C.ink }) => (
  <svg width={size} height={size * 1.25} viewBox="0 0 80 100">
    <circle cx="40" cy="24" r="18" fill={color} stroke={stroke} strokeWidth="5" />
    <path d="M8 96 C8 62 20 50 40 50 C60 50 72 62 72 96 Z" fill={color} stroke={stroke} strokeWidth="5" strokeLinejoin="round" />
  </svg>
);

/* ------------------------------------------------------------------ */
/* dictate icons                                                       */
/* ------------------------------------------------------------------ */

/** voice level 0-1 at frame f (from scripts/level.py) */
export const level = (f: number) => {
  const a = LEVEL as number[];
  return a[Math.max(0, Math.min(a.length - 1, Math.round(f)))] ?? 0;
};

/** microphone glyph (no background) */
export const MicGlyph: React.FC<{ size?: number; color?: string; stroke?: string }> = ({ size = 80, color = C.white, stroke = C.ink }) => (
  <svg width={size} height={size} viewBox="0 0 80 80">
    <rect x="26" y="6" width="28" height="44" rx="14" fill={color} stroke={stroke} strokeWidth="6" />
    <path d="M14 36 C14 54 26 62 40 62 C54 62 66 54 66 36" fill="none" stroke={stroke} strokeWidth="6" strokeLinecap="round" />
    <path d="M40 62 V74 M28 75 H52" stroke={stroke} strokeWidth="6" strokeLinecap="round" />
  </svg>
);

/** round red "recording" mic button; rings pulse with the voice */
export const MicButton: React.FC<{ f: number; size?: number; bg?: string; live?: boolean }> = ({ f, size = 160, bg = C.red, live = true }) => {
  const v = live ? level(f) : 0;
  return (
    <div style={{ position: 'relative', width: size, height: size }}>
      {live && [0, 1].map((k) => {
        const ph = ((f / 24 + k * 0.5) % 1);
        return (
          <div key={k} style={{
            position: 'absolute', inset: 0, borderRadius: '50%', border: `${Math.max(2, size * 0.04)}px solid ${bg}`,
            transform: `scale(${1 + ph * (0.5 + 0.5 * v)})`, opacity: (1 - ph) * 0.8,
          }} />
        );
      })}
      <div style={{
        position: 'absolute', inset: 0, borderRadius: '50%', background: bg, border: `${size * 0.045}px solid ${C.ink}`,
        boxShadow: `0 ${size * 0.06}px 0 ${C.ink}`, display: 'flex', alignItems: 'center', justifyContent: 'center',
        transform: `scale(${1 + 0.06 * v})`,
      }}>
        <MicGlyph size={size * 0.58} />
      </div>
    </div>
  );
};

/** sound-wave bars driven by the real voice level */
export const SoundWave: React.FC<{ f: number; bars?: number; w?: number; h?: number; color?: string; outline?: boolean; seed?: number }> = ({
  f, bars = 9, w = 260, h = 110, color = C.yellow, outline = true, seed = 0,
}) => {
  const v = level(f);
  const bw = w / (bars * 1.7);
  return (
    <div style={{ width: w, height: h, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
      {Array.from({ length: bars }, (_, i) => {
        const mid = 1 - Math.abs(i - (bars - 1) / 2) / ((bars - 1) / 2) * 0.55;
        const jit = 0.5 + 0.5 * Math.sin(f * 0.55 + i * 1.9 + seed);
        const k = Math.max(0.14, Math.min(1, (0.15 + 0.85 * v) * mid * (0.55 + 0.45 * jit)));
        return (
          <div key={i} style={{
            width: bw, height: h * k, borderRadius: bw, background: color,
            border: outline ? `${Math.max(3, bw * 0.22)}px solid ${C.ink}` : undefined, boxSizing: 'border-box',
          }} />
        );
      })}
    </div>
  );
};

/** white pill sticker: mic + sound wave, like a dictation bar */
export const DictatePill: React.FC<{ f: number; scale?: number; label?: string }> = ({ f, scale = 1, label }) => (
  <div style={{
    display: 'flex', alignItems: 'center', gap: 18 * scale, background: C.white, border: `${6 * scale}px solid ${C.ink}`,
    borderRadius: 999, padding: `${12 * scale}px ${26 * scale}px ${12 * scale}px ${14 * scale}px`, boxShadow: `0 ${8 * scale}px 0 ${C.ink}`,
  }}>
    <MicButton f={f} size={84 * scale} live={false} />
    <SoundWave f={f} bars={11} w={230 * scale} h={70 * scale} color={C.red} outline={false} />
    {label && <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 36 * scale, textTransform: 'uppercase', color: C.ink, whiteSpace: 'nowrap' }}>{label}</div>}
  </div>
);

/* ------------------------------------------------------------------ */
/* baby face censor sticker                                            */
/* ------------------------------------------------------------------ */
export const BabySticker: React.FC<{ size: number; mood: number; f: number }> = ({ size, mood, f }) => {
  // mood 0 = happy, 1 = confused (crossfade by squash)
  const confused = mood > 0.5;
  const wob = confused ? Math.sin(f * 0.25) * 4 : Math.sin(f * 0.08) * 2;
  return (
    <div style={{ width: size, height: size, transform: `rotate(${wob}deg)` }}>
      <svg width={size} height={size} viewBox="0 0 200 200" style={{ overflow: 'visible' }}>
        <circle cx="100" cy="106" r="92" fill={C.ink} />
        <circle cx="100" cy="98" r="90" fill={C.yellow} stroke={C.ink} strokeWidth="9" />
        {/* hair curl */}
        <path d="M100 10 C88 -4 118 -8 112 8" fill="none" stroke={C.ink} strokeWidth="7" strokeLinecap="round" />
        {/* cheeks */}
        <ellipse cx="46" cy="124" rx="17" ry="11" fill="#FF8FA3" opacity="0.9" />
        <ellipse cx="154" cy="124" rx="17" ry="11" fill="#FF8FA3" opacity="0.9" />
        {!confused ? (
          <>
            <path d="M52 88 Q66 72 80 88" fill="none" stroke={C.ink} strokeWidth="9" strokeLinecap="round" />
            <path d="M120 88 Q134 72 148 88" fill="none" stroke={C.ink} strokeWidth="9" strokeLinecap="round" />
            <path d="M68 124 Q100 160 132 124 Z" fill={C.ink} stroke={C.ink} strokeWidth="6" strokeLinejoin="round" />
            <path d="M84 140 Q100 150 116 140" fill="#FF6B81" />
          </>
        ) : (
          <>
            <path d="M48 62 L84 72" stroke={C.ink} strokeWidth="8" strokeLinecap="round" />
            <path d="M118 56 Q136 44 154 56" fill="none" stroke={C.ink} strokeWidth="8" strokeLinecap="round" />
            <circle cx="66" cy="94" r="12" fill={C.ink} />
            <circle cx="136" cy="92" r="16" fill={C.white} stroke={C.ink} strokeWidth="7" />
            <circle cx="138" cy="94" r="7" fill={C.ink} />
            <path d="M70 140 Q85 128 100 140 Q115 152 130 138" fill="none" stroke={C.ink} strokeWidth="8" strokeLinecap="round" />
          </>
        )}
      </svg>
    </div>
  );
};
