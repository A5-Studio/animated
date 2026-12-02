import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { C, SANS, SERIF, soft } from './theme';
import { SegmentTag } from './ui';

/*
 * Cover for TikTok, IG Reels and the IG feed (same rules as aninfo-website):
 * - everything inside x 120-840 (TikTok's action column is on the right; the top tag strip, y 252-360, may reach x 960),
 *   y 285-1470: above TikTok's caption area and inside the IG 4:5 feed crop (y 285-1635).
 * No talking head on this cover: the key visual is the Google Meet frame of the "tim AI" video this tutorial explains.
 */
export const SAFE = { left: 120, top: 285, right: 840, bottom: 1470, stripRight: 960, stripBottom: 360 };
const W = SAFE.right - SAFE.left; // 720
const CX = SAFE.left + W / 2; // 480

const Guides: React.FC = () => (
  <AbsoluteFill style={{ pointerEvents: 'none' }}>
    <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
      <path
        d={`M 0 0 H 1080 V 1920 H 0 Z M ${SAFE.left} ${SAFE.top} V ${SAFE.bottom} H ${SAFE.right} V ${SAFE.stripBottom} H ${SAFE.stripRight} V ${SAFE.top} Z`}
        fill="rgba(255,0,80,0.22)" fillRule="evenodd"
      />
    </svg>
    <div style={{ position: 'absolute', left: 0, right: 0, top: 240, height: 1440, border: '4px dashed #0A84FF', boxSizing: 'border-box' }} />
    <div style={{ position: 'absolute', left: 0, right: 0, top: 285, height: 1350, border: '4px dashed #34C759', boxSizing: 'border-box' }} />
    <div style={{ position: 'absolute', left: SAFE.left, top: SAFE.top, width: W, height: SAFE.bottom - SAFE.top, border: '5px solid #FF9F0A', boxSizing: 'border-box' }} />
  </AbsoluteFill>
);

export const Cover: React.FC<{ guides?: boolean }> = ({ guides = false }) => (
  <AbsoluteFill style={{ background: C.bg }}>
    <AbsoluteFill style={{ background: `radial-gradient(1200px 900px at 45% 30%, ${C.paper}, ${C.bg})` }} />

    {/* tag, y ~300-350 (top strip) */}
    <div style={{ position: 'absolute', left: SAFE.left, width: W, top: 298, display: 'flex', justifyContent: 'center' }}>
      <SegmentTag topic="Tutorial" size={30} />
    </div>

    {/* headline, two lines, y ~380-590 */}
    <div style={{ position: 'absolute', left: SAFE.left, width: W, top: 380, textAlign: 'center', fontFamily: SERIF, fontWeight: 500, fontSize: 106, lineHeight: 0.98, letterSpacing: -3.6, color: C.ink }}>
      Edit video ini
      <br />
      <span style={{ color: C.blue }}>cuma dari HP</span>
    </div>

    {/* key visual, y 660-1450: the Google Meet frame with the AI team (your tile + the 4 AI tiles) */}
    <div style={{ position: 'absolute', left: SAFE.left, top: 660, width: W, height: 790, borderRadius: 34, overflow: 'hidden', boxShadow: soft, background: '#202124', border: '6px solid #fff', boxSizing: 'border-box' }}>
      <Img src={staticFile('img/cover-meet.jpg')} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
    </div>
    {/* 100K views, on the card's top-left corner */}
    <div style={{ position: 'absolute', left: SAFE.left - 6, top: 628, transform: 'rotate(-5deg)', background: C.orange, color: '#fff', fontFamily: SANS, fontWeight: 800, fontSize: 40, padding: '12px 26px', borderRadius: 60, boxShadow: '0 10px 28px rgba(217,119,75,0.35)', whiteSpace: 'nowrap' }}>
      ▷ 100K views
    </div>
    {/* "pakai Claude" badge, bottom-right of the card (inside x 840) */}
    <div style={{ position: 'absolute', right: 1080 - SAFE.right + 22, top: 1368, display: 'flex', alignItems: 'center', gap: 12, background: '#fff', borderRadius: 60, padding: '10px 22px 10px 12px', boxShadow: soft, fontFamily: SANS, fontWeight: 750, fontSize: 34, color: C.ink, whiteSpace: 'nowrap' }}>
      <Img src={staticFile('logos/claude.png')} style={{ width: 52, height: 52, borderRadius: 26 }} />
      pakai Claude
    </div>

    {guides && <Guides />}
  </AbsoluteFill>
);

export const Thumbnail: React.FC = () => <Cover />;
export const ThumbnailGuides: React.FC = () => <Cover guides />;
