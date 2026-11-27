import styled, { keyframes } from 'styled-components';

const drawS = keyframes`
  0%   { stroke-dashoffset: 1; opacity: 0; }
  3%   { opacity: 1; }
  22%  { stroke-dashoffset: 0; opacity: 1; }
  68%  { stroke-dashoffset: 0; opacity: 1; }
  80%  { opacity: 0; }
  81%  { stroke-dashoffset: 1; opacity: 0; }
  100% { stroke-dashoffset: 1; opacity: 0; }
`;

const drawV = keyframes`
  0%   { stroke-dashoffset: 1; opacity: 0; }
  18%  { stroke-dashoffset: 1; opacity: 0; }
  20%  { opacity: 1; }
  40%  { stroke-dashoffset: 0; opacity: 1; }
  68%  { stroke-dashoffset: 0; opacity: 1; }
  80%  { opacity: 0; }
  81%  { stroke-dashoffset: 1; opacity: 0; }
  100% { stroke-dashoffset: 1; opacity: 0; }
`;

const drawFl = keyframes`
  0%   { stroke-dashoffset: 1; opacity: 0; }
  38%  { stroke-dashoffset: 1; opacity: 0; }
  40%  { opacity: 0.85; }
  55%  { stroke-dashoffset: 0; opacity: 0.85; }
  68%  { stroke-dashoffset: 0; opacity: 0.85; }
  80%  { opacity: 0; }
  81%  { stroke-dashoffset: 1; opacity: 0; }
  100% { stroke-dashoffset: 1; opacity: 0; }
`;

// The signature writes itself on a loop; with reduced motion it simply stays drawn.
const signatureStroke = `
  stroke-dasharray: 1 1;
  @media (prefers-reduced-motion: reduce) {
    animation: none !important;
    stroke-dashoffset: 0;
    opacity: 1;
  }
`;

export const SPath = styled.path`
  ${signatureStroke}
  animation: ${drawS} 6s cubic-bezier(0.4, 0, 0.2, 1) infinite;
`;

export const VPath = styled.path`
  ${signatureStroke}
  animation: ${drawV} 6s cubic-bezier(0.4, 0, 0.2, 1) infinite;
`;

export const FlourishPath = styled.path`
  ${signatureStroke}
  animation: ${drawFl} 6s cubic-bezier(0.4, 0, 0.2, 1) infinite;
`;

export const Header = styled.header`
  position: sticky;
  top: 0;
  z-index: 20;
  background: rgba(11, 14, 26, 0.94);
  border-bottom: 1px solid ${({ theme }) => theme.line};
`;

export const SkipLink = styled.a`
  position: absolute;
  left: 16px;
  top: -64px;
  z-index: 30;
  padding: 10px 16px;
  border-radius: 8px;
  background: ${({ theme }) => theme.accent};
  color: ${({ theme }) => theme.ink};
  font-weight: 700;
  text-decoration: none;
  &:focus {
    top: 12px;
  }
`;

export const Bar = styled.nav`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  height: 72px;
  width: 100%;
  max-width: 1168px;
  margin: 0 auto;
  padding: 0 24px;
  @media (max-width: 640px) {
    padding: 0 16px;
  }
`;

export const NavLogo = styled.a`
  display: flex;
  align-items: center;
  flex-shrink: 0;
  border-radius: 8px;
`;

export const NavItems = styled.ul`
  display: flex;
  align-items: center;
  gap: clamp(18px, 3vw, 36px);
  list-style: none;
  @media (max-width: 860px) {
    display: none;
  }
`;

