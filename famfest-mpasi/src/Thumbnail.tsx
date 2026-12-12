import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { CAP_FONT, GREEN, YELLOW } from './theme';

const stroke = (w: number): React.CSSProperties => ({
  WebkitTextStroke: `${w}px #000`, paintOrder: 'stroke fill', textShadow: '0 8px 0 rgba(0,0,0,0.85)',
});

/** frosted-glass panel behind text */
const glass: React.CSSProperties = {
  background: 'rgba(20,20,30,0.28)', backdropFilter: 'blur(22px) saturate(1.2)',
  WebkitBackdropFilter: 'blur(22px) saturate(1.2)', border: '3px solid rgba(255,255,255,0.35)',
  borderRadius: 44, boxShadow: '0 20px 50px rgba(0,0,0,0.35)',
};

/** Reels/TikTok cover from the video's first frame; the text panel sits over the person on stage. */
export const Thumbnail: React.FC = () => (
  <AbsoluteFill style={{ background: '#000', fontFamily: CAP_FONT, fontWeight: 900 }}>
    <Img src={staticFile('thumb_bg.jpg')} style={{ width: 1080, height: 1920, objectFit: 'cover', transform: 'none' }} />

    <div style={{ position: 'absolute', top: 990, left: 60, right: 60, padding: '34px 20px 44px', textAlign: 'center', ...glass }}>
      <div
        style={{
          display: 'inline-block', background: '#fff', color: '#111', fontSize: 38, padding: '10px 26px',
          borderRadius: 999, border: '5px solid #111', boxShadow: '0 7px 0 #111', transform: 'rotate(-2deg)',
        }}
      >
        Bulan depan Migu MPASI!
      </div>
      <div style={{ fontSize: 112, lineHeight: 1.02, color: '#fff', marginTop: 26, ...stroke(16) }}>
        PERSIAPAN <span style={{ color: GREEN }}>MPASI</span>
        <br />
        <span style={{ color: YELLOW }}>DI FAMFEST</span>
      </div>
    </div>

  </AbsoluteFill>
);
