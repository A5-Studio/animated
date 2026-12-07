import React from 'react';
import { interpolate } from 'remotion';
import { At, Card, Headline, Person, Tag, ease, lin, pop } from './components';
import { C, CX, FONT, s } from './theme';

/*
 * Animations that play in front of the blurred footage. Times are seconds on
 * the cut (public/source.mp4). Everything is drawn inside the safe zone:
 * x 80-940, y 250-1260 (the captions sit below, around y 1400).
 */
type F = { f: number };

const TITLE_Y = 330;

/** pop in at t (seconds) */
const P = (f: number, t: number, k = 200) => pop(f, s(t), k);

/* ---------------- A: lebih mirip yang mana? (4.3 - 9.9) ---------------- */
const Option: React.FC<{ f: number; t: number; letter: string; title: string; sub: string; active: number; icon: React.ReactNode; y: number }> = ({
  f, t, letter, title, sub, active, icon, y,
}) => {
  const p = P(f, t);
  return (
    <At x={CX} y={y} s={(0.6 + 0.4 * p) * (1 + 0.04 * active)} o={Math.min(1, p * 1.6) * (0.45 + 0.55 * active)}>
      <Card w={820} h={250} bg={active > 0.5 ? C.yellow : C.white} style={{ display: 'flex', alignItems: 'center', gap: 26 }}>
        <div style={{ width: 96, height: 96, borderRadius: 48, background: C.ink, color: C.yellow, fontWeight: 900, fontSize: 60, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          {letter}
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 900, fontSize: 46, lineHeight: 1.05, textTransform: 'uppercase' }}>{title}</div>
          <div style={{ fontWeight: 600, fontSize: 30, marginTop: 8, opacity: 0.75 }}>{sub}</div>
        </div>
        <div style={{ flexShrink: 0 }}>{icon}</div>
      </Card>
    </At>
  );
};

const BossIcon: React.FC = () => (
  <div style={{ display: 'flex', alignItems: 'flex-end', gap: 4 }}>
    <Person size={70} color={C.red} />
    <svg width="40" height="40" viewBox="0 0 40 40"><path d="M4 20 H30 M20 10 L32 20 L20 30" stroke={C.ink} strokeWidth="6" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
    <Person size={56} color={C.white} />
  </div>
);

const ToolIcon: React.FC = () => (
  <svg width="120" height="110" viewBox="0 0 120 110">
    <rect x="8" y="14" width="104" height="70" rx="10" fill={C.blue} stroke={C.ink} strokeWidth="6" />
    <polygon points="50,34 50,64 76,49" fill={C.white} stroke={C.ink} strokeWidth="5" strokeLinejoin="round" />
    <rect x="40" y="88" width="40" height="12" rx="4" fill={C.ink} />
  </svg>
);

const SceneA: React.FC<F> = ({ f }) => {
  const toB = ease(f, s(7.2), s(7.5));
  return (
    <>
      <At x={CX} y={TITLE_Y} s={P(f, 4.3)}>
        <Headline size={78}>Lebih mirip</Headline>
      </At>
      <At x={CX} y={TITLE_Y + 92} s={P(f, 4.4)}>
        <Headline size={78} color={C.yellow}>yang mana?</Headline>
      </At>
      <Option f={f} t={4.75} y={690} letter="A" title="Nyuruh orang lain" sub="buat ngeditin video" active={1 - toB} icon={<BossIcon />} />
      <Option f={f} t={7.28} y={990} letter="B" title="Pakai tool baru" sub="buat ngedit video" active={f < s(7.28) ? 0 : toB} icon={<ToolIcon />} />
    </>
  );
};

/* ---------------- B1: AI = tool baru, sejajar Premiere / CapCut / AE (9.9 - 14.25) ---------------- */
const Tile: React.FC<{ f: number; t: number; x: number; y: number; label: string; mark: string; bg: string; fg: string; w?: number }> = ({
  f, t, x, y, label, mark, bg, fg, w = 250,
}) => {
  const p = P(f, t, 230);
  return (
    <At x={x} y={y} s={p} r={(1 - p) * -10}>
      <div style={{ width: w, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
        <div style={{ width: 170, height: 170, borderRadius: 34, background: bg, border: `6px solid ${C.ink}`, boxShadow: `0 10px 0 ${C.ink}`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: fg, fontFamily: FONT, fontWeight: 900, fontSize: 76, letterSpacing: -2 }}>
          {mark}
        </div>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 32, color: C.white, textTransform: 'uppercase', textAlign: 'center', WebkitTextStroke: `7px ${C.ink}`, paintOrder: 'stroke fill', lineHeight: 1.05 }}>{label}</div>
      </div>
    </At>
  );
};

