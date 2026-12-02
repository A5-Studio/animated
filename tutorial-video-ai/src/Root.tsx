import React from 'react';
import { Composition } from 'remotion';
import { TutorialVideoAI } from './Video';
import { FPS, TOTAL } from './theme';

export const Root: React.FC = () => (
  <Composition id="TutorialVideoAI" component={TutorialVideoAI} durationInFrames={TOTAL} fps={FPS} width={1080} height={1920} />
);
