import React from 'react';
import { BODY, C, HEAD, Mode, shadow } from './theme';
import { At, Booth, Box, Check, Cross, House, Mark, O, P, Pin, SegmentTag, ServerBox, Sticker, Tower } from './ui';

/*
 * Every time is in seconds of public/source.mp4 (the cut from scripts/cut.py).
 * 'split' scenes draw into the top 1080 x STAGE_H (keep content in local y 220-840),
 * 'anim' scenes into the full 1080x1920 (keep content in local y 250-1480).
 */
export const STAGE_H = 860;
export type Scene = { from: number; to: number; mode: 'split' | 'anim'; C: React.FC<{ f: number }> };

/** entrance: fade + rise over 10 frames */
const rise = (f: number, at: number, d = 34) => {
  const p = O(f, at, at + 0.34);
  return { opacity: p, transform: `translateY(${(1 - p) * d}px)` };
};

/** "A = B" title row used by every analogy */
const Equation: React.FC<{ f: number; at: number; left: string; right: string; lc?: string; rc?: string; y?: number; size?: number }> = ({
  f, at, left, right, lc = C.white, rc = C.yellow, y = 270, size = 50,
}) => {
  const a = P(f, at);
  const b = P(f, at + 0.25);
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: y, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 22 }}>
      <div style={{ transform: `scale(${a}) rotate(-2deg)` }}>
        <Sticker bg={lc} size={size}>{left}</Sticker>
      </div>
      <div style={{ fontFamily: HEAD, fontSize: size * 1.2, color: C.ink, opacity: a }}>=</div>
      <div style={{ transform: `scale(${b}) rotate(2deg)` }}>
        <Sticker bg={rc} size={size}>{right}</Sticker>
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* 1. Hook: "Jelasin website ke orang awam"                            */
/* ------------------------------------------------------------------ */
const Hook: React.FC<{ f: number }> = ({ f }) => {
  const words: [string, number][] = [['Jelasin', 0.2], ['website', 1.2], ['ke', 1.6], ['orang', 1.85], ['awam?', 2.2]];
  return (
    <>
      <At x={540} y={250} s={P(f, 0)}>
        <SegmentTag size={40} />
      </At>
      <div style={{ position: 'absolute', left: 70, right: 70, top: 320, textAlign: 'center', fontFamily: HEAD, fontSize: 112, lineHeight: 1.05, color: C.ink }}>
        {words.map(([w, t], i) => {
          const p = O(f, t, t + 0.3);
          const hot = w === 'website';
          return (
            <span key={i} style={{ display: 'inline-block', margin: '0 14px', opacity: p, transform: `translateY(${(1 - p) * 30}px)` }}>
              {hot ? <Mark on={O(f, 1.3, 1.6)} bg={C.blue}>{w}</Mark> : w}
            </span>
          );
        })}
      </div>
      <At x={540} y={745} s={P(f, 3.3)} r={-3}>
        <Box bg={C.pink} pad="14px 30px" style={{ fontFamily: HEAD, fontSize: 46 }}>
          Pakai analogi ini
        </Box>
      </At>
    </>
  );
};

/* ------------------------------------------------------------------ */
/* 2. Website = Bangunan                                               */
/* ------------------------------------------------------------------ */
const Building: React.FC<{ f: number }> = ({ f }) => {
  const items: [React.ReactNode, string, number, string][] = [
    [<House w={230} />, 'Rumah', 8.4, C.white],
    [<Tower w={175} floors={5} fill={C.pink} label="HOTEL" />, 'Hotel', 9.1, C.white],
    [<Tower w={175} floors={6} fill={C.blue} />, 'Perkantoran', 9.9, C.white],
    [<Booth w={140} />, 'Pos satpam', 11.9, C.white],
  ];
  return (
    <>
      <Equation f={f} at={4.6} left="Website" right="Bangunan" lc={C.blue} />
      <div style={{ position: 'absolute', left: 60, right: 60, top: 380, height: 400, display: 'flex', justifyContent: 'space-around', alignItems: 'flex-end' }}>
        {items.map(([icon, label, t], i) => {
          const p = P(f, t);
          return (
            <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, transform: `translateY(${(1 - p) * 60}px) scale(${0.6 + 0.4 * p})`, opacity: Math.min(1, p * 1.4), transformOrigin: 'bottom center' }}>
              {icon}
              <Box pad="6px 16px" radius={12} sh={5} style={{ fontSize: 32, fontWeight: 700, borderWidth: 4, whiteSpace: 'nowrap' }}>{label}</Box>
            </div>
          );
        })}
      </div>
    </>
  );
};

