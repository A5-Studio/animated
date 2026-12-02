import React from 'react';
import { Img, OffthreadVideo, Sequence, staticFile } from 'remotion';
import { Chat, Msg, Phone, Player, Recording, Screen } from './phone';
import { AREA, C, FPS, MONO, OUT_OFF, PHONE, SANS, SERIF, SIDE, s, soft } from './theme';
import { Check, O, P, SegmentTag } from './ui';

/*
 * Every scene after the snap. Times are seconds of public/source.mp4 (see src/timeline.json words).
 * Content stays inside the TikTok safe area: x 60-840 (phone may touch ~870), y 330-1150, the head sits below.
 */

/** a scene window: fades + rises in at a, fades out at b */
const Win: React.FC<{ f: number; a: number; b: number; children: React.ReactNode }> = ({ f, a, b, children }) => {
  const t = f / FPS;
  if (t < a - 0.05 || t > b + 0.05) return null;
  const i = O(f, a, a + 0.35);
  const o = 1 - O(f, b - 0.3, b);
  return <div style={{ position: 'absolute', inset: 0, opacity: i * o, transform: `translateY(${(1 - i) * 26}px)` }}>{children}</div>;
};

/** serif headline; "*word" is the accent, "_" keeps words together */
const Head: React.FC<{ f: number; t: number; text: string; x?: number; y: number; w?: number; size?: number; align?: 'center' | 'left'; accent?: string }> = ({
  f, t, text, x = AREA.x, y, w = AREA.w, size = 84, align = 'center', accent = C.blue,
}) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, textAlign: align, fontFamily: SERIF, fontWeight: 500, fontSize: size, lineHeight: 1.04, letterSpacing: -2.4, color: C.ink }}>
    {text.split(' ').map((wd, j) => {
      const p = O(f, t + j * 0.09, t + j * 0.09 + 0.4);
      return (
        <span key={j} style={{ display: 'inline-block', opacity: p, transform: `translateY(${(1 - p) * 28}px)`, marginRight: '0.24em' }}>
          {wd.startsWith('*') ? <span style={{ color: accent }}>{wd.slice(1).replace(/_/g, ' ')}</span> : wd.replace(/_/g, ' ')}
        </span>
      );
    })}
  </div>
);

const popStyle = (f: number, t: number, from = 0.6): React.CSSProperties => {
  const p = P(f, t);
  return { opacity: Math.min(1, p * 1.6), transform: `scale(${from + (1 - from) * p})` };
};

/** amber highlight around a box from a to b */
const glow = (f: number, a: number, b: number) => {
  const k = O(f, a, a + 0.25) * (1 - O(f, b, b + 0.25));
  return { boxShadow: `${soft}, 0 0 0 ${5 * k}px rgba(245,180,0,${0.9 * k})`, background: k > 0.01 ? `color-mix(in srgb, #FFF8E1 ${k * 100}%, #fff)` : '#fff' };
};

const Logo: React.FC<{ src: string; size: number; round?: boolean; pad?: number; bg?: string }> = ({ src, size, round, pad = 0, bg }) => (
  <div style={{ width: size, height: size, borderRadius: round ? size / 2 : size * 0.26, background: bg, display: 'grid', placeItems: 'center', flex: 'none', overflow: 'hidden' }}>
    <Img src={staticFile(src)} style={{ width: size - pad * 2, height: size - pad * 2, objectFit: 'contain', borderRadius: round ? size : 0 }} />
  </div>
);

/** white card row: logo, title, sub line */
const Row: React.FC<{ f: number; t: number; y: number; icon: React.ReactNode; title: string; sub?: string; subAt?: number; hl?: [number, number]; h?: number }> = ({
  f, t, y, icon, title, sub, subAt, hl, h = 150,
}) => (
  <div style={{ position: 'absolute', left: AREA.x, top: y, width: AREA.w, height: h, borderRadius: 34, display: 'flex', alignItems: 'center', gap: 26, padding: '0 34px', fontFamily: SANS, ...(hl ? glow(f, hl[0], hl[1]) : { background: '#fff', boxShadow: soft }), ...popStyle(f, t, 0.85) }}>
    {icon}
    <div style={{ minWidth: 0 }}>
      <div style={{ fontSize: 44, fontWeight: 700, color: C.ink, letterSpacing: -0.5 }}>{title}</div>
      {sub && <div style={{ fontSize: 30, color: C.sub, marginTop: 2, opacity: subAt ? O(f, subAt, subAt + 0.3) : 1 }}>{sub}</div>}
    </div>
  </div>
);

