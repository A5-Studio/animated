import React from 'react';
import { At, Card, DictatePill, Headline, MicButton, MicGlyph, Person, SoundWave, Tag, ease, lin, pop } from './components';
import { C, CX, FONT, s } from './theme';

/*
 * Animations that play in front of the blurred footage. Times are seconds on
 * the cut (public/source.mp4). Everything is drawn inside the safe zone,
 * x 80-940 and y 250-1080 (the CapCut captions sit below, around y 1190).
 */
type F = { f: number };

const TITLE_Y = 320;

/** pop in at t (seconds) */
const P = (f: number, t: number, k = 200) => pop(f, s(t), k);

const Title: React.FC<{ f: number; t: number; a: string; b?: string; size?: number }> = ({ f, t, a, b, size = 78 }) => (
  <>
    <At x={CX} y={TITLE_Y} s={P(f, t)}>
      <Headline size={size}>{a}</Headline>
    </At>
    {b && (
      <At x={CX} y={TITLE_Y + size * 1.15} s={P(f, t + 0.1)}>
        <Headline size={size} color={C.yellow}>{b}</Headline>
      </At>
    )}
  </>
);

/* ---------------- A1: fitur favorit = dictate / voice to text (4.25 - 6.2) ---------------- */
const TextLines: React.FC<{ f: number; t: number }> = ({ f, t }) => (
  <Card w={300} h={190} pad="26px 26px" style={{ display: 'flex', flexDirection: 'column', gap: 18, justifyContent: 'center' }}>
    {[1, 0.8, 0.55].map((w, i) => (
      <div key={i} style={{ height: 22, borderRadius: 11, background: C.ink, width: `${100 * w * lin(f, s(t + 0.12 * i), s(t + 0.12 * i + 0.3))}%` }} />
    ))}
  </Card>
);

const SceneDictate: React.FC<F> = ({ f }) => {
  const conv = P(f, 5.2);
  return (
    <>
      <At x={CX} y={TITLE_Y - 10} s={P(f, 4.25)} r={-2}>
        <Tag size={40}>Fitur favoritku</Tag>
      </At>
      <At x={CX} y={TITLE_Y + 110} s={P(f, 4.65, 240)}>
        <Headline size={120} color={C.yellow}>Dictate</Headline>
      </At>
      <At x={CX} y={680 - 60 * conv} s={P(f, 4.4) * (1 - 0.3 * conv)}>
        <MicButton f={f} size={230} />
      </At>
      <At x={CX - 255} y={680 - 60 * conv} s={P(f, 4.55) * (1 - conv)} o={1 - conv}>
        <SoundWave f={f} bars={5} w={150} h={150} seed={1} />
      </At>
      <At x={CX + 255} y={680 - 60 * conv} s={P(f, 4.55) * (1 - conv)} o={1 - conv}>
        <SoundWave f={f} bars={5} w={150} h={150} seed={4} />
      </At>
      {/* voice -> text */}
      <At x={CX - 270} y={890} s={conv}>
        <Card w={260} h={190} bg={C.yellow} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <SoundWave f={f} bars={7} w={190} h={110} color={C.red} />
        </Card>
      </At>
      <At x={CX} y={890} s={P(f, 5.5)}>
        <svg width="120" height="80" viewBox="0 0 120 80"><path d="M8 40 H96 M70 14 L100 40 L70 66" stroke={C.white} strokeWidth="14" fill="none" strokeLinecap="round" strokeLinejoin="round" /><path d="M8 40 H96 M70 14 L100 40 L70 66" stroke={C.ink} strokeWidth="6" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </At>
      <At x={CX + 270} y={890} s={P(f, 5.84)}>
        <TextLines f={f} t={5.9} />
      </At>
    </>
  );
};