const SceneB1: React.FC<F> = ({ f }) => {
  const stamp = P(f, 13.9, 260);
  return (
    <>
      <At x={CX} y={TITLE_Y} s={P(f, 9.93)}>
        <Headline size={76}>Sejajar sama</Headline>
      </At>
      <At x={CX} y={TITLE_Y + 88} s={P(f, 10.1)}>
        <Headline size={76} color={C.yellow}>tool editing lain</Headline>
      </At>
      <Tile f={f} t={10.2} x={CX} y={640} label="Pakai AI" mark="AI" bg={C.yellow} fg={C.ink} />
      <At x={CX} y={830} s={P(f, 10.9)}>
        <Headline size={90}>=</Headline>
      </At>
      <Tile f={f} t={11.43} x={CX - 280} y={1030} label="Premiere" mark="Pr" bg="#1F1A4D" fg="#A99BFF" />
      <Tile f={f} t={12.42} x={CX} y={1030} label="CapCut" mark="Cc" bg={C.ink} fg={C.white} />
      <Tile f={f} t={13.37} x={CX + 280} y={1030} label="After Effects" mark="Ae" bg="#1F1A4D" fg="#C9B8FF" />
      <At x={CX + 230} y={650} s={stamp * 1} r={-12} o={Math.min(1, stamp * 2)}>
        <Tag bg={C.red} size={44}>Beda-beda!</Tag>
      </At>
    </>
  );
};

/* ---------------- B2: berlaku juga buat skill lain (14.25 - 17.3) ---------------- */
const Skill: React.FC<{ f: number; t: number; y: number; icon: React.ReactNode; label: string }> = ({ f, t, y, icon, label }) => {
  const p = P(f, t, 220);
  return (
    <At x={CX + (1 - p) * 120} y={y} o={Math.min(1, p * 1.5)}>
      <Card w={720} h={170} style={{ display: 'flex', alignItems: 'center', gap: 28 }}>
        <div style={{ width: 110, height: 110, borderRadius: 22, background: C.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{icon}</div>
        <div style={{ fontWeight: 900, fontSize: 54, textTransform: 'uppercase', flex: 1 }}>{label}</div>
        <div style={{ fontWeight: 900, fontSize: 40, background: C.yellow, border: `5px solid ${C.ink}`, borderRadius: 14, padding: '4px 14px' }}>+AI</div>
      </Card>
    </At>
  );
};

const SceneB2: React.FC<F> = ({ f }) => (
  <>
    <At x={CX} y={TITLE_Y} s={P(f, 14.27)}>
      <Headline size={76}>Berlaku juga</Headline>
    </At>
    <At x={CX} y={TITLE_Y + 88} s={P(f, 14.45)}>
      <Headline size={76} color={C.yellow}>buat skill lain</Headline>
    </At>
    <Skill f={f} t={15.0} y={650} label="Programming" icon={<div style={{ color: C.green, fontWeight: 900, fontSize: 46, fontFamily: FONT }}>{'</>'}</div>} />
    <Skill
      f={f} t={15.64} y={860} label="Data analis"
      icon={
        <svg width="70" height="64" viewBox="0 0 70 64">
          <rect x="4" y="34" width="14" height="28" fill={C.blue} />
          <rect x="28" y="18" width="14" height="44" fill={C.yellow} />
          <rect x="52" y="4" width="14" height="58" fill={C.red} />
        </svg>
      }
    />
    <Skill f={f} t={16.65} y={1070} label="Skill lain…" icon={<svg width="74" height="74" viewBox="0 0 24 24"><path d="M12 2l3 6.6 7.2.8-5.4 4.9 1.5 7.1L12 17.8 5.7 21.4l1.5-7.1L1.8 9.4 9 8.6z" fill={C.yellow} /></svg>} />
  </>
);

/* ---------------- C: bias, merasa bisa > kemampuan asli (20.55 - 28.1) ---------------- */
const BASE = 1200; // floor of the bars
const Block: React.FC<{ f: number; t: number; i: number; label: string }> = ({ f, t, i, label }) => {
  const p = P(f, t, 240);
  const h = 170;
  const y = BASE - h / 2 - i * (h + 8);
  return (
    <At x={330} y={y - (1 - p) * 260} o={Math.min(1, p * 2)}>
      <div style={{ width: 420, height: h, background: C.yellow, border: `6px solid ${C.ink}`, borderRadius: 16, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 36, lineHeight: 1.05, textTransform: 'uppercase', padding: '0 18px' }}>
        {label}
      </div>
    </At>
  );
};

const SceneC: React.FC<F> = ({ f }) => {
  const real = P(f, 26.6);
  const realH = 200 * real;
  const gap = ease(f, s(25.75), s(26.2));
  const gapTop = BASE - 3 * 178 + 8;
  const realTop = BASE - 200;
  return (
    <>
      <At x={CX} y={TITLE_Y} s={P(f, 20.6)}>
        <Tag size={44}>Bias di era AI</Tag>
      </At>
      <At x={CX} y={TITLE_Y + 110} s={P(f, 21.45)}>
        <Headline size={70}>Kita <span style={{ color: C.yellow }}>merasa</span> bisa…</Headline>
      </At>
      <Block f={f} t={22.6} i={0} label="Melakukan sesuatu" />
      <Block f={f} t={23.84} i={1} label="Menyelesaikan masalah" />
      <Block f={f} t={24.88} i={2} label="Membuat sesuatu" />
      {/* the real skill */}
      <div style={{ position: 'absolute', left: 620, width: 260, top: BASE - realH, height: realH, background: C.white, border: realH > 2 ? `6px solid ${C.ink}` : 'none', borderRadius: 16, boxSizing: 'border-box', boxShadow: `0 8px 0 ${C.ink}` }} />
      <At x={750} y={BASE - 100} s={real} o={real}>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 34, textAlign: 'center', lineHeight: 1.05, textTransform: 'uppercase', color: C.ink }}>Kemampuan<br />pribadi</div>
      </At>
      {/* the gap between feeling and skill */}
      <div style={{ position: 'absolute', left: 750 - 4, top: gapTop, width: 8, height: (realTop - gapTop) * gap, background: C.red, borderRadius: 4 }} />
      <div style={{ position: 'absolute', left: 560, top: gapTop - 4, width: 380 * gap, height: 0, borderTop: `6px dashed ${C.red}` }} />
      <At x={750} y={(gapTop + realTop) / 2} s={P(f, 26.0)} r={-4}>
        <Tag size={34}>Di luar kemampuan</Tag>
      </At>
      <div style={{ position: 'absolute', left: 100, top: BASE, width: 840, height: 8, background: C.white, borderRadius: 4, opacity: lin(f, s(20.6), s(21)) }} />
    </>
  );
};

