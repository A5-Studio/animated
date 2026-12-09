import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { At, Box, Gingham, Sticker } from './components';
import { Moth, Photo } from './scenes';
import { BODY, BORDER, C, HEAD, SAFE } from './theme';
import { TrimsLogo } from './Video';

/*
 * TRIMS cover (segment kit rules, same layout as episodes 1 and 2), no episode number:
 *  - gingham background, TRIMS label top-left, a short title (4 words) in the top third
 *  - a real frame of the video across the bottom half (the raised-brow "pernah penasaran" moment, source 1.0s)
 *  - "LAUK HARI INI" card tilted, the moth beside the face, the log book over the shoulder
 *  - black series strip at the bottom
 * Everything that matters stays inside the 3:4 profile-grid crop (y 240-1680).
 */
const mark: React.CSSProperties = {
  background: C.white, boxShadow: `inset 0 0 0 6px ${C.ink}`, borderRadius: 14, padding: '0 16px',
  boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone',
};

// source frame 1080x1920 shown at 0.88: hair top (~517) lands at ~740, chin (~1350) at ~1475, face centred.
const PHOTO_TOP = 690;
const K = 0.88;
const IMG_LEFT = 25;
const IMG_TOP = 285 - PHOTO_TOP; // image top relative to the panel

export const Thumbnail: React.FC = () => (
  <AbsoluteFill style={{ background: `${Gingham(96)}, ${C.bg}`, overflow: 'hidden' }}>
    {/* photo panel, bleeding off the bottom */}
    <div style={{ position: 'absolute', left: 0, right: 0, top: PHOTO_TOP, bottom: 0, overflow: 'hidden', borderTop: `${BORDER + 4}px solid ${C.ink}`, background: C.ink }}>
      <Img src={staticFile('thumb-frame.jpg')} style={{ position: 'absolute', left: -60, top: IMG_TOP - 100, width: 1200, height: 2133, filter: 'blur(28px) brightness(0.9)' }} />
      <Img src={staticFile('thumb-frame.jpg')} style={{ position: 'absolute', left: IMG_LEFT, top: IMG_TOP, width: 1080 * K, height: 1920 * K }} />
    </div>

    {/* segment label, top-left */}
    <div style={{ position: 'absolute', left: SAFE.left, top: SAFE.top + 10, transform: 'rotate(-2deg)' }}>
      <Box bg={C.orange} pad="8px 22px 8px 14px" radius={14} sh={7} style={{ display: 'flex', alignItems: 'center', gap: 12, fontFamily: HEAD, fontSize: 38, whiteSpace: 'nowrap' }}>
        <TrimsLogo size={74} />
        TRIMS
      </Box>
    </div>

    {/* title: 4 words */}
    <div style={{ position: 'absolute', left: SAFE.left, right: 1080 - SAFE.right - 40, top: 405, fontFamily: HEAD, fontSize: 92, lineHeight: 1.24, color: C.ink, whiteSpace: 'nowrap' }}>
      <span style={mark}>Kenapa error</span>
      <br />
      <span style={{ ...mark, background: C.yellow }}>disebut bug?!</span>
    </div>

    {/* fact card on the panel edge */}
    <At x={800} y={672} r={6}>
      <Sticker bg={C.yellow} size={40}>Lauk hari ini</Sticker>
    </At>

    {/* the moth beside the face */}
    <At x={880} y={930} r={10}>
      <div style={{ background: C.white, border: `${BORDER}px solid ${C.ink}`, borderRadius: '50%', padding: 18, boxShadow: `8px 8px 0 ${C.ink}` }}>
        <Moth size={150} />
      </div>
    </At>

    {/* the log book over the shoulder */}
    <At x={870} y={1420} r={6}>
      <Photo src="img/logbook.jpg" w={250} h={210} label="9 SEP 1947" labelBg={C.yellow} />
    </At>

    {/* series strip */}
    <div style={{
      position: 'absolute', left: 0, right: 0, bottom: 0, height: 150, background: C.ink, color: C.white,
      display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 56px',
      fontFamily: BODY, fontWeight: 700, fontSize: 36, letterSpacing: 3,
    }}>
      <span>TRIVIA MAKAN SIANG</span>
      <span>@faqihpedia</span>
    </div>
  </AbsoluteFill>
);
