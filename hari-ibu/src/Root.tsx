import React from 'react';
import { Composition } from 'remotion';
import { HariIbu } from './Video';

export const Root: React.FC = () => (
  <Composition id="HariIbu" component={HariIbu} durationInFrames={Math.round(129.2 * 30)} fps={30} width={1080} height={1920} />
);
