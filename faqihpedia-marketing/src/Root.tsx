import React from 'react';
import { Composition } from 'remotion';
import { FaqihpediaMarketing } from './Video';
import { FPS, TOTAL } from './theme';

export const Root: React.FC = () => (
  <Composition id="FaqihpediaMarketing" component={FaqihpediaMarketing} durationInFrames={TOTAL} fps={FPS} width={1080} height={1920} />
);
