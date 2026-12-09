import React from 'react';
import { Img, staticFile } from 'remotion';
import { At, Bolt, Box, Burst, Sticker, ease, lin, pop } from './components';
import { BODY, BORDER, C, HEAD, s, shadow } from './theme';

/*
 * Every scene draws on a 1000x880 stage and gets the ABSOLUTE frame, so
 * beats line up with the source.mp4 seconds written next to them.
 */
type SceneProps = { f: number };
const P = (f: number, sec: number, k = 170) => pop(f, s(sec), k);
const wobble = (f: number, amp = 3, speed = 0.12) => Math.sin(f * speed) * amp;
const ink = C.ink;
const SW = BORDER;

/* ------------------------------------------------------------------ */
/* small drawings                                                      */
/* ------------------------------------------------------------------ */
const Title: React.FC<{ f: number; at: number; text: string; bg?: string; y?: number; size?: number; r?: number }> = ({
  f, at, text, bg = C.white, y = 80, size = 46, r = -2,
}) => (
  <At x={500} y={y} s={P(f, at)} r={r}>
    <Sticker bg={bg} size={size}>{text}</Sticker>
  </At>
);

/** a photo in a thick-bordered polaroid with a caption strip */
export const Photo: React.FC<{ src: string; w: number; h: number; label?: string; labelBg?: string; pos?: string; gray?: boolean; fit?: 'cover' | 'contain'; bg?: string }> = ({
  src, w, h, label, labelBg = C.yellow, pos = 'center', gray = false, fit = 'cover', bg = C.white,
}) => (
  <div style={{ background: C.white, border: `${SW}px solid ${ink}`, borderRadius: 18, boxShadow: shadow(10), padding: 12, paddingBottom: label ? 8 : 12 }}>
    <div style={{ width: w, height: h, overflow: 'hidden', borderRadius: 8, border: `4px solid ${ink}`, background: bg }}>
      <Img src={staticFile(src)} style={{ width: '100%', height: '100%', objectFit: fit, objectPosition: pos, filter: gray ? 'grayscale(1) contrast(1.08)' : undefined }} />
    </div>
    {label && (
      <div style={{ marginTop: 8, textAlign: 'center' }}>
        <span style={{ display: 'inline-block', background: labelBg, border: `4px solid ${ink}`, borderRadius: 10, padding: '2px 14px', fontFamily: HEAD, fontSize: label.length > 16 ? 24 : 30, whiteSpace: 'nowrap' }}>{label}</span>
      </div>
    )}
  </div>
);

const Stamp: React.FC<{ f: number; at: number; text: string; color?: string; size?: number; r?: number }> = ({ f, at, text, color = C.red, size = 64, r = -14 }) => {
  const p = pop(f, s(at), 260);
  if (f < s(at)) return null;
  return (
    <div style={{ transform: `rotate(${r}deg) scale(${2.2 - 1.2 * p})`, opacity: Math.min(1, p * 1.5) }}>
      <div style={{ border: `8px solid ${color}`, borderRadius: 16, padding: '4px 22px', color, fontFamily: HEAD, fontSize: size, background: '#ffffffcc', whiteSpace: 'nowrap' }}>{text}</div>
    </div>
  );
};

