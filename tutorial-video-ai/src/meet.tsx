import React from 'react';
import { AbsoluteFill, Img, interpolate, staticFile } from 'remotion';
import { CAPTIONS } from './captions';
import { BYE_AT, BYE_LEN, FPS, HOLD_AT, HOLD_F, SANS, s } from './theme';
import { O, P } from './ui';

/*
 * The opening, before the snap: the same Google Meet look as weekly-meeting-ai (full width, not the safe area).
 * On "seperti ini" the pinned TikTok video zooms into 100K inside the Kamu tile. After "Kalian left dulu aja ya..."
 * the team answers together ("Oke Mas, bye!" / "Baik, Mas!") and leaves one by one.
 * Team cues are in output seconds `o` (they happen inside the inserted pause); everything else uses source time `f`.
 */
export const M = { bg: '#202124', tile: '#3c4043', text: '#e8eaed', sub: '#9aa0a6', blue: '#a8c7fa', blueSolid: '#1a73e8', red: '#ea4335' };
const PAD = 44;
export const USER_BOX = { x: PAD, y: 300, w: 1080 - 2 * PAD, h: 560 };
export const USER_BIG = { x: PAD, y: 300, w: 1080 - 2 * PAD, h: 1222 };
const GRID_Y = 884;
const GAP = 18;
const TILE_W = (1080 - 2 * PAD - GAP) / 2;
const TILE_H = 306;

const TEAM: { name: string; logo: string; leave: number; say?: [number, number] }[] = [
  { name: 'Claude (Sosmed)', logo: 'claude', leave: 8.55, say: [BYE_AT, BYE_AT + 0.95] }, // "Oke Mas, bye!"
  { name: 'Claude (Copywriter)', logo: 'claude', leave: 8.7, say: [BYE_AT + 0.1, BYE_AT + 0.95] }, // "Baik, Mas!"
  { name: 'ChatGPT (Desainer)', logo: 'chatgpt', leave: 8.85, say: [BYE_AT + 0.05, BYE_AT + 1.05] }, // "Oke Mas, bye!"
  { name: 'Claude (Performance)', logo: 'claude', leave: 9.0 }, // silent: its limit ran out
];
export const TEAM_LEAVE = TEAM.map((m) => m.leave);
const inHold = (o: number) => o >= HOLD_AT && o < HOLD_AT + HOLD_F / FPS;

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
export const Meet: React.FC<{ f: number; o: number }> = ({ f, o }) => {
  const t = f / FPS;
  const of = o * FPS;
  const bye = o >= BYE_AT && o < BYE_AT + BYE_LEN + 0.25;
  const cap = inHold(o) ? undefined : caption(t);
  const titleIn = O(f, -0.45, -0.1); // in during the lead-in, before the first word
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
        const gone = O(of, m.leave, m.leave + 0.35);
        const talk = !!m.say && o >= m.say[0] && o < m.say[1];
        const wave = m.say ? P(of, m.say[0], 170) * (1 - O(of, m.say[1] + 0.2, m.say[1] + 0.45)) : 0;
        if (gone >= 1) return null;
        const x = PAD + (i % 2) * (TILE_W + GAP);
        const y = GRID_Y + Math.floor(i / 2) * (TILE_H + GAP);
        return (
          <div key={m.name} style={{ position: 'absolute', left: x, top: y, width: TILE_W, height: TILE_H, borderRadius: 24, background: M.tile, opacity: 1 - gone, transform: `scale(${1 - 0.12 * gone})` }}>
            <div style={{ position: 'absolute', left: TILE_W / 2 - 75, top: TILE_H / 2 - 88 }}><Logo kind={m.logo} size={150} /></div>
            <div style={{ position: 'absolute', left: 22, bottom: 16, fontSize: 27, fontWeight: 500 }}>{m.name}</div>
            <div style={{ position: 'absolute', right: 16, top: 16 }}>{talk ? <Talking f={f + i * 7} /> : <div style={{ width: 46, height: 46, borderRadius: 46, background: 'rgba(32,33,36,0.75)', display: 'grid', placeItems: 'center' }}><MicOff size={24} /></div>}</div>
            {wave > 0 && <div style={{ position: 'absolute', left: TILE_W / 2 + 40, top: 30, fontSize: 84, opacity: Math.min(1, wave * 1.5), transform: `scale(${0.4 + 0.6 * wave}) rotate(${Math.sin(o * 14) * 14}deg)`, transformOrigin: '30% 80%' }}>👋</div>}
            {talk && <div style={{ position: 'absolute', inset: 0, borderRadius: 24, border: `5px solid ${M.blue}` }} />}
          </div>
        );
      })}
      {/* "... keluar dari rapat" toast */}
      {(() => {
        const k = O(of, TEAM[0].leave, TEAM[0].leave + 0.2) * (1 - O(of, TEAM[3].leave + 0.9, TEAM[3].leave + 1.15));
        return k > 0 ? (
          <div style={{ position: 'absolute', left: 0, right: 0, top: 1530, display: 'flex', justifyContent: 'center', opacity: k, transform: `translateY(${(1 - k) * 20}px)` }}>
            <div style={{ background: M.text, color: M.bg, borderRadius: 40, padding: '14px 30px', fontSize: 30, fontWeight: 500 }}>Tim AI keluar dari rapat</div>
          </div>
        ) : null;
      })()}
      {/* the team's reply, Meet-style caption */}
      {bye && (
        <div style={{ position: 'absolute', left: PAD, right: PAD, top: 1612 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: M.sub, fontSize: 27, fontWeight: 500, marginBottom: 10 }}>
            <Logo kind="claude" size={38} /><Logo kind="claude" size={38} /><Logo kind="chatgpt" size={38} />
            <span style={{ marginLeft: 4 }}>Sosmed, Copywriter, Desainer</span>
          </div>
          <div style={{ fontSize: 42, fontWeight: 500, lineHeight: 1.28 }}>Oke Mas, bye! · Baik, Mas! 👋</div>
        </div>
      )}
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
export const MeetTileChrome: React.FC<{ f: number; o: number; box: { x: number; y: number; w: number; h: number } }> = ({ f, o, box }) => {
  const t = f / FPS;
  const on = !inHold(o) && !!caption(t);
  return (
    <div style={{ position: 'absolute', left: box.x, top: box.y, width: box.w, height: box.h, borderRadius: 24, pointerEvents: 'none', fontFamily: SANS }}>
      <div style={{ position: 'absolute', left: 22, bottom: 16, color: M.text, fontSize: 27, fontWeight: 500, textShadow: '0 1px 4px rgba(0,0,0,0.6)' }}>Kamu</div>
      <div style={{ position: 'absolute', right: 18, top: 18 }}>{on ? <Talking f={f} /> : null}</div>
      {on && <div style={{ position: 'absolute', inset: 0, borderRadius: 24, border: `5px solid ${M.blue}` }} />}
    </div>
  );
};

