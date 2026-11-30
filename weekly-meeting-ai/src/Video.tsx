import React from 'react';
import { AbsoluteFill, Audio, Easing, Img, OffthreadVideo, interpolate, staticFile, useCurrentFrame } from 'remotion';
import {
  AI, C, CLIP_END, Cue, FONT, FPS, GRID, LIMIT_AT, NOTULEN, PEOPLE, POV, REACTIONS, USER, Who,
} from './theme';

/* layout, measured from the reference (1080x1920) */
const PAD = 44;
const USER_BOX = { x: PAD, y: 300, w: 1080 - 2 * PAD, h: 560 };
const GRID_Y = 884;
const GAP = 18;
const TILE_W = (1080 - 2 * PAD - GAP) / 2;
const TILE_H = 306;
const CAPTION_Y = 1612;

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const speaking = (who: Who, t: number) => (who === 'kamu' ? USER : AI).some((c) => c.who === who && t >= c.s && t <= c.e);

/* ------------------------------------------------------------- icons */
const Svg: React.FC<{ size: number; children: React.ReactNode; color?: string }> = ({ size, children, color = C.text }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    {children}
  </svg>
);
const MicOff: React.FC<{ size?: number; color?: string }> = ({ size = 26, color }) => (
  <Svg size={size} color={color}>
    <path d="M9 9v3a3 3 0 0 0 5.1 2.1M15 9.3V5a3 3 0 0 0-5.9-.7" />
    <path d="M19 11a7 7 0 0 1-1.2 3.9M5 11a7 7 0 0 0 11.3 5.5M12 18v3" />
    <path d="M3 3l18 18" />
  </Svg>
);
const Mic: React.FC<{ size?: number }> = ({ size = 34 }) => (
  <Svg size={size}>
    <rect x="9" y="2" width="6" height="12" rx="3" />
    <path d="M19 11a7 7 0 0 1-14 0M12 18v3" />
  </Svg>
);
const Cam: React.FC<{ size?: number }> = ({ size = 34 }) => (
  <Svg size={size}>
    <rect x="2" y="6" width="14" height="12" rx="2" />
    <path d="M16 10l6-3v10l-6-3z" />
  </Svg>
);
const Smile: React.FC<{ size?: number }> = ({ size = 34 }) => (
  <Svg size={size}>
    <circle cx="12" cy="12" r="9" />
    <path d="M8.5 14a4 4 0 0 0 7 0M9 9.5h.01M15 9.5h.01" />
  </Svg>
);

