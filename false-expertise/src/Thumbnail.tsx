import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { At, CapBox, Headline, Tag } from './components';
import { C, CX } from './theme';

/*
 * Cover image in the "Hari Guru" style. Text stays inside the centre 3:4 crop
 * the profile grid shows (y 240-1680) and inside the Reels safe zone.
 */
export const Thumbnail: React.FC = () => (
  <AbsoluteFill style={{ background: C.ink }}>
    <Img src={staticFile('thumb-face.jpg')} style={{ width: 1080, height: 1920, objectFit: 'cover', transform: 'scale(1.12) translateY(40px)' }} />
    <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0.15) 34%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.45) 100%)' }} />
    <At x={CX} y={330} r={-2}>
      <Tag size={46}>Opini · False expertise</Tag>
    </At>
    <At x={CX} y={480}>
      <Headline size={128}>Merasa bisa</Headline>
    </At>
    <At x={CX} y={615}>
      <Headline size={128} color={C.yellow}>karena AI?</Headline>
    </At>
    <At x={CX} y={1430} r={-1}>
      <CapBox text="Padahal *belum* beneran bisa…" size={62} />
    </At>
  </AbsoluteFill>
);
