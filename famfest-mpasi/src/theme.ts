import { loadFont } from '@remotion/fonts';
import { staticFile } from 'remotion';
import edit from './edit.json';

export const FPS = 30;
/** seconds -> frames */
export const s = (sec: number) => Math.round(sec * FPS);
export const TOTAL = s(edit.end);

export const CAP_FONT = '"Montserrat", sans-serif';
loadFont({ family: 'Montserrat', url: staticFile('fonts/Montserrat.woff2'), weight: '100 900' });

export const YELLOW = '#FFE14D';
export const GREEN = '#7CF29A';

/** frames a transition takes (centered on the cut) */
export const T = 12;
/** handle baked into every prepared clip, seconds (see scripts/prep_clips.py) */
export const HANDLE = 0.5;
