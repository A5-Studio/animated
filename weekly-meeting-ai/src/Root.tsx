import React from 'react';
import { Composition } from 'remotion';
import { WeeklyMeetingAI } from './Video';
import { FPS, TOTAL } from './theme';

export const Root: React.FC = () => (
  <Composition id="WeeklyMeetingAI" component={WeeklyMeetingAI} durationInFrames={TOTAL} fps={FPS} width={1080} height={1920} />
);