export const NavLink = styled.a`
  position: relative;
  display: inline-block;
  padding: 8px 0;
  color: ${({ theme }) => theme.textMuted};
  font-weight: 600;
  font-size: 0.9375rem;
  text-decoration: none;
  transition: color 200ms ease;
  &::after {
    content: '';
    position: absolute;
    left: 0;
    right: 0;
    bottom: 2px;
    height: 2px;
    border-radius: 2px;
    background: ${({ theme }) => theme.accent};
    transform: scaleX(0);
    transform-origin: left;
    transition: transform 400ms cubic-bezier(0.22, 1, 0.36, 1);
  }
  &:hover,
  &[aria-current='true'] {
    color: ${({ theme }) => theme.text};
  }
  &[aria-current='true']::after {
    transform: scaleX(1);
  }
`;

export const Actions = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  @media (max-width: 860px) {
    display: none;
  }
`;

export const LangSwitch = styled.div`
  display: inline-flex;
  padding: 3px;
  border-radius: 999px;
  border: 1px solid ${({ theme }) => theme.lineStrong};
`;

export const LangButton = styled.button<{ $active: boolean }>`
  min-width: 44px;
  min-height: 36px;
  padding: 0 12px;
  border: none;
  border-radius: 999px;
  font-weight: 700;
  font-size: 0.875rem;
  letter-spacing: 0.04em;
  cursor: pointer;
  background: ${({ $active, theme }) => ($active ? theme.accent : 'transparent')};
  color: ${({ $active, theme }) => ($active ? theme.ink : theme.textMuted)};
  transition: background-color 200ms ease, color 200ms ease;
  &:hover {
    color: ${({ $active, theme }) => ($active ? theme.ink : theme.text)};
  }
  &:focus-visible {
    outline-color: ${({ theme }) => theme.text};
    border-radius: 999px;
  }
`;

// Turns A.E.G.I.S. mode on and off; the dot is a tiny version of the lens.
export const ModeButton = styled.button<{ $active: boolean }>`
  justify-self: start;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 42px;
  padding: 0 14px;
  border-radius: 999px;
  border: 1px solid ${({ $active, theme }) => ($active ? theme.accent : theme.lineStrong)};
  background: ${({ $active }) => ($active ? 'rgba(252, 163, 17, 0.12)' : 'transparent')};
  color: ${({ $active, theme }) => ($active ? theme.accentSoft : theme.textMuted)};
  font-weight: 800;
  font-size: 0.8125rem;
  letter-spacing: 0.12em;
  cursor: pointer;
  transition:
    border-color 200ms ease,
    color 200ms ease,
    background-color 200ms ease;
  &::before {
    content: '';
    width: 9px;
    height: 9px;
    border-radius: 50%;
    background: radial-gradient(circle, #fff3cf 0 18%, #fca311 45%, #5a1d02 100%);
    box-shadow: 0 0 ${({ $active }) => ($active ? '10px' : '4px')} rgba(252, 163, 17, 0.8);
  }
  &:hover {
    color: ${({ theme }) => theme.text};
    border-color: ${({ theme }) => theme.accent};
  }
`;

export const MenuButton = styled.button`
  display: none;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  border-radius: 12px;
  border: 1px solid ${({ theme }) => theme.lineStrong};
  background: transparent;
  color: ${({ theme }) => theme.text};
  font-size: 1.375rem;
  cursor: pointer;
  @media (max-width: 860px) {
    display: inline-flex;
  }
`;

export const MobileMenu = styled.div`
  display: grid;
  gap: 20px;
  padding: 8px 16px 24px;
  border-top: 1px solid ${({ theme }) => theme.line};
  background: ${({ theme }) => theme.bg};
  ul {
    list-style: none;
    display: grid;
  }
  &[hidden] {
    display: none;
  }
  @media (min-width: 861px) {
    display: none;
  }
`;

export const MobileLink = styled.a`
  display: block;
  padding: 14px 4px;
  border-bottom: 1px solid ${({ theme }) => theme.line};
  color: ${({ theme }) => theme.text};
  font-family: ${({ theme }) => theme.fontDisplay};
  font-size: 1.5rem;
  text-decoration: none;
  &[aria-current='true'] {
    color: ${({ theme }) => theme.accent};
  }
`;