/* ------------------------------------------------------------------ */
/* Intro: "Video ini dipecah jadi 3 bagian"                            */
/* ------------------------------------------------------------------ */
const Overview: React.FC<{ f: number }> = ({ f }) => (
  <Win f={f} a={10.5} b={14.45}>
    <div style={{ position: 'absolute', left: AREA.x, width: AREA.w, top: 340, display: 'flex', justifyContent: 'center', ...popStyle(f, 10.6, 0.9) }}>
      <SegmentTag topic="Tutorial" size={30} />
    </div>
    <Head f={f} t={10.7} y={420} text="Dipecah jadi *3_bagian" />
    {[['1', 'Alat', 'yang wajib dipakai', C.blue, 12.4], ['2', 'Setup', 'sekali di awal', C.orange, 13.1], ['3', 'Produksi', 'brief → MP4 → revisi', C.green, 13.9]].map(([n, a, b, c, t], i) => (
      <Row key={n as string} f={f} t={t as number} y={600 + i * 176} title={a as string} sub={b as string}
        icon={<div style={{ width: 78, height: 78, borderRadius: 22, background: c as string, color: '#fff', fontFamily: SERIF, fontSize: 48, display: 'grid', placeItems: 'center', flex: 'none' }}>{n}</div>} />
    ))}
  </Win>
);

/* ------------------------------------------------------------------ */
/* 1 Alat                                                              */
/* ------------------------------------------------------------------ */
const Tools: React.FC<{ f: number }> = ({ f }) => {
  const st = P(f, 19.2, 140);
  return (
    <Win f={f} a={14.5} b={37.3}>
      <Head f={f} t={14.7} y={350} text="Butuh *3_alat utama" />
      <Row f={f} t={18.6} y={500} hl={[18.6, 24.7]} icon={<Logo src="logos/claude.png" size={92} />} title="Claude Pro" sub="Claude Code + Cloud Session di HP" subAt={20.6} />
      <Row f={f} t={25.8} y={676} hl={[24.8, 29.9]} icon={<Logo src="logos/github.png" size={92} round />} title="GitHub" sub="Cloud Session butuh repo GitHub" subAt={27.0} />
      <Row f={f} t={30.8} y={852} hl={[30.0, 37.3]} icon={<Logo src="logos/drive.png" size={92} pad={6} />} title="Google Drive" sub="File gede lewat Drive" subAt={33.4} />
      {/* "Claude Pro": price sticker */}
      <div style={{ position: 'absolute', left: 430, top: 470, transform: `rotate(-6deg) scale(${0.5 + 0.5 * st})`, opacity: Math.min(1, st * 1.5), transformOrigin: 'left center', background: '#FFF4CC', border: `4px solid ${C.amber}`, borderRadius: 22, padding: '14px 24px', fontFamily: SANS, fontWeight: 750, fontSize: 32, color: C.ink, boxShadow: '0 10px 0 rgba(31,30,28,0.12)', whiteSpace: 'nowrap' }}>
        💸 Mahal ya… dolar makin naik
      </div>
    </Win>
  );
};

const EXTRA: [string, string, number][] = [
  ['Remotion', 'bikin animasi & render video pakai kode', 39.6],
  ['FFmpeg', 'potong, gabung & konversi video/audio', 40.5],
  ['Playwright + Chromium', 'browser buat render tiap frame', 42.0],
  ['faster-whisper', 'ubah suara jadi teks + timing', 43.7],
  ['OmniVoice', 'bikin suara AI & voice clone', 45.2],
];
const Extra: React.FC<{ f: number }> = ({ f }) => (
  <Win f={f} a={37.3} b={49.0}>
    <Head f={f} t={37.4} y={350} text="Alat *tambahan" accent={C.orange} />
    <div style={{ position: 'absolute', left: AREA.x, top: 470, width: AREA.w, background: '#fff', borderRadius: 34, boxShadow: soft, padding: '14px 34px', fontFamily: SANS }}>
      {EXTRA.map(([n, d, t], i) => (
        <div key={n} style={{ padding: '20px 0', borderBottom: i < 4 ? `2px solid ${C.line}` : 'none', ...popStyle(f, t, 0.9) }}>
          <div style={{ fontFamily: MONO, fontSize: 36, color: C.ink }}>{n}</div>
          <div style={{ fontSize: 29, color: C.sub, marginTop: 4, opacity: O(f, 46.5 + i * 0.22, 46.8 + i * 0.22) }}>{d}</div>
        </div>
      ))}
    </div>
  </Win>
);

