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
    <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0.35) 32%, rgba(0,0,0,0) 40%, rgba(0,0,0,0) 62%, rgba(0,0,0,0.55) 72%, rgba(0,0,0,0.85) 100%)' }} />

    <div style={{ position: 'absolute', top: 200, left: 40, right: 40, textAlign: 'center' }}>
      <div
        style={{
          display: 'inline-block', background: '#fff', color: '#111', fontSize: 40, padding: '12px 28px',
          borderRadius: 999, border: '5px solid #111', boxShadow: '0 8px 0 #111', transform: 'rotate(-2deg)',
        }}
      >
        Persiapan MPASI Migu
      </div>
      <div style={{ fontSize: 124, lineHeight: 1.0, color: '#fff', marginTop: 36, ...stroke(18) }}>
        SIAP-SIAP <span style={{ color: GREEN }}>MPASI</span>
        <br />
        <span style={{ color: YELLOW }}>DI FAMFEST!</span>
      </div>
    </div>

    <div style={{ position: 'absolute', bottom: 280, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22 }}>
      <div
        style={{
          background: YELLOW, color: '#111', fontSize: 46, padding: '18px 34px', borderRadius: 40,
          border: '6px solid #111', boxShadow: '0 10px 0 #111', textAlign: 'center', lineHeight: 1.15,
        }}
      >
        Kelas “Nutrisi Anak &amp;
        <br />
        Solusi GTM”
      </div>
      <div style={{ fontSize: 44, color: '#fff', ...stroke(10) }}>bareng dr. Dimple Nagrani, Sp.A</div>
    </div>
  </AbsoluteFill>
);
