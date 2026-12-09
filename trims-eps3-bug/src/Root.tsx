import React from 'react';
import { Composition } from 'remotion';
import { TrimsBug } from './Video';
import { FPS, TOTAL } from './theme';

export const Root: React.FC = () => (
  <>
    <Composition id="TrimsBug" component={TrimsBug} durationInFrames={TOTAL} fps={FPS} width={1080} height={1920} />
  </>
);