/** the moth from Relay #70: two pairs of wings on a fuzzy body */
export const Moth: React.FC<{ size?: number; flap?: number }> = ({ size = 220, flap = 0 }) => {
  const k = 1 - 0.18 * Math.abs(Math.sin(flap));
  return (
    <svg width={size} height={size * 0.8} viewBox="0 0 200 160">
      <g transform={`translate(100 0) scale(${k} 1) translate(-100 0)`}>
        <path d="M100 60 C70 10 18 8 12 40 C6 70 50 86 100 78 Z" fill="#C9A26B" stroke={ink} strokeWidth="6" strokeLinejoin="round" />
        <path d="M100 60 C130 10 182 8 188 40 C194 70 150 86 100 78 Z" fill="#C9A26B" stroke={ink} strokeWidth="6" strokeLinejoin="round" />
        <path d="M100 80 C76 86 40 110 52 134 C64 152 92 122 100 96 Z" fill="#A9824D" stroke={ink} strokeWidth="6" strokeLinejoin="round" />
        <path d="M100 80 C124 86 160 110 148 134 C136 152 108 122 100 96 Z" fill="#A9824D" stroke={ink} strokeWidth="6" strokeLinejoin="round" />
        <circle cx="52" cy="44" r="9" fill={ink} opacity="0.55" />
        <circle cx="148" cy="44" r="9" fill={ink} opacity="0.55" />
      </g>
      <ellipse cx="100" cy="86" rx="13" ry="44" fill="#7A5A33" stroke={ink} strokeWidth="6" />
      <path d="M94 44 C86 26 76 18 66 16 M106 44 C114 26 124 18 134 16" fill="none" stroke={ink} strokeWidth="5" strokeLinecap="round" />
    </svg>
  );
};

/** one relay: a coil and an arm that flips between two contacts */
const Relay: React.FC<{ on: boolean; size?: number }> = ({ on, size = 150 }) => (
  <svg width={size} height={size} viewBox="0 0 120 120">
    <rect x="6" y="6" width="108" height="108" rx="14" fill={on ? C.yellow : C.white} stroke={ink} strokeWidth="6" />
    <rect x="22" y="62" width="34" height="38" rx="6" fill={C.orange} stroke={ink} strokeWidth="5" />
    {[70, 78, 86, 94].map((y) => <line key={y} x1="22" y1={y} x2="56" y2={y} stroke={ink} strokeWidth="3" />)}
    <circle cx="90" cy="30" r="7" fill={ink} />
    <circle cx="90" cy="86" r="7" fill={ink} />
    <line x1="34" y1="44" x2={on ? 86 : 86} y2={on ? 32 : 82} stroke={ink} strokeWidth="7" strokeLinecap="round" />
    <circle cx="34" cy="44" r="7" fill={C.white} stroke={ink} strokeWidth="4" />
  </svg>
);

