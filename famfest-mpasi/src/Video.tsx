import React from 'react';
import {
  AbsoluteFill, Audio, Easing, Img, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame,
} from 'remotion';
import { Captions } from './Captions';
import edit from './edit.json';
import { HANDLE, T, TOTAL, YELLOW, s } from './theme';

type Clip = (typeof edit.clips)[number];
const clips = edit.clips as (Clip & { screen?: boolean })[];

/* ------------------------------------------------------------------ */
/* transitions: each cut is a T-frame window centered on clip.from     */
/* ------------------------------------------------------------------ */
type Kind = 'zoom' | 'whip' | 'flash' | 'slideUp' | 'fade';
/** transition INTO clip i (i >= 1). Scene changes get the big ones. */
const KIND: Record<string, Kind> = {
  s2a: 'zoom', s2b: 'fade', s3a: 'whip', s3b: 'fade', s4a: 'flash', s4b: 'fade', s4c: 'fade', s4d: 'fade',
  s5a: 'zoom', s5b: 'fade', s5c: 'fade', s6a: 'whip', s6b: 'fade', s6c: 'slideUp',
};

const ease = Easing.inOut(Easing.cubic);
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

/** p: 0..1 through the transition window. Returns CSS for the outgoing/incoming layer. */
const fx = (kind: Kind, p: number, side: 'out' | 'in'): React.CSSProperties => {
  const e = ease(p);
  switch (kind) {
    case 'zoom':
      return side === 'out'
        ? { transform: `scale(${1 + 0.5 * e})`, filter: `blur(${22 * e}px)` }
        : { transform: `scale(${1.5 - 0.5 * e})`, filter: `blur(${22 * (1 - e)}px)`, opacity: interpolate(p, [0.25, 0.6], [0, 1], clamp) };
    case 'whip':
      return side === 'out'
        ? { transform: `translateX(${-1080 * e}px)`, filter: `blur(${26 * Math.sin(Math.PI * p)}px)` }
        : { transform: `translateX(${1080 * (1 - e)}px)`, filter: `blur(${26 * Math.sin(Math.PI * p)}px)` };
    case 'slideUp':
      return side === 'out'
        ? { transform: `translateY(${-380 * e}px) scale(${1 - 0.12 * e})`, filter: `brightness(${1 - 0.5 * e})` }
        : { transform: `translateY(${1920 * (1 - e)}px)` };
    case 'flash':
    case 'fade':
      return side === 'out' ? {} : { opacity: interpolate(p, [0.2, 0.8], [0, 1], clamp) };
  }
};

