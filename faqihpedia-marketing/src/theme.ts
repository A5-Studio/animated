import { loadFont } from '@remotion/fonts';
import { staticFile } from 'remotion';

export const FPS = 30;
export const SRC_END = 19.85; // the talking head ends here
export const CTA_LEN = 5.5; // seconds of "plus / minus?" comment prompt at the end
export const TOTAL = Math.round((SRC_END + CTA_LEN) * FPS);

// "AI murah" black and white cards + the "Hari Guru" yellow caption highlight.
export const C = { ink: '#0A0A0A', paper: '#FAFAFA', grey: '#8C8C8C', line: '#2A2A2A', yellow: '#FFD60A' };
export const HEAD = '"Archivo Black", sans-serif';
export const BODY = '"Space Grotesk", sans-serif';

loadFont({ family: 'Archivo Black', url: staticFile('fonts/ArchivoBlack.woff2') });
loadFont({ family: 'Space Grotesk', url: staticFile('fonts/SpaceGrotesk.woff2'), weight: '300 700' });

// Word timings (seconds) from the transcript of IMG_5300.MOV.
export const WORDS: [number, number, string][] = [
  [0.0, 0.92, 'Salah'], [0.92, 1.18, 'satu'], [1.18, 1.44, 'cara'], [1.44, 2.12, 'bodoh'],
  [2.12, 2.64, 'mengukur'], [2.64, 3.44, 'efektivitas'], [3.44, 3.96, 'aktivitas'], [3.96, 4.38, 'marketing'],
  [4.38, 4.76, 'adalah'], [4.76, 5.5, 'dengan'], [5.5, 6.06, 'menghentikan'], [6.06, 6.54, 'aktivitas'],
  [6.54, 6.82, 'tersebut'], [6.82, 7.5, 'sepenuhnya'],
  [7.85, 8.24, 'terus'], [8.24, 8.68, 'melihat'], [8.68, 9.16, 'efeknya'], [9.16, 9.36, 'ke'],
  [9.36, 9.72, 'metrik'], [9.72, 10.06, 'utama'], [10.06, 10.3, 'seperti'], [10.3, 10.86, 'penjualan'],
  [10.86, 10.98, 'atau'], [10.98, 11.32, 'metrik'], [11.32, 11.58, 'lain'],
  [11.58, 12.36, 'kalau'], [12.36, 12.78, 'metriknya'], [12.78, 13.28, 'terpengaruh'], [13.28, 13.6, 'berarti'],
  [13.6, 14.14, 'aktivitas'], [14.14, 14.3, 'itu'], [14.3, 14.52, 'punya'], [14.52, 14.94, 'pengaruh'],
  [14.94, 15.2, 'kalau'], [15.2, 15.42, 'nggak'], [15.42, 15.82, 'berarti'], [15.82, 16.38, 'bisa'],
  [16.38, 16.82, 'diakhiri'], [16.82, 17.2, 'aktivitas'], [17.2, 17.6, 'itu'],
  [18.0, 18.5, 'setuju'], [18.5, 19.2, 'nggak?'],
];

export const HIGHLIGHT = new Set([
  'bodoh', 'marketing', 'menghentikan', 'sepenuhnya', 'metrik', 'utama', 'penjualan',
  'terpengaruh', 'pengaruh', 'nggak', 'diakhiri', 'setuju', 'nggak?',
]);

// Card windows (seconds). The talking head is blurred behind these.
export const CARDS = {
  off: { from: 2.1, to: 7.7 },
  watch: { from: 7.85, to: 11.55 },
  verdict: { from: 11.58, to: 17.7 },
};
