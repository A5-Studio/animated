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

/** Reels/TikTok cover. Text stays inside the centre 1080x1440 so the 3:4 grid crop keeps it. */
export const Thumbnail: React.FC = () => (
  <AbsoluteFill style={{ background: '#000', fontFamily: CAP_FONT, fontWeight: 900 }}>
    <Img src={staticFile('thumb_bg.jpg')} style={{ width: 1080, height: 1920, objectFit: 'cover', transform: 'scale(1.06)' }} />

    <div style={{ position: 'absolute', top: 215, left: 70, right: 70, padding: '34px 20px 44px', textAlign: 'center', ...glass }}>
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

    <div style={{ position: 'absolute', bottom: 260, left: 110, right: 110, padding: '30px 24px', textAlign: 'center', ...glass }}>
      <div style={{ fontSize: 46, lineHeight: 1.2, color: '#fff', ...stroke(9) }}>
        Belajar jadwal makan, tekstur &amp; solusi GTM
      </div>
      <div
        style={{
          display: 'inline-block', marginTop: 22, background: YELLOW, color: '#111', fontSize: 36, padding: '12px 26px',
          borderRadius: 999, border: '5px solid #111', boxShadow: '0 7px 0 #111',
        }}
      >
        Mom&apos;s Corner FamFest · ICE BSD
      </div>
    </div>
  </AbsoluteFill>
);