/* ---------------- D: ekspertis datang dari fundamental yang kuat (30.4 - 33.6) ---------------- */
const SceneD: React.FC<F> = ({ f }) => {
  const land = ease(f, s(32.85), s(33.15));
  const wobble = (1 - land) * Math.sin(f / 3.2) * 9;
  const blockY = interpolate(land, [0, 1], [640, 808]);
  const rows = [4, 3, 2];
  const bw = 190;
  const bh = 110;
  return (
    <>
      <At x={CX} y={TITLE_Y} s={P(f, 30.45)}>
        <Headline size={72}>Ekspertis itu</Headline>
      </At>
      <At x={CX} y={TITLE_Y + 86} s={P(f, 32.3)}>
        <Headline size={72} color={C.yellow}>datang dari…</Headline>
      </At>
      <At x={CX} y={blockY} r={wobble} s={P(f, 31.85)}>
        <Card bg={C.yellow} pad="18px 40px" style={{ fontWeight: 900, fontSize: 54, textTransform: 'uppercase' }}>Ekspertis</Card>
      </At>
      {rows.map((n, r) =>
        Array.from({ length: n }, (_, i) => {
          const t = 32.88 + r * 0.1 + i * 0.03;
          const p = P(f, t, 260);
          const x = CX + (i - (n - 1) / 2) * (bw + 8);
          const y = 1200 - bh / 2 - r * (bh + 8);
          return (
            <At key={`${r}-${i}`} x={x} y={y - (1 - p) * 400} o={Math.min(1, p * 2)}>
              <div style={{ width: bw, height: bh, background: r === 0 ? C.red : r === 1 ? '#FF6B4A' : '#FF9F5A', border: `6px solid ${C.ink}`, borderRadius: 12, boxSizing: 'border-box' }} />
            </At>
          );
        }),
      )}
      <At x={CX} y={1200 - bh / 2 - (bh + 8)} s={P(f, 33.2, 260)}>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 56, color: C.white, WebkitTextStroke: `10px ${C.ink}`, paintOrder: 'stroke fill', textTransform: 'uppercase' }}>Fundamental</div>
      </At>
    </>
  );
};

