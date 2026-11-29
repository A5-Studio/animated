import React from 'react';
import {
  AbsoluteFill, Audio, Freeze, interpolate, OffthreadVideo, Sequence, spring, staticFile,
  useCurrentFrame, useVideoConfig, Easing,
} from 'remotion';
import { BODY, C, CARDS, CTA_LEN, FPS, HEAD, HIGHLIGHT, SRC_END, WORDS } from './theme';

const s2f = (s: number) => Math.round(s * FPS);
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

const usePop = (atSec: number, damping = 12) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: f - s2f(atSec), fps, config: { damping, stiffness: 180, mass: 0.6 } });
};

/* ---------- background: talking head, blurred while a card is up ---------- */

const blurAmount = (t: number) => {
  let b = 0;
  for (const w of Object.values(CARDS)) {
    const inn = interpolate(t, [w.from - 0.05, w.from + 0.3], [0, 1], clamp);
    const out = interpolate(t, [w.to - 0.25, w.to], [1, 0], clamp);
    b = Math.max(b, Math.min(inn, out));
  }
  return b;
};

const Head: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const b = blurAmount(t);
  return (
    <AbsoluteFill>
      <OffthreadVideo
        src={staticFile('source.mp4')}
        style={{ width: '100%', height: '100%', objectFit: 'cover', filter: `blur(${b * 28}px)`, transform: `scale(${1 + b * 0.06})` }}
      />
      <AbsoluteFill style={{ background: C.ink, opacity: b * 0.45 }} />
    </AbsoluteFill>
  );
};

/* ---------- captions (Hari Guru style) ---------- */

type Chunk = { from: number; to: number; words: string[] };
const CHUNKS: Chunk[] = (() => {
  const out: Chunk[] = [];
  let cur: Chunk | null = null;
  WORDS.forEach(([a, b, w], i) => {
    const gap = cur ? a - cur.to : 0;
    if (!cur || cur.words.length >= 3 || gap > 0.3) {
      cur = { from: a, to: b, words: [w] };
      out.push(cur);
    } else {
      cur.words.push(w);
      cur.to = b;
    }
    if (i === WORDS.length - 1) cur.to = b;
  });
  // keep each chunk on screen until the next one starts (short gaps only)
  out.forEach((c, i) => {
    const n = out[i + 1];
    if (n && n.from - c.to < 0.5) c.to = n.from;
  });
  return out;
})();

const Captions: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const c = CHUNKS.find((k) => t >= k.from && t < k.to + 0.05);
  if (!c) return null;
  const pop = spring({ frame: f - s2f(c.from), fps: FPS, config: { damping: 14, stiffness: 260, mass: 0.5 } });
  return (
    <AbsoluteFill style={{ alignItems: 'center', top: 330, height: 200, justifyContent: 'center' }}>
      <div
        style={{
          fontFamily: HEAD, fontSize: 74, textTransform: 'uppercase', letterSpacing: -1, textAlign: 'center',
          padding: '0 70px', lineHeight: 1.05, transform: `scale(${0.85 + pop * 0.15})`,
          WebkitTextStroke: '10px #000', paintOrder: 'stroke fill',
          textShadow: '0 6px 0 rgba(0,0,0,.55)',
        }}
      >
        {c.words.map((w, i) => (
          <span key={i} style={{ color: HIGHLIGHT.has(w.toLowerCase()) ? C.yellow : '#fff' }}>
            {w}{i < c.words.length - 1 ? ' ' : ''}
          </span>
        ))}
      </div>
    </AbsoluteFill>
  );
};

/* ---------- card shell (AI murah style) ---------- */

const Card: React.FC<{ from: number; to: number; dark?: boolean; children: React.ReactNode; width?: number }> = ({
  from, to, dark, children, width = 860,
}) => {
  const f = useCurrentFrame();
  const inn = spring({ frame: f - s2f(from), fps: FPS, config: { damping: 13, stiffness: 170, mass: 0.7 } });
  const out = interpolate(f, [s2f(to) - 7, s2f(to)], [0, 1], clamp);
  const t = f / FPS;
  if (t < from - 0.05 || t > to) return null;
  return (
    <AbsoluteFill style={{ alignItems: 'center', top: 560, height: 960, justifyContent: 'center' }}>
      <div
        style={{
          width, background: dark ? C.ink : C.paper, color: dark ? C.paper : C.ink,
          border: `5px solid ${dark ? C.paper : C.ink}`, borderRadius: 34, padding: '46px 50px',
          boxShadow: `14px 14px 0 ${dark ? C.paper : C.ink}`,
          transform: `translateY(${(1 - inn) * 160 + out * 60}px) rotate(${(1 - inn) * -5}deg) scale(${0.8 + inn * 0.2 - out * 0.1})`,
          opacity: Math.min(inn * 1.4, 1) * (1 - out),
        }}
      >
        {children}
      </div>
    </AbsoluteFill>
  );
};

