import React from 'react';
import { Composition } from 'remotion';
import { FamfestMpasi } from './Video';
import { FPS, TOTAL } from './theme';

export const Root: React.FC = () => (
  <Composition id="FamfestMpasi" component={FamfestMpasi} durationInFrames={TOTAL} fps={FPS} width={1080} height={1920} />
);