const ClipLayer: React.FC<{ c: Clip & { screen?: boolean }; i: number }> = ({ c, i }) => {
  const f = useCurrentFrame(); // local to the Sequence
  const start = s(c.from) - (i === 0 ? 0 : T / 2);
  const g = f + start; // global frame
  const len = s(c.to) - s(c.from);
  const kin = KIND[c.id];
  const next = clips[i + 1];
  const kout = next ? KIND[next.id] : undefined;
  let style: React.CSSProperties = {};
  if (i > 0 && kin && g < s(c.from) + T / 2) style = fx(kin, (g - (s(c.from) - T / 2)) / T, 'in');
  if (next && kout && g >= s(next.from) - T / 2) style = { ...style, ...fx(kout, (g - (s(next.from) - T / 2)) / T, 'out') };
  // gentle push-in over the clip
  const kb = interpolate(g, [s(c.from), s(c.from) + len], [1.0, 1.07], clamp);
  return (
    <AbsoluteFill style={{ ...style, overflow: 'hidden' }}>
      <AbsoluteFill style={{ transform: c.screen ? undefined : `scale(${kb})` }}>
        {c.screen ? (
          <Screen offset={start} />
        ) : (
          <OffthreadVideo
            muted
            src={staticFile(`clips/${c.id}.mp4`)}
            startFrom={s(HANDLE) - (i === 0 ? 0 : T / 2)}
            style={{ width: 1080, height: 1920 }}
          />
        )}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* screen recording + highlight of the top bio link                   */
/* ------------------------------------------------------------------ */
const SC = 888 / 1170; // recording is 1170x2532, shown 888x1920
const PX = (1080 - 888) / 2;
// "Join Whatsapp Group Parent..." (Parents Circle), the first link on linktr.ee/NutriclubIndonesia
const BTN = { x: PX + 42 * SC, y: 1272 * SC, w: (1128 - 42) * SC, h: (1462 - 1272) * SC };
const BTN_CX = BTN.x + BTN.w / 2;
const BTN_CY = BTN.y + BTN.h / 2;

const Screen: React.FC<{ offset: number }> = ({ offset }) => {
  const f = useCurrentFrame();
  const g = f + offset;
  const h0 = s(edit.highlightFrom);
  const hp = spring({ frame: g - h0, fps: 30, config: { damping: 16, stiffness: 110 } });
  const zoom = 1 + 0.16 * hp;
  return (
    <AbsoluteFill style={{ background: 'radial-gradient(120% 80% at 50% 30%, #2b3290 0%, #10143f 60%, #080a24 100%)' }}>
      <AbsoluteFill style={{ transform: `scale(${zoom})`, transformOrigin: `${BTN_CX}px ${BTN_CY}px` }}>
        <div style={{ position: 'absolute', left: PX, top: 0, width: 888, height: 1920, boxShadow: '0 0 80px rgba(0,0,0,0.6)' }}>
          <OffthreadVideo muted src={staticFile(`clips/${clips[clips.length - 1].id}.mp4`)} startFrom={s(HANDLE) - T / 2} style={{ width: 888, height: 1920 }} />
        </div>
        {g >= h0 - 2 && <Highlight t={g - h0} />}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Highlight: React.FC<{ t: number }> = ({ t }) => {
  const inP = interpolate(t, [0, 10], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.6)) });
  const pulse = 0.5 + 0.5 * Math.sin((t / 30) * Math.PI * 2 * 1.4);
  const pad = 10;
  const r = BTN.h / 2 + pad;
  const tap = (t % 36) / 36; // pointer taps ~every 1.2s
  const press = tap < 0.18 ? Math.sin((tap / 0.18) * Math.PI) : 0;
  return (
    <>
      {/* dim everything but the button */}
      <div
        style={{
          position: 'absolute', left: BTN.x - pad, top: BTN.y - pad, width: BTN.w + 2 * pad, height: BTN.h + 2 * pad,
          borderRadius: r, boxShadow: `0 0 0 3000px rgba(0,0,0,${0.55 * inP})`,
        }}
      />
      {/* glowing ring */}
      <div
        style={{
          position: 'absolute', left: BTN.x - pad, top: BTN.y - pad, width: BTN.w + 2 * pad, height: BTN.h + 2 * pad,
          borderRadius: r, border: `8px solid ${YELLOW}`, boxSizing: 'border-box',
          transform: `scale(${0.85 + 0.15 * inP + 0.02 * pulse})`, opacity: inP,
          boxShadow: `0 0 ${30 + 30 * pulse}px ${YELLOW}, inset 0 0 ${18 + 12 * pulse}px rgba(255,225,77,0.55)`,
        }}
      />
      {/* label */}
      <div
        style={{
          position: 'absolute', left: 0, width: 1080, top: BTN.y - 150, display: 'flex', justifyContent: 'center',
          transform: `translateY(${(1 - inP) * 30}px) scale(${0.6 + 0.4 * inP})`, opacity: inP,
        }}
      >
        <div
          style={{
            background: YELLOW, color: '#111', fontFamily: '"Montserrat", sans-serif', fontWeight: 900, fontSize: 44,
            padding: '16px 30px', borderRadius: 999, border: '5px solid #111', boxShadow: '0 8px 0 #111',
            whiteSpace: 'nowrap',
          }}
        >
          Klik ini buat join Parent Circle!
        </div>
      </div>
      {/* tapping hand */}
      <svg
        width={150} height={150} viewBox="0 0 24 24"
        style={{
          position: 'absolute', left: BTN.x + BTN.w * 0.72, top: BTN.y + BTN.h * 0.45,
          transform: `translate(${-8 * press}px, ${-10 * press}px) scale(${(1 - 0.1 * press) * inP})`, opacity: inP,
          filter: 'drop-shadow(0 6px 6px rgba(0,0,0,0.5))',
        }}
      >
        <path
          d="M9 11.24V7.5a2.5 2.5 0 0 1 5 0v3.74c1.21-.81 2-2.18 2-3.74C16 5.01 13.99 3 11.5 3S7 5.01 7 7.5c0 1.56.79 2.93 2 3.74zm9.84 4.63-4.54-2.26c-.17-.07-.35-.11-.54-.11H13v-6c0-.83-.67-1.5-1.5-1.5S10 6.67 10 7.5v10.74l-3.43-.72c-.08-.01-.15-.03-.24-.03-.31 0-.59.13-.79.33l-.79.8 4.94 4.94c.27.27.65.44 1.06.44h6.79c.75 0 1.33-.55 1.44-1.28l.75-5.27c.01-.07.02-.14.02-.2 0-.62-.38-1.16-.91-1.38z"
          fill="#fff" stroke="#111" strokeWidth={0.9} paintOrder="stroke"
        />
      </svg>
    </>
  );
};

/* ------------------------------------------------------------------ */
/* FamFest poster over the opening shot                                */
/* ------------------------------------------------------------------ */
const Poster: React.FC = () => {
  const f = useCurrentFrame();
  const inP = spring({ frame: f - 6, fps: 30, config: { damping: 13, stiffness: 120 } });
  const len = s(edit.igFrom) - s(edit.posterFrom);
  const out = interpolate(f, [len - 12, len], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const bob = Math.sin(f / 22) * 6;
  const W = 960;
  const H = (W * 547) / 828;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(0,0,0,0.35) 0%, rgba(0,0,0,0) 45%)', opacity: inP * (1 - out) }} />
      <div
        style={{
          position: 'absolute', left: (1080 - W) / 2, top: 300 + bob, width: W, height: H,
          transform: `translateY(${(1 - inP) * -120 + out * -60}px) rotate(${-2.5 + (1 - inP) * -8}deg) scale(${(0.7 + 0.3 * inP) * (1 - 0.3 * out)})`,
          opacity: Math.min(1, inP * 1.4) * (1 - out),
          borderRadius: 30, overflow: 'hidden', border: '10px solid #fff', boxSizing: 'border-box',
          boxShadow: '0 30px 70px rgba(0,0,0,0.55)',
        }}
      >
        <Img src={staticFile('poster.jpg')} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
      </div>
    </AbsoluteFill>
  );
};