/** a chunky old computer monitor */
const Monitor: React.FC<{ text: string; bg: string; size?: number }> = ({ text, bg, size = 420 }) => (
  <div style={{ width: size, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
    <div style={{ width: size, height: size * 0.66, background: C.white, border: `${SW}px solid ${ink}`, borderRadius: 26, boxShadow: shadow(12), padding: 20, boxSizing: 'border-box' }}>
      <div style={{ width: '100%', height: '100%', background: bg, border: `5px solid ${ink}`, borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: HEAD, fontSize: size * 0.15, color: C.white, WebkitTextStroke: `3px ${ink}` }}>
        {text}
      </div>
    </div>
    <div style={{ width: size * 0.22, height: 40, background: C.white, border: `${SW}px solid ${ink}`, borderTop: 'none' }} />
    <div style={{ width: size * 0.5, height: 22, background: C.white, border: `${SW}px solid ${ink}`, borderRadius: 10 }} />
  </div>
);

const Envelope: React.FC<{ w?: number }> = ({ w = 130 }) => (
  <svg width={w} height={w * 0.68} viewBox="0 0 100 68">
    <rect x="4" y="4" width="92" height="60" rx="6" fill={C.white} stroke={ink} strokeWidth="6" />
    <path d="M6 8 L50 40 L94 8" fill="none" stroke={ink} strokeWidth="6" strokeLinejoin="round" />
  </svg>
);

const Check: React.FC<{ ok: boolean }> = ({ ok }) => (
  <span style={{ width: 46, height: 46, borderRadius: 10, background: ok ? '#7BE07B' : C.red, border: `4px solid ${ink}`, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontFamily: HEAD, fontSize: 30, color: ink }}>
    {ok ? '✓' : '✗'}
  </span>
);

/* ================================================================== */
/* 1. 9 September 1947, Amerika Serikat, Harvard (11.533 - 20.8, split) */
/* ================================================================== */
const DatePlace: React.FC<SceneProps> = ({ f }) => (
  <>
    <Title f={f} at={11.697} text="Cerita paling terkenal" bg={C.white} size={40} />
    <At x={500} y={240} s={P(f, 12.3, 200)} r={-2}>
      <Box bg={C.white} pad="8px 34px" style={{ fontFamily: HEAD, fontSize: 86, whiteSpace: 'nowrap' }}>9 SEPTEMBER</Box>
    </At>
    <At x={500} y={375} s={P(f, 13.3, 220)} r={3}>
      <Box bg={C.ink} pad="4px 34px" style={{ fontFamily: HEAD, fontSize: 96, color: C.yellow }}>1947</Box>
    </At>
    <At x={265} y={655} s={P(f, 14.2)} r={-4}>
      <Photo src="img/flag-us.png" w={380} h={200} fit="contain" bg={C.bg} label="AMERIKA SERIKAT" labelBg={C.white} />
    </At>
    <At x={740} y={655} s={P(f, 17.157)} r={4}>
      <Photo src="img/harvard-logo.png" w={380} h={200} fit="contain" label="HARVARD" labelBg={C.white} />
    </At>
  </>
);

/* ================================================================== */
/* 2. Harvard Mark II, segede ruangan, isinya relay (20.8 - 32.267, anim) */
/* ================================================================== */
const MarkII: React.FC<SceneProps> = ({ f }) => {
  const shrink = ease(f, s(28.193), s(28.193) + 14);
  const relayStart = s(28.893);
  return (
    <>
      <At x={500 - 230 * shrink} y={400 - 200 * shrink} s={P(f, 21.407) * (1 - 0.45 * shrink)} r={-2 + 4 * shrink}>
        <Photo src="img/mark-ii.jpg" w={640} h={534} gray label="HARVARD MARK II" labelBg={C.yellow} />
      </At>
      {f < s(28.193) + 6 && (
        <At x={720} y={110} s={P(f, 23.667, 220) * (1 - lin(f, s(28.193), s(28.193) + 6))} r={6}>
          <Sticker bg={C.white} size={36}>Segede ruangan!</Sticker>
        </At>
      )}
      {f >= relayStart - 2 && (
        <>
          <At x={740} y={200} s={P(f, 28.393)} r={4}>
            <Sticker bg={C.white} size={34}>Isinya?</Sticker>
          </At>
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const x = 230 + (i % 3) * 270;
            const y = 470 + Math.floor(i / 3) * 190;
            const on = Math.floor((f - relayStart) / 9 + i * 1.7) % 2 === 0;
            return (
              <At key={i} x={x} y={y} s={pop(f, relayStart + i * 3, 220)} r={i % 2 ? 2 : -2}>
                <Relay on={on} size={160} />
              </At>
            );
          })}
          <At x={500} y={820} s={P(f, 30.693, 220)} r={-1.5}>
            <Sticker bg={C.yellow} size={40}>Relay = saklar mekanis</Sticker>
          </At>
        </>
      )}
    </>
  );
};

/* ================================================================== */
/* 3. ngadat, dicari sampai sore, ketemu ngengat (32.267 - 42.367, split) */
/* ================================================================== */
const Jammed: React.FC<SceneProps> = ({ f }) => {
  const found = f >= s(40.887);
  const blink = Math.floor(f / 8) % 2 === 0;
  const late = f >= s(36.907);
  return (
    <>
      {!found && (
        <At x={210} y={100} s={P(f, 32.207)} r={-4}>
          <Sticker bg={late ? C.orange : C.yellow} size={40}>{late ? 'Sore' : 'Siang'}</Sticker>
        </At>
      )}
      {!found && (
        <At x={500} y={470} s={P(f, 32.207)} r={1}>
          <div style={{ transform: `translateX(${f > s(33.607) ? wobble(f, 5, 1.7) : 0}px)` }}>
            <Monitor size={600} text={f >= s(33.607) ? 'ERROR' : 'OK'} bg={f >= s(33.607) ? (blink ? C.red : '#C83A3A') : '#7BE07B'} />
          </div>
        </At>
      )}
      {f >= s(34.207) && !found && (
        <At x={790} y={110} s={P(f, 34.307)} r={5}>
          <Sticker bg={C.white} size={34}>Dicari-cari…</Sticker>
        </At>
      )}
      {found && (
        <>
          <At x={500} y={400} s={P(f, 40.887, 200)}>
            <Burst size={640} color={C.yellow} rot={f * 0.5}>
              <span />
            </Burst>
          </At>
          <At x={500} y={380} s={P(f, 41.007, 220)}>
            <Moth size={400} flap={f * 0.45} />
          </At>
          <At x={500} y={130} s={P(f, 41.447, 240)} r={-3}>
            <Box bg={C.orange} pad="6px 26px" style={{ fontFamily: HEAD, fontSize: 64 }}>NGENGAT!</Box>
          </At>
          <At x={500} y={760} s={P(f, 41.707, 220)} r={1.5}>
            <Box bg={C.white} pad="10px 24px" radius={14} sh={7} style={{ fontFamily: BODY, fontWeight: 700, fontSize: 44, whiteSpace: 'nowrap' }}>
              Yang nemu: <span style={{ fontFamily: HEAD }}>operator Mark II</span>
            </Box>
          </At>
        </>
      )}
    </>
  );
};