/* ---------------- A2: biar nggak banyak screen time di dekat anak (6.25 - 10.4) ---------------- */
const SceneScreenTime: React.FC<F> = ({ f }) => {
  const drop = ease(f, s(8.4), s(9.3));
  const hrs = 5 - 4 * drop;
  const h = Math.floor(hrs);
  const m = Math.round((hrs - h) * 60);
  return (
    <>
      <Title f={f} t={6.3} a="Alasan utamanya" b="Screen time" />
      {/* phone */}
      <At x={CX - 150} y={760} s={P(f, 6.7)} r={-4}>
        <div style={{ width: 300, height: 520, borderRadius: 44, background: C.ink, padding: 16, boxSizing: 'border-box', boxShadow: `0 12px 0 rgba(0,0,0,0.5)` }}>
          <div style={{ width: '100%', height: '100%', borderRadius: 30, background: C.white, padding: '34px 22px', boxSizing: 'border-box', fontFamily: FONT, color: C.ink, display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ fontWeight: 800, fontSize: 24, opacity: 0.6, textTransform: 'uppercase' }}>Screen time</div>
            <div style={{ fontWeight: 900, fontSize: 64, letterSpacing: -2, color: drop > 0.5 ? C.green : C.red }}>{h}j {String(m).padStart(2, '0')}m</div>
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 10, height: 200, marginTop: 20 }}>
              {[0.7, 0.9, 0.8, 1, 0.85, 0.95, 0.75].map((v, i) => (
                <div key={i} style={{ flex: 1, borderRadius: 8, background: i === 6 ? (drop > 0.5 ? C.green : C.red) : C.grey, height: `${100 * v * (i === 6 ? 1 - 0.75 * drop : 1)}%`, border: `3px solid ${C.ink}`, boxSizing: 'border-box' }} />
              ))}
            </div>
          </div>
        </div>
      </At>
      <At x={CX + 40} y={620} s={P(f, 8.4)}>
        <svg width="110" height="130" viewBox="0 0 110 130"><path d="M55 10 V100 M18 66 L55 108 L92 66" stroke={C.ink} strokeWidth="26" fill="none" strokeLinecap="round" strokeLinejoin="round" /><path d="M55 10 V100 M18 66 L55 108 L92 66" stroke={C.green} strokeWidth="14" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </At>
      {/* baby nearby */}
      <At x={CX + 230} y={840} s={P(f, 9.0)}>
        <div style={{ position: 'relative' }}>
          <Person size={170} color={C.yellow} />
          <div style={{ position: 'absolute', left: -20, top: -60 }}>
            <svg width="80" height="70" viewBox="0 0 80 70"><path d="M40 64 C10 44 4 30 4 20 C4 8 14 2 22 2 C31 2 37 8 40 14 C43 8 49 2 58 2 C66 2 76 8 76 20 C76 30 70 44 40 64 Z" fill={C.red} stroke={C.ink} strokeWidth="5" /></svg>
          </div>
        </div>
      </At>
      <At x={CX + 230} y={1010} s={P(f, 9.2)} r={3}>
        <Tag bg={C.white} color={C.ink} size={34}>Dekat anak</Tag>
      </At>
    </>
  );
};

/* ---------------- B: ngetik pakai tangan = ribet, makan waktu (16.9 - 20.7) ---------------- */
const PROMPT = 'Tolong edit video ini: potong dead air, tambah caption, kasih icon mic di beberapa scene, terus…';

