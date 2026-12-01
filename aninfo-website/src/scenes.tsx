import React from 'react';
import { C, MONO, Mode, SANS, SERIF, s, soft } from './theme';
import {
  At, BoothIcon, Card, Check, Cross, FileIcon, Headline, HotelIcon, HouseIcon, O, OfficeIcon, P, Pill, PinIcon, Ring, SegmentTag,
  ServerIcon, Tag, rise,
} from './ui';

/*
 * AI (An Info) look: cream paper, soft white cards, serif headlines, one accent per scene.
 * Every time is in seconds of public/source.mp4 (the cut from scripts/cut.py).
 * 'split' scenes draw into the top 1080 x STAGE_H (keep content in local y 230-780),
 * 'anim' scenes into the full 1080x1920 (keep content in local y 250-1460).
 */
export const STAGE_H = 860;
export type Scene = { from: number; to: number; mode: 'split' | 'anim'; C: React.FC<{ f: number }> };

/* outro (last take) word times, from scripts/transcript.json */
export const OUT = {
  vo: 89.81, // the closing VO (recorded separately) starts here; the face is off screen from the recap on
  apakah: 93.4, // after "Dengan analogi tadi, apakah kamu makin ngerti konsep website?": the recap gives way to the comment card
  ngerti: 92.14,
  komentar: 94.06, // "Coba jawab di komentar ya."
  like: 96.14, // "Jangan lupa like dan follow sebelum scroll konten lain."
  follow: 96.94,
  end: 99.3,
};
export const TOTAL = s(OUT.end);

/* 1. Opening: talking head full screen, with the segment mark on top    */
/* ------------------------------------------------------------------ */
export const OPEN_END = 4.3; // "Aku ibaratin website sebagai sebuah bangunan" starts the split
/** drawn over the full-screen face during the opening */
export const OpeningMark: React.FC<{ f: number }> = ({ f }) => {
  const o = O(f, 0, 0.3) * (1 - O(f, OPEN_END - 0.2, OPEN_END + 0.1));
  if (o <= 0) return null;
  return (
    <At x={540} y={262} s={0.96 + 0.04 * o} o={o}>
      <SegmentTag topic="Istilah Web" size={28} />
    </At>
  );
};

/* ------------------------------------------------------------------ */
/* 2. Website = bangunan                                               */
/* ------------------------------------------------------------------ */
const Building: React.FC<{ f: number }> = ({ f }) => {
  const items: [React.FC<{ size?: number }>, string, number, number][] = [
    [HouseIcon, 'Rumah', 8.5, 9.3],
    [HotelIcon, 'Hotel', 9.3, 9.96],
    [OfficeIcon, 'Perkantoran', 9.96, 10.8],
    [BoothIcon, 'Pos satpam', 11.9, 12.6],
  ];
  return (
    <>
      <Headline f={f} t={4.4} y={250} size={84} lines={['Website itu kayak', '*bangunan']} accent={C.orange} />
      <div style={{ position: 'absolute', left: 70, right: 70, top: 490, display: 'flex', justifyContent: 'space-between' }}>
        {items.map(([Icon, label, t, end], i) => (
          <div key={i} style={{ ...rise(f, t - 0.15) }}>
            <Ring f={f} a={t} b={end} r={30}>
              <div style={{ width: 210, height: 250, background: C.card, borderRadius: 30, boxShadow: soft, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14 }}>
                <Icon size={120} />
                <div style={{ fontFamily: SANS, fontWeight: 650, fontSize: 28, color: C.ink }}>{label}</div>
              </div>
            </Ring>
          </div>
        ))}
      </div>
    </>
  );
};

/* ------------------------------------------------------------------ */
/* 3. Tanah = server                                                   */
/* ------------------------------------------------------------------ */
const Land: React.FC<{ w: number; h: number; style?: React.CSSProperties; children?: React.ReactNode }> = ({ w, h, style, children }) => (
  <div style={{ position: 'relative', width: w, height: h, background: C.land, borderRadius: 18, boxShadow: 'inset 0 -4px 0 rgba(31,30,28,0.08)', ...style }}>{children}</div>
);