/** "seperti ini": inside the Kamu tile, the pinned TikTok video (cropped from the profile screenshot), zooming into "▷ 100K" */
export const TikTokInTile: React.FC<{ f: number; box: { x: number; y: number; w: number; h: number } }> = ({ f, box }) => {
  const a = 1.0;
  const b = 3.6;
  const t = f / FPS;
  if (t < a || t > b + 0.3) return null;
  const k = O(f, a, a + 0.3) * (1 - O(f, b, b + 0.3));
  const z = O(f, 1.75, 2.45); // zoom progress
  // crop is 387x518; "▷ 100K" spans x 8-176, y 452-508 (centre 92, 480)
  const s0 = box.h / 518;
  const s1 = 2.5;
  const sc = s0 + (s1 - s0) * z;
  const p0 = { x: box.w / 2 - (387 * s0) / 2 + 92 * s0, y: 480 * s0 };
  const p1 = { x: box.w / 2, y: box.h / 2 - 20 };
  const px = p0.x + (p1.x - p0.x) * z;
  const py = p0.y + (p1.y - p0.y) * z;
  const ring = P(f, 2.4, 160);
  return (
    <div style={{ position: 'absolute', left: box.x, top: box.y, width: box.w, height: box.h, borderRadius: 24, overflow: 'hidden', background: '#111214', opacity: k }}>
      <Img src={staticFile('img/tiktok-pinned.png')} style={{ position: 'absolute', left: px - 92 * sc, top: py - 480 * sc, width: 387 * sc, height: 518 * sc, maxWidth: 'none' }} />
      <div style={{ position: 'absolute', left: px - 84 * s1 - 16, top: py - 28 * s1 - 14, width: 168 * s1 + 32, height: 56 * s1 + 28, borderRadius: 36, background: `rgba(245,180,0,${0.16 * ring})`, boxShadow: `0 0 0 ${7 * ring}px rgba(245,180,0,${0.95 * ring})`, opacity: ring, transform: `scale(${0.85 + 0.15 * ring})` }} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: box.h - 120, display: 'flex', justifyContent: 'center', opacity: ring, transform: `translateY(${(1 - ring) * 20}px)` }}>
        <div style={{ background: '#D9774B', color: '#fff', fontFamily: SANS, fontWeight: 750, fontSize: 40, padding: '12px 30px', borderRadius: 60 }}>100K views 🔥</div>
      </div>
    </div>
  );
};

export const SNAP_FLASH = (f: number, snap: number) => {
  const a = s(snap) - 2;
  return interpolate(f, [a, a + 3, a + 15], [0, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
};
