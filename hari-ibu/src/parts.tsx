import React from 'react';
import { AbsoluteFill, Easing, Img, OffthreadVideo, interpolate, random, staticFile, useCurrentFrame } from 'remotion';

export const FPS = 30;
export const C = { blush: '#F3DCDD', cream: '#F4EDE4', navy: '#232B45', mustard: '#D9A94A', rose: '#C9576B', pink: '#E7A3AF', white: '#FFFDFA' };
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
export const ramp = (f: number, a: number, b: number, e = Easing.out(Easing.cubic)) =>
  interpolate(f, [a * FPS, b * FPS], [0, 1], { ...clamp, easing: e });

export const stripe = (a: string, b: string, w = 9) => `repeating-linear-gradient(90deg, ${a} 0 ${w}px, ${b} ${w}px ${w * 2}px)`;
export const TAPES = [stripe('#EBB3BD', '#F8E3E5', 7), stripe('#D9A94A', '#FBF3E2', 11), stripe('#3A4568', '#56628A', 6)];

export type Shot = {
  id: string; x: number; y: number; w: number; h: number; r?: number; at?: number; pos?: string; tape?: number; rate?: number; from?: number;
};

export const Media: React.FC<{ id: string; pos?: string; rate?: number; from?: number }> = ({ id, pos = '50% 50%', rate = 1, from = 0 }) => {
  const style: React.CSSProperties = { width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos, display: 'block' };
  return id[0] === 'v' ? (
    <OffthreadVideo muted src={staticFile(`m/${id}.mp4`)} playbackRate={rate} trimBefore={Math.round(from * FPS)} style={style} />
  ) : (
    <Img src={staticFile(`m/${id}.jpg`)} style={style} />
  );
};

export const Print: React.FC<Shot> = ({ id, x, y, w, h, r = 0, at = 0, pos, tape, rate, from }) => {
  const f = useCurrentFrame();
  const p = ramp(f, at, at + 0.75);
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, opacity: Math.min(1, p * 1.6),
      transform: `translateY(${(1 - p) * 70}px) rotate(${r + (1 - p) * (r >= 0 ? 5 : -5)}deg) scale(${1.08 - 0.08 * p})` }}>
      <div style={{ width: '100%', height: '100%', boxSizing: 'border-box', padding: 18, background: C.white, boxShadow: '0 3px 6px rgba(50,25,25,.18), 0 22px 44px rgba(50,25,25,.24)' }}>
        <div style={{ width: '100%', height: '100%', overflow: 'hidden' }}>
          <div style={{ width: '100%', height: '100%', transform: `scale(${1.03 + f * 0.0003})` }}><Media id={id} pos={pos} rate={rate} from={from} /></div>
        </div>
      </div>
      {tape === undefined ? null : (
        <div style={{ position: 'absolute', left: w / 2 - 95, top: -26, width: 190, height: 52, background: TAPES[tape], opacity: 0.93, transform: `rotate(${-r * 1.6 - 2}deg)`, boxShadow: '0 2px 5px rgba(50,25,25,.2)' }} />
      )}
    </div>
  );
};

const Line: React.FC<{ at: number; children: React.ReactNode }> = ({ at, children }) => {
  const f = useCurrentFrame();
  const p = ramp(f, at, at + 1.1, Easing.inOut(Easing.quad));
  const m = `linear-gradient(90deg, #000 ${p * 125 - 25}%, transparent ${p * 125}%)`;
  return <div style={{ whiteSpace: 'nowrap', padding: '0 24px', WebkitMaskImage: m, maskImage: m }}>{children}</div>;
};

export const Words: React.FC<{ date?: string; lines: string[]; y: number; at?: number; size?: number; color?: string }> = ({ date, lines, y, at = 0.7, size = 100, color = C.navy }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: y, textAlign: 'center', color }}>
      {date ? <div style={{ fontFamily: 'YS', fontSize: 38, marginBottom: 14, color: color === C.navy ? C.rose : color, opacity: ramp(f, at - 0.4, at + 0.4) }}>{date}</div> : null}
      <div style={{ fontFamily: 'Cav', fontWeight: 700, fontSize: size, lineHeight: 1.02 }}>
        {lines.map((l, i) => <Line key={i} at={at + i * 0.85}>{l}</Line>)}
      </div>
    </div>
  );
};

