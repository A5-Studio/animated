import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { RECAP } from './scenes';
import { BODY, BORDER, C, HEAD, shadow } from './theme';
import { Box, House, SegmentTag } from './ui';

/*
 * Cover (1080x1920), AI (An Info) cover layout in the neobrutal look.
 * Tag ~y 330, headline y 380-720, key visual y 760-1240 (all inside the safe box x 120-960, y 285-1250),
 * face below y 1250 with eyes and mouth above y 1635 (IG 4:5 feed crop).
 */
export const Thumbnail: React.FC = () => (
  <AbsoluteFill style={{ background: C.bg }}>
    <AbsoluteFill
      style={{
        backgroundImage: `linear-gradient(${C.ink}12 3px, transparent 3px), linear-gradient(90deg, ${C.ink}12 3px, transparent 3px)`,
        backgroundSize: '90px 90px',
      }}
    />
    {/* face card at 0.6x from source row 450: eyes ~y 1500, mouth ~y 1628 (inside the 4:5 crop) */}
    <div style={{ position: 'absolute', left: 216, top: 1250, width: 648, height: 700, border: `${BORDER}px solid ${C.ink}`, borderRadius: 34, overflow: 'hidden', boxShadow: shadow(14), background: '#000' }}>
      <Img src={staticFile('thumb-frame.jpg')} style={{ position: 'absolute', left: -6, top: -450 * 0.6, width: 1080 * 0.6, height: 1920 * 0.6 }} />
    </div>
    <div style={{ position: 'absolute', left: 0, right: 0, top: 305, display: 'flex', justifyContent: 'center' }}>
      <SegmentTag topic="Website" size={32} />
    </div>
    <div style={{ position: 'absolute', left: 120, right: 120, top: 400, textAlign: 'center', fontFamily: HEAD, fontSize: 104, lineHeight: 1.04, color: C.ink }}>
      Website itu{' '}
      <span style={{ background: C.blue, border: `${BORDER}px solid ${C.ink}`, borderRadius: 18, padding: '0 16px', boxShadow: shadow(8), display: 'inline-block', transform: 'rotate(-2deg)' }}>
        bangunan
      </span>
      <br />
      <span style={{ fontSize: 64 }}>versi orang awam</span>
    </div>
    {/* key visual: the five analogies as chips around a house */}
    <div style={{ position: 'absolute', left: 120, width: 840, top: 790, height: 440 }}>
      <div style={{ position: 'absolute', right: 70, top: 250 }}>
        <House w={190} />
      </div>
      {RECAP.map(([a, b, bg], i) => {
        const pos = [
          { left: 0, top: 0 }, { right: 0, top: 0 }, { left: 0, top: 140 }, { right: 0, top: 140 }, { left: 0, top: 280 },
        ][i];
        return (
          <div key={i} style={{ position: 'absolute', ...pos, transform: `rotate(${i % 2 ? 3 : -3}deg)` }}>
            <Box bg={bg} pad="10px 18px" radius={14} sh={7} style={{ fontFamily: BODY, fontSize: 31, fontWeight: 700, whiteSpace: 'nowrap' }}>
              <span style={{ fontFamily: HEAD }}>{a}</span> = {b.replace(' perumahan', '')}
            </Box>
          </div>
        );
      })}
    </div>
  </AbsoluteFill>
);