const Kicker: React.FC<{ children: React.ReactNode; color?: string }> = ({ children, color = C.grey }) => (
  <div style={{ fontFamily: BODY, fontWeight: 700, fontSize: 26, letterSpacing: 5, color, textTransform: 'uppercase', marginBottom: 14 }}>
    {children}
  </div>
);
const Title: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ fontFamily: HEAD, fontSize: 60, lineHeight: 1.06, letterSpacing: -1, marginBottom: 34 }}>{children}</div>
);

/* ---------- card 1: switch one activity off ---------- */

const Toggle: React.FC<{ label: string; at: number; offAt?: number }> = ({ label, at, offAt }) => {
  const f = useCurrentFrame();
  const pop = usePop(at, 11);
  const off = offAt ? interpolate(f, [s2f(offAt), s2f(offAt) + 6], [0, 1], { ...clamp, easing: Easing.out(Easing.back(2)) }) : 0;
  return (
    <div
      style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between', border: `4px solid ${C.ink}`,
        borderRadius: 20, padding: '22px 28px', marginBottom: 18, background: off > 0.5 ? '#EDEDED' : '#fff',
        transform: `translateX(${(1 - pop) * -80}px) scale(${0.9 + pop * 0.1})`, opacity: pop,
        boxShadow: `6px 6px 0 ${C.ink}`,
      }}
    >
      <div style={{ fontFamily: BODY, fontWeight: 700, fontSize: 40, color: off > 0.5 ? C.grey : C.ink, textDecoration: off > 0.5 ? 'line-through' : 'none' }}>
        {label}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <div style={{ fontFamily: HEAD, fontSize: 28, width: 70, textAlign: 'right', color: off > 0.5 ? C.grey : C.ink }}>{off > 0.5 ? 'OFF' : 'ON'}</div>
        <div style={{ width: 110, height: 60, borderRadius: 30, background: off > 0.5 ? '#C9C9C9' : C.ink, position: 'relative', border: `4px solid ${C.ink}` }}>
          <div style={{ position: 'absolute', top: 5, left: 6 + (1 - off) * 48, width: 42, height: 42, borderRadius: 21, background: off > 0.5 ? '#fff' : C.yellow }} />
        </div>
      </div>
    </div>
  );
};

const OffCard: React.FC = () => {
  const f = useCurrentFrame();
  const stamp = usePop(6.75, 9);
  const w = CARDS.off;
  return (
    <Card from={w.from} to={w.to}>
      <Kicker>Cara "bodoh" ukur marketing</Kicker>
      <Title>Matikan satu aktivitas. Sepenuhnya.</Title>
      <div style={{ position: 'relative' }}>
        <Toggle label="Iklan Instagram" at={2.6} offAt={5.55} />
        <Toggle label="Promo TikTok" at={3.0} />
        <Toggle label="Endorse" at={3.4} />
        {f >= s2f(6.75) && (
          <div
            style={{
              position: 'absolute', top: -10, right: -40, fontFamily: HEAD, fontSize: 64, color: C.ink, background: C.yellow,
              border: `6px solid ${C.ink}`, padding: '6px 26px', borderRadius: 10,
              transform: `rotate(-10deg) scale(${2 - stamp})`, opacity: Math.min(stamp * 2, 1),
            }}
          >
            100% OFF
          </div>
        )}
      </div>
    </Card>
  );
};

/* ---------- little line chart ---------- */

