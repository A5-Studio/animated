import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { CAP_FONT, GREEN, YELLOW } from './theme';

const stroke = (w: number): React.CSSProperties => ({
  WebkitTextStroke: `${w}px #000`, paintOrder: 'stroke fill', textShadow: '0 10px 0 rgba(0,0,0,0.85)',
});

/** Reels/TikTok cover. Text stays inside the centre 1080x1440 so the 3:4 grid crop keeps it. */
export const Thumbnail: React.FC = () => (
  <AbsoluteFill style={{ background: '#000', fontFamily: CAP_FONT, fontWeight: 900 }}>
    <Img src={staticFile('thumb_bg.jpg')} style={{ width: 1080, height: 1920, objectFit: 'cover', transform: 'scale(1.06)' }} />
    <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(0,0,0,0.75) 0%, rgba(0,0,0,0.25) 38%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.35) 75%, rgba(0,0,0,0.8) 100%)' }} />

    <div style={{ position: 'absolute', top: 290, left: 50, right: 50, textAlign: 'center' }}>
      <div
        style={{
          display: 'inline-block', background: '#fff', color: '#111', fontSize: 40, padding: '12px 28px',
          borderRadius: 999, border: '5px solid #111', boxShadow: '0 8px 0 #111', transform: 'rotate(-2deg)',
        }}
      >
        Persiapan MPASI Migu
      </div>
      <div style={{ fontSize: 150, lineHeight: 0.98, color: '#fff', marginTop: 40, ...stroke(18) }}>
        MAU MULAI <span style={{ color: YELLOW }}>MPASI?</span>
      </div>
      <div style={{ fontSize: 66, lineHeight: 1.1, color: '#fff', marginTop: 30, ...stroke(12) }}>
        Pahami <span style={{ color: GREEN }}>jadwal</span> & <span style={{ color: GREEN }}>tekstur</span> dulu!
      </div>
    </div>

    <div style={{ position: 'absolute', bottom: 300, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
      <div
        style={{
          background: YELLOW, color: '#111', fontSize: 44, padding: '18px 34px', borderRadius: 999,
          border: '6px solid #111', boxShadow: '0 10px 0 #111', textAlign: 'center', lineHeight: 1.15,
        }}
      >
        Kelas dr. Dimple @ FamFest
      </div>
    </div>
  </AbsoluteFill>
);