/* ================================================================== */
/* 4. pinset, buku log, the famous line (42.367 - 56.1, anim)            */
/* ================================================================== */
const Logbook: React.FC<SceneProps> = ({ f }) => (
  <>
    <At x={810} y={100} s={P(f, 43.387) * (1 - lin(f, s(48.607), s(48.9)))} r={6}>
      <Sticker bg={C.white} size={36}>Pakai pinset</Sticker>
    </At>
    <At x={500} y={330} s={P(f, 42.3)} r={-1.5}>
      <Photo src="img/logbook.jpg" w={560} h={465} label="BUKU LOG MARK II" labelBg={C.yellow} />
    </At>
    <At x={500} y={705} s={P(f, 48.92, 200)} r={1}>
      <Box bg={C.white} pad="14px 26px" style={{ width: 860, textAlign: 'center', fontFamily: HEAD, fontSize: 40, lineHeight: 1.2 }}>
        “First <span style={{ background: C.yellow, padding: '0 6px', borderRadius: 8 }}>actual</span> case of bug being found.”
      </Box>
    </At>
    <At x={500} y={825} s={P(f, 52.567, 220)} r={-1.5}>
      <Sticker bg={C.orange} size={34}>= Kasus pertama bug beneran</Sticker>
    </At>
  </>
);

/* ================================================================== */
/* 5. Grace Hopper made it viral (56.1 - 72.967, split)                 */
/* ================================================================== */
const Hopper: React.FC<SceneProps> = ({ f }) => {
  const chips = [
    { at: 59.97, t: 'Programmer legendaris', bg: C.white, y: 340 },
    { at: 62.53, t: 'Tim Harvard Mark II', bg: C.yellow, y: 460 },
    { at: 66.403, t: 'Doyan cerita', bg: C.white, y: 580 },
    { at: 68.563, t: 'Di ceramah-ceramah', bg: C.orange, y: 700 },
  ];
  return (
    <>
      <At x={240} y={450} s={P(f, 56.0)} r={-3}>
        <Photo src="img/grace-hopper.jpg" w={380} h={560} pos="50% 20%" gray label="GRACE HOPPER" labelBg={C.yellow} />
      </At>
      <At x={710} y={170} s={P(f, 57.57, 220)} r={6}>
        <Burst size={280} color={C.yellow} rot={f * 0.6}><span style={{ fontSize: 46 }}>VIRAL!</span></Burst>
      </At>
      {chips.map((c, i) => (
        <At key={c.t} x={710} y={c.y} s={P(f, c.at, 220)} r={i % 2 ? 2 : -2}>
          <Sticker bg={c.bg} size={32}>{c.t}</Sticker>
        </At>
      ))}
      <At x={710} y={815} s={P(f, 71.103, 220)} r={-1}>
        <Box bg={C.white} pad="6px 18px" radius={30} sh={7} style={{ fontFamily: BODY, fontWeight: 700, fontSize: 30, whiteSpace: 'nowrap' }}>🎤 ke mana-mana</Box>
      </At>
    </>
  );
};

