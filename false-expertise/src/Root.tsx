import React from 'react';
import { Composition } from 'remotion';
import { FalseExpertise } from './Video';
import { FPS, TOTAL } from './theme';

export const Root: React.FC = () => (
  <Composition id="FalseExpertise" component={FalseExpertise} durationInFrames={TOTAL} fps={FPS} width={1080} height={1920} />
);