/* ------------------------------------------------------------------ */
/* 3. Tanah = Server                                                   */
/* ------------------------------------------------------------------ */
const Land: React.FC<{ f: number; x: number; y: number; w: number; h?: number; fill?: string }> = ({ x, y, w, h = 70, fill = C.green }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: fill, border: `6px solid ${C.ink}`, borderRadius: 18, boxShadow: shadow(10), boxSizing: 'border-box' }}>
    <div style={{ position: 'absolute', inset: 0, backgroundImage: `repeating-linear-gradient(135deg, ${C.ink}22 0 6px, transparent 6px 22px)`, borderRadius: 12 }} />
  </div>
);

const Server: React.FC<{ f: number }> = ({ f }) => {
  const swap = O(f, 17.2, 17.7); // "server": the land turns into a server
  const files: [string, number, string][] = [['</> kode', 22.0, C.yellow], ['gambar', 22.9, C.pink], ['dll.', 24.1, C.purple]];
  return (
    <>
      {/* phase 1: a house on a plot of land */}
      <div style={{ opacity: 1 - swap }}>
        <At x={540} y={280} s={P(f, 12.9)}>
          <Sticker bg={C.white} size={46}>Bangunan butuh tanah</Sticker>
        </At>
        <div style={{ position: 'absolute', left: 0, top: 0, ...rise(f, 13.3, 60) }}>
          <At x={540} y={530}><House w={250} /></At>
        </div>
        <div style={{ opacity: O(f, 14.8, 15.2) }}>
          <Land f={f} x={220} y={660} w={640} />
        </div>
      </div>
      {/* phase 2: Tanah = Server, a computer that stores the site's files */}
      <div style={{ opacity: swap }}>
        <Equation f={f} at={16.6} left="Tanah" right="Server" lc={C.green} />
        <At x={330} y={540} s={P(f, 18.2)}>
          <ServerBox w={210} />
        </At>
        <At x={330} y={735} s={P(f, 18.5)}>
          <Box pad="4px 16px" radius={12} sh={5} style={{ fontSize: 28, fontWeight: 700, borderWidth: 4 }}>komputer</Box>
        </At>
        {files.map(([label, t, bg], i) => {
          const p = P(f, t);
          // files fly from the right into the server
          const fly = O(f, t + 0.5, t + 1.0);
          return (
            <At key={i} x={780 - fly * 330} y={430 + i * 110} s={p * (1 - 0.5 * fly)} o={1 - fly * 0.85} r={i % 2 ? 3 : -3}>
              <Sticker bg={bg} size={38}>{label}</Sticker>
            </At>
          );
        })}
      </div>
    </>
  );
};

/* ------------------------------------------------------------------ */
/* 4. Siapa yang nyediain tanah? Hosting (title card)                  */
/* ------------------------------------------------------------------ */
const HostingTitle: React.FC<{ f: number }> = ({ f }) => (
  <>
    <div style={{ position: 'absolute', left: 80, right: 80, top: 480, textAlign: 'center', fontFamily: HEAD, fontSize: 92, lineHeight: 1.1, color: C.ink, ...rise(f, 25.0) }}>
      Yang nyediain tanah?
    </div>
    <At x={540} y={900} s={P(f, 28.6, 150)} r={-3}>
      <Box bg={C.orange} pad="30px 70px" radius={28} sh={16} style={{ fontFamily: HEAD, fontSize: 150 }}>
        HOSTING
      </Box>
    </At>
  </>
);