/* ================================================================== */
/* 6. but: found and logged by the operators (72.967 - 82.667, split)    */
/* ================================================================== */
const NotHers: React.FC<SceneProps> = ({ f }) => {
  const rows = [
    { at: 73.85, t: 'Yang nemu ngengat', who: 'Operator Mark II' },
    { at: 75.23, t: 'Yang nempel di buku', who: 'Operator Mark II' },
    { at: 77.09, t: 'Buku lognya', who: 'Bukan punya Hopper' },
  ];
  return (
    <>
      <Title f={f} at={72.57} text="Tapi perlu diingat!" bg={C.yellow} size={44} />
      {rows.map((r, i) => (
        <At key={r.t} x={500} y={230 + i * 125} s={P(f, r.at, 220)} r={i % 2 ? 1 : -1}>
          <Box bg={C.white} pad="10px 22px" radius={16} sh={8} style={{ width: 820, display: 'flex', alignItems: 'center', justifyContent: 'space-between', boxSizing: 'border-box' }}>
            <span style={{ fontFamily: BODY, fontWeight: 700, fontSize: 38 }}>{r.t}</span>
            <span style={{ fontFamily: HEAD, fontSize: 32, background: i === 2 ? C.red : C.yellow, border: `4px solid ${ink}`, borderRadius: 10, padding: '2px 12px' }}>{r.who}</span>
          </Box>
        </At>
      ))}
      <At x={330} y={705} s={P(f, 78.15)} r={-3}>
        <Photo src="img/smithsonian.jpg" w={360} h={170} label="SMITHSONIAN" labelBg={C.white} />
      </At>
      <At x={760} y={700} s={P(f, 78.59, 220)} r={4}>
        <Box bg={C.yellow} pad="10px 18px" radius={14} sh={7} style={{ width: 300, fontFamily: BODY, fontWeight: 700, fontSize: 26, lineHeight: 1.25, textAlign: 'center' }}>
          “probably not<br />Hopper’s”
        </Box>
      </At>
      <At x={760} y={830} s={P(f, 79.79, 220)} r={-2}>
        <Sticker bg={C.orange} size={26}>Hopper: rajin cerita</Sticker>
      </At>
    </>
  );
};

/* ================================================================== */
/* 7. why "actual"? the word was already there (82.667 - 93.267, anim)   */
/* ================================================================== */
const Actual: React.FC<SceneProps> = ({ f }) => {
  const why = f >= s(87.817);
  return (
    <>
      <At x={500} y={230} s={P(f, 82.77)} r={-1.5}>
        <Photo src="img/logbook.jpg" w={760} h={240} pos="50% 82%" label="CATATAN TADI" labelBg={C.white} />
      </At>
      <At x={330} y={520} s={P(f, 84.33, 220) * (why ? 1 - lin(f, s(87.817), s(87.817) + 6) : 1)} r={-3}>
        <Sticker bg={C.yellow} size={60}>“Actual”</Sticker>
      </At>
      <At x={710} y={520} s={P(f, 86.19, 220) * (why ? 1 - lin(f, s(87.817), s(87.817) + 6) : 1)} r={3}>
        <Sticker bg={C.white} size={52}>= Beneran</Sticker>
      </At>
      {why && (
        <At x={500} y={530} s={P(f, 88.177, 200)}>
          <Burst size={300} color={C.orange} rot={f * 0.6}><span style={{ fontSize: 120 }}>?</span></Burst>
        </At>
      )}
      <At x={500} y={800} s={P(f, 90.597, 220)} r={-1.5}>
        <Box bg={C.white} pad="10px 26px" style={{ fontFamily: HEAD, fontSize: 40, whiteSpace: 'nowrap' }}>
          Istilah <span style={{ background: C.yellow, padding: '0 8px', borderRadius: 8 }}>BUG</span> udah ada duluan
        </Box>
      </At>
    </>
  );
};

