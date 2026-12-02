import React from 'react';
import { AbsoluteFill, Img, interpolate, staticFile } from 'remotion';
import { CAPTIONS } from './captions';
import { FPS, SANS, s } from './theme';
import { O, P } from './ui';

/*
 * The opening, before the snap: the same Google Meet look as weekly-meeting-ai (full width, not the safe area).
 * The AI team leaves one by one on "Kalian left dulu", and on "seperti ini" a TikTok screenshot zooms into 100K.
 */
export const M = { bg: '#202124', tile: '#3c4043', text: '#e8eaed', sub: '#9aa0a6', blue: '#a8c7fa', blueSolid: '#1a73e8', red: '#ea4335' };
const PAD = 44;
export const USER_BOX = { x: PAD, y: 300, w: 1080 - 2 * PAD, h: 560 };
export const USER_BIG = { x: PAD, y: 300, w: 1080 - 2 * PAD, h: 1222 };
const GRID_Y = 884;
const GAP = 18;
const TILE_W = (1080 - 2 * PAD - GAP) / 2;
const TILE_H = 306;

const TEAM: { name: string; logo: string; leave: number }[] = [
  { name: 'Claude (Sosmed)', logo: 'claude', leave: 4.25 },
  { name: 'Claude (Copywriter)', logo: 'claude', leave: 4.8 },
  { name: 'ChatGPT (Desainer)', logo: 'chatgpt', leave: 5.35 },
  { name: 'Claude (Performance)', logo: 'claude', leave: 5.9 },
];