/* ------------------------------------------------------------------ */
/* 5. Hosting = Developer perumahan: big land split into plots         */
/* ------------------------------------------------------------------ */
const Developer: React.FC<{ f: number }> = ({ f }) => {
  const split = O(f, 37.9, 38.9); // "dibagi-bagi jadi kecil"
  const cols = 4;
  const rows = 2;
  const W = 820;
  const H = 330;
  const gap = 22 * split;
  const cw = (W - gap * (cols - 1)) / cols;
  const ch = (H - gap * (rows - 1)) / rows;
  const owners = [C.pink, C.blue, C.yellow, C.purple, C.white, C.orange, C.green, C.red];
  const showHosting = O(f, 40.6, 41.0);
  return (
    <>
      <div style={{ opacity: 1 - showHosting }}>
        <At x={540} y={270} s={P(f, 34.3)}>
          <Sticker bg={C.white} size={46}>Developer perumahan</Sticker>
        </At>
      </div>
      <div style={{ opacity: showHosting }}>
        <Equation f={f} at={40.6} left="Hosting" right="Developer" lc={C.orange} rc={C.white} size={46} />
      </div>
      <div style={{ position: 'absolute', left: (1080 - W) / 2, top: 410, width: W, height: H, opacity: O(f, 29.6, 30.0) }}>
        {Array.from({ length: rows * cols }).map((_, i) => {
          const r = Math.floor(i / cols);
          const c = i % cols;
          const t = 42.4 + i * 0.45; // "ke berbagai orang yang membutuhkan"
          const p = P(f, t);
          return (
            <div key={i} style={{ position: 'absolute', left: c * (cw + gap), top: r * (ch + gap), width: cw, height: ch }}>
              <Land f={f} x={0} y={0} w={cw} h={ch} />
              <div style={{ position: 'absolute', left: '50%', top: '50%', transform: `translate(-50%, -55%) scale(${p})` }}>
                <ServerBox w={62} />
              </div>
              <div style={{ position: 'absolute', right: 8, top: 8, width: 30, height: 30, borderRadius: 30, background: owners[i], border: `4px solid ${C.ink}`, transform: `scale(${p})` }} />
            </div>
          );
        })}
        {/* "dibagi-bagi" sign while the plots split, gone before the hosting line */}
        <At x={W / 2} y={H / 2} s={P(f, 38.6)} o={1 - O(f, 40.2, 40.5)} r={-4}>
          <Sticker bg={C.yellow} size={48}>dibagi-bagi</Sticker>
        </At>
      </div>
    </>
  );
};

/* ------------------------------------------------------------------ */
/* 6. Koordinat -> IP address                                          */
/* ------------------------------------------------------------------ */
const Coord: React.FC<{ f: number }> = ({ f }) => {
  const lines: [string, number][] = [['6°12\'31" LS', 52.3], ['106°49\'22" BT', 53.8]];
  return (
    <>
      <At x={540} y={270} s={P(f, 50.6)}>
        <Sticker bg={C.white} size={46}>Koordinat geografis</Sticker>
      </At>
      {/* a little map with a pin */}
      <div style={{ position: 'absolute', left: 110, top: 390, width: 370, height: 370, background: C.green, border: `6px solid ${C.ink}`, borderRadius: 26, boxShadow: shadow(12), overflow: 'hidden', ...rise(f, 49.9) }}>
        <div style={{ position: 'absolute', inset: 0, backgroundImage: `linear-gradient(${C.ink}33 3px, transparent 3px), linear-gradient(90deg, ${C.ink}33 3px, transparent 3px)`, backgroundSize: '76px 76px' }} />
        <div style={{ position: 'absolute', left: 0, right: 0, top: 210, height: 30, background: C.white, borderTop: `4px solid ${C.ink}`, borderBottom: `4px solid ${C.ink}` }} />
        <At x={185} y={150} s={P(f, 50.4)}><Pin size={90} /></At>
      </div>
      {lines.map(([t, at], i) => (
        <div key={i} style={{ position: 'absolute', left: 530, top: 410 + i * 115, ...rise(f, at) }}>
          <Box bg={C.white} pad="12px 22px" radius={14} sh={7} style={{ fontFamily: '"Space Grotesk", monospace', fontWeight: 700, fontSize: 40, whiteSpace: 'nowrap' }}>{t}</Box>
        </div>
      ))}
      <At x={760} y={690} s={P(f, 59.1)} r={-5}>
        <Box bg={C.red} pad="12px 26px" radius={14} sh={8} style={{ fontFamily: HEAD, fontSize: 40, color: C.ink, display: 'flex', alignItems: 'center', gap: 14 }}>
          <Cross size={40} /> Susah dihafal
        </Box>
      </At>
    </>
  );
};

