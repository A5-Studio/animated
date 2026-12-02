import React from 'react';
import { Img, OffthreadVideo, Sequence, staticFile } from 'remotion';
import { Chat, Msg, Phone, Player, Recording, Screen } from './phone';
import { AREA, C, FPS, MONO, PHONE, SANS, SERIF, SIDE, holdT, s, seqFrom, soft } from './theme';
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
  <Win f={f} a={37.3} b={49.35}>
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
  const chat = t >= 57.4 && t < 62.05;
  const drive = t >= 62.05;
  const rows: [number, number, number][] = [[65.47, 66.47, 0.19], [66.47, 67.27, 0.275], [67.27, 67.77, 0.36], [67.77, 73.47, 0.19], [73.47, 78.27, 0.275], [78.27, 81.27, 0.36]];
  return (
    <Win f={f} a={49.4} b={81.27}>
      <div style={{ position: 'absolute', inset: 0, ...phoneIn(f, 49.5) }}>
        <Phone x={PHONE.x} y={PHONE.y} w={PHONE.w} h={PHONE.h}>
          {!chat && !drive && <Recording f={f} from={50.0} />}
          {chat && (
            <Chat f={f} msgs={[
              { kind: 'me', text: 'Install semua alat pendukung: Remotion, FFmpeg, Playwright + Chromium, faster-whisper, OmniVoice', t0: 57.75, t1: 59.9 },
              { kind: 'think', t: 60.2, t1: 60.9 },
              { kind: 'ai', text: 'Siap, sudah terpasang:', t: 60.9, lines: [['Remotion', 61.05], ['FFmpeg', 61.2], ['Playwright + Chromium', 61.35], ['faster-whisper', 61.5], ['OmniVoice', 61.65]] },
            ]} />
          )}
          {drive && (
            <div style={{ position: 'absolute', inset: 0 }}>
              <Screen src="img/drive.png" />
              {rows.map(([a, b, y], i) => {
                const k = O(f, a, a + 0.2) * (1 - O(f, b - 0.1, b));
                return k > 0 ? <div key={i} style={{ position: 'absolute', left: '3%', right: '3%', top: `${y * 100}%`, height: '6.6%', borderRadius: 14, background: `rgba(245,180,0,${0.16 * k})`, boxShadow: `0 0 0 ${5 * k}px rgba(245,180,0,${0.9 * k})` }} /> : null;
              })}
              <Player f={f} a={68.77} b={73.37} src="img/reference.mp4" title="Reference / video-referensi.mp4" />
            </div>
          )}
        </Phone>
      </div>
    </Win>
  );
};