const Svg: React.FC<{ size: number; children: React.ReactNode }> = ({ size, children }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={M.text} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">{children}</svg>
);
const MicOff: React.FC<{ size?: number }> = ({ size = 26 }) => (
  <Svg size={size}><path d="M9 9v3a3 3 0 0 0 5.1 2.1M15 9.3V5a3 3 0 0 0-5.9-.7" /><path d="M19 11a7 7 0 0 1-1.2 3.9M5 11a7 7 0 0 0 11.3 5.5M12 18v3" /><path d="M3 3l18 18" /></Svg>
);
const Talking: React.FC<{ f: number }> = ({ f }) => (
  <div style={{ width: 46, height: 46, borderRadius: 46, background: M.blueSolid, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
    {[0, 1, 2].map((i) => <div key={i} style={{ width: 5, height: 19 * (0.35 + 0.65 * Math.abs(Math.sin(f * 0.45 + i * 1.7))), borderRadius: 3, background: '#fff' }} />)}
  </div>
);
const Logo: React.FC<{ kind: string; size: number }> = ({ kind, size }) =>
  kind === 'claude' ? (
    <Img src={staticFile('logos/claude.png')} style={{ width: size, height: size, borderRadius: size }} />
  ) : (
    <div style={{ width: size, height: size, borderRadius: size, background: '#fff', display: 'grid', placeItems: 'center' }}>
      <Img src={staticFile('logos/chatgpt.png')} style={{ width: size * 0.72, height: size * 0.72 }} />
    </div>
  );

const caption = (t: number) => CAPTIONS.find(([a, b]) => t >= a && t < b);

/** background, chrome and AI tiles (the user's video is drawn by Video.tsx so it can morph) */
export const Meet: React.FC<{ f: number }> = ({ f }) => {
  const t = f / FPS;
  const cap = caption(t);
  const titleIn = O(f, 0, 0.35);
  return (
    <AbsoluteFill style={{ background: M.bg, fontFamily: SANS, color: M.text }}>
      {/* status bar + call header */}
      <div style={{ position: 'absolute', left: 56, top: 26, fontSize: 36, fontWeight: 600 }}>09:02</div>
      <div style={{ position: 'absolute', right: 56, top: 30, display: 'flex', gap: 14, alignItems: 'flex-end' }}>
        {[10, 15, 20, 26].map((h) => <div key={h} style={{ width: 7, height: h, background: M.text, borderRadius: 2 }} />)}
        <div style={{ width: 46, height: 24, border: `3px solid ${M.text}`, borderRadius: 7, padding: 2, marginLeft: 10 }}><div style={{ width: '78%', height: '100%', background: M.text, borderRadius: 3 }} /></div>
      </div>
      <div style={{ position: 'absolute', left: PAD, top: 116, height: 68, borderRadius: 34, background: M.tile, display: 'flex', alignItems: 'center', gap: 14, padding: '0 30px', fontSize: 30, fontWeight: 500 }}>
        <Svg size={30}><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></Svg>
        Weekly Meeting · Senin
      </div>
      {/* title */}
      <div style={{ position: 'absolute', left: PAD, right: PAD, top: 206, fontSize: 37, fontWeight: 750, lineHeight: 1.18, opacity: titleIn, transform: `translateY(${(1 - titleIn) * 16}px)` }}>
        Tutorial edit video kayak gini, pakai Claude cuma dari HP 📱
      </div>
      {/* AI tiles: leave one by one */}
      {TEAM.map((m, i) => {
        const gone = O(f, m.leave, m.leave + 0.35);
        if (gone >= 1) return null;
        const x = PAD + (i % 2) * (TILE_W + GAP);
        const y = GRID_Y + Math.floor(i / 2) * (TILE_H + GAP);
        return (
          <div key={m.name} style={{ position: 'absolute', left: x, top: y, width: TILE_W, height: TILE_H, borderRadius: 24, background: M.tile, opacity: 1 - gone, transform: `scale(${1 - 0.12 * gone})` }}>
            <div style={{ position: 'absolute', left: TILE_W / 2 - 75, top: TILE_H / 2 - 88 }}><Logo kind={m.logo} size={150} /></div>
            <div style={{ position: 'absolute', left: 22, bottom: 16, fontSize: 27, fontWeight: 500 }}>{m.name}</div>
            <div style={{ position: 'absolute', right: 16, top: 16, width: 46, height: 46, borderRadius: 46, background: 'rgba(32,33,36,0.75)', display: 'grid', placeItems: 'center' }}><MicOff size={24} /></div>
          </div>
        );
      })}
      {/* "... keluar dari rapat" toasts */}
      {TEAM.map((m) => {
        const k = O(f, m.leave, m.leave + 0.2) * (1 - O(f, m.leave + 1.0, m.leave + 1.25));
        return k > 0 ? (
          <div key={m.name} style={{ position: 'absolute', left: 0, right: 0, top: 1530, display: 'flex', justifyContent: 'center', opacity: k, transform: `translateY(${(1 - k) * 20}px)` }}>
            <div style={{ background: M.text, color: M.bg, borderRadius: 40, padding: '14px 30px', fontSize: 30, fontWeight: 500 }}>{m.name} keluar dari rapat</div>
          </div>
        ) : null;
      })}
      {/* caption, Meet style */}
      {cap && (
        <div style={{ position: 'absolute', left: PAD, right: PAD, top: 1612 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, color: M.sub, fontSize: 27, fontWeight: 500, marginBottom: 10 }}>
            <div style={{ width: 38, height: 38, borderRadius: 38, background: '#f28b82', color: M.bg, fontSize: 22, fontWeight: 700, display: 'grid', placeItems: 'center' }}>K</div>
            Kamu
          </div>
          <div style={{ fontSize: 42, fontWeight: 500, lineHeight: 1.28 }}>{cap[2]}</div>
        </div>
      )}
      {/* controls */}
      <div style={{ position: 'absolute', left: 0, top: 1800, width: 1080, display: 'flex', justifyContent: 'center', gap: 26 }}>
        {[0, 1, 2, 3].map((i) => <div key={i} style={{ width: 92, height: 92, borderRadius: 46, background: M.tile, display: 'grid', placeItems: 'center' }}>{i === 0 ? <MicOff size={34} /> : <div style={{ width: 30, height: 30, borderRadius: 8, border: `3px solid ${M.text}` }} />}</div>)}
        <div style={{ width: 140, height: 92, borderRadius: 46, background: M.red }} />
      </div>
    </AbsoluteFill>
  );
};

/** user's tile chrome drawn on top of the video while in Meet: name + speaking badge + border */
export const MeetTileChrome: React.FC<{ f: number; box: { x: number; y: number; w: number; h: number } }> = ({ f, box }) => {
  const t = f / FPS;
  const on = !!caption(t);
  return (
    <div style={{ position: 'absolute', left: box.x, top: box.y, width: box.w, height: box.h, borderRadius: 24, pointerEvents: 'none', fontFamily: SANS }}>
      <div style={{ position: 'absolute', left: 22, bottom: 16, color: M.text, fontSize: 27, fontWeight: 500, textShadow: '0 1px 4px rgba(0,0,0,0.6)' }}>Kamu</div>
      <div style={{ position: 'absolute', right: 18, top: 18 }}>{on ? <Talking f={f} /> : null}</div>
      {on && <div style={{ position: 'absolute', inset: 0, borderRadius: 24, border: `5px solid ${M.blue}` }} />}
    </div>
  );
};

/** "seperti ini": the TikTok profile screenshot, zooming into the 100K video */
export const TikTokZoom: React.FC<{ f: number }> = ({ f }) => {
  const a = 1.0;
  const b = 3.5;
  const t = f / FPS;
  if (t < a || t > b + 0.3) return null;
  const k = O(f, a, a + 0.3) * (1 - O(f, b, b + 0.3));
  const z = O(f, a + 0.45, a + 1.25); // zoom progress
  // screenshot 1170x2532; "▷ 100K" sits at (508, 1711)
  const s0 = 1920 / 2532;
  const s1 = 2.3;
  const sc = s0 + (s1 - s0) * z;
  const p0 = { x: (1080 - 1170 * s0) / 2 + 508 * s0, y: 1711 * s0 };
  const p1 = { x: 540, y: 900 };
  const px = p0.x + (p1.x - p0.x) * z;
  const py = p0.y + (p1.y - p0.y) * z;
  const ring = P(f, 2.25, 160);
  const pin = interpolate(k, [0, 1], [0.94, 1]);
  return (
    <AbsoluteFill style={{ background: '#000', opacity: k, transform: `scale(${pin})` }}>
      <Img src={staticFile('img/tiktok.png')} style={{ position: 'absolute', left: px - 508 * sc, top: py - 1711 * sc, width: 1170 * sc, height: 2532 * sc }} />
      <div style={{ position: 'absolute', left: 540 + (400 - 508) * s1 - 18, top: 900 + (1676 - 1711) * s1 - 18, width: 176 * s1 + 36, height: 72 * s1 + 36, borderRadius: 40, background: `rgba(245,180,0,${0.16 * ring})`, boxShadow: `0 0 0 ${7 * ring}px rgba(245,180,0,${0.95 * ring})`, transform: `scale(${0.85 + 0.15 * ring})` }} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1110, display: 'flex', justifyContent: 'center', opacity: ring, transform: `translateY(${(1 - ring) * 20}px)` }}>
        <div style={{ background: '#D9774B', color: '#fff', fontFamily: SANS, fontWeight: 750, fontSize: 44, padding: '14px 34px', borderRadius: 60 }}>100K views 🔥</div>
      </div>
    </AbsoluteFill>
  );
};

export const SNAP_FLASH = (f: number, snap: number) => {
  const a = s(snap) - 2;
  return interpolate(f, [a, a + 3, a + 15], [0, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
};