const SceneTyping: React.FC<F> = ({ f }) => {
  const n = Math.floor(PROMPT.length * lin(f, s(17.2), s(20.6)) * 0.62);
  const caret = Math.floor(f / 8) % 2 === 0;
  return (
    <>
      <Title f={f} t={16.95} a="Ngetik pakai" b="tangan?" />
      <At x={CX} y={690} s={P(f, 17.2)}>
        <Card w={820} h={330} pad="26px 30px" style={{ fontSize: 40, fontWeight: 700, lineHeight: 1.3 }}>
          <div style={{ fontSize: 24, fontWeight: 900, opacity: 0.5, textTransform: 'uppercase', marginBottom: 10 }}>Prompt</div>
          {PROMPT.slice(0, n)}
          <span style={{ opacity: caret ? 1 : 0, color: C.red }}>|</span>
        </Card>
      </At>
      {/* thumbs on a keyboard */}
      <At x={CX} y={960} s={P(f, 17.45)}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(10, 62px)', gap: 10, padding: 16, background: C.grey, border: `6px solid ${C.ink}`, borderRadius: 22 }}>
          {Array.from({ length: 20 }, (_, i) => {
            const hit = (Math.floor(f / 3) * 7 + 3) % 20 === i && f > s(17.4);
            return <div key={i} style={{ height: 46, borderRadius: 8, background: hit ? C.yellow : C.white, border: `4px solid ${C.ink}`, transform: `translateY(${hit ? 4 : 0}px)` }} />;
          })}
        </div>
      </At>
      <At x={CX - 230} y={880} s={P(f, 19.42, 260)} r={-10}>
        <Tag size={54}>Ribet</Tag>
      </At>
      <At x={CX + 230} y={870} s={P(f, 19.95, 260)} r={6}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <svg width="96" height="96" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="42" fill={C.white} stroke={C.ink} strokeWidth="8" />
            <path d={`M50 50 L${50 + 28 * Math.sin(f / 4)} ${50 - 28 * Math.cos(f / 4)}`} stroke={C.red} strokeWidth="8" strokeLinecap="round" />
            <path d="M50 50 V28" stroke={C.ink} strokeWidth="8" strokeLinecap="round" />
          </svg>
          <Tag bg={C.yellow} color={C.ink} size={42}>Makan waktu</Tag>
        </div>
      </At>
    </>
  );
};

/* ---------------- C: brief & revisi lewat suara (25.05 - 29.2) ---------------- */
const Bubble: React.FC<{ f: number; t: number; label: string; text: string }> = ({ f, t, label, text }) => {
  const p = P(f, t, 220);
  const n = Math.floor(text.length * lin(f, s(t + 0.1), s(t + 1.1)));
  return (
    <div style={{ alignSelf: 'flex-end', transform: `scale(${p})`, transformOrigin: 'right center', opacity: Math.min(1, p * 2) }}>
      <div style={{ maxWidth: 620, background: C.yellow, border: `5px solid ${C.ink}`, borderRadius: '28px 28px 6px 28px', padding: '16px 24px', boxShadow: `0 6px 0 ${C.ink}`, fontFamily: FONT }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 22, fontWeight: 900, textTransform: 'uppercase', opacity: 0.7 }}>
          <MicGlyph size={28} color={C.yellow} /> {label}
        </div>
        <div style={{ fontSize: 34, fontWeight: 700, lineHeight: 1.25, marginTop: 4 }}>{text.slice(0, n)}</div>
      </div>
    </div>
  );
};