const IpScene: React.FC<{ f: number }> = ({ f }) => {
  const ip = '192.168.10.27';
  const typed = Math.floor(ip.length * O(f, 65.6, 66.8));
  return (
    <>
      <Equation f={f} at={62.9} left="Koordinat" right="IP address" lc={C.green} rc={C.blue} size={46} />
      <At x={540} y={410} s={P(f, 63.9)}>
        <Box bg={C.white} pad="8px 20px" radius={12} sh={5} style={{ fontSize: 30, fontWeight: 600, borderWidth: 4 }}>Internet Protocol</Box>
      </At>
      <At x={540} y={545} s={P(f, 65.2)}>
        <Box bg={C.ink} pad="22px 40px" radius={20} sh={12} style={{ fontFamily: '"Space Grotesk", monospace', fontWeight: 700, fontSize: 82, color: C.green, boxShadow: shadow(12, C.blue), minWidth: 720, textAlign: 'center' }}>
          {ip.slice(0, Math.max(3, typed))}
          <span style={{ opacity: f % 30 < 15 ? 1 : 0 }}>_</span>
        </Box>
      </At>
      <At x={540} y={715} s={P(f, 68.4)} r={3}>
        <Box bg={C.red} pad="12px 26px" radius={14} sh={8} style={{ fontFamily: HEAD, fontSize: 40, display: 'flex', alignItems: 'center', gap: 14 }}>
          <Cross size={40} /> Susah diingat
        </Box>
      </At>
    </>
  );
};