/* ------------------------------------------------------------------ */
/* 2 Setup (phone on the right)                                        */
/* ------------------------------------------------------------------ */
const phoneIn = (f: number, t: number): React.CSSProperties => {
  const p = P(f, t, 120);
  return { transform: `translateX(${(1 - p) * 520}px) rotate(${(1 - p) * 8}deg)` };
};

const SideHead: React.FC<{ f: number; t: number; text: string; y?: number; accent?: string; size?: number }> = ({ f, t, text, y = SIDE.y, accent, size = 66 }) => (
  <Head f={f} t={t} x={SIDE.x} y={y} w={SIDE.w} size={size} align="left" text={text} accent={accent} />
);

const Pill: React.FC<{ f: number; t: number; children: React.ReactNode; bg?: string; color?: string; style?: React.CSSProperties }> = ({ f, t, children, bg = C.blue, color = '#fff', style }) => (
  <div style={{ display: 'inline-flex', alignItems: 'center', gap: 12, borderRadius: 60, padding: '12px 26px', fontFamily: SANS, fontWeight: 650, fontSize: 32, background: bg, color, whiteSpace: 'nowrap', ...popStyle(f, t, 0.7), ...style }}>{children}</div>
);

const SetupPhone: React.FC<{ f: number }> = ({ f }) => {
  const t = f / FPS;
  const chat = t >= 60.1 && t < 64.5;
  const drive = t >= 64.5;
  const rows: [number, number, number][] = [[68.0, 69.0, 0.19], [69.0, 69.8, 0.275], [69.8, 70.3, 0.36], [70.3, 76.0, 0.19], [76.0, 80.8, 0.275], [80.8, 83.8, 0.36]];
  return (
    <Win f={f} a={49.4} b={83.8}>
      <div style={{ position: 'absolute', inset: 0, ...phoneIn(f, 49.5) }}>
        <Phone x={PHONE.x} y={PHONE.y} w={PHONE.w} h={PHONE.h}>
          {!chat && !drive && <Recording f={f} from={50.0} />}
          {chat && (
            <Chat f={f} msgs={[
              { kind: 'me', text: 'Install semua alat pendukung: Remotion, FFmpeg, Playwright + Chromium, faster-whisper, OmniVoice', t0: 60.4, t1: 62.1 },
              { kind: 'think', t: 62.4, t1: 63.2 },
              { kind: 'ai', text: 'Siap, sudah terpasang:', t: 63.2, lines: [['Remotion', 63.4], ['FFmpeg', 63.6], ['Playwright + Chromium', 63.8], ['faster-whisper', 64.0], ['OmniVoice', 64.2]] },
            ]} />
          )}
          {drive && (
            <div style={{ position: 'absolute', inset: 0 }}>
              <Screen src="img/drive.png" />
              {rows.map(([a, b, y], i) => {
                const k = O(f, a, a + 0.2) * (1 - O(f, b - 0.1, b));
                return k > 0 ? <div key={i} style={{ position: 'absolute', left: '3%', right: '3%', top: `${y * 100}%`, height: '6.6%', borderRadius: 14, background: `rgba(245,180,0,${0.16 * k})`, boxShadow: `0 0 0 ${5 * k}px rgba(245,180,0,${0.9 * k})` }} /> : null;
              })}
              <Player f={f} a={71.3} b={75.9} src="img/reference.mp4" title="Reference / video-referensi.mp4" />
            </div>
          )}
        </Phone>
      </div>
    </Win>
  );
};