const SceneClaude: React.FC<F> = ({ f }) => (
  <>
    <Title f={f} t={25.1} a="Tinggal" b="ngomong" />
    <At x={CX} y={720} s={P(f, 25.2)}>
      <Card w={840} h={520} pad="0" style={{ overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
        <div style={{ padding: '16px 26px', borderBottom: `5px solid ${C.ink}`, fontWeight: 900, fontSize: 30, display: 'flex', alignItems: 'center', gap: 12, background: '#F3EEE6' }}>
          <div style={{ width: 22, height: 22, borderRadius: 11, background: C.green, border: `4px solid ${C.ink}` }} />
          Claude
        </div>
        <div style={{ flex: 1, padding: '20px 26px', display: 'flex', flexDirection: 'column', gap: 18 }}>
          <Bubble f={f} t={25.85} label="Brief editing" text="Potong dead air, tambah caption & icon mic." />
          {f >= s(27.55) && <Bubble f={f} t={27.6} label="Revisi" text="Caption-nya geser ke atas dikit ya." />}
        </div>
        <div style={{ padding: '14px 20px', borderTop: `5px solid ${C.ink}`, display: 'flex', justifyContent: 'center' }}>
          <DictatePill f={f} scale={0.75} label="Merekam…" />
        </div>
      </Card>
    </At>
    <At x={CX + 250} y={1020} s={P(f, 28.65, 260)} r={-6}>
      <Tag bg={C.green} color={C.ink} size={46}>Makin cepat!</Tag>
    </At>
  </>
);

/* ---------------- D: tangan bebas, nggak nempel ke HP / laptop (34.4 - 39.1) ---------------- */
const Check: React.FC<{ f: number; t: number; text: string }> = ({ f, t, text }) => {
  const p = P(f, t, 230);
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 16, transform: `scale(${p})`, transformOrigin: 'left center' }}>
      <div style={{ width: 54, height: 54, borderRadius: 14, background: C.green, border: `5px solid ${C.ink}`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <svg width="34" height="34" viewBox="0 0 34 34"><path d="M5 18 L14 26 L29 8" stroke={C.ink} strokeWidth="6" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </div>
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 40, color: C.white, textTransform: 'uppercase', WebkitTextStroke: `8px ${C.ink}`, paintOrder: 'stroke fill' }}>{text}</div>
    </div>
  );
};

const Device: React.FC<{ f: number; t: number; kind: 'hp' | 'laptop' }> = ({ f, t, kind }) => {
  const x = P(f, t + 0.25, 260);
  return (
    <div style={{ position: 'relative', width: 220, height: 180, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      {kind === 'hp' ? (
        <div style={{ width: 96, height: 170, borderRadius: 18, background: C.white, border: `7px solid ${C.ink}`, boxShadow: `0 8px 0 ${C.ink}` }} />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <div style={{ width: 180, height: 116, borderRadius: 12, background: C.white, border: `7px solid ${C.ink}` }} />
          <div style={{ width: 220, height: 22, borderRadius: 8, background: C.grey, border: `7px solid ${C.ink}`, marginTop: -4 }} />
        </div>
      )}
      <svg width="200" height="200" viewBox="0 0 200 200" style={{ position: 'absolute', transform: `scale(${x})` }}>
        <path d="M40 40 L160 160 M160 40 L40 160" stroke={C.ink} strokeWidth="34" strokeLinecap="round" />
        <path d="M40 40 L160 160 M160 40 L40 160" stroke={C.red} strokeWidth="20" strokeLinecap="round" />
      </svg>
    </div>
  );
};

const SceneHandsFree: React.FC<F> = ({ f }) => (
  <>
    <Title f={f} t={34.45} a="Tangan" b="tetap bebas" />
    <At x={CX} y={600} s={P(f, 34.6)}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 26 }}>
        <SoundWave f={f} bars={5} w={140} h={130} seed={2} />
        <MicButton f={f} size={170} />
        <SoundWave f={f} bars={5} w={140} h={130} seed={5} />
      </div>
    </At>
    <At x={CX} y={800} s={P(f, 35.0)}>
      <div style={{ display: 'flex', gap: 36 }}>
        <Check f={f} t={35.1} text="Brief" />
        <Check f={f} t={35.35} text="Revisi" />
        <Check f={f} t={35.6} text="Jalan" />
      </div>
    </At>
    <At x={CX - 160} y={980} s={P(f, 37.7)}>
      <Device f={f} t={37.8} kind="hp" />
    </At>
    <At x={CX + 160} y={980} s={P(f, 38.1)}>
      <Device f={f} t={38.2} kind="laptop" />
    </At>
  </>
);

export const SCENES: { from: number; to: number; C: React.FC<F> }[] = [
  { from: 4.25, to: 6.233, C: SceneDictate },
  { from: 6.233, to: 10.4, C: SceneScreenTime },
  { from: 16.9, to: 20.7, C: SceneTyping },
  { from: 25.05, to: 29.2, C: SceneClaude },
  { from: 34.4, to: 39.1, C: SceneHandsFree },
];
