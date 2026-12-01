import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { RECAP } from './scenes';
import { C, SANS, SERIF, soft } from './theme';
import { HouseIcon, Pill, SegmentTag } from './ui';

/*
 * Cover for TikTok, IG Reels and the IG feed. It combines two sets of rules:
 * - AI (An Info) standard: headline + key visual inside x 120-960, y 285-1250; only the face below,
 *   with eyes and mouth above y 1635 (IG 4:5 feed crop, y 285-1635).
 * - tiktok-safe-area skill: the right 240 px hold TikTok's action buttons, so content stays left of
 *   x 840; only the top strip (y 252-360) may reach x 960.
 * Strictest of both: content in x 120-840, y 285-1250 (tag strip to x 960), centred on x 480.
 */
export const SAFE = { left: 120, top: 285, right: 840, bottom: 1250, stripRight: 960, stripBottom: 360 };
const W = SAFE.right - SAFE.left; // 720
const CX = SAFE.left + W / 2; // 480

const Guides: React.FC = () => (
  <AbsoluteFill style={{ pointerEvents: 'none' }}>
    {/* platform UI (red): TikTok/Reels top bar, bottom caption area, right action column */}
    <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
      <path
        d={`M 0 0 H 1080 V 1920 H 0 Z M ${SAFE.left} ${SAFE.top} V ${SAFE.bottom} H ${SAFE.right} V ${SAFE.stripBottom} H ${SAFE.stripRight} V ${SAFE.top} Z`}
        fill="rgba(255,0,80,0.22)" fillRule="evenodd"
      />
    </svg>
    {/* IG profile grid 3:4 (blue) and home feed 4:5 (green) crops */}
    <div style={{ position: 'absolute', left: 0, right: 0, top: 240, height: 1440, border: '4px dashed #0A84FF', boxSizing: 'border-box' }} />
    <div style={{ position: 'absolute', left: 0, right: 0, top: 285, height: 1350, border: '4px dashed #34C759', boxSizing: 'border-box' }} />
    {/* safe box (orange) */}
    <div style={{ position: 'absolute', left: SAFE.left, top: SAFE.top, width: W, height: SAFE.bottom - SAFE.top, border: '5px solid #FF9F0A', boxSizing: 'border-box' }} />
  </AbsoluteFill>
);

export const Cover: React.FC<{ guides?: boolean }> = ({ guides = false }) => (
  <AbsoluteFill style={{ background: C.bg }}>
    <AbsoluteFill style={{ background: `radial-gradient(1200px 900px at 45% 30%, ${C.paper}, ${C.bg})` }} />

    {/* face: the only thing below the safe box; eyes ~y 1495, mouth ~y 1620 (inside the 4:5 crop) */}
    <div style={{ position: 'absolute', left: CX - 300, top: 1275, width: 600, height: 700, borderRadius: 40, overflow: 'hidden', boxShadow: soft, background: '#000' }}>
      <Img src={staticFile('thumb-frame.jpg')} style={{ position: 'absolute', left: -33, top: -460 * 0.6, width: 1080 * 0.6, height: 1920 * 0.6 }} />
    </div>

    {/* tag, y ~305-350 (top strip) */}
    <div style={{ position: 'absolute', left: SAFE.left, width: W, top: 300, display: 'flex', justifyContent: 'center' }}>
      <SegmentTag topic="Istilah Web" size={28} />
    </div>

    {/* headline, y 380-720 */}
    <div style={{ position: 'absolute', left: SAFE.left, width: W, top: 385, textAlign: 'center', fontFamily: SERIF, fontWeight: 500, fontSize: 112, lineHeight: 0.98, letterSpacing: -4, color: C.ink, textWrap: 'balance' }}>
      Website itu kayak <span style={{ color: C.orange }}>bangunan</span>
    </div>

    {/* key visual, y 760-1230: the five analogies */}
    <div style={{ position: 'absolute', left: SAFE.left, top: 760, width: W, height: 470, background: C.card, borderRadius: 34, boxShadow: soft, overflow: 'hidden', fontFamily: SANS }}>
      <div style={{ position: 'absolute', right: 28, top: 26, opacity: 0.9 }}>
        <HouseIcon size={120} />
      </div>
      {RECAP.map(([a, b], i) => (
        <div key={i} style={{ position: 'absolute', left: 32, top: 34 + i * 84, display: 'flex', alignItems: 'center', gap: 14 }}>
          <div style={{ width: 210 }}>
            <Pill tone="blue" size={26}>{a}</Pill>
          </div>
          <span style={{ fontFamily: SERIF, fontSize: 38, color: C.faint }}>=</span>
          <span style={{ fontFamily: SERIF, fontWeight: 500, fontSize: b.length > 12 ? 36 : 42, letterSpacing: -1, color: C.ink, whiteSpace: 'nowrap' }}>{b}</span>
        </div>
      ))}
    </div>

    {guides && <Guides />}
  </AbsoluteFill>
);

export const Thumbnail: React.FC = () => <Cover />;
export const ThumbnailGuides: React.FC = () => <Cover guides />;
