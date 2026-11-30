import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Brain, Diagram } from './scenes';
import { C, SANS, SERIF, T, soft } from './theme';
import { SegmentTag } from './ui';

/*
 * Cover for TikTok, IG Reels and IG feed (AI (An Info) cover layout).
 * Tag y≈330, headline y 380-720, key visual y 760-1240: all inside the safe box
 * x 120-960, y 285-1250. The pills below sit in the IG 3:4 / 4:5 crops only.
 */
const Label: React.FC<{ children: React.ReactNode; color?: string }> = ({ children, color = C.sub }) => (
  <span style={{ display: 'inline-block', fontFamily: SANS, fontSize: 24, fontWeight: 600, color, background: C.tag, borderRadius: 10, padding: '6px 14px' }}>{children}</span>
);

export const Cover: React.FC<{ guides?: boolean }> = ({ guides = false }) => (
  <AbsoluteFill style={{ background: C.bg }}>
    <AbsoluteFill style={{ background: `radial-gradient(1200px 900px at 50% 30%, ${C.paper}, ${C.bg})` }} />
    <div style={{ position: 'absolute', left: 0, right: 0, top: 305, display: 'flex', justifyContent: 'center' }}>
      <SegmentTag size={28} topic="Istilah AI" />
    </div>
    <div style={{ position: 'absolute', left: 120, right: 120, top: 395, textAlign: 'center', fontFamily: SERIF, fontWeight: 500, fontSize: 150, lineHeight: 0.98, letterSpacing: -5, color: C.ink }}>
      <span style={{ color: T.claude }}>Harness</span> AI
      <br />itu apa?
    </div>

    {/* old way: model alone */}
    <div style={{ position: 'absolute', left: 120, top: 760, width: 330, height: 470, background: C.card, borderRadius: 34, boxShadow: soft, overflow: 'hidden', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <div style={{ marginTop: 26 }}><Label>Model saja</Label></div>
      <div style={{ marginTop: 40, width: 170, height: 170, borderRadius: 85, background: C.blue, display: 'grid', placeItems: 'center' }}><Brain size={100} /></div>
      <div style={{ marginTop: 40, fontFamily: SANS, fontSize: 32, fontWeight: 700, color: C.ink, textAlign: 'center', lineHeight: 1.15 }}>Cuma ngasih<br />saran</div>
    </div>

    {/* new way: model inside the harness */}
    <div style={{ position: 'absolute', left: 480, top: 760, width: 480, height: 470, background: C.card, borderRadius: 34, boxShadow: soft, overflow: 'hidden' }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 26, display: 'flex', justifyContent: 'center' }}><Label color={T.claude}>Model + Harness</Label></div>
      <div style={{ position: 'absolute', left: -300, top: -645, transform: 'scale(0.62)', transformOrigin: '540px 860px', width: 1080, height: 1920 }}>
        <Diagram f={0} cx={540} cy={860} r={190} shown={4} />
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 30, textAlign: 'center', fontFamily: SANS, fontSize: 32, fontWeight: 700, color: C.ink }}>Bisa beneran kerja</div>
    </div>

    <div style={{ position: 'absolute', left: 0, right: 0, top: 1300, display: 'flex', justifyContent: 'center', gap: 16 }}>
      <div style={{ background: C.blue, color: '#fff', borderRadius: 40, padding: '14px 26px', boxShadow: soft, fontFamily: SANS, fontSize: 32, fontWeight: 700 }}>Model = otak</div>
      <div style={{ background: T.claude, color: '#fff', borderRadius: 40, padding: '14px 26px', boxShadow: soft, fontFamily: SANS, fontSize: 32, fontWeight: 700 }}>Harness = badan</div>
    </div>

    {guides && (
      <AbsoluteFill>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 240, background: 'rgba(255,0,80,0.18)' }} />
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 670, background: 'rgba(255,0,80,0.18)' }} />
        <div style={{ position: 'absolute', right: 0, top: 240, bottom: 670, width: 120, background: 'rgba(255,0,80,0.18)' }} />
        <div style={{ position: 'absolute', left: 0, right: 0, top: 240, height: 1440, border: '4px dashed #0A84FF', boxSizing: 'border-box' }} />
        <div style={{ position: 'absolute', left: 0, right: 0, top: 285, height: 1350, border: '4px dashed #34C759', boxSizing: 'border-box' }} />
        <div style={{ position: 'absolute', left: 120, top: 285, width: 840, height: 965, border: '5px solid #FF9F0A', boxSizing: 'border-box' }} />
      </AbsoluteFill>
    )}
  </AbsoluteFill>
);

export const Thumbnail: React.FC = () => <Cover />;
export const ThumbnailGuides: React.FC = () => <Cover guides />;
