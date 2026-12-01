import React from 'react';
import { Composition, Still } from 'remotion';
import { Thumbnail, ThumbnailGuides } from './Thumbnail';
import { AnInfoWebsite } from './Video';
import { TOTAL } from './scenes';
import { FPS } from './theme';

export const Root: React.FC = () => (
  <>
    <Composition id="AnInfoWebsite" component={AnInfoWebsite} durationInFrames={TOTAL} fps={FPS} width={1080} height={1920} />
    <Still id="Thumbnail" component={Thumbnail} width={1080} height={1920} />
    <Still id="ThumbnailGuides" component={ThumbnailGuides} width={1080} height={1920} />
  </>
);
