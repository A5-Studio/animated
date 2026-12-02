import React from 'react';
import { AbsoluteFill, Audio, Easing, Img, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { CAPTIONS } from './captions';
import { Meet, MeetTileChrome, SNAP_FLASH, TikTokInTile, USER_BIG, USER_BOX } from './meet';
import { Scenes } from './scenes';
import { Sfx } from './sfx';
import { BYE_AT, BYE_LEN, C, FPS, GROW, HEAD, HOLDS, LEAD, PARTS, SAFE, SANS, SNAP, TOTAL_S, holdT, s, soft, toOut, toSrc } from './theme';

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

/*
 * The opening take (IMG_5390) is landscape, every other take is portrait:
 * public/intro.mp4 (1280x720) holds the first INTRO_END s of the timeline, public/source.mp4 (720x1280) all of it.
 */
const INTRO_END = 10.467;
type Clip = { src: string; w: number; h: number; face: [number, number]; zoom?: number; top?: number };
const INTRO: Clip = { src: 'intro.mp4', w: 1280, h: 720, face: [0.3, 0.5] };
// portrait takes: crop starts just above the head (28% down the frame), zoomed so the face fills the square
const MAIN: Clip = { src: 'source.mp4', w: 720, h: 1280, face: [0.5, 0.45], zoom: 1.2, top: 0.28 };
const clipAt = (t: number) => (t < INTRO_END ? INTRO : MAIN);

/** size the clip to cover the box (OffthreadVideo ignores objectFit), keeping the face in view */
const cover = (w: number, h: number, c: Clip): React.CSSProperties => {
  const k = Math.max(w / c.w, h / c.h) * (c.zoom ?? 1);
  const vw = c.w * k;
  const vh = c.h * k;
  const left = Math.min(0, Math.max(w - vw, w / 2 - c.face[0] * vw));
  const top = Math.min(0, Math.max(h - vh, c.top !== undefined ? -c.top * vh : h / 2 - c.face[1] * vh));
  return { position: 'absolute', width: vw, height: vh, left, top, maxWidth: 'none' };
};

/*
 * The output is the source with pauses (HOLDS) inserted: a list of pieces, each either a normal stretch of the source
 * or a pause that plays the frames after its point slowly. Video and voice are both laid out from this list.
 */
type Piece = { out: number; len: number; src: number; rate: number }; // frames: output start, length, source start
const PIECES: Piece[] = (() => {
  const out: Piece[] = [];
  let o = 0;
  let srcAt = 0;
  for (const h of HOLDS) {
    const at = s(h.at);
    out.push({ out: o, len: at - srcAt, src: srcAt, rate: 1 });
    o += at - srcAt;
    out.push({ out: o, len: h.f, src: at, rate: h.rate });
    o += h.f;
    srcAt = at;
  }
  out.push({ out: o, len: s(TOTAL_S) - srcAt + 2, src: srcAt, rate: 1 });
  return out;
})();

/** the talking head video, piece by piece; in a pause the quiet frames after its point play slowly */
const Head: React.FC<{ o: number; t: number; box: { w: number; h: number } }> = ({ o, t, box }) => {
  const c = clipAt(t);
  const style = cover(box.w, box.h, c);
  if (o < 0) return <Img src={staticFile('img/first.jpg')} style={style} />;
  const p = PIECES.find((x) => o >= x.out && o < x.out + x.len) ?? PIECES[PIECES.length - 1];
  return (
    <Sequence from={LEAD + p.out} durationInFrames={p.len} layout="none">
      <OffthreadVideo key={c.src + p.out} muted src={staticFile(c.src)} trimBefore={p.src} playbackRate={p.rate} style={style} />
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
  // reading pause after the extra tools: the head steps aside so the list can grow
  const rt = holdT('read', o);
  const READ_LEN = HOLDS.find((h) => h.id === 'read')!.f / FPS;
  const away = rt < 0 ? 0 : Math.min(1, rt / 0.35) * Math.min(1, (READ_LEN - rt) / 0.35);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      {!after && <Meet f={f} o={o / FPS} />}
      {after && <Scenes f={f} o={o} />}
      {after && <Progress f={f} />}
      {/* the talking head */}
      <div style={{ position: 'absolute', left: b.x, top: b.y, width: b.w, height: b.h, borderRadius: b.r, overflow: 'hidden', background: '#2d2f31', boxShadow: after ? soft : 'none', opacity: 1 - away, transform: `translateY(${away * 80}px) scale(${1 - 0.1 * away})` }}>
        {/* a touch brighter and softer so the face sits better on the cream background */}
        <div style={{ position: 'absolute', inset: 0, filter: after ? 'brightness(1.16) contrast(0.92) saturate(1.04)' : 'brightness(1.08)' }}>
          <Head o={o} t={t} box={b} />
        </div>
      </div>
      {!after && <TikTokInTile f={f} box={b} />}
      {!after && <MeetTileChrome f={f} o={o / FPS} box={b} />}
      {after && away < 1 && <div style={{ position: 'absolute', inset: 0, opacity: 1 - away }}><Caption f={f} /></div>}
      <AbsoluteFill style={{ background: '#fff', opacity: SNAP_FLASH(f, SNAP), pointerEvents: 'none' }} />
      {/* voice: the normal pieces only (silence in the pauses); the team's reply inside the first pause */}
      {PIECES.filter((p) => p.rate === 1).map((p) => (
        <Sequence key={p.out} from={LEAD + p.out} durationInFrames={p.len} layout="none">
          <Audio src={staticFile('voice.wav')} trimBefore={p.src} />
        </Sequence>
      ))}
      <Sequence from={LEAD + s(BYE_AT)} durationInFrames={s(BYE_LEN) + 6} layout="none">
        <Audio src={staticFile('voices/bye.wav')} />
      </Sequence>
      <Sequence from={LEAD} layout="none">
        <Sfx toOut={toOut} />
      </Sequence>
    </AbsoluteFill>
  );
};