const SetupSide: React.FC<{ f: number }> = ({ f }) => (
  <>
    <Win f={f} a={49.4} b={53.87}>
      <SideHead f={f} t={49.6} text="Masuk menu *Code" />
      <div style={{ position: 'absolute', left: SIDE.x, top: 560 }}><Pill f={f} t={51.6}>Menu → Code</Pill></div>
      <div style={{ position: 'absolute', left: SIDE.x, top: 650, width: SIDE.w, fontFamily: SANS, fontSize: 30, color: C.sub, opacity: O(f, 52.4, 52.8) }}>di aplikasi Claude di HP</div>
    </Win>
    <Win f={f} a={53.87} b={57.4}>
      <SideHead f={f} t={53.95} text="Pastikan *terhubung" />
      {([['logos/github.png', 'GitHub', 'akun terhubung', 56.01, true], ['logos/drive.png', 'Google Drive', 'akun terhubung', 56.71, false]] as [string, string, string, number, boolean][]).map(([src, a, b, t], i) => (
        <div key={a} style={{ position: 'absolute', left: SIDE.x, top: 560 + i * 140, width: SIDE.w, height: 116, background: '#fff', borderRadius: 28, boxShadow: soft, display: 'flex', alignItems: 'center', gap: 18, padding: '0 22px', fontFamily: SANS, ...popStyle(f, t, 0.8) }}>
          <Logo src={src} size={64} round={i === 0} pad={i === 1 ? 4 : 0} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 30, fontWeight: 700 }}>{a}</div>
            <div style={{ fontSize: 24, color: C.sub }}>{b}</div>
          </div>
          <div style={{ transform: `scale(${P(f, t + 0.25)})` }}><Check size={44} /></div>
        </div>
      ))}
    </Win>
    <Win f={f} a={57.4} b={62.05}>
      <SideHead f={f} t={57.5} text="Minta Claude *install" />
      <div style={{ position: 'absolute', left: SIDE.x, top: 590, width: SIDE.w, fontFamily: SANS, fontSize: 30, color: C.sub, opacity: O(f, 59.6, 60.0) }}>semua alat pendukung tadi, cukup lewat chat</div>
    </Win>
    <Win f={f} a={62.05} b={81.27}>
      <SideHead f={f} t={62.07} text="Siapin *3_folder" />
      {([['Reference', 'Video referensi + aturan safe zone Reels & TikTok', C.blue, 65.47, 67.77, 73.47], ['Assets', 'Footage yang aku rekam + logo ChatGPT & Claude', C.orange, 66.47, 73.47, 78.27], ['Output', 'Tempat simpan file yang sudah di-edit', C.green, 67.27, 78.27, 81.37]] as [string, string, string, number, number, number][]).map(([a, d, c, t, da, db], i) => {
        const t0 = f / FPS;
        const dim = t0 >= 67.77 && !(t0 >= da && t0 < db) ? 0.4 : 1;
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

// produksi: brief -> MP4 -> watch -> revisions until ready -> thumbnail (new-timeline seconds)
const PROD: Msg[] = [
  { kind: 'me', text: BRIEF, t0: 83.47, t1: 97.07 },
  { kind: 'think', t: 97.47, t1: 99.77, steps: ['Memotong footage…', 'Bikin suara AI…', 'Render video…'] },
  { kind: 'mp4', t: 99.77, text: 'Udah jadi 🎬', name: 'weekly-meeting-ai.mp4', meta: '1:26 · MP4', tap: 101.27 },
  { kind: 'me', text: 'Suara timnya kurang gede', t0: 102.77, t1: 103.87 },
  { kind: 'think', t: 104.17, t1: 104.97 },
  { kind: 'mp4', t: 104.97, text: 'Udah aku gedein 👍', name: 'weekly-meeting-ai-v2.mp4', meta: '1:26 · MP4' },
  { kind: 'me', text: 'Captionnya digedein juga ya', t0: 106.4, t1: 107.3 },
  { kind: 'think', t: 107.6, t1: 108.15 },
  { kind: 'mp4', t: 108.15, text: 'Siap, sudah 👌', name: 'weekly-meeting-ai-v3.mp4', meta: '1:26 · MP4', ready: 111.9 },
  { kind: 'me', text: 'Mantap, udah pas!', t0: 110.6, t1: 111.3 },
  { kind: 'me', text: 'Bikinin thumbnail juga ya', t0: 113.77, t1: 114.57 },
  { kind: 'think', t: 114.75, t1: 115.1 },
  { kind: 'img', t: 115.1, text: 'Ini thumbnailnya:', name: 'thumbnail.png' },
];

/** small card playing the original (pre-marketing) video, under the "Referensi" pill */
const RefCard: React.FC<{ f: number; a: number; b: number }> = ({ f, a, b }) => {
  const k = P(f, a, 170) * (1 - O(f, b - 0.25, b));
  if (k <= 0.001) return null;
  return (
    <div style={{ position: 'absolute', left: SIDE.x + 210, top: 600, width: 190, height: 338, borderRadius: 22, overflow: 'hidden', background: '#000', boxShadow: soft, border: '4px solid #fff', opacity: Math.min(1, k * 1.4), transform: `scale(${0.7 + 0.3 * k}) rotate(${(1 - k) * 6 + 2}deg)` }}>
      <Sequence from={seqFrom(a)} durationInFrames={s(b - a) + 2} layout="none">
        <OffthreadVideo muted src={staticFile('img/reference.mp4')} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
      </Sequence>
    </div>
  );
};

/** the thumbnail opened full screen in the phone, with the safe-zone guide (during the "thumb" pause) */
const ThumbView: React.FC<{ ht: number }> = ({ ht }) => {
  if (ht < 0) return null;
  const k = Math.min(1, ht / 0.3);
  const g = Math.min(1, Math.max(0, (ht - 0.8) / 0.3));
  return (
    <div style={{ position: 'absolute', inset: 0, background: '#000', opacity: k, transform: `scale(${0.85 + 0.15 * k})` }}>
      {/* the whole 9:16 thumbnail, centred (the phone screen is taller), with the safe-zone guide on it */}
      <div style={{ position: 'absolute', left: 0, right: 0, top: '50%', transform: 'translateY(-50%)', aspectRatio: '9 / 16' }}>
        <Img src={staticFile('img/thumbnail.jpg')} style={{ width: '100%', height: '100%', display: 'block' }} />
        <div style={{ position: 'absolute', left: '5.6%', top: '13.5%', width: '72.2%', height: '69.8%', border: '3px dashed #F5B400', borderRadius: 6, opacity: g }} />
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 70, display: 'flex', justifyContent: 'center', opacity: g, transform: `translateY(${(1 - g) * 16}px)` }}>
        <div style={{ background: C.green, color: '#fff', fontFamily: SANS, fontWeight: 700, fontSize: 20, padding: '8px 16px', borderRadius: 20 }}>✓ Aman di safe zone</div>
      </div>
    </div>
  );
};

const Production: React.FC<{ f: number; o: number }> = ({ f, o }) => {
  const t = f / FPS;
  const rev = t < 108.15 ? 1 : t < 110.0 ? 2 : 3;
  const ht = holdT('thumb', o);
  return (
    <>
      <Win f={f} a={81.37} b={115.77}>
        <div style={{ position: 'absolute', inset: 0, ...phoneIn(f, 81.47) }}>
          <Phone x={PHONE.x} y={PHONE.y} w={PHONE.w} h={PHONE.h}>
            <Chat f={f} msgs={PROD} tapAt={ht >= 0 ? 115.4 : undefined} />
            <Player f={f} a={101.37} b={102.77} />
            <ThumbView ht={ht} />
          </Phone>
        </div>
      </Win>
      <Win f={f} a={81.37} b={96.27}>
        <SideHead f={f} t={81.47} text="Tahap *produksi" />
        <div style={{ position: 'absolute', left: SIDE.x, top: 560, width: SIDE.w, fontFamily: SANS, fontSize: 30, color: C.sub, opacity: O(f, 83.37, 83.77) }}>Jelasin semuanya detail:</div>
        {([['Referensi', 84.57], ['Tambahan', 88.77], ['Dialog', 90.97], ['Logo', 92.87]] as [string, number][]).map(([a, tt], i) => (
          <div key={a} style={{ position: 'absolute', left: SIDE.x, top: 630 + i * 92 }}><Pill f={f} t={tt} bg={C.tag} color={C.ink}>{a}</Pill></div>
        ))}
        <RefCard f={f} a={85.17} b={88.67} />
      </Win>
      <Win f={f} a={96.27} b={101.07}>
        <SideHead f={f} t={96.37} text="Minta Claude *edit" />
        <div style={{ position: 'absolute', left: SIDE.x, top: 560 }}><Pill f={f} t={99.87} bg={C.green}>Jadi MP4</Pill></div>
      </Win>
      <Win f={f} a={101.07} b={106.2}>
        <SideHead f={f} t={101.17} text="Tonton, lalu *revisi" accent={C.orange} />
        <div style={{ position: 'absolute', left: SIDE.x, top: 640, width: SIDE.w, fontFamily: SANS, fontSize: 30, color: C.sub, opacity: O(f, 102.07, 102.47) }}>Bagian mana yang kurang, jelasin aja lagi lewat chat</div>
      </Win>
      <Win f={f} a={106.2} b={112.6}>
        <SideHead f={f} t={106.3} text="Revisi sampai *siap" accent={C.green} />
        <div style={{ position: 'absolute', left: SIDE.x, top: 660 }}>
          <Pill f={f} t={106.45} bg={C.orange}>🔁 Revisi ×{rev}</Pill>
        </div>
        <div style={{ position: 'absolute', left: SIDE.x, top: 752 }}>
          <Pill f={f} t={111.9} bg={C.green}>✓ Siap upload</Pill>
        </div>
      </Win>
      <Win f={f} a={112.6} b={115.77}>
        <SideHead f={f} t={112.7} text="Plus *thumbnail" />
      </Win>
    </>
  );
};

/* ------------------------------------------------------------------ */
/* Penutup                                                             */
/* ------------------------------------------------------------------ */
const Easier: React.FC<{ f: number }> = ({ f }) => {
  const bars: [string, number, number, number][] = [['Video 1', 400, 260, 116.77], ['Video 2', 0, 260, 120.07], ['Video 3', 0, 230, 120.67]];
  const pulse = O(f, 118.37, 118.57) * (1 - O(f, 119.07, 119.37));
  return (
    <Win f={f} a={115.87} b={122.67}>
      <Head f={f} t={116.07} y={340} size={80} text="Awalnya *ribet," accent={C.orange} />
      <Head f={f} t={121.87} y={430} size={80} text="lalu makin *mudah" accent={C.green} />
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
        <div style={{ display: 'flex', gap: 24, marginTop: 30, fontSize: 26, color: C.sub, opacity: O(f, 117.07, 117.47) }}>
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
  const items: [keyof typeof ICON, string, number][] = [['save', 'Save & cobain', 123.37], ['comment', 'Bingung? Tanya di komentar', 125.57], ['like', 'Like', 128.27], ['follow', 'Follow', 129.07]];
  return (
    <Win f={f} a={122.67} b={136}>
      {t < 131.47 ? <Head f={f} t={122.87} y={350} text="Coba *sekarang" /> : <Head f={f} t={131.47} y={350} text="Terima *kasih" />}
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

export const Scenes: React.FC<{ f: number; o: number }> = ({ f, o }) => (
  <>
    <Overview f={f} />
    <Tools f={f} />
    <Extra f={f} />
    <SetupPhone f={f} />
    <SetupSide f={f} />
    <Production f={f} o={o} />
    <Easier f={f} />
    <Outro f={f} />
  </>
);

/** sound cues (seconds), used by sfx.tsx */
export const POPS = [12.4, 13.1, 13.9, 18.6, 19.2, 25.8, 30.8, 39.6, 40.5, 42.0, 43.7, 45.2, 51.6, 56.26, 56.96, 60.9, 65.47, 66.47, 67.27, 84.57, 88.77, 90.97, 92.87, 99.77, 104.97, 106.45, 108.15, 110.0, 115.1, 116.77, 120.07, 120.67, 123.37, 125.57, 128.27, 129.07];
export const WHOOSH = [14.5, 37.3, 49.5, 62.05, 81.47, 115.87, 122.67];
export const TYPING: [number, number][] = [[57.75, 59.9], [83.47, 97.07], [102.77, 103.87], [106.4, 107.3], [110.6, 111.3], [113.77, 114.57]];
export const DING = [111.9, 131.47];
