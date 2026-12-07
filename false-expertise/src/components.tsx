import React from 'react';
import { Easing, interpolate, spring } from 'remotion';
import { C, FONT, FPS } from './theme';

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
