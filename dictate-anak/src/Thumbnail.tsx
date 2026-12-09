import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { At, BabySticker, Headline, MicButton, Tag } from './components';
import { C, CX } from './theme';

/*
 * Cover image in the "Hari Guru" style. Text stays inside the centre 3:4 crop
 * the profile grid shows (y 240-1680) and inside the Reels safe zone.
 * public/thumb-face.jpg is a frame of the cut (baby hidden by the sticker below).
 */
export const Thumbnail: React.FC = () => (
  <AbsoluteFill style={{ background: C.ink }}>
    <Img src={staticFile('thumb-face.jpg')} style={{ width: 1080, height: 1920, objectFit: 'cover' }} />
    <At x={600} y={1440}><BabySticker size={500} mood={1} f={0} /></At>
    <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0.15) 34%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.2) 100%)' }} />
    <At x={CX} y={330} r={-2}>
      <Tag size={46}>Setelah punya anak</Tag>
    </At>
    <At x={CX} y={480}>
      <Headline size={124}>Fitur favorit</Headline>
    </At>
    <At x={CX} y={612}>
      <Headline size={124} color={C.yellow}>ayah baru</Headline>
    </At>
    <At x={240} y={1150} r={-8}>
      <MicButton f={0} size={190} live={false} />
    </At>
  </AbsoluteFill>
);