const Chart: React.FC<{
  pts: number[]; offAt: number; drawFrom: number; drawLen: number; h?: number; w?: number; dark?: boolean; offIndex?: number;
}> = ({ pts, drawFrom, drawLen, h = 300, w = 740, dark, offIndex = 5 }) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [s2f(drawFrom), s2f(drawFrom + drawLen)], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const ink = dark ? C.paper : C.ink;
  const step = w / (pts.length - 1);
  const xy = pts.map((v, i) => [i * step, h - 20 - v * (h - 40)] as const);
  const d = xy.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
  const len = 3000;
  const ox = offIndex * step;
  const head = Math.min(Math.floor(p * (pts.length - 1)), pts.length - 2);
  const r = p * (pts.length - 1) - head;
  const hx = xy[head][0] + (xy[head + 1][0] - xy[head][0]) * r;
  const hy = xy[head][1] + (xy[head + 1][1] - xy[head][1]) * r;
  return (
    <svg width={w + 20} height={h + 10} style={{ overflow: 'visible' }}>
      {[0.25, 0.5, 0.75].map((g) => (
        <line key={g} x1={0} x2={w} y1={h * g} y2={h * g} stroke={dark ? '#333' : '#E2E2E2'} strokeWidth={2} />
      ))}
      <line x1={ox} x2={ox} y1={0} y2={h} stroke={ink} strokeWidth={4} strokeDasharray="12 10" opacity={p > offIndex / (pts.length - 1) ? 1 : 0.25} />
      <text x={ox + 12} y={30} fontFamily={HEAD} fontSize={26} fill={ink}>OFF</text>
      <path d={d} fill="none" stroke={ink} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={len} strokeDashoffset={len * (1 - p)} />
      {p > 0.01 && <circle cx={hx} cy={hy} r={14} fill={C.yellow} stroke={ink} strokeWidth={5} />}
      <line x1={0} x2={w} y1={h} y2={h} stroke={ink} strokeWidth={5} />
    </svg>
  );
};

/* ---------- card 2: watch the main metric ---------- */

const Chip: React.FC<{ label: string; at: number; on?: boolean }> = ({ label, at, on }) => {
  const pop = usePop(at, 10);
  return (
    <div
      style={{
        fontFamily: BODY, fontWeight: 700, fontSize: 34, padding: '10px 26px', borderRadius: 40, border: `4px solid ${C.ink}`,
        background: on ? C.yellow : '#fff', transform: `scale(${pop})`, display: 'inline-block', marginRight: 16,
      }}
    >
      {label}
    </div>
  );
};

const WatchCard: React.FC = () => {
  const w = CARDS.watch;
  return (
    <Card from={w.from} to={w.to}>
      <Kicker>Lalu pantau</Kicker>
      <Title>Metrik utama</Title>
      <Chart pts={[0.55, 0.62, 0.58, 0.66, 0.63, 0.64, 0.6, 0.62, 0.61]} offAt={0} drawFrom={8.3} drawLen={2.9} />
      <div style={{ marginTop: 30 }}>
        <Chip label="Penjualan" at={10.3} on />
        <Chip label="Leads" at={10.98} />
        <Chip label="Traffic" at={11.15} />
      </div>
    </Card>
  );
};

/* ---------- card 3: the verdict ---------- */