const SetupSide: React.FC<{ f: number }> = ({ f }) => (
  <>
    <Win f={f} a={49.4} b={54.0}>
      <SideHead f={f} t={49.6} text="Masuk menu *Code" />
      <div style={{ position: 'absolute', left: SIDE.x, top: 560 }}><Pill f={f} t={51.6}>Menu → Code</Pill></div>
      <div style={{ position: 'absolute', left: SIDE.x, top: 650, width: SIDE.w, fontFamily: SANS, fontSize: 30, color: C.sub, opacity: O(f, 52.4, 52.8) }}>di aplikasi Claude di HP</div>
    </Win>
    <Win f={f} a={54.0} b={60.1}>
      <SideHead f={f} t={54.1} text="Pastikan *siap" />
      {([['logos/claude.png', 'Claude', 'terinstall', 55.1, false], ['logos/github.png', 'GitHub', 'terhubung', 58.6, true], ['logos/drive.png', 'Drive', 'terhubung', 59.3, false]] as [string, string, string, number, boolean][]).map(([src, a, b, t], i) => (
        <div key={a} style={{ position: 'absolute', left: SIDE.x, top: 540 + i * 140, width: SIDE.w, height: 116, background: '#fff', borderRadius: 28, boxShadow: soft, display: 'flex', alignItems: 'center', gap: 18, padding: '0 22px', fontFamily: SANS, ...popStyle(f, t, 0.8) }}>
          <Logo src={src} size={64} round={i === 1} pad={i === 2 ? 4 : 0} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 32, fontWeight: 700 }}>{a}</div>
            <div style={{ fontSize: 24, color: C.sub }}>{b}</div>
          </div>
          <div style={{ transform: `scale(${P(f, t + 0.25)})` }}><Check size={44} /></div>
        </div>
      ))}
    </Win>
    <Win f={f} a={60.1} b={64.5}>
      <SideHead f={f} t={60.2} text="Minta Claude *install" />
      <div style={{ position: 'absolute', left: SIDE.x, top: 590, width: SIDE.w, fontFamily: SANS, fontSize: 30, color: C.sub, opacity: O(f, 61.0, 61.4) }}>semua alat pendukung tadi, cukup lewat chat</div>
    </Win>
    <Win f={f} a={64.5} b={83.8}>
      <SideHead f={f} t={64.6} text="Siapin *3_folder" />
      {([['Reference', 'Video referensi + aturan safe zone Reels & TikTok', C.blue, 68.0, 70.3, 76.0], ['Assets', 'Footage yang aku rekam + logo ChatGPT & Claude', C.orange, 69.0, 76.0, 80.8], ['Output', 'Tempat simpan file yang sudah di-edit', C.green, 69.8, 80.8, 83.9]] as [string, string, string, number, number, number][]).map(([a, d, c, t, da, db], i) => {
        const t0 = f / FPS;
        const dim = t0 >= 70.3 && !(t0 >= da && t0 < db) ? 0.4 : 1;
        return (
          <div key={a} style={{ position: 'absolute', left: SIDE.x, top: 560 + i * 176, width: SIDE.w, opacity: dim, fontFamily: SANS }}>
            <Pill f={f} t={t} bg={c}>{a}</Pill>
            <div style={{ fontSize: 27, color: C.ink, marginTop: 12, lineHeight: 1.25, opacity: O(f, da, da + 0.3) }}>{d}</div>
          </div>
        );
      })}
    </Win>
  </>
);

/* ------------------------------------------------------------------ */
/* 3 Produksi (chat in the phone)                                      */
/* ------------------------------------------------------------------ */
const BRIEF = 'Bikin video kayak di folder Reference ya.\nTambahin tim AI di Google Meet.\nDialog: Sosmed hapus komen negatif, Copywriter 50 headline mirip, Desainer gambar makanan bolong.\nPakai logo Claude & ChatGPT dari Assets.\nTolong edit videonya 🙏';

const PROD: Msg[] = [
  { kind: 'me', text: BRIEF, t0: 86.0, t1: 99.6 },
  { kind: 'think', t: 100.0, t1: 102.3, steps: ['Memotong footage…', 'Bikin suara AI…', 'Render video…'] },
  { kind: 'mp4', t: 102.3, name: 'weekly-meeting-ai.mp4', meta: '1:26 · MP4', tap: 103.8 },
  { kind: 'me', text: 'Suara timnya kurang gede', t0: 105.3, t1: 106.4 },
  { kind: 'think', t: 106.7, t1: 107.5 },
  { kind: 'mp4', t: 107.5, name: 'weekly-meeting-ai-v2.mp4', meta: '1:26 · MP4', ready: 110.4 },
  { kind: 'me', text: 'Bikinin thumbnail juga ya', t0: 116.3, t1: 117.1 },
  { kind: 'img', t: 117.6, name: 'thumbnail.png' },
];

/** small card playing the original (pre-marketing) video, under the "Referensi" pill */
const RefCard: React.FC<{ f: number; a: number; b: number }> = ({ f, a, b }) => {
  const k = P(f, a, 170) * (1 - O(f, b - 0.25, b));
  if (k <= 0.001) return null;
  return (
    <div style={{ position: 'absolute', left: SIDE.x + 210, top: 600, width: 190, height: 338, borderRadius: 22, overflow: 'hidden', background: '#000', boxShadow: soft, border: '4px solid #fff', opacity: Math.min(1, k * 1.4), transform: `scale(${0.7 + 0.3 * k}) rotate(${(1 - k) * 6 + 2}deg)` }}>
      <Sequence from={s(a) + OUT_OFF} durationInFrames={s(b - a) + 2} layout="none">
        <OffthreadVideo muted src={staticFile('img/reference.mp4')} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
      </Sequence>
    </div>
  );
};