/* @momscorner.nwip (the organiser) profile screenshot, usernames already blurred */
const IgCard: React.FC = () => {
  const f = useCurrentFrame();
  const len = s(edit.clips[3].from) - s(edit.igFrom);
  const inP = spring({ frame: f, fps: 30, config: { damping: 14, stiffness: 120 } });
  const out = interpolate(f, [len - 10, len], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const W = 780;
  const k = W / 1170;
  const H = 1545 * k;
  const ring = interpolate(f, [8, 18], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.6)) });
  const pulse = 0.5 + 0.5 * Math.sin((f / 30) * Math.PI * 2 * 1.3);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: 'rgba(0,0,0,0.35)', opacity: inP * (1 - out) }} />
      <div
        style={{
          position: 'absolute', left: (1080 - W) / 2, top: 170, width: W, height: H,
          transform: `translateY(${(1 - inP) * 900 + out * 900}px) rotate(${1.5 * (1 - inP) + 1.5}deg)`,
          borderRadius: 34, overflow: 'hidden', border: '8px solid #fff', boxSizing: 'border-box',
          boxShadow: '0 30px 70px rgba(0,0,0,0.6)', background: '#fff',
        }}
      >
        <Img src={staticFile('momscorner.png')} style={{ width: '100%', height: '100%' }} />
        {/* ring around the handle */}
        <div
          style={{
            position: 'absolute', left: 200 * k - 14, top: 165 * k - 8, width: 640 * k, height: 115 * k,
            borderRadius: 999, border: `6px solid ${YELLOW}`, opacity: ring,
            transform: `scale(${0.8 + 0.2 * ring + 0.02 * pulse})`,
            boxShadow: `0 0 ${18 + 16 * pulse}px ${YELLOW}`,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};

/* white flash on 'flash' cuts */
const Flash: React.FC = () => {
  const f = useCurrentFrame();
  let a = 0;
  clips.forEach((c) => {
    if (KIND[c.id] !== 'flash') return;
    const m = s(c.from);
    a = Math.max(a, interpolate(f, [m - T / 2, m, m + T / 2], [0, 0.95, 0], clamp));
  });
  return a > 0 ? <AbsoluteFill style={{ background: '#fff', opacity: a }} /> : null;
};

const captionY = (t: number) => (t >= clips[clips.length - 1].from ? 1560 : 1400);

export const FamfestMpasi: React.FC = () => (
  <AbsoluteFill style={{ background: '#000' }}>
    {clips.map((c, i) => {
      const from = s(c.from) - (i === 0 ? 0 : T / 2);
      const to = i === clips.length - 1 ? TOTAL : s(c.to) + T / 2;
      return (
        <Sequence key={c.id} from={from} durationInFrames={to - from}>
          <ClipLayer c={c} i={i} />
        </Sequence>
      );
    })}
    {/* poster pops in on "...datang ke FamFest", then the organiser's IG on "dari @momscorner.nwip" */}
    <Sequence from={s(edit.posterFrom)} durationInFrames={s(edit.igFrom) - s(edit.posterFrom)}>
      <Poster />
    </Sequence>
    <Sequence from={s(edit.igFrom)} durationInFrames={s(edit.clips[3].from) - s(edit.igFrom)}>
      <IgCard />
    </Sequence>
    <Flash />
    <Captions y={captionY} />
    <Audio src={staticFile('vo.wav')} />
    {/* sound effects */}
    <Sequence from={s(edit.posterFrom) + 4}><Audio src={staticFile('sfx/pop.wav')} volume={0.5} /></Sequence>
    {clips.slice(1).map((c) =>
      KIND[c.id] === 'fade' ? null : (
        <Sequence key={c.id} from={s(c.from) - T / 2 - 2}>
          <Audio src={staticFile('sfx/whoosh.wav')} volume={0.32} />
        </Sequence>
      ),
    )}
    <Sequence from={s(edit.igFrom) + 3}><Audio src={staticFile('sfx/pop.wav')} volume={0.5} /></Sequence>
    <Sequence from={s(edit.highlightFrom)}><Audio src={staticFile('sfx/ding.wav')} volume={0.45} /></Sequence>
  </AbsoluteFill>
);