const torn = (seed: string) => {
  const pts: string[] = [];
  for (let i = 0; i <= 40; i++) pts.push(`${i * 2.5}% ${random(seed + i) * 16}px`);
  for (let i = 40; i >= 0; i--) pts.push(`${i * 2.5}% calc(100% - ${random(seed + 'b' + i) * 16}px)`);
  return `polygon(${pts.join(',')})`;
};

/** Teks di atas sobekan kertas, untuk foto satu layar penuh. */
export const Strip: React.FC<{ date?: string; lines: string[]; y?: number; at?: number; size?: number; out?: number }> = ({ date, lines, y = 1370, at = 1, size = 96, out }) => {
  const f = useCurrentFrame();
  const h = lines.length * size * 1.02 + (date ? 68 : 0) + 96;
  const o = ramp(f, at - 0.5, at + 0.3) * (out ? 1 - ramp(f, out, out + 0.5) : 1);
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: y, height: h, opacity: o, transform: `rotate(-1.2deg) translateY(${(1 - ramp(f, at - 0.5, at + 0.5)) * 40}px)`, filter: 'drop-shadow(0 10px 22px rgba(30,15,15,.35))' }}>
      <div style={{ position: 'absolute', inset: '0 -20px', background: C.cream, clipPath: torn(lines[0]) }} />
      <Words date={date} lines={lines} y={44} at={at} size={size} />
    </div>
  );
};

export const Page: React.FC<{ bg?: string; children: React.ReactNode }> = ({ bg = C.cream, children }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: bg, overflow: 'hidden' }}>
      <Img src={staticFile('grain.png')} style={{ position: 'absolute', width: 1080, height: 1920, opacity: 0.35, mixBlendMode: 'multiply' }} />
      <AbsoluteFill style={{ transform: `scale(${1 + f * 0.00013})` }}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
};

export const Full: React.FC<{ id: string; pos?: string; rate?: number; from?: number; zoom?: [number, number]; origin?: string; dur: number; children?: React.ReactNode }> = ({ id, pos, rate, from, zoom = [1, 1.09], origin = '50% 40%', dur, children }) => {
  const f = useCurrentFrame();
  const z = interpolate(f, [0, dur * FPS], zoom, clamp);
  return (
    <AbsoluteFill style={{ background: C.navy, overflow: 'hidden' }}>
      <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: origin }}><Media id={id} pos={pos} rate={rate} from={from} /></AbsoluteFill>
      {children}
    </AbsoluteFill>
  );
};

/** Garis detak jantung yang menggambar dirinya sendiri, dan berakhir jadi hati. */
export const Beat: React.FC<{ y: number; at: number; dur: number; heart?: boolean }> = ({ y, at, dur, heart }) => {
  const f = useCurrentFrame();
  const p = ramp(f, at, at + dur, Easing.inOut(Easing.sin));
  const b = (x: number) => `L${x} 100 l14 -22 l14 22 l18 0 l14 -84 l20 142 l16 -58 l34 0`;
  const d = heart
    ? `M-20 100 ${b(150)} L540 100 C540 100 410 5 455 -50 C490 -85 535 -55 540 -20 C545 -55 590 -85 625 -50 C670 5 540 100 540 100 L700 100 ${b(760)} L1100 100`
    : `M-20 100 ${b(80)} ${b(340)} ${b(600)} ${b(860)} L1100 100`;
  return (
    <svg width={1080} height={210} viewBox="0 0 1080 210" style={{ position: 'absolute', left: 0, top: y, overflow: 'visible' }}>
      <path d={d} fill="none" stroke={C.rose} strokeWidth={7} strokeLinejoin="round" strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} opacity={p > 0 ? 1 : 0} />
    </svg>
  );
};
