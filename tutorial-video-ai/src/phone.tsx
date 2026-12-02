import React from 'react';
import { Img, OffthreadVideo, Sequence, interpolate, staticFile } from 'remotion';
import { C, FPS, seqFrom, SANS, s } from './theme';
import { O, lin } from './ui';

/* ------------------------------------------------------------------ */
/* phone frame                                                         */
/* ------------------------------------------------------------------ */
export const Phone: React.FC<{ x: number; y: number; w: number; h: number; children: React.ReactNode; style?: React.CSSProperties }> = ({
  x, y, w, h, children, style,
}) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 58, background: '#1b1b1d', padding: 11, boxShadow: '0 4px 10px rgba(31,30,28,0.10), 0 30px 70px rgba(31,30,28,0.22)', ...style }}>
    <div style={{ position: 'relative', width: '100%', height: '100%', borderRadius: 48, overflow: 'hidden', background: '#fff' }}>
      {children}
      <div style={{ position: 'absolute', left: '50%', top: 12, width: 104, height: 30, marginLeft: -52, borderRadius: 20, background: '#0b0b0c' }} />
    </div>
  </div>
);

/** screenshot / screen recording filling the phone screen */
export const Screen: React.FC<{ src: string; style?: React.CSSProperties }> = ({ src, style }) => (
  <Img src={staticFile(src)} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top', display: 'block', ...style }} />
);

/* ------------------------------------------------------------------ */
/* chat in the Claude app (Cloud Session)                              */
/* ------------------------------------------------------------------ */
export type Msg =
  | { kind: 'me'; text: string; t0: number; t1: number } // typed in the input from t0 to t1, sent right after
  | { kind: 'ai'; text: string; t: number; lines?: [string, number][] }
  | { kind: 'think'; t: number; t1: number; steps?: string[] }
  | { kind: 'mp4'; t: number; name: string; meta: string; text?: string; tap?: number; ready?: number }
  | { kind: 'img'; t: number; name: string; text?: string };

const SEND = 0.18; // seconds between the last typed letter and the bubble
const FONT = 21;

const Bubble: React.FC<{ f: number; t: number; children: React.ReactNode; me?: boolean }> = ({ f, t, children, me }) => {
  const p = O(f, t, t + 0.3);
  return (
    <div style={{ alignSelf: me ? 'flex-end' : 'stretch', maxWidth: me ? '84%' : '100%', opacity: p, transform: `translateY(${(1 - p) * 16}px)`, flex: 'none' }}>
      {children}
    </div>
  );
};

const ClaudeDot: React.FC<{ size?: number }> = ({ size = 26 }) => (
  <Img src={staticFile('logos/claude.png')} style={{ width: size, height: size, borderRadius: size / 2, flex: 'none' }} />
);

const PlayIcon: React.FC = () => (
  <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center' }}>
    <div style={{ width: 34, height: 34, borderRadius: 17, background: 'rgba(0,0,0,0.55)', display: 'grid', placeItems: 'center' }}>
      <div style={{ width: 0, height: 0, borderLeft: '12px solid #fff', borderTop: '8px solid transparent', borderBottom: '8px solid transparent', marginLeft: 3 }} />
    </div>
  </div>
);

