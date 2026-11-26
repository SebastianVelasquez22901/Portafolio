import styled, { css } from 'styled-components';

// Shared pieces of the silk language: section shell, headings, the satin sheen and the thread divider.

export const Section = styled.section`
  position: relative;
  padding: clamp(72px, 10vw, 128px) 24px;
  @media (max-width: 640px) {
    padding-inline: 16px;
  }
`;

export const Inner = styled.div`
  width: 100%;
  max-width: 1120px;
  margin: 0 auto;
`;

export const SectionHeader = styled.header`
  display: grid;
  gap: 12px;
  margin-bottom: clamp(32px, 5vw, 56px);
  max-width: 62ch;
`;

export const H2 = styled.h2`
  font-family: ${({ theme }) => theme.fontDisplay};
  font-optical-sizing: auto;
  font-weight: 500;
  font-size: clamp(2.25rem, 5vw, 3.5rem);
  line-height: 1.05;
  letter-spacing: -0.02em;
  color: ${({ theme }) => theme.text};
  text-wrap: balance;
`;

export const Intro = styled.p`
  color: ${({ theme }) => theme.textMuted};
  font-size: 1.0625rem;
`;

// A diagonal highlight that slides across a surface, like light catching satin.
export const satinSheen = css`
  position: relative;
  overflow: hidden;
  isolation: isolate;
  &::after {
    content: '';
    position: absolute;
    inset: 0;
    z-index: -1;
    pointer-events: none;
    background: linear-gradient(
      105deg,
      transparent 30%,
      rgba(255, 232, 176, 0.16) 48%,
      rgba(127, 176, 234, 0.1) 54%,
      transparent 70%
    );
    transform: translateX(-110%);
    transition: transform 900ms cubic-bezier(0.22, 1, 0.36, 1);
  }
  &:hover::after,
  &:focus-within::after {
    transform: translateX(110%);
  }
`;

const buttonBase = css`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  min-height: 48px;
  padding: 12px 22px;
  border-radius: 999px;
  font-weight: 700;
  font-size: 1rem;
  letter-spacing: 0.01em;
  text-decoration: none;
  cursor: pointer;
  transition:
    transform 200ms cubic-bezier(0.22, 1, 0.36, 1),
    background-color 200ms ease,
    border-color 200ms ease;
  &:active {
    transform: translateY(1px) scale(0.98);
  }
  &:disabled {
    cursor: progress;
    opacity: 0.7;
  }
`;

export const PrimaryButton = styled.a`
  ${buttonBase}
  ${satinSheen}
  background: ${({ theme }) => theme.accent};
  color: ${({ theme }) => theme.ink};
  border: 1px solid ${({ theme }) => theme.accent};
  box-shadow: 0 10px 28px -12px rgba(252, 163, 17, 0.55);
  &:hover {
    background: ${({ theme }) => theme.accentSoft};
  }
  &::after {
    z-index: 0;
    background: linear-gradient(105deg, transparent 30%, rgba(255, 255, 255, 0.45) 50%, transparent 70%);
  }
  & > * {
    position: relative;
    z-index: 1;
  }
`;

export const GhostButton = styled.a`
  ${buttonBase}
  ${satinSheen}
  color: ${({ theme }) => theme.text};
  border: 1px solid ${({ theme }) => theme.lineStrong};
  background: rgba(11, 14, 26, 0.35);
  &:hover {
    border-color: ${({ theme }) => theme.accent};
  }
`;

export const Tag = styled.li`
  list-style: none;
  font-size: 0.8125rem;
  font-weight: 600;
  line-height: 1;
  padding: 7px 11px;
  border-radius: 999px;
  color: ${({ theme }) => theme.blueText};
  background: rgba(29, 78, 137, 0.28);
  border: 1px solid ${({ theme }) => theme.line};
`;

export const TagList = styled.ul`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
`;

const ThreadSvg = styled.svg`
  display: block;
  width: min(1120px, calc(100% - 48px));
  height: 28px;
  margin: 0 auto;
  overflow: visible;
`;

/** The flourish from the SV signature, stretched into a silk thread between sections. */
export const SilkThread = () => (
  <ThreadSvg viewBox="0 0 1000 28" preserveAspectRatio="none" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id="thread-fade" x1="0" x2="1" y1="0" y2="0">
        <stop offset="0" stopColor="#FCA311" stopOpacity="0" />
        <stop offset="0.2" stopColor="#FCA311" stopOpacity="0.55" />
        <stop offset="0.55" stopColor="#7FB0EA" stopOpacity="0.45" />
        <stop offset="1" stopColor="#7FB0EA" stopOpacity="0" />
      </linearGradient>
    </defs>
    <path
      d="M0 18 C 180 30, 320 2, 500 14 S 820 28, 1000 8"
      fill="none"
      stroke="url(#thread-fade)"
      strokeWidth="1.5"
      vectorEffect="non-scaling-stroke"
      strokeLinecap="round"
    />
  </ThreadSvg>
);
