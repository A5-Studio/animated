import React from 'react';
import { AbsoluteFill, Audio, Easing, Img, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { CAPTIONS } from './captions';
import { Meet, MeetTileChrome, SNAP_FLASH, TikTokInTile, USER_BIG, USER_BOX } from './meet';
import { Scenes } from './scenes';
import { Sfx } from './sfx';
import { BYE_AT, C, FPS, GROW, HEAD, HOLD_AT, HOLD_F, LEAD, PARTS, SAFE, SANS, SNAP, s, soft } from './theme';

type Box = { x: number; y: number; w: number; h: number; r: number };
const mix = (a: Box, b: Box, k: number): Box => ({
  x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, w: a.w + (b.w - a.w) * k, h: a.h + (b.h - a.h) * k, r: a.r + (b.r - a.r) * k,
});
const ease = (f: number, a: number, b: number) =>
  interpolate(f, [a, b], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic) });

/** the one video element: Meet tile -> bigger Meet tile ("biar makin lega") -> rounded square bottom left (snap) */
const boxAt = (f: number): Box => {
  const small = { ...USER_BOX, r: 24 };
  const big = { ...USER_BIG, r: 24 };
  const head = { ...HEAD };
  const g = ease(f, s(GROW + 0.4), s(GROW + 0.4) + 14);
  const k = ease(f, s(SNAP), s(SNAP) + 12);
  return mix(mix(small, big, g), head, k);
};