/* ================================================================== */
/* 8. Edison 1878, letter to Puskas, what a bug is (93.267 - 110.167)    */
/* ================================================================== */
const Edison: React.FC<SceneProps> = ({ f }) => {
  const fly = ease(f, s(97.917), s(99.377));
  const flying = f >= s(97.917) && f < s(99.577);
  const slide = ease(f, s(97.6), s(97.6) + 12);
  return (
    <>
      <At x={500} y={90} s={P(f, 93.417, 220)} r={-3}>
        <Box bg={C.ink} pad="4px 30px" style={{ fontFamily: HEAD, fontSize: 80, color: C.yellow }}>1878</Box>
      </At>
      <At x={330 - 105 * slide} y={370} s={P(f, 93.6) * (1 - 0.18 * slide)} r={-3}>
        <Photo src="img/edison.jpg" w={300} h={360} pos="50% 20%" gray label="EDISON" labelBg={C.yellow} />
      </At>
      {f < s(97.6) + 6 && (
        <At x={740} y={370} s={P(f, 96.0, 220) * (1 - lin(f, s(97.6), s(97.6) + 6))} r={4}>
          <Box bg={C.white} pad="14px 22px" style={{ width: 330, textAlign: 'center', fontFamily: BODY, fontWeight: 700, fontSize: 34, lineHeight: 1.25 }}>
            udah pakai istilah <span style={{ fontFamily: HEAD, background: C.yellow, padding: '0 8px', borderRadius: 8 }}>BUG</span>
          </Box>
        </At>
      )}
      <At x={775} y={370} s={P(f, 99.0) * 0.82} r={3}>
        <Photo src="img/puskas.jpg" w={300} h={360} pos="50% 20%" gray label="PUSKAS" labelBg={C.white} />
      </At>
      {flying && (
        <At x={330 + 340 * fly} y={330 - 120 * Math.sin(Math.PI * fly)} s={1} r={-12 + 24 * fly}>
          <Envelope w={130} />
        </At>
      )}
      {f >= s(99.577) && f < s(100.793) && (
        <At x={500} y={330} s={P(f, 99.577, 220)} r={0}>
          <Envelope w={110} />
        </At>
      )}
      <At x={500} y={640} s={P(f, 101.273, 200)} r={1}>
        <Box bg={C.white} pad="12px 26px" style={{ width: 860, textAlign: 'center', fontFamily: BODY, fontWeight: 700, fontSize: 46, lineHeight: 1.2 }}>
          <span style={{ fontFamily: HEAD, background: C.yellow, padding: '0 8px', borderRadius: 8 }}>“Bug”</span> = kesalahan kecil yang bermunculan
        </Box>
      </At>
      <At x={200} y={800} s={P(f, 104.873, 220)} r={-3}>
        <Sticker bg={C.white} size={28}>Berbulan-bulan</Sticker>
      </At>
      <At x={540} y={800} s={P(f, 107.613, 220)} r={2}>
        <Box bg={C.white} pad="6px 16px" radius={14} sh={7} style={{ display: 'flex', alignItems: 'center', gap: 10, fontFamily: HEAD, fontSize: 28 }}><Check ok />BERHASIL</Box>
      </At>
      <At x={820} y={800} s={P(f, 109.113, 220)} r={-2}>
        <Box bg={C.white} pad="6px 16px" radius={14} sh={7} style={{ display: 'flex', alignItems: 'center', gap: 10, fontFamily: HEAD, fontSize: 28 }}><Check ok={false} />GAGAL</Box>
      </At>
    </>
  );
};