const Verdict: React.FC<{ at: number; title: string; sub: string; pts: number[]; stampAt: number; stamp: string; dark?: boolean }> = ({
  at, title, sub, pts, stampAt, stamp, dark,
}) => {
  const f = useCurrentFrame();
  const pop = usePop(at, 12);
  const st = usePop(stampAt, 9);
  return (
    <div
      style={{
        position: 'relative', border: `4px solid ${dark ? C.paper : C.ink}`, borderRadius: 22, padding: '26px 28px 20px',
        marginBottom: 26, background: dark ? C.ink : '#fff', color: dark ? C.paper : C.ink,
        transform: `translateY(${(1 - pop) * 90}px) scale(${0.85 + pop * 0.15})`, opacity: pop,
        boxShadow: `8px 8px 0 ${C.ink}`,
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
        <div style={{ fontFamily: HEAD, fontSize: 44 }}>{title}</div>
        <div style={{ fontFamily: BODY, fontSize: 30, fontWeight: 500, color: C.grey }}>{sub}</div>
      </div>
      <div style={{ marginTop: 12 }}>
        <Chart pts={pts} offAt={0} drawFrom={at + 0.15} drawLen={1.0} h={150} w={700} dark={dark} offIndex={4} />
      </div>
      {f >= s2f(stampAt) && (
        <div
          style={{
            position: 'absolute', right: 20, bottom: 30, fontFamily: HEAD, fontSize: 46, background: C.yellow, color: C.ink,
            border: `5px solid ${C.ink}`, padding: '4px 20px', borderRadius: 10,
            transform: `rotate(-7deg) scale(${2 - st})`, opacity: Math.min(st * 2, 1),
          }}
        >
          {stamp}
        </div>
      )}
    </div>
  );
};

const VerdictCard: React.FC = () => {
  const w = CARDS.verdict;
  return (
    <Card from={w.from} to={w.to} width={880}>
      <Kicker>Hasilnya?</Kicker>
      <Verdict at={11.75} title="Turun ↓" sub="ada pengaruh" pts={[0.7, 0.74, 0.7, 0.73, 0.72, 0.5, 0.32, 0.25, 0.22]} stampAt={14.5} stamp="LANJUTKAN" />
      <Verdict at={14.95} title="Datar →" sub="nggak ngaruh" pts={[0.6, 0.63, 0.59, 0.62, 0.6, 0.61, 0.6, 0.62, 0.61]} stampAt={16.45} stamp="AKHIRI" dark />
    </Card>
  );
};

/* ---------- end: ask for plus / minus in the comments ---------- */

const Column: React.FC<{ sign: string; label: string; at: number; dark?: boolean }> = ({ sign, label, at, dark }) => {
  const f = useCurrentFrame();
  const pop = usePop(at, 11);
  const ink = dark ? C.paper : C.ink;
  return (
    <div
      style={{
        flex: 1, border: `5px solid ${C.ink}`, borderRadius: 26, padding: '28px 24px', background: dark ? C.ink : '#fff', color: ink,
        transform: `translateY(${(1 - pop) * 120}px) rotate(${(dark ? 3 : -3) * pop}deg)`, opacity: pop, boxShadow: `10px 10px 0 ${C.ink}`,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <div
          style={{
            width: 84, height: 84, borderRadius: 42, background: C.yellow, color: C.ink, fontFamily: HEAD, fontSize: 70, lineHeight: '78px',
            textAlign: 'center', border: `4px solid ${C.ink}`, transform: `scale(${1 + 0.06 * Math.sin((f - s2f(at)) / 6)})`,
          }}
        >
          {sign}
        </div>
        <div style={{ fontFamily: HEAD, fontSize: 46 }}>{label}</div>
      </div>
      {[0, 1, 2].map((i) => {
        const g = interpolate(f, [s2f(at) + 10 + i * 8, s2f(at) + 26 + i * 8], [0, 1], clamp);
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 26 }}>
            <div style={{ fontFamily: HEAD, fontSize: 30, color: C.grey }}>{i + 1}.</div>
            <div style={{ height: 14, borderRadius: 7, background: dark ? '#3A3A3A' : '#E3E3E3', width: `${g * (85 - i * 18)}%` }} />
          </div>
        );
      })}
      <div style={{ fontFamily: HEAD, fontSize: 64, color: dark ? '#555' : '#D0D0D0', textAlign: 'center', marginTop: 14 }}>?</div>
    </div>
  );
};

const Outro: React.FC = () => {
  const f = useCurrentFrame(); // local to the outro sequence
  const t0 = SRC_END;
  const abs = (s: number) => s - t0;
  const blur = interpolate(f, [0, 10], [0, 1], clamp);
  const title = spring({ frame: f, fps: FPS, config: { damping: 12, stiffness: 170, mass: 0.6 } });
  const cta = spring({ frame: f - 34, fps: FPS, config: { damping: 9, stiffness: 160, mass: 0.6 } });
  const bounce = Math.abs(Math.sin(f / 7)) * 14;
  const prog = interpolate(f, [0, s2f(CTA_LEN)], [0, 1], clamp);
  void abs;
  return (
    <AbsoluteFill>
      <Freeze frame={s2f(SRC_END) - 3}>
        <OffthreadVideo
          muted
          src={staticFile('source.mp4')}
          style={{ width: '100%', height: '100%', objectFit: 'cover', filter: `blur(${blur * 30}px)`, transform: `scale(${1 + blur * 0.06})` }}
        />
      </Freeze>
      <AbsoluteFill style={{ background: C.ink, opacity: blur * 0.55 }} />
      <AbsoluteFill style={{ alignItems: 'center', top: 300 }}>
        <div
          style={{
            fontFamily: HEAD, fontSize: 86, color: '#fff', textAlign: 'center', lineHeight: 1.02, textTransform: 'uppercase', padding: '0 70px',
            transform: `scale(${0.7 + title * 0.3})`, opacity: title, WebkitTextStroke: '10px #000', paintOrder: 'stroke fill',
          }}
        >
          Cara ini <span style={{ color: C.yellow }}>plus</span> &amp; <span style={{ color: C.yellow }}>minus</span>-nya apa?
        </div>
        <div style={{ display: 'flex', gap: 34, width: 900, marginTop: 60 }}>
          <Column sign="+" label="PLUS" at={SRC_END + 0.45} />
          <Column sign="−" label="MINUS" at={SRC_END + 0.75} dark />
        </div>
        <div
          style={{
            marginTop: 64, display: 'flex', alignItems: 'center', gap: 22, background: C.yellow, border: `6px solid ${C.ink}`, borderRadius: 60,
            padding: '20px 44px', boxShadow: `10px 10px 0 ${C.ink}`, transform: `scale(${cta}) translateY(${-bounce * cta}px)`,
          }}
        >
          <svg width={60} height={56} viewBox="0 0 60 56">
            <path d="M6 4h48a4 4 0 0 1 4 4v28a4 4 0 0 1-4 4H26l-12 12v-12H6a4 4 0 0 1-4-4V8a4 4 0 0 1 4-4z" fill={C.ink} />
            {[0, 1, 2].map((i) => (
              <circle key={i} cx={18 + i * 12} cy={22} r={4.5} fill={C.yellow} opacity={0.35 + 0.65 * Math.max(0, Math.sin(f / 4 - i * 0.9))} />
            ))}
          </svg>
          <div style={{ fontFamily: HEAD, fontSize: 52, color: C.ink }}>TULIS DI KOMEN</div>
        </div>
      </AbsoluteFill>
      <div style={{ position: 'absolute', left: 90, right: 90, bottom: 330, height: 12, borderRadius: 6, background: 'rgba(255,255,255,.25)' }}>
        <div style={{ width: `${prog * 100}%`, height: '100%', borderRadius: 6, background: C.yellow }} />
      </div>
    </AbsoluteFill>
  );
};

/* ---------- hook sticker ---------- */

const HookSticker: React.FC = () => {
  const f = useCurrentFrame();
  const pop = usePop(1.45, 8);
  if (f < s2f(1.45) || f > s2f(2.15)) return null;
  const out = interpolate(f, [s2f(2.0), s2f(2.15)], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ alignItems: 'center', top: 560 }}>
      <div
        style={{
          fontFamily: HEAD, fontSize: 70, background: C.yellow, color: C.ink, border: `6px solid ${C.ink}`, borderRadius: 14,
          padding: '6px 30px', transform: `rotate(-8deg) scale(${pop * (1 - out)})`, boxShadow: `8px 8px 0 ${C.ink}`,
        }}
      >
        BODOH?
      </div>
    </AbsoluteFill>
  );
};