/* ------------------------------------------------------------------ */
/* progress bar, Instagram Story style, inside the safe area           */
/* ------------------------------------------------------------------ */
const Progress: React.FC<{ f: number }> = ({ f }) => {
  const t = f / FPS;
  const vis = interpolate(f, [s(SNAP) + 4, s(SNAP) + 14], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const cur = Math.max(0, PARTS.findIndex((p) => t >= p.s && t < p.e));
  const idx = t >= PARTS[PARTS.length - 1].e ? PARTS.length - 1 : cur;
  return (
    <div style={{ position: 'absolute', left: SAFE.l, top: 264, width: SAFE.rTop - SAFE.l, opacity: vis, fontFamily: SANS }}>
      <div style={{ display: 'flex', gap: 10 }}>
        {PARTS.map((p, i) => {
          const fill = Math.min(1, Math.max(0, (t - p.s) / (p.e - p.s)));
          return (
            <div key={p.id} style={{ flex: 1, height: 10, borderRadius: 5, background: 'rgba(31,30,28,0.13)', overflow: 'hidden' }}>
              <div style={{ width: `${fill * 100}%`, height: '100%', background: i === idx ? C.blue : C.ink, opacity: i === idx ? 1 : 0.55, borderRadius: 5 }} />
            </div>
          );
        })}
      </div>
      <div style={{ marginTop: 12, fontSize: 26, fontWeight: 650, color: C.sub }}>
        <span style={{ color: C.blue }}>{idx + 1}/{PARTS.length}</span> · {PARTS[idx].name}
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* captions after the snap: grey pill to the right of the head         */
/* ------------------------------------------------------------------ */
const Caption: React.FC<{ f: number }> = ({ f }) => {
  const t = f / FPS;
  if (t < SNAP + 0.3) return null;
  const cur = CAPTIONS.find(([a, b]) => t >= a && t < b);
  if (!cur) return null;
  const p = interpolate(f, [s(cur[0]), s(cur[0]) + 4], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <div style={{ position: 'absolute', left: HEAD.x + HEAD.w + 26, top: HEAD.y + HEAD.h / 2, width: SAFE.r - (HEAD.x + HEAD.w + 26), transform: 'translateY(-50%)', display: 'flex' }}>
      <div style={{ background: 'rgba(48,46,43,0.78)', color: '#fff', fontFamily: SANS, fontWeight: 650, fontSize: 38, lineHeight: 1.2, letterSpacing: -0.2, padding: '12px 22px 14px', borderRadius: 18, opacity: p, transform: `scale(${0.96 + 0.04 * p})`, transformOrigin: 'left center' }}>
        {cur[2]}
      </div>
    </div>
  );
};

/** source is 1280x720: size it to cover the box (OffthreadVideo ignores objectFit), centred */
const cover = (w: number, h: number, fx = 0.5): React.CSSProperties => {
  const k = Math.max(w / 1280, h / 720);
  const vw = 1280 * k;
  const left = Math.min(0, Math.max(w - vw, w / 2 - fx * vw)); // keep the face (at fx of the frame width) in view
  return { position: 'absolute', width: vw, height: 720 * k, left, top: (h - 720 * k) / 2, maxWidth: 'none' };
};
/** in the first take (Meet opening) the face sits left of centre; later takes are centred */
const FACE_X = (t: number) => (t < SNAP + 0.5 ? 0.3 : 0.5);

const HOLD_A = s(HOLD_AT); // source frame where the pause is inserted

/** output frame (after the lead-in) -> source frame: frozen at HOLD_A during the pause, shifted after it */
const toSrc = (o: number) => (o < HOLD_A ? o : o < HOLD_A + HOLD_F ? HOLD_A : o - HOLD_F);

/** the talking head video, split around the pause; during the pause the quiet frames after "diandalkan" play slowly */
const Head: React.FC<{ o: number; style: React.CSSProperties }> = ({ o, style }) => {
  if (o < 0) return <Img src={staticFile('img/first.jpg')} style={style} />;
  if (o < HOLD_A)
    return (
      <Sequence from={LEAD} durationInFrames={HOLD_A} layout="none">
        <OffthreadVideo muted src={staticFile('source.mp4')} style={style} />
      </Sequence>
    );
  if (o < HOLD_A + HOLD_F)
    return (
      <Sequence from={LEAD + HOLD_A} durationInFrames={HOLD_F} layout="none">
        <OffthreadVideo muted src={staticFile('source.mp4')} trimBefore={HOLD_A} playbackRate={0.12} style={style} />
      </Sequence>
    );
  return (
    <Sequence from={LEAD + HOLD_A + HOLD_F} layout="none">
      <OffthreadVideo muted src={staticFile('source.mp4')} trimBefore={HOLD_A} style={style} />
    </Sequence>
  );
};

export const TutorialVideoAI: React.FC = () => {
  const F = useCurrentFrame();
  const o = F - LEAD; // output frames after the quiet lead-in
  const f = toSrc(o); // every scene cue is in source seconds
  const t = f / FPS;
  const b = boxAt(f);
  const after = t >= SNAP;
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      {!after && <Meet f={f} o={o / FPS} />}
      {after && <Scenes f={f} />}
      {after && <Progress f={f} />}
      {/* the talking head */}
      <div style={{ position: 'absolute', left: b.x, top: b.y, width: b.w, height: b.h, borderRadius: b.r, overflow: 'hidden', background: '#2d2f31', boxShadow: after ? soft : 'none' }}>
        <Head o={o} style={cover(b.w, b.h, FACE_X(t))} />
      </div>
      {!after && <TikTokInTile f={f} box={b} />}
      {!after && <MeetTileChrome f={f} o={o / FPS} box={b} />}
      {after && <Caption f={f} />}
      <AbsoluteFill style={{ background: '#fff', opacity: SNAP_FLASH(f, SNAP), pointerEvents: 'none' }} />
      {/* voice: split around the pause, the team's reply inside it */}
      <Sequence from={LEAD} durationInFrames={HOLD_A} layout="none">
        <Audio src={staticFile('voice.wav')} />
      </Sequence>
      <Sequence from={LEAD + HOLD_A + HOLD_F} layout="none">
        <Audio src={staticFile('voice.wav')} trimBefore={HOLD_A} />
      </Sequence>
      <Sequence from={LEAD + s(BYE_AT)} durationInFrames={45} layout="none">
        <Audio src={staticFile('voices/bye.wav')} />
      </Sequence>
      <Sequence from={LEAD} layout="none">
        <Sfx toOut={(fr) => (fr >= HOLD_A ? fr + HOLD_F : fr)} />
      </Sequence>
    </AbsoluteFill>
  );
};