/* ---------------- E: mundur sedikit, belajar fundamental (39.0 - 42.35) ---------------- */
const SceneE: React.FC<F> = ({ f }) => {
  const back = ease(f, s(39.6), s(40.2));
  const rows: [number, string, string][] = [
    [41.1, 'Video', 'Storytelling & editing'],
    [41.5, 'Web / app', 'Dasar coding & desain'],
  ];
  return (
    <>
      <At x={CX} y={TITLE_Y} s={P(f, 39.1)}>
        <Headline size={76}>Mundur</Headline>
      </At>
      <At x={CX} y={TITLE_Y + 88} s={P(f, 39.7)}>
        <Headline size={76} color={C.yellow}>sedikit dulu</Headline>
      </At>
      {/* stepping back from the AI button to the books */}
      <At x={CX + 200 - 350 * back} y={640} s={P(f, 39.2)}>
        <Person size={110} color={C.yellow} />
      </At>
      <At x={CX + 330} y={660} s={P(f, 39.2)} o={1 - 0.6 * back}>
        <Card bg={C.white} pad="14px 22px" style={{ fontWeight: 900, fontSize: 44 }}>PAKAI AI</Card>
      </At>
      <At x={CX - 330} y={650} s={P(f, 40.4)}>
        <svg width="140" height="130" viewBox="0 0 140 130">
          <rect x="10" y="80" width="120" height="34" rx="6" fill={C.blue} stroke={C.ink} strokeWidth="6" />
          <rect x="20" y="46" width="104" height="34" rx="6" fill={C.red} stroke={C.ink} strokeWidth="6" />
          <rect x="14" y="12" width="112" height="34" rx="6" fill={C.green} stroke={C.ink} strokeWidth="6" />
        </svg>
      </At>
      <At x={CX} y={830} s={P(f, 40.5)}>
        <Tag bg={C.yellow} color={C.ink} size={44}>Belajar fundamental</Tag>
      </At>
      {rows.map(([t, a, b], i) => {
        const p = P(f, t, 220);
        return (
          <At key={i} x={CX + (1 - p) * 100} y={980 + i * 150} o={Math.min(1, p * 1.5)}>
            <Card w={760} h={126} style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
              <div style={{ fontWeight: 900, fontSize: 38, textTransform: 'uppercase', width: 230 }}>{a}</div>
              <div style={{ fontWeight: 900, fontSize: 38, color: C.red }}>→</div>
              <div style={{ fontWeight: 700, fontSize: 34 }}>{b}</div>
            </Card>
          </At>
        );
      })}
    </>
  );
};

/* ---------------- F: lebih banyak yang merasa bisa (42.35 - 46.3) ---------------- */
const REAL = new Set([6, 13, 17]);
const SceneF: React.FC<F> = ({ f }) => {
  const split = ease(f, s(44.4), s(44.8));
  const real = ease(f, s(45.75), s(46.05));
  const cols = 5;
  return (
    <>
      <At x={CX} y={TITLE_Y} s={P(f, 42.4)}>
        <Tag size={44}>Soalnya ngeri…</Tag>
      </At>
      {Array.from({ length: 20 }, (_, i) => {
        const c = i % cols;
        const r = Math.floor(i / cols);
        const p = P(f, 43.5 + i * 0.025, 240);
        const isReal = REAL.has(i);
        const color = isReal && real > 0.5 ? C.yellow : split > 0.5 ? '#C9CDD3' : C.white;
        return (
          <At key={i} x={CX + (c - 2) * 160} y={560 + r * 170} s={p * (isReal ? 1 + 0.18 * real : 1 - 0.08 * real)} o={isReal ? 1 : 1 - 0.45 * real}>
            <Person size={100} color={color} />
          </At>
        );
      })}
      <At x={CX - 190} y={1265} s={P(f, 44.4)}>
        <Tag bg={C.white} color={C.ink} size={36}>Merasa bisa</Tag>
      </At>
      <At x={CX + 210} y={1265} s={P(f, 45.75)}>
        <Tag bg={C.yellow} color={C.ink} size={36}>Beneran bisa</Tag>
      </At>
    </>
  );
};

export type Scene = { from: number; to: number; C: React.FC<F> };
export const SCENES: Scene[] = [
  { from: 4.3, to: 9.9, C: SceneA },
  { from: 9.9, to: 14.25, C: SceneB1 },
  { from: 14.25, to: 17.3, C: SceneB2 },
  { from: 20.55, to: 28.1, C: SceneC },
  { from: 30.4, to: 33.6, C: SceneD },
  { from: 39.0, to: 42.35, C: SceneE },
  { from: 42.35, to: 46.3, C: SceneF },
];