/* ---------- sound effects ---------- */

const SFX: [number, string, number][] = [
  [1.42, 'pop', 0.4],
  [2.05, 'whoosh', 0.3], [2.6, 'tick', 0.3], [3.0, 'tick', 0.3], [3.4, 'tick', 0.3], [5.55, 'thud', 0.45], [6.75, 'thud', 0.4],
  [7.8, 'whoosh', 0.3], [10.3, 'pop', 0.3], [10.98, 'pop', 0.25], [11.15, 'pop', 0.25],
  [11.55, 'whoosh', 0.3], [14.5, 'ding', 0.3], [14.95, 'pop', 0.3], [16.45, 'thud', 0.4],
  [SRC_END, 'whoosh', 0.35], [SRC_END + 0.45, 'pop', 0.35], [SRC_END + 0.75, 'pop', 0.35], [SRC_END + 1.13, 'ding', 0.35],
];

export const FaqihpediaMarketing: React.FC = () => (
  <AbsoluteFill style={{ background: C.ink }}>
    <Sequence durationInFrames={s2f(SRC_END)}>
      <Head />
      <HookSticker />
      <OffCard />
      <WatchCard />
      <VerdictCard />
      <Captions />
    </Sequence>
    <Sequence from={s2f(SRC_END)}>
      <Outro />
    </Sequence>
    {SFX.map(([t, name, v], i) => (
      <Sequence key={i} from={s2f(t)} durationInFrames={s2f(1.5)}>
        <Audio src={staticFile(`sfx/${name}.wav`)} volume={v} />
      </Sequence>
    ))}
  </AbsoluteFill>
);