const Production: React.FC<{ f: number }> = ({ f }) => {
  const t = f / FPS;
  const rev = t < 112.5 ? 0 : t < 113.3 ? 1 : t < 114.1 ? 2 : 3;
  return (
    <>
      <Win f={f} a={83.9} b={118.3}>
        <div style={{ position: 'absolute', inset: 0, ...phoneIn(f, 84.0) }}>
          <Phone x={PHONE.x} y={PHONE.y} w={PHONE.w} h={PHONE.h}>
            <Chat f={f} msgs={PROD} />
            <Player f={f} a={103.9} b={105.3} />
          </Phone>
        </div>
      </Win>
      <Win f={f} a={83.9} b={98.8}>
        <SideHead f={f} t={84.0} text="Tahap *produksi" />
        <div style={{ position: 'absolute', left: SIDE.x, top: 560, width: SIDE.w, fontFamily: SANS, fontSize: 30, color: C.sub, opacity: O(f, 85.9, 86.3) }}>Jelasin semuanya detail:</div>
        {([['Referensi', 87.1], ['Tambahan', 91.3], ['Dialog', 93.5], ['Logo', 95.4]] as [string, number][]).map(([a, tt], i) => (
          <div key={a} style={{ position: 'absolute', left: SIDE.x, top: 630 + i * 92 }}><Pill f={f} t={tt} bg={C.tag} color={C.ink}>{a}</Pill></div>
        ))}
        <RefCard f={f} a={87.7} b={91.2} />
      </Win>
      <Win f={f} a={98.8} b={103.6}>
        <SideHead f={f} t={98.9} text="Minta Claude *edit" />
        <div style={{ position: 'absolute', left: SIDE.x, top: 560 }}><Pill f={f} t={102.4} bg={C.green}>Jadi MP4</Pill></div>
      </Win>
      <Win f={f} a={103.6} b={109.2}>
        <SideHead f={f} t={103.7} text="Tonton, lalu *revisi" accent={C.orange} />
        <div style={{ position: 'absolute', left: SIDE.x, top: 640, width: SIDE.w, fontFamily: SANS, fontSize: 30, color: C.sub, opacity: O(f, 104.6, 105.0) }}>Bagian mana yang kurang, jelasin aja lagi lewat chat</div>
      </Win>
      <Win f={f} a={109.2} b={116.2}>
        <SideHead f={f} t={109.3} text="Ulangi sampai *siap" accent={C.green} />
        <div style={{ position: 'absolute', left: SIDE.x, top: 660 }}>
          <Pill f={f} t={112.3} bg={C.orange}>🔁 Revisi ×{Math.max(1, rev)}</Pill>
        </div>
      </Win>
      <Win f={f} a={116.2} b={118.3}>
        <SideHead f={f} t={116.3} text="Plus *thumbnail" />
      </Win>
    </>
  );
};

/* ------------------------------------------------------------------ */
/* Penutup                                                             */
/* ------------------------------------------------------------------ */
const Easier: React.FC<{ f: number }> = ({ f }) => {
  const bars: [string, number, number, number][] = [['Video 1', 400, 260, 119.3], ['Video 2', 0, 260, 122.6], ['Video 3', 0, 230, 123.2]];
  const pulse = O(f, 120.9, 121.1) * (1 - O(f, 121.6, 121.9));
  return (
    <Win f={f} a={118.4} b={125.2}>
      <Head f={f} t={118.6} y={340} size={80} text="Awalnya *ribet," accent={C.orange} />
      <Head f={f} t={124.4} y={430} size={80} text="lalu makin *mudah" accent={C.green} />
      <div style={{ position: 'absolute', left: AREA.x, top: 560, width: AREA.w, background: '#fff', borderRadius: 34, boxShadow: soft, padding: '30px 34px', fontFamily: SANS }}>
        {bars.map(([n, a, b, t], i) => {
          const g = O(f, t, t + 0.7);
          return (
            <div key={n} style={{ marginBottom: i < 2 ? 30 : 0 }}>
              <div style={{ fontSize: 30, fontWeight: 650, marginBottom: 10, opacity: O(f, t - 0.2, t) }}>{n}</div>
              <div style={{ display: 'flex', height: 46 }}>
                {a > 0 && <div style={{ width: a * g, background: C.orange, borderRadius: '12px 0 0 12px', boxShadow: `0 0 0 ${5 * pulse}px rgba(245,180,0,${0.9 * pulse})` }} />}
                <div style={{ width: b * g, background: C.blue, borderRadius: a > 0 ? '0 12px 12px 0' : 12 }} />
              </div>
            </div>
          );
        })}
        <div style={{ display: 'flex', gap: 24, marginTop: 30, fontSize: 26, color: C.sub, opacity: O(f, 119.6, 120.0) }}>
          <span><b style={{ display: 'inline-block', width: 20, height: 20, borderRadius: 6, background: C.orange, verticalAlign: -2, marginRight: 8 }} />Setup</span>
          <span><b style={{ display: 'inline-block', width: 20, height: 20, borderRadius: 6, background: C.blue, verticalAlign: -2, marginRight: 8 }} />Produksi</span>
        </div>
      </div>
    </Win>
  );
};