/* ================================================================== */
/* 9. kamus kelistrikan, akhir 1800-an (110.167 - 117.3, anim)          */
/* ================================================================== */
const Dictionary: React.FC<SceneProps> = ({ f }) => (
  <>
    <At x={840} y={110} s={P(f, 110.263, 220)} r={6}>
      <Box bg={C.yellow} pad="4px 20px" style={{ fontFamily: HEAD, fontSize: 52 }}>1800-an</Box>
    </At>
    <At x={430} y={360} s={P(f, 109.8)} r={-4}>
      <div style={{ width: 400, height: 430, background: C.orange, border: `${SW}px solid ${ink}`, borderRadius: '10px 26px 26px 10px', boxShadow: shadow(14), borderLeft: `34px solid ${ink}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 22 }}>
        <Bolt size={110} />
        <div style={{ fontFamily: HEAD, fontSize: 50, textAlign: 'center', lineHeight: 1.05 }}>KAMUS<br />KELISTRIKAN</div>
        <div style={{ fontFamily: BODY, fontWeight: 700, fontSize: 26, background: C.white, border: `4px solid ${ink}`, borderRadius: 10, padding: '2px 12px' }}>1889 · 1892</div>
      </div>
    </At>
    <At x={760} y={300} s={P(f, 112.203, 220)} r={6}>
      <Moth size={200} flap={f * 0.3} />
    </At>
    <At x={500} y={720} s={P(f, 114.503, 200)} r={1}>
      <Box bg={C.white} pad="14px 26px" style={{ width: 840, fontFamily: BODY, fontSize: 36, lineHeight: 1.3 }}>
        <span style={{ fontFamily: HEAD }}>bug</span> <i>(n.)</i> gangguan pada <b style={{ background: C.yellow, padding: '0 6px', borderRadius: 8 }}>peralatan listrik</b>
      </Box>
    </At>
  </>
);

/* ================================================================== */
/* 10. the moth is not the origin, just the funniest case (123.667 - 133.267) */
/* ================================================================== */
const Origin: React.FC<SceneProps> = ({ f }) => (
  <>
    <Title f={f} at={123.657} text="Asal-usul istilah bug?" bg={C.white} size={40} />
    <At x={500} y={330} s={P(f, 123.2)} r={-2}>
      <Moth size={440} flap={f * 0.4} />
    </At>
    <At x={500} y={345}><Stamp f={f} at={124.337} text="BUKAN DARI SINI" size={72} /></At>
    <At x={300} y={600} s={P(f, 125.097, 220)} r={-3}>
      <Box bg={C.white} pad="6px 16px" radius={14} sh={7} style={{ display: 'flex', alignItems: 'center', gap: 10, fontFamily: HEAD, fontSize: 32 }}><Check ok={false} />SERANGGA</Box>
    </At>
    <At x={700} y={600} s={P(f, 125.597, 220)} r={3}>
      <Box bg={C.white} pad="6px 16px" radius={14} sh={7} style={{ display: 'flex', alignItems: 'center', gap: 10, fontFamily: HEAD, fontSize: 32 }}><Check ok={false} />NGENGAT</Box>
    </At>
    <At x={500} y={710} s={P(f, 129.237, 220)} r={1.5}>
      <Sticker bg={C.yellow} size={40}>Cuma kejadian paling lucu</Sticker>
    </At>
    <At x={500} y={820} s={P(f, 131.177, 220)} r={-1.5}>
      <Box bg={C.white} pad="8px 22px" radius={14} sh={7} style={{ fontFamily: BODY, fontWeight: 700, fontSize: 32, whiteSpace: 'nowrap' }}>
        Istilahnya udah ada sejak <span style={{ fontFamily: HEAD }}>1870-an</span>
      </Box>
    </At>
  </>
);

export const SCENES: { from: number; to: number; bg: string; C: React.FC<SceneProps> }[] = [
  { from: 11.467, to: 20.667, bg: C.yellow, C: DatePlace },
  { from: 20.667, to: 32.067, bg: C.bg, C: MarkII },
  { from: 32.067, to: 42.167, bg: C.bg, C: Jammed },
  { from: 42.167, to: 55.7, bg: C.yellow, C: Logbook },
  { from: 55.7, to: 72.5, bg: C.orange, C: Hopper },
  { from: 72.5, to: 82.2, bg: C.bg, C: NotHers },
  { from: 82.2, to: 92.767, bg: C.yellow, C: Actual },
  { from: 92.767, to: 109.633, bg: C.bg, C: Edison },
  { from: 109.633, to: 116.7, bg: C.yellow, C: Dictionary },
  { from: 122.967, to: 132.533, bg: C.bg, C: Origin },
];
