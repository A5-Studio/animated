import React from 'react';
import { Composition, Still } from 'remotion';
import { FaqihpediaMarketing } from './Video';
import { Thumbnail } from './Thumbnail';
import { FPS, TOTAL } from './theme';

export const Root: React.FC = () => (
  <>
    <Composition id="FaqihpediaMarketing" component={FaqihpediaMarketing} durationInFrames={TOTAL} fps={FPS} width={1080} height={1920} />
    <Still id="Thumbnail" component={Thumbnail} width={1080} height={1920} />
  </>
);
