import type { DefaultTheme } from 'styled-components';

// Navy silk + amber thread. The light theme was never reachable from the UI, so it is gone.
export const theme: DefaultTheme = {
  bg: '#0B0E1A',
  surface: '#111A30',
  surfaceRaised: '#14213D',
  line: 'rgba(127, 176, 234, 0.16)',
  lineStrong: 'rgba(127, 176, 234, 0.32)',
  text: '#F2F3F4',
  textMuted: '#B4BCCD',
  silk: '#1D4E89',
  blueText: '#7FB0EA',
  accent: '#FCA311',
  accentSoft: '#FFC857',
  ink: '#14213D',
  fontDisplay: "'Bodoni Moda', Georgia, 'Times New Roman', serif",
  fontBody: "'Manrope', system-ui, -apple-system, 'Segoe UI', sans-serif",
};
