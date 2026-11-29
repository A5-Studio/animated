import React from 'react';
import { Composition, Still } from 'remotion';
import { FaqihpediaMarketing } from './Video';
import { Thumbnail, ThumbProps } from './Thumbnail';
import { FPS, TOTAL } from './theme';

// Thumbnail variants for A/B testing the title.
const THUMBS: Record<string, ThumbProps> = {
  Thumbnail: { kicker: 'TIPS MARKETING', line1: 'MATIKAN', line2: 'IKLANNYA?', bar: 'CARA BODOH YG AMPUH' },
  ThumbnailB: { kicker: 'TIPS MARKETING', line1: 'IKLANMU', line2: 'NGARUH GAK?', bar: 'CEK PAKAI CARA INI' },
  ThumbnailC: { kicker: 'TIPS MARKETING', line1: 'BERANI', line2: 'STOP IKLAN?', bar: 'LALU LIHAT SALESNYA' },
};

export const Root: React.FC = () => (
  <>
    <Composition id="FaqihpediaMarketing" component={FaqihpediaMarketing} durationInFrames={TOTAL} fps={FPS} width={1080} height={1920} />
    {Object.entries(THUMBS).map(([id, props]) => (
      <Still key={id} id={id} component={Thumbnail} defaultProps={props} width={1080} height={1920} />
    ))}
  </>
);