/* ------------------------------------------------------------------ */
/* 7. IP dibungkus jadi Domain (title card)                            */
/* ------------------------------------------------------------------ */
const DomainWrap: React.FC<{ f: number }> = ({ f }) => {
  const wrap = O(f, 72.6, 73.4); // "dibungkus"
  const named = P(f, 75.0, 150); // "domain"
  const url = 'www.tokoku.com';
  const typed = Math.floor(url.length * O(f, 75.9, 77.4));
  return (
    <>
      <div style={{ position: 'absolute', left: 80, right: 80, top: 330, textAlign: 'center', fontFamily: HEAD, fontSize: 80, lineHeight: 1.1, ...rise(f, 69.5) }}>
        Biar gampang diakses
      </div>
      {/* the IP number, then a box closes around it */}
      <At x={540} y={700}>
        <div style={{ position: 'relative', width: 760, height: 220 }}>
          <div style={{ position: 'absolute', inset: 30, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: '"Space Grotesk", monospace', fontWeight: 700, fontSize: 70, color: C.ink, opacity: 1 - wrap * 0.75 }}>
            192.168.10.27
          </div>
          {/* two wrapping flaps slide in */}
          <div style={{ position: 'absolute', top: 0, bottom: 0, left: 0, width: '50%', background: C.yellow, border: `6px solid ${C.ink}`, borderRadius: '24px 0 0 24px', transform: `translateX(${(1 - wrap) * -110}%)`, opacity: wrap > 0 ? 1 : 0, boxSizing: 'border-box' }} />
          <div style={{ position: 'absolute', top: 0, bottom: 0, right: 0, width: '50%', background: C.yellow, border: `6px solid ${C.ink}`, borderRadius: '0 24px 24px 0', transform: `translateX(${(1 - wrap) * 110}%)`, opacity: wrap > 0 ? 1 : 0, boxSizing: 'border-box' }} />
          <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${named})` }}>
            <span style={{ fontFamily: HEAD, fontSize: 110, color: C.ink }}>DOMAIN</span>
          </div>
        </div>
      </At>
      {/* browser address bar */}
      <div style={{ position: 'absolute', left: 140, right: 140, top: 950, ...rise(f, 75.6) }}>
        <Box bg={C.white} pad="0" radius={22} sh={12} style={{ overflow: 'hidden' }}>
          <div style={{ display: 'flex', gap: 12, padding: '14px 20px', borderBottom: `5px solid ${C.ink}`, background: C.blue }}>
            {[C.red, C.yellow, C.green].map((c, i) => <div key={i} style={{ width: 24, height: 24, borderRadius: 24, background: c, border: `3px solid ${C.ink}` }} />)}
          </div>
          <div style={{ padding: '22px 30px', fontSize: 58, fontWeight: 700, fontFamily: BODY, whiteSpace: 'nowrap' }}>
            {url.slice(0, typed)}
            <span style={{ opacity: f % 30 < 15 ? 1 : 0 }}>|</span>
          </div>
        </Box>
      </div>
      <At x={540} y={1300} s={P(f, 77.6)}>
        <Box bg={C.green} pad="12px 28px" radius={14} sh={8} style={{ fontFamily: HEAD, fontSize: 44, display: 'flex', alignItems: 'center', gap: 14 }}>
          <Check size={44} /> Gampang diingat
        </Box>
      </At>
    </>
  );
};

/* ------------------------------------------------------------------ */
/* 8. Domain = Alamat                                                  */
/* ------------------------------------------------------------------ */
const Address: React.FC<{ f: number }> = ({ f }) => {
  const eq = O(f, 86.2, 86.5);
  return (
    <>
      <div style={{ opacity: 1 - eq }}>
        <At x={540} y={270} s={P(f, 79.4)}>
          <Sticker bg={C.white} size={46}>Rumah punya alamat</Sticker>
        </At>
      </div>
      <div style={{ opacity: eq }}>
        <Equation f={f} at={86.2} left="Domain" right="Alamat" lc={C.yellow} rc={C.white} />
      </div>
      <At x={250} y={560} s={P(f, 79.6)}><House w={280} /></At>
      {/* address plate */}
      <div style={{ position: 'absolute', left: 430, top: 400, ...rise(f, 82.5) }}>
        <Box bg={C.blue} pad="18px 26px" radius={16} sh={10} style={{ width: 520, fontWeight: 700 }}>
          <div style={{ fontFamily: HEAD, fontSize: 44 }}>Jl. Sudirman No. 1</div>
          <div style={{ fontSize: 34, marginTop: 6, opacity: O(f, 84.0, 84.3) }}>RT 01 / RW 02, dst.</div>
        </Box>
      </div>
      <div style={{ position: 'absolute', left: 430, top: 620, ...rise(f, 86.6) }}>
        <Box bg={C.yellow} pad="14px 26px" radius={16} sh={10} style={{ width: 520, fontSize: 44, fontWeight: 700 }}>
          www.tokoku.com
        </Box>
      </div>
    </>
  );
};

/* ------------------------------------------------------------------ */
/* 9. Recap: all five analogies (the "few seconds of summary")         */
/* ------------------------------------------------------------------ */
export const RECAP: [string, string, string, string][] = [
  ['Website', 'Bangunan', C.blue, C.white],
  ['Server', 'Tanah', C.green, C.white],
  ['Hosting', 'Developer perumahan', C.orange, C.white],
  ['IP address', 'Koordinat', C.purple, C.white],
  ['Domain', 'Alamat', C.yellow, C.white],
];
export const RECAP_AT = 88.0;
const RECAP_STEP = 0.55;

const Recap: React.FC<{ f: number }> = ({ f }) => (
  <>
    <At x={540} y={300} s={P(f, RECAP_AT - 0.1)} r={-2}>
      <Box bg={C.pink} pad="14px 40px" radius={18} sh={12} style={{ fontFamily: HEAD, fontSize: 70 }}>RINGKASNYA</Box>
    </At>
    {RECAP.map(([a, b, ca], i) => {
      const t = RECAP_AT + 0.4 + i * RECAP_STEP;
      const p = P(f, t, 200);
      return (
        <div key={i} style={{ position: 'absolute', left: 70, right: 70, top: 440 + i * 200, height: 160, display: 'flex', alignItems: 'center', gap: 22, opacity: Math.min(1, p * 1.5), transform: `translateX(${(1 - p) * (i % 2 ? 140 : -140)}px)` }}>
          <Box bg={ca} pad="0" radius={20} sh={10} style={{ width: 380, height: 140, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: HEAD, fontSize: 52 }}>{a}</Box>
          <div style={{ fontFamily: HEAD, fontSize: 70 }}>=</div>
          <Box bg={C.white} pad="0 20px" radius={20} sh={10} style={{ flex: 1, height: 140, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', fontSize: b.length > 12 ? 40 : 50, fontWeight: 700, lineHeight: 1.05 }}>{b}</Box>
        </div>
      );
    })}
  </>
);

/* ------------------------------------------------------------------ */
/* 10. CTA: makin ngerti atau makin bingung?                           */
/* ------------------------------------------------------------------ */
const Cta: React.FC<{ f: number }> = ({ f }) => (
  <>
    <At x={540} y={270} s={P(f, 94.9)}>
      <Sticker bg={C.white} size={48}>Jawab di komentar</Sticker>
    </At>
    <div style={{ position: 'absolute', left: 80, right: 80, top: 360, display: 'flex', justifyContent: 'center', gap: 40 }}>
      {[['Makin ngerti', C.green, 93.4, <Check size={56} />], ['Makin bingung', C.pink, 94.4, <Cross size={56} />]].map(([t, bg, at, icon], i) => (
        <div key={i} style={{ transform: `scale(${P(f, at as number)}) rotate(${i ? 3 : -3}deg)` }}>
          <Box bg={bg as string} pad="26px 30px" radius={22} sh={12} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, fontFamily: HEAD, fontSize: 44, width: 400 }}>
            {icon as React.ReactNode}
            {t as string}?
          </Box>
        </div>
      ))}
    </div>
    <At x={540} y={700} s={P(f, 97.0)} r={-2}>
      <Box bg={C.yellow} pad="12px 26px" radius={14} sh={8} style={{ fontSize: 38, fontWeight: 700 }}>Masih bingung? Tanya aja</Box>
    </At>
  </>
);

export const SCENES: Scene[] = [
  { from: 0, to: 4.25, mode: 'split', C: Hook },
  { from: 4.25, to: 12.55, mode: 'split', C: Building },
  { from: 12.55, to: 24.9, mode: 'split', C: Server },
  { from: 24.9, to: 29.4, mode: 'anim', C: HostingTitle },
  { from: 29.4, to: 47.0, mode: 'split', C: Developer },
  { from: 49.7, to: 60.2, mode: 'split', C: Coord },
  { from: 60.2, to: 69.3, mode: 'split', C: IpScene },
  { from: 69.3, to: 78.55, mode: 'anim', C: DomainWrap },
  { from: 78.55, to: RECAP_AT - 0.1, mode: 'split', C: Address },
  { from: RECAP_AT - 0.1, to: 93.1, mode: 'anim', C: Recap },
  { from: 93.1, to: 99.1, mode: 'split', C: Cta },
];

/** layout per beat; the one 'full' beat is the turn "Terus rumah kan berdiri di sebuah tanah" */
export const LAYOUT: [number, Mode][] = [
  [0, 'split'],
  [24.9, 'anim'],
  [29.4, 'split'],
  [47.0, 'full'],
  [49.7, 'split'],
  [69.3, 'anim'],
  [78.55, 'split'],
  [RECAP_AT - 0.1, 'anim'],
  [93.1, 'split'],
];