const Server: React.FC<{ f: number }> = ({ f }) => {
  const swap = O(f, 17.0, 17.5); // "server": the land becomes a server
  const files: [string, string, number][] = [['</>', 'kode', 21.9], ['▧', 'gambar', 23.1], ['…', 'dll.', 24.0]];
  return (
    <>
      <div style={{ opacity: 1 - swap }}>
        <Headline f={f} t={13.1} y={250} size={84} lines={['Bangunan butuh', '*tanah']} accent={C.green} />
        <div style={{ position: 'absolute', left: 290, top: 470, ...rise(f, 13.6) }}>
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: -14, position: 'relative', zIndex: 1 }}>
            <HouseIcon size={190} />
          </div>
          <div style={{ opacity: O(f, 14.9, 15.3) }}>
            <Land w={500} h={70} />
          </div>
        </div>
      </div>
      <div style={{ opacity: swap }}>
        <Headline f={f} t={16.0} y={250} size={84} lines={['Tanah = *server']} />
        <Card style={{ left: 150, top: 380, width: 780, height: 380 }}>
          <div style={{ position: 'absolute', left: 40, top: 40, display: 'flex', alignItems: 'center', gap: 22, ...rise(f, 18.2) }}>
            <div style={{ width: 120, height: 120, borderRadius: 30, background: C.blueSoft, display: 'grid', placeItems: 'center' }}>
              <ServerIcon size={86} color={C.blue} fill="#fff" />
            </div>
            <div>
              <div style={{ fontFamily: SERIF, fontWeight: 500, fontSize: 52, letterSpacing: -1 }}>Server</div>
              <div style={{ fontSize: 28, color: C.sub, fontWeight: 500 }}>komputer tempat naruh isi website</div>
            </div>
          </div>
          <div style={{ position: 'absolute', left: 40, right: 40, top: 220, display: 'flex', gap: 18 }}>
            {files.map(([icon, label, t], i) => (
              <div key={i} style={{ flex: 1, ...rise(f, t - 0.15) }}>
                <Ring f={f} a={t} b={t + 1.0} r={20} pad="-6px">
                  <div style={{ height: 100, background: C.paper, borderRadius: 20, border: `2px solid ${C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, fontSize: 30, fontWeight: 650 }}>
                    <span style={{ fontFamily: MONO, color: C.blue, fontSize: 28 }}>{icon}</span>
                    {label}
                  </div>
                </Ring>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </>
  );
};

/* ------------------------------------------------------------------ */
/* 4. Title card: who provides the land? Hosting                       */
/* ------------------------------------------------------------------ */
const HostingTitle: React.FC<{ f: number }> = ({ f }) => {
  const p = O(f, 28.4, 28.8);
  return (
    <>
      <Headline f={f} t={25.0} y={420} size={92} lines={['Tanahnya', 'siapa yang', '*nyediain?']} accent={C.green} />
      <Card style={{ left: 190, top: 860, width: 700, height: 300, opacity: p, transform: `translateY(${(1 - p) * 40}px)` }}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 44, textAlign: 'center' }}>
          <Tag>penyedia server</Tag>
        </div>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 110, textAlign: 'center', fontFamily: SERIF, fontWeight: 500, fontSize: 130, letterSpacing: -4, color: C.blue }}>
          Hosting
        </div>
      </Card>
    </>
  );
};

/* ------------------------------------------------------------------ */
/* 5. Hosting = developer perumahan                                    */
/* ------------------------------------------------------------------ */
const Developer: React.FC<{ f: number }> = ({ f }) => {
  const split = O(f, 38.0, 39.0); // "dibagi-bagi jadi kecil-kecil"
  const eq = O(f, 40.5, 40.9); // "itu tugasnya si hosting"
  const cols = 4;
  const rows = 2;
  const W = 760;
  const H = 300;
  const gap = 20 * split;
  const cw = (W - gap * (cols - 1)) / cols;
  const ch = (H - gap * (rows - 1)) / rows;
  return (
    <>
      <div style={{ opacity: 1 - eq }}>
        <Headline f={f} t={33.9} y={250} size={80} lines={['Kayak *developer', '*perumahan']} accent={C.orange} />
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 262, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 18, opacity: eq }}>
        <Pill tone="blue" size={40}>Hosting</Pill>
        <span style={{ fontFamily: SERIF, fontSize: 60, color: C.sub }}>=</span>
        <Pill tone="orange" size={40}>Developer perumahan</Pill>
      </div>
      <Card style={{ left: 120, top: 420, width: 840, height: 360, ...rise(f, 29.6) }}>
        <div style={{ position: 'absolute', left: 40, top: 30, width: W, height: H }}>
          {Array.from({ length: rows * cols }).map((_, i) => {
            const r = Math.floor(i / cols);
            const c = i % cols;
            const t = 42.4 + i * 0.45; // "ke berbagai orang yang membutuhkan"
            const p = P(f, t);
            return (
              <div key={i} style={{ position: 'absolute', left: c * (cw + gap), top: r * (ch + gap), width: cw, height: ch }}>
                <Land w={cw} h={ch} style={{ borderRadius: split > 0.5 ? 16 : 6 }}>
                  <div style={{ position: 'absolute', left: '50%', top: '50%', transform: `translate(-50%, -50%) scale(${p})` }}>
                    <div style={{ width: 70, height: 70, borderRadius: 18, background: '#fff', boxShadow: soft, display: 'grid', placeItems: 'center' }}>
                      <ServerIcon size={50} color={C.blue} fill={C.blueSoft} />
                    </div>
                  </div>
                </Land>
              </div>
            );
          })}
        </div>
        <div style={{ position: 'absolute', right: 30, top: 18, opacity: O(f, 37.3, 37.7) * (1 - O(f, 40.3, 40.6)) }}>
          <Tag>tanah lebar → dibagi-bagi</Tag>
        </div>
      </Card>
    </>
  );
};

/* ------------------------------------------------------------------ */
/* 6. Koordinat, then IP address                                       */
/* ------------------------------------------------------------------ */
const Coord: React.FC<{ f: number }> = ({ f }) => {
  const lines: [string, string, number, number][] = [
    ['Lintang', '6°12′31″ LS', 52.5, 53.9],
    ['Bujur', '106°49′22″ BT', 53.9, 55.3],
  ];
  return (
    <>
      <Headline f={f} t={50.0} y={250} size={80} lines={['Tanah punya', '*koordinat']} accent={C.green} />
      <Card style={{ left: 110, top: 440, width: 330, height: 330, ...rise(f, 50.3) }}>
        <div style={{ position: 'absolute', inset: 0, background: '#EEF2E4' }} />
        <div style={{ position: 'absolute', left: -20, right: -20, top: 170, height: 26, background: '#fff', transform: 'rotate(-12deg)' }} />
        <div style={{ position: 'absolute', top: -20, bottom: -20, left: 190, width: 22, background: '#fff', transform: 'rotate(8deg)' }} />
        <At x={160} y={130} s={P(f, 50.8)}><PinIcon size={70} /></At>
      </Card>
      <div style={{ position: 'absolute', left: 480, top: 440, display: 'flex', flexDirection: 'column', gap: 18 }}>
        {lines.map(([k, v, a, b], i) => (
          <div key={i} style={rise(f, a - 0.2)}>
            <Ring f={f} a={a} b={b} r={22}>
              <div style={{ width: 480, background: C.card, borderRadius: 22, boxShadow: soft, padding: '16px 26px' }}>
                <div style={{ fontSize: 24, color: C.sub, fontWeight: 500 }}>{k}</div>
                <div style={{ fontFamily: MONO, fontSize: 40, color: C.ink }}>{v}</div>
              </div>
            </Ring>
          </div>
        ))}
        <div style={{ ...rise(f, 59.0) }}>
          <Pill tone="red" size={30}><Cross size={30} /> susah dihafalkan</Pill>
        </div>
      </div>
    </>
  );
};

const IpScene: React.FC<{ f: number }> = ({ f }) => {
  const ip = '192.168.10.27';
  const typed = Math.max(3, Math.floor(ip.length * O(f, 65.5, 66.9)));
  return (
    <>
      <Headline f={f} t={60.4} y={250} size={80} lines={['Di website namanya', '*IP_address']} />
      <Card style={{ left: 150, top: 470, width: 780, height: 220, ...rise(f, 63.2) }}>
        <div style={{ position: 'absolute', left: 36, top: 28 }}>
          <Tag style={{ opacity: O(f, 64.0, 64.3) }}>Internet Protocol</Tag>
        </div>
        <div style={{ position: 'absolute', left: 36, top: 92, fontFamily: MONO, fontSize: 84, color: C.ink, letterSpacing: -1 }}>
          {ip.slice(0, typed)}
          <span style={{ color: C.blue, opacity: f % 30 < 15 ? 1 : 0 }}>|</span>
        </div>
      </Card>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 720, display: 'flex', justifyContent: 'center', ...rise(f, 68.3) }}>
        <Pill tone="red" size={30}><Cross size={30} /> susah diingat</Pill>
      </div>
    </>
  );
};

/* ------------------------------------------------------------------ */
/* 7. Title card: the IP is wrapped in a domain                        */
/* ------------------------------------------------------------------ */
const DomainWrap: React.FC<{ f: number }> = ({ f }) => {
  const wrap = O(f, 72.7, 73.5); // "dibungkus"
  const url = 'www.tokoku.com';
  const typed = Math.floor(url.length * O(f, 76.0, 77.4));
  return (
    <>
      <Headline f={f} t={69.7} y={330} size={92} lines={['IP-nya dibungkus', 'jadi *domain']} />
      {/* browser: the IP fades back, the domain is typed in front */}
      <Card style={{ left: 120, top: 640, width: 840, height: 330, ...rise(f, 71.0) }}>
        <div style={{ height: 70, background: C.paper, borderBottom: `2px solid ${C.line}`, display: 'flex', alignItems: 'center', gap: 12, padding: '0 28px' }}>
          {['#EA6B5E', '#F2C14E', '#62B66B'].map((c) => <div key={c} style={{ width: 20, height: 20, borderRadius: 20, background: c }} />)}
        </div>
        <div style={{ position: 'absolute', left: 40, right: 40, top: 110, height: 110, borderRadius: 60, background: C.tag, display: 'flex', alignItems: 'center', padding: '0 36px', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', left: 36, fontFamily: MONO, fontSize: 48, color: C.sub, opacity: 1 - wrap, transform: `translateY(${wrap * -30}px)` }}>192.168.10.27</div>
          <div style={{ position: 'absolute', left: 36, fontFamily: SANS, fontWeight: 650, fontSize: 54, color: C.ink, opacity: wrap }}>
            {url.slice(0, typed)}
            <span style={{ color: C.blue, opacity: f % 30 < 15 ? 1 : 0 }}>|</span>
          </div>
        </div>
        <div style={{ position: 'absolute', left: 40, top: 250, display: 'flex', gap: 14, opacity: O(f, 75.0, 75.3) }}>
          <Pill tone="blue" size={28}>domain</Pill>
          <Tag>→ menunjuk ke 192.168.10.27</Tag>
        </div>
      </Card>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1030, display: 'flex', justifyContent: 'center', ...rise(f, 77.5) }}>
        <Pill tone="green" size={34}><Check size={34} /> gampang diingat</Pill>
      </div>
    </>
  );
};

/* ------------------------------------------------------------------ */
/* 8. Domain = alamat                                                  */
/* ------------------------------------------------------------------ */
const Address: React.FC<{ f: number }> = ({ f }) => {
  const eq = O(f, 86.1, 86.5);
  return (
    <>
      <div style={{ opacity: 1 - eq }}>
        <Headline f={f} t={79.2} y={250} size={80} lines={['Rumah punya', '*alamat']} accent={C.orange} />
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 262, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 18, opacity: eq }}>
        <Pill tone="blue" size={40}>Domain</Pill>
        <span style={{ fontFamily: SERIF, fontSize: 60, color: C.sub }}>=</span>
        <Pill tone="orange" size={40}>Alamat</Pill>
      </div>
      <Card style={{ left: 120, top: 440, width: 840, height: 330, ...rise(f, 80.0) }}>
        <div style={{ position: 'absolute', left: 40, top: 60 }}>
          <HouseIcon size={200} />
        </div>
        <div style={{ position: 'absolute', left: 290, top: 60, right: 40 }}>
          <div style={rise(f, 82.6)}>
            <Ring f={f} a={82.8} b={85.4} r={20}>
              <div style={{ background: C.orangeSoft, borderRadius: 20, padding: '16px 24px' }}>
                <div style={{ fontFamily: SERIF, fontWeight: 500, fontSize: 46, letterSpacing: -1 }}>Jl. Sudirman No. 1</div>
                <div style={{ fontSize: 28, color: C.sub, fontWeight: 500, opacity: O(f, 84.0, 84.3) }}>RT/RW dan sebagainya</div>
              </div>
            </Ring>
          </div>
          <div style={{ marginTop: 24, ...rise(f, 86.4) }}>
            <div style={{ background: C.blueSoft, borderRadius: 20, padding: '16px 24px', fontWeight: 650, fontSize: 40, color: C.blue }}>www.tokoku.com</div>
          </div>
        </div>
      </Card>
    </>
  );
};

/* ------------------------------------------------------------------ */
/* 9. Recap: all five analogies                                        */
/* ------------------------------------------------------------------ */
export const RECAP: [string, string][] = [
  ['Website', 'Bangunan'],
  ['Server', 'Tanah'],
  ['Hosting', 'Developer perumahan'],
  ['IP address', 'Koordinat'],
  ['Domain', 'Alamat'],
];
export const RECAP_AT = 88.0;
export const RECAP_STEP = 0.5;

const Recap: React.FC<{ f: number }> = ({ f }) => (
  <>
    <Headline f={f} t={RECAP_AT - 0.1} y={300} size={100} lines={['*Ringkasnya']} />
    <Card style={{ left: 110, top: 470, width: 860, height: 760, ...rise(f, RECAP_AT) }}>
      {RECAP.map(([a, b], i) => {
        const t = RECAP_AT + 0.4 + i * RECAP_STEP;
        return (
          <div key={i} style={{ position: 'absolute', left: 44, right: 44, top: 40 + i * 140, height: 120, display: 'flex', alignItems: 'center', gap: 22, borderBottom: i < RECAP.length - 1 ? `2px solid ${C.line}` : 'none', ...rise(f, t, 24) }}>
            <div style={{ width: 300 }}>
              <Pill tone="blue" size={34}>{a}</Pill>
            </div>
            <span style={{ fontFamily: SERIF, fontSize: 56, color: C.faint }}>=</span>
            <span style={{ fontFamily: SERIF, fontWeight: 500, fontSize: b.length > 12 ? 46 : 54, letterSpacing: -1, color: C.ink }}>{b}</span>
          </div>
        );
      })}
    </Card>
  </>
);

/* ------------------------------------------------------------------ */
/* 10. Outro: comment prompt                                           */
/* ------------------------------------------------------------------ */
const Outro: React.FC<{ f: number }> = ({ f }) => {
  const prompt = O(f, OUT.komentar, OUT.komentar + 0.3);
  return (
    <>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 300, display: 'flex', justifyContent: 'center', gap: 14, ...rise(f, OUT.apakah + 0.1) }}>
        {RECAP.map(([a]) => <Tag key={a}>{a}</Tag>)}
      </div>
      <Card style={{ left: 110, top: 400, width: 860, height: 470, ...rise(f, OUT.apakah + 0.2) }}>
        <div style={{ position: 'absolute', left: 48, top: 40, fontFamily: SANS, fontWeight: 700, fontSize: 26, letterSpacing: 1.5, color: C.blue }}>GILIRAN KAMU</div>
        <div style={{ position: 'absolute', left: 48, right: 48, top: 92, fontFamily: SERIF, fontWeight: 500, fontSize: 84, lineHeight: 1.02, letterSpacing: -2.5 }}>
          Makin <span style={{ color: f >= s(OUT.ngerti) ? C.blue : C.ink }}>ngerti</span> konsep website?
        </div>
        <div style={{ position: 'absolute', left: 48, right: 48, top: 340, height: 90, borderRadius: 60, background: C.tag, display: 'flex', alignItems: 'center', padding: '0 14px 0 32px', opacity: prompt }}>
          <span style={{ flex: 1, fontSize: 36, color: C.sub, fontWeight: 500 }}>Jawab di komentar…</span>
          <div style={{ width: 64, height: 64, borderRadius: 64, background: C.blue, display: 'grid', placeItems: 'center', color: '#fff', fontSize: 36, fontWeight: 700 }}>↑</div>
        </div>
      </Card>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 960, display: 'flex', justifyContent: 'center', gap: 22 }}>
        <div style={rise(f, OUT.like)}><Pill tone="white" size={40}>♥ Like</Pill></div>
        <div style={rise(f, OUT.follow)}><Pill tone="blue" size={40}>+ Follow</Pill></div>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1080, textAlign: 'center', fontFamily: SANS, fontSize: 32, color: C.sub, fontWeight: 500, ...rise(f, OUT.follow + 0.3) }}>
        sebelum scroll konten lain
      </div>
    </>
  );
};

export const SCENES: Scene[] = [
  { from: 0, to: 12.8, mode: 'split', C: Building },
  { from: 12.8, to: 24.9, mode: 'split', C: Server },
  { from: 24.9, to: 29.4, mode: 'anim', C: HostingTitle },
  { from: 29.4, to: 47.2, mode: 'split', C: Developer },
  { from: 49.8, to: 60.2, mode: 'split', C: Coord },
  { from: 60.2, to: 69.5, mode: 'split', C: IpScene },
  { from: 69.5, to: 78.7, mode: 'anim', C: DomainWrap },
  { from: 78.7, to: RECAP_AT - 0.1, mode: 'split', C: Address },
  { from: RECAP_AT - 0.1, to: OUT.apakah, mode: 'anim', C: Recap },
  { from: OUT.apakah, to: OUT.end, mode: 'anim', C: Outro },
];

/** layout per beat; 'full' is the opening and the turn ("Terus, rumah kan berdiri di sebuah tanah"); anim from the recap to the end (closing VO, no picture) */
export const LAYOUT: [number, Mode][] = [
  [0, 'full'], // opening: talking head on the whole screen
  [OPEN_END, 'split'],
  [24.9, 'anim'],
  [29.4, 'split'],
  [47.2, 'full'],
  [49.8, 'split'],
  [69.5, 'anim'],
  [78.7, 'split'],
  [RECAP_AT - 0.1, 'anim'],
];
