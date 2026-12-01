import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { RECAP } from './scenes';
import { C, SANS, SERIF, soft } from './theme';
import { HouseIcon, Pill, SegmentTag } from './ui';

/*
 * Cover (1080x1920), AI (An Info) cover layout:
 * tag ~y 330, serif headline y 380-720, key visual y 760-1240 (safe box x 120-960, y 285-1250),
 * face below y 1250 with eyes and mouth above y 1635 (IG 4:5 feed crop).
 */
export const Thumbnail: React.FC = () => (
  <AbsoluteFill style={{ background: C.bg }}>
    <AbsoluteFill style={{ background: `radial-gradient(1200px 900px at 50% 30%, ${C.paper}, ${C.bg})` }} />
    {/* face card at 0.6x from source row 450: eyes ~y 1500, mouth ~y 1628 */}
    <div style={{ position: 'absolute', left: 216, top: 1265, width: 648, height: 700, borderRadius: 40, overflow: 'hidden', boxShadow: soft, background: '#000' }}>
      <Img src={staticFile('thumb-frame.jpg')} style={{ position: 'absolute', left: -6, top: -450 * 0.6, width: 1080 * 0.6, height: 1920 * 0.6 }} />
    </div>
    <div style={{ position: 'absolute', left: 0, right: 0, top: 305, display: 'flex', justifyContent: 'center' }}>
      <SegmentTag topic="Istilah Web" size={30} />
    </div>
    <div style={{ position: 'absolute', left: 110, right: 110, top: 390, textAlign: 'center', fontFamily: SERIF, fontWeight: 500, fontSize: 118, lineHeight: 1.0, letterSpacing: -4, color: C.ink }}>
      Website itu kayak <span style={{ color: C.orange }}>bangunan</span>
    </div>
    {/* key visual: the five analogies on one card */}
    <div style={{ position: 'absolute', left: 120, top: 780, width: 840, height: 440, background: C.card, borderRadius: 36, boxShadow: soft, overflow: 'hidden', fontFamily: SANS }}>
      <div style={{ position: 'absolute', right: 34, bottom: 26, opacity: 0.9 }}>
        <HouseIcon size={150} />
      </div>
      {RECAP.map(([a, b], i) => (
        <div key={i} style={{ position: 'absolute', left: 36, top: 30 + i * 80, display: 'flex', alignItems: 'center', gap: 16 }}>
          <div style={{ width: 230 }}>
            <Pill tone="blue" size={27}>{a}</Pill>
          </div>
          <span style={{ fontFamily: SERIF, fontSize: 40, color: C.faint }}>=</span>
          <span style={{ fontFamily: SERIF, fontWeight: 500, fontSize: 42, letterSpacing: -1, color: C.ink }}>{b}</span>
        </div>
      ))}
    </div>
  </AbsoluteFill>
);
