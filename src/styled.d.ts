import 'styled-components';

declare module 'styled-components' {
  export interface DefaultTheme {
    bg: string;
    surface: string;
    surfaceRaised: string;
    line: string;
    lineStrong: string;
    text: string;
    textMuted: string;
    silk: string;
    blueText: string;
    accent: string;
    accentSoft: string;
    ink: string;
    fontDisplay: string;
    fontBody: string;
  }
}