/* blue "speaking" badge with bouncing bars */
const Talking: React.FC<{ f: number; seed: number; size?: number }> = ({ f, seed, size = 46 }) => {
  const bar = (i: number) => 0.35 + 0.65 * Math.abs(Math.sin(f * 0.45 + i * 1.7 + seed));
  return (
    <div style={{ width: size, height: size, borderRadius: size, background: C.blueSolid, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
      {[0, 1, 2].map((i) => (
        <div key={i} style={{ width: 5, height: size * 0.42 * bar(i), borderRadius: 3, background: 'white' }} />
      ))}
    </div>
  );
};
const Muted: React.FC = () => (
  <div style={{ width: 46, height: 46, borderRadius: 46, background: 'rgba(32,33,36,0.75)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
    <MicOff size={24} />
  </div>
);

const Logo: React.FC<{ kind: 'claude' | 'chatgpt'; size: number }> = ({ kind, size }) =>
  kind === 'claude' ? (
    <Img src={staticFile('logos/claude.png')} style={{ width: size, height: size, borderRadius: size }} />
  ) : (
    <div style={{ width: size, height: size, borderRadius: size, background: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <Img src={staticFile('logos/chatgpt.png')} style={{ width: size * 0.72, height: size * 0.72 }} />
    </div>
  );

/* ------------------------------------------------------------- chrome */
const StatusBar: React.FC = () => (
  <div style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: 96, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 56px', boxSizing: 'border-box', color: C.text, fontSize: 36, fontWeight: 600 }}>
    <span>09:02</span>
    <div style={{ display: 'flex', gap: 14, alignItems: 'flex-end' }}>
      <div style={{ display: 'flex', gap: 4, alignItems: 'flex-end' }}>
        {[10, 15, 20, 26].map((h) => <div key={h} style={{ width: 7, height: h, background: C.text, borderRadius: 2 }} />)}
      </div>
      <svg width="34" height="26" viewBox="0 0 24 18"><path d="M12 17l3-3.5a4.5 4.5 0 0 0-6 0zM5 10a10 10 0 0 1 14 0l-2 2.3a7 7 0 0 0-10 0zM1 6a15.5 15.5 0 0 1 22 0l-2 2.3a12.5 12.5 0 0 0-18 0z" fill={C.text} /></svg>
      <div style={{ width: 46, height: 24, border: `3px solid ${C.text}`, borderRadius: 7, padding: 2, boxSizing: 'border-box', position: 'relative' }}>
        <div style={{ width: '78%', height: '100%', background: C.text, borderRadius: 3 }} />
      </div>
    </div>
  </div>
);

const Header: React.FC = () => (
  <>
    <div style={{ position: 'absolute', left: PAD, top: 116, height: 76, display: 'flex', alignItems: 'center', gap: 22 }}>
      <Svg size={44}><path d="M19 12H5M11 6l-6 6 6 6" /></Svg>
      <div style={{ height: 68, borderRadius: 34, background: C.tile, display: 'flex', alignItems: 'center', gap: 14, padding: '0 30px', color: C.text, fontSize: 30, fontWeight: 500 }}>
        <Svg size={30}><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></Svg>
        Weekly Meeting · Senin
      </div>
    </div>
    <div style={{ position: 'absolute', right: PAD, top: 116, height: 76, display: 'flex', alignItems: 'center', gap: 20 }}>
      {[0, 1].map((i) => (
        <div key={i} style={{ width: 68, height: 68, borderRadius: 34, background: C.tile, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {i === 0 ? (
            <Svg size={32}><path d="M4 9v6h4l5 4V5L8 9zM16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" /></Svg>
          ) : (
            <Svg size={32}><rect x="3" y="7" width="18" height="13" rx="3" /><path d="M9 7l1.5-3h3L15 7M9.5 14.5a3 3 0 1 0 1-2.8M9.5 11v2.5H12" /></Svg>
          )}
        </div>
      ))}
    </div>
    <div style={{ position: 'absolute', left: PAD, top: 220, width: 1080 - 2 * PAD, color: C.text, fontSize: 31, fontWeight: 700, whiteSpace: 'nowrap' }}>
      {POV} 😵‍💫
    </div>
  </>
);

const Controls: React.FC = () => (
  <div style={{ position: 'absolute', left: 0, top: 1800, width: 1080, display: 'flex', justifyContent: 'center', gap: 26, alignItems: 'center' }}>
    {[<MicOff size={34} key="m" />, <Cam key="c" />, <Smile key="s" />, <span key="d" style={{ color: C.text, fontSize: 40, lineHeight: '20px', marginTop: -16 }}>···</span>].map((icon, i) => (
      <div key={i} style={{ width: 92, height: 92, borderRadius: 46, background: C.ctrl, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{icon}</div>
    ))}
    <div style={{ width: 140, height: 92, borderRadius: 46, background: C.red, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <svg width="48" height="48" viewBox="0 0 24 24"><path d="M12 9c-3.2 0-6.2.9-8.6 2.6-.5.3-.6 1-.3 1.5l1.6 2.2c.3.4.9.6 1.4.4l3-1.3c.4-.2.6-.6.6-1v-1.8a12 12 0 0 1 4.6 0v1.8c0 .4.2.8.6 1l3 1.3c.5.2 1.1 0 1.4-.4l1.6-2.2c.3-.5.2-1.2-.3-1.5C18.2 9.9 15.2 9 12 9z" fill="white" /></svg>
    </div>
  </div>
);

/* ------------------------------------------------------------- tiles */
const Border: React.FC<{ on: boolean }> = ({ on }) =>
  on ? <div style={{ position: 'absolute', inset: 0, borderRadius: 24, border: `5px solid ${C.blue}`, pointerEvents: 'none' }} /> : null;

const Label: React.FC<{ text: string }> = ({ text }) => (
  <div style={{ position: 'absolute', left: 22, bottom: 16, color: C.text, fontSize: 27, fontWeight: 500, textShadow: '0 1px 4px rgba(0,0,0,0.6)' }}>{text}</div>
);

const UserTile: React.FC<{ t: number; f: number }> = ({ t, f }) => {
  const on = speaking('kamu', t);
  return (
    <div style={{ position: 'absolute', left: USER_BOX.x, top: USER_BOX.y, width: USER_BOX.w, height: USER_BOX.h, borderRadius: 24, overflow: 'hidden', background: C.tileDark }}>
      <OffthreadVideo muted src={staticFile('source.mp4')} style={{ position: 'absolute', left: 0, top: (USER_BOX.h - USER_BOX.w * 9 / 16) / 2, width: USER_BOX.w, height: USER_BOX.w * 9 / 16 }} />
      <Label text="Kamu" />
      <div style={{ position: 'absolute', right: 18, top: 18 }}>{on ? <Talking f={f} seed={0} /> : <Muted />}</div>
      <Border on={on} />
    </div>
  );
};

const Reaction: React.FC<{ emoji: string; age: number; idx: number }> = ({ emoji, age, idx }) => {
  const k = age / 1.8;
  const y = interpolate(k, [0, 1], [0, -125], { ...clamp, easing: Easing.out(Easing.cubic) });
  const sc = interpolate(age, [0, 0.18, 0.3], [0.3, 1.25, 1], clamp);
  const op = interpolate(k, [0, 0.1, 0.75, 1], [0, 1, 1, 0], clamp);
  return (
    <div style={{ position: 'absolute', left: 34 + idx * 78, top: 160 + y, fontSize: 84, opacity: op, transform: `scale(${sc})` }}>{emoji}</div>
  );
};

const AiTile: React.FC<{ who: Exclude<Who, 'kamu'>; i: number; t: number; f: number }> = ({ who, i, t, f }) => {
  const p = PEOPLE[who];
  const on = speaking(who, t);
  const x = PAD + (i % 2) * (TILE_W + GAP);
  const y = GRID_Y + Math.floor(i / 2) * (TILE_H + GAP);
  const pulse = on ? 1 + 0.06 * Math.abs(Math.sin(f * 0.3)) : 1;
  const limited = who === 'performance' && t >= LIMIT_AT;
  const limitIn = interpolate(t, [LIMIT_AT, LIMIT_AT + 0.35], [0, 1], clamp);
  const reacts = REACTIONS.filter((r) => r.who === who && t >= r.t && t < r.t + 1.8);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: TILE_W, height: TILE_H, borderRadius: 24, background: C.tile }}>
      <div style={{ position: 'absolute', left: TILE_W / 2 - 75, top: TILE_H / 2 - 88, width: 150, height: 150, transform: `scale(${pulse})`, filter: limited ? `grayscale(${limitIn}) brightness(${1 - 0.45 * limitIn})` : undefined }}>
        {on ? <div style={{ position: 'absolute', inset: -10, borderRadius: 200, border: `5px solid ${C.blue}`, opacity: 0.55 }} /> : null}
        <Logo kind={p.logo} size={150} />
      </div>
      <Label text={p.name} />
      <div style={{ position: 'absolute', right: 16, top: 16 }}>{on ? <Talking f={f} seed={i * 2.1} size={42} /> : <Muted />}</div>
      {limited ? (
        <div style={{ position: 'absolute', left: 16, top: 16, transform: `scale(${0.8 + 0.2 * limitIn})`, transformOrigin: 'left top', opacity: limitIn, background: 'rgba(32,33,36,0.92)', color: '#fdd663', fontSize: 25, fontWeight: 600, padding: '8px 18px', borderRadius: 14, whiteSpace: 'nowrap' }}>
          ⏳ Limit pemakaian habis
        </div>
      ) : null}
      {reacts.map((r, k) => <Reaction key={r.emoji + r.t} emoji={r.emoji} age={t - r.t} idx={k} />)}
      <Border on={on} />
    </div>
  );
};

/* ------------------------------------------------------------- caption */
const ALL: Cue[] = [...USER, ...AI].sort((a, b) => a.s - b.s);
const Caption: React.FC<{ t: number }> = ({ t }) => {
  let cue: Cue | undefined;
  for (let i = 0; i < ALL.length; i++) {
    const next = ALL[i + 1];
    if (t >= ALL[i].s - 0.05 && t < Math.min(next ? next.s - 0.05 : Infinity, ALL[i].e + 1.4)) cue = ALL[i];
  }
  if (!cue) return null;
  const isUser = cue.who === 'kamu';
  const p = isUser ? null : PEOPLE[cue.who as Exclude<Who, 'kamu'>];
  return (
    <div style={{ position: 'absolute', left: PAD, top: CAPTION_Y, width: 1080 - 2 * PAD }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, color: C.sub, fontSize: 27, fontWeight: 500, marginBottom: 10 }}>
        {isUser ? (
          <div style={{ width: 38, height: 38, borderRadius: 38, background: '#f28b82', color: '#202124', fontSize: 22, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>K</div>
        ) : (
          <Logo kind={p!.logo} size={38} />
        )}
        {isUser ? 'Kamu' : p!.name}
      </div>
      <div style={{ color: C.text, fontSize: 42, fontWeight: 500, lineHeight: 1.28 }}>{cue.text}</div>
    </div>
  );
};

/* ------------------------------------------------------------- outro */
const Outro: React.FC<{ t: number }> = ({ t }) => {
  const a = t - CLIP_END;
  if (a < 0) return null;
  const fade = interpolate(a, [0, 0.25], [0, 1], clamp);
  const drop = interpolate(a, [0.7, 1.1], [-220, 0], { ...clamp, easing: Easing.out(Easing.back(1.4)) });
  return (
    <AbsoluteFill style={{ background: C.bg, opacity: fade }}>
      <div style={{ position: 'absolute', left: PAD, top: 110 + drop, width: 1080 - 2 * PAD, background: '#303134', borderRadius: 30, padding: '24px 28px', boxSizing: 'border-box', boxShadow: '0 10px 30px rgba(0,0,0,0.5)', opacity: interpolate(a, [0.7, 0.9], [0, 1], clamp) }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <Logo kind="claude" size={52} />
          <span style={{ color: C.text, fontSize: 30, fontWeight: 700 }}>Claude (Sosmed)</span>
          <span style={{ marginLeft: 'auto', color: C.sub, fontSize: 26 }}>sekarang</span>
        </div>
        <div style={{ color: C.text, fontSize: 32, marginTop: 12, marginLeft: 68 }}>{NOTULEN}</div>
      </div>
      <div style={{ position: 'absolute', top: 820, width: 1080, textAlign: 'center' }}>
        <div style={{ color: C.text, fontSize: 52, fontWeight: 500 }}>Kamu meninggalkan rapat</div>
        <div style={{ color: C.sub, fontSize: 32, marginTop: 14 }}>Weekly Meeting · Senin</div>
        <div style={{ display: 'inline-block', marginTop: 56, background: C.blue, color: '#062e6f', fontSize: 32, fontWeight: 600, padding: '22px 52px', borderRadius: 50 }}>Gabung lagi</div>
        <div style={{ color: C.blue, fontSize: 30, fontWeight: 500, marginTop: 40 }}>Kembali ke layar utama</div>
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------- comp */
export const WeeklyMeetingAI: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  return (
    <AbsoluteFill style={{ background: C.bg, fontFamily: FONT }}>
      <Audio src={staticFile('voice.wav')} />
      <Header />
      <UserTile t={t} f={f} />
      {GRID.map((w, i) => <AiTile key={w} who={w} i={i} t={t} f={f} />)}
      <Caption t={t} />
      <Controls />
      <Outro t={t} />
      <StatusBar />
    </AbsoluteFill>
  );
};