const ICON = {
  save: <svg width="52" height="52" viewBox="0 0 24 24"><path d="M6 3h12v18l-6-4.5L6 21z" fill={C.amber} /></svg>,
  comment: <svg width="52" height="52" viewBox="0 0 24 24"><path d="M4 5h16v11H9l-5 4z" fill={C.blue} /></svg>,
  like: <svg width="52" height="52" viewBox="0 0 24 24"><path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 7.5 2.8C19.5 15.4 12 20 12 20z" fill={C.red} /></svg>,
  follow: <svg width="52" height="52" viewBox="0 0 24 24"><circle cx="10" cy="8" r="4" fill={C.ink} /><path d="M2.5 20a7.5 7.5 0 0 1 15 0z" fill={C.ink} /><path d="M19 7v6M16 10h6" stroke={C.orange} strokeWidth="2.4" strokeLinecap="round" /></svg>,
};

const Outro: React.FC<{ f: number }> = ({ f }) => {
  const t = f / FPS;
  const items: [keyof typeof ICON, string, number][] = [['save', 'Save & cobain', 125.9], ['comment', 'Bingung? Tanya di komentar', 128.1], ['like', 'Like', 130.8], ['follow', 'Follow', 131.6]];
  return (
    <Win f={f} a={125.2} b={136}>
      {t < 134.0 ? <Head f={f} t={125.4} y={350} text="Coba *sekarang" /> : <Head f={f} t={134.0} y={350} text="Terima *kasih" />}
      {items.map(([k, label, tt], i) => {
        const beat = Math.max(0, Math.sin((t - tt) * 5)) * O(f, tt, tt + 0.2) * (1 - O(f, tt + 1.2, tt + 1.6));
        return (
          <div key={k} style={{ position: 'absolute', left: AREA.x, top: 490 + i * 160, width: AREA.w, height: 132, background: '#fff', borderRadius: 32, boxShadow: soft, display: 'flex', alignItems: 'center', gap: 26, padding: '0 34px', fontFamily: SANS, fontSize: 40, fontWeight: 700, color: C.ink, ...popStyle(f, tt, 0.8) }}>
            <div style={{ transform: `scale(${1 + 0.18 * beat})` }}>{ICON[k]}</div>
            {label}
          </div>
        );
      })}
    </Win>
  );
};

export const Scenes: React.FC<{ f: number }> = ({ f }) => (
  <>
    <Overview f={f} />
    <Tools f={f} />
    <Extra f={f} />
    <SetupPhone f={f} />
    <SetupSide f={f} />
    <Production f={f} />
    <Easier f={f} />
    <Outro f={f} />
  </>
);

/** sound cues (seconds), used by sfx.tsx */
export const POPS = [12.4, 13.1, 13.9, 18.6, 19.2, 25.8, 30.8, 39.6, 40.5, 42.0, 43.7, 45.2, 51.6, 55.35, 58.85, 59.55, 63.2, 68.0, 69.0, 69.8, 87.1, 91.3, 93.5, 95.4, 102.3, 107.5, 112.3, 117.6, 119.3, 122.6, 123.2, 125.9, 128.1, 130.8, 131.6];
export const WHOOSH = [14.5, 37.3, 49.5, 64.5, 84.0, 118.4, 125.2];
export const TYPING: [number, number][] = [[60.4, 62.1], [86.0, 99.6], [105.3, 106.4], [116.3, 117.1]];
export const DING = [110.4, 134.0];