export const Chat: React.FC<{ f: number; msgs: Msg[]; title?: string; tapAt?: number }> = ({ f, msgs, title = 'Cloud Session', tapAt }) => {
  const t = f / FPS;
  const typing = msgs.find((m) => m.kind === 'me' && t >= m.t0 && t < m.t1 + SEND) as Extract<Msg, { kind: 'me' }> | undefined;
  const typed = typing ? typing.text.slice(0, Math.round(typing.text.length * lin(f, s(typing.t0), s(typing.t1)))) : '';
  const caret = Math.floor(t * 2.4) % 2 === 0;
  const shown = msgs.filter((m) => (m.kind === 'me' ? t >= m.t1 + SEND : m.kind === 'think' ? t >= m.t && t < m.t1 : t >= m.t));
  return (
    <div style={{ position: 'absolute', inset: 0, background: '#FAF9F5', fontFamily: SANS, color: '#1F1E1C' }}>
      {/* header */}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 54, height: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, fontWeight: 650 }}>
        <span style={{ position: 'absolute', left: 22, fontSize: 28, color: '#6F6B63' }}>‹</span>
        {title}
      </div>
      {/* messages, newest at the bottom */}
      <div style={{ position: 'absolute', left: 18, right: 18, top: 112, bottom: 124, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', gap: 14, overflow: 'hidden', fontSize: FONT, lineHeight: 1.32 }}>
        {shown.map((m, i) => {
          if (m.kind === 'me')
            return (
              <Bubble key={i} f={f} t={m.t1 + SEND} me>
                <div style={{ background: '#ECE8DF', borderRadius: 20, padding: '12px 16px', whiteSpace: 'pre-wrap' }}>{m.text}</div>
              </Bubble>
            );
          if (m.kind === 'think') {
            const k = Math.floor((t - m.t) / 0.7) % (m.steps?.length || 1);
            const sh = (t * 1.6) % 1;
            return (
              <Bubble key={i} f={f} t={m.t}>
                <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                  <ClaudeDot />
                  <span style={{ fontStyle: 'italic', fontWeight: 500, backgroundImage: `linear-gradient(90deg, #A9A49A ${sh * 100 - 30}%, #1F1E1C ${sh * 100}%, #A9A49A ${sh * 100 + 30}%)`, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent' }}>
                    {m.steps ? m.steps[k] : 'Thinking…'}
                  </span>
                </div>
              </Bubble>
            );
          }
          if (m.kind === 'ai')
            return (
              <Bubble key={i} f={f} t={m.t}>
                <div style={{ display: 'flex', gap: 10 }}>
                  <ClaudeDot />
                  <div>
                    <div>{m.text}</div>
                    {m.lines?.map(([l, lt], j) => (
                      <div key={j} style={{ opacity: O(f, lt, lt + 0.2), display: 'flex', gap: 8, alignItems: 'center', marginTop: 6 }}>
                        <span style={{ width: 22, height: 22, borderRadius: 11, background: C.green, color: '#fff', fontSize: 14, fontWeight: 800, display: 'grid', placeItems: 'center' }}>✓</span>
                        {l}
                      </div>
                    ))}
                  </div>
                </div>
              </Bubble>
            );
          if (m.kind === 'mp4') {
            const tapK = m.tap ? O(f, m.tap - 0.25, m.tap) * (1 - O(f, m.tap, m.tap + 0.35)) : 0;
            const ready = m.ready !== undefined ? O(f, m.ready, m.ready + 0.3) : 0;
            return (
              <Bubble key={i} f={f} t={m.t}>
                <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                  <ClaudeDot />
                  <div style={{ minWidth: 0, maxWidth: '86%' }}>
                    {m.text && <div style={{ marginBottom: 8 }}>{m.text}</div>}
                    <div style={{ background: '#fff', border: '2px solid #E7E2D8', borderRadius: 18, padding: 10, display: 'flex', gap: 12, alignItems: 'center', transform: `scale(${1 - 0.04 * tapK})`, transformOrigin: 'left center', boxShadow: `0 0 0 ${6 * tapK}px rgba(26,115,232,0.25)` }}>
                      <div style={{ position: 'relative', width: 74, height: 74, borderRadius: 12, overflow: 'hidden', flex: 'none', background: '#202124' }}>
                        <Img src={staticFile('img/weekly.jpg')} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        <PlayIcon />
                      </div>
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontWeight: 650, fontSize: 18, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{m.name}</div>
                        <div style={{ color: '#6F6B63', fontSize: 16 }}>{m.meta}</div>
                        {m.ready !== undefined && (
                          <div style={{ marginTop: 4, display: 'inline-block', opacity: ready, transform: `scale(${0.8 + 0.2 * ready})`, background: C.greenSoft, color: C.green, fontWeight: 700, fontSize: 16, padding: '3px 10px', borderRadius: 10 }}>✓ Siap upload</div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </Bubble>
            );
          }
          const tk = tapAt !== undefined ? 1 - Math.min(1, Math.abs(t - tapAt) / 0.25) : 0;
          return (
            <Bubble key={i} f={f} t={m.t}>
              <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                <ClaudeDot />
                <div>
                  {m.text && <div style={{ marginBottom: 8 }}>{m.text}</div>}
                  <div style={{ width: 150, background: '#fff', border: '2px solid #E7E2D8', borderRadius: 16, padding: 6, transform: `scale(${1 - 0.05 * tk})`, transformOrigin: 'left center', boxShadow: `0 0 0 ${6 * tk}px rgba(26,115,232,0.25)` }}>
                    <div style={{ position: 'relative', height: 236, borderRadius: 11, overflow: 'hidden', background: C.bg }}>
                      <Img src={staticFile('img/thumbnail.jpg')} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    </div>
                    <div style={{ fontWeight: 650, fontSize: 15, marginTop: 5 }}>{m.name}</div>
                  </div>
                </div>
              </div>
            </Bubble>
          );
        })}
      </div>
      {/* input */}
      <div style={{ position: 'absolute', left: 16, right: 16, bottom: 30, minHeight: 76, maxHeight: 360, background: '#fff', border: '2px solid #DCD8CF', borderRadius: 26, padding: '14px 70px 14px 18px', fontSize: FONT, lineHeight: 1.32, color: typed ? '#1F1E1C' : '#A9A49A', whiteSpace: 'pre-wrap', overflow: 'hidden', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end' }}>
        <div>
          {typed || 'Ketik pesan…'}
          {typing && <span style={{ color: C.orange, opacity: caret ? 1 : 0 }}>|</span>}
        </div>
        <div style={{ position: 'absolute', right: 12, bottom: 12, width: 48, height: 48, borderRadius: 24, background: typed ? C.orange : '#E7E2D8', display: 'grid', placeItems: 'center', color: '#fff', fontSize: 26, fontWeight: 800 }}>↑</div>
      </div>
    </div>
  );
};

/** full-screen player inside the phone, playing a few seconds of the finished video */
export const Player: React.FC<{ f: number; a: number; b: number; src?: string; title?: string }> = ({ f, a, b, src = 'img/weekly.mp4', title }) => {
  const k = O(f, a, a + 0.25) * (1 - O(f, b - 0.25, b));
  if (k <= 0) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, background: '#000', opacity: k, transform: `scale(${0.92 + 0.08 * k})` }}>
      <Sequence from={seqFrom(a)} durationInFrames={s(b - a) + 2} layout="none">
        <OffthreadVideo muted src={staticFile(src)} style={{ position: 'absolute', left: 0, top: '50%', width: '100%', transform: 'translateY(-50%)' }} />
      </Sequence>
      {title && <div style={{ position: 'absolute', left: 0, right: 0, top: 58, textAlign: 'center', color: '#fff', fontFamily: SANS, fontWeight: 650, fontSize: 20, textShadow: '0 1px 6px rgba(0,0,0,0.6)' }}>{title}</div>}
      <div style={{ position: 'absolute', left: 20, right: 20, bottom: 40, height: 5, borderRadius: 3, background: 'rgba(255,255,255,0.3)' }}>
        <div style={{ width: `${interpolate(f, [s(a), s(b)], [5, 40], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })}%`, height: '100%', borderRadius: 3, background: '#fff' }} />
      </div>
    </div>
  );
};

/** screen recording of the Claude app, holding its last frame afterwards */
export const Recording: React.FC<{ f: number; from: number }> = ({ f, from }) => {
  const dur = 6.6;
  const t = f / FPS;
  return t < from + dur ? (
    <Sequence from={seqFrom(from)} durationInFrames={s(dur)} layout="none">
      <OffthreadVideo muted src={staticFile('img/claude-code.mp4')} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top' }} />
    </Sequence>
  ) : (
    <Screen src="img/claude-code-last.jpg" />
  );
};
