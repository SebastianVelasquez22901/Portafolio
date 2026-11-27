import styled, { css, keyframes } from 'styled-components';
import type { AegisMode } from './signals';

const ease = 'cubic-bezier(0.22, 1, 0.36, 1)';
const mono = "ui-monospace, 'Cascadia Code', 'SF Mono', Menlo, Consolas, monospace";

// ── Dock: the lens that is always on the page ────────────────────────────────

export const Dock = styled.div`
  &[hidden] {
    display: none;
  }
  position: fixed;
  z-index: 40;
  right: max(20px, env(safe-area-inset-right));
  bottom: max(20px, env(safe-area-inset-bottom));
  display: flex;
  align-items: flex-end;
  @media (max-width: 640px) {
    right: 16px;
    bottom: 16px;
  }
`;

const wake = keyframes`
  from { opacity: 0; transform: translateY(14px) scale(0.86); }
  to   { opacity: 1; transform: none; }
`;

const RED = '255, 64, 48';

export const Core = styled.button<{ $mode: AegisMode; $rage: boolean }>`
  position: relative;
  width: 68px;
  height: 68px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: #05070d;
  cursor: pointer;
  box-shadow:
    0 22px 36px -16px rgba(0, 0, 0, 0.95),
    0 0 0 1px rgba(127, 176, 234, 0.14);
  animation: ${wake} 900ms ${ease} 200ms backwards;
  transition:
    transform 450ms ${ease},
    box-shadow 450ms ease;
  & > div {
    width: 100%;
    height: 100%;
  }
  /* The core is emissive: it lights what is around it, more when it speaks. */
  &::before {
    content: '';
    position: absolute;
    inset: -22px;
    border-radius: 50%;
    z-index: -1;
    pointer-events: none;
    background: ${({ $rage }) =>
      $rage
        ? `radial-gradient(circle, rgba(${RED}, 0.42), rgba(${RED}, 0) 62%)`
        : 'radial-gradient(circle, rgba(252, 163, 17, 0.3), rgba(252, 163, 17, 0) 62%)'};
    opacity: ${({ $mode, $rage }) => ($rage || $mode === 'speaking' ? 0.95 : $mode === 'thinking' ? 0.55 : 0.32)};
    transition: opacity 600ms ease;
  }
  &:hover {
    transform: translateY(-2px) scale(1.04);
  }
  &:active {
    transform: scale(0.97);
  }
  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.accent};
    outline-offset: 5px;
    border-radius: 50%;
  }
  @media (max-width: 640px) {
    width: 56px;
    height: 56px;
  }
`;

// ── Caption: a line the system speaks without being asked ────────────────────

const captionIn = keyframes`
  from { opacity: 0; transform: translateX(12px) scale(0.97); clip-path: inset(0 0 0 100% round 18px 18px 4px 18px); }
  to   { opacity: 1; transform: none; clip-path: inset(0 0 0 0 round 18px 18px 4px 18px); }
`;

const captionOut = keyframes`
  from { opacity: 1; transform: none; }
  to   { opacity: 0; transform: translateX(8px) scale(0.98); }
`;

export const Caption = styled.div<{ $leaving: boolean; $rage: boolean }>`
  position: absolute;
  right: calc(100% + 14px);
  bottom: 6px;
  width: max-content;
  max-width: min(340px, calc(100vw - 136px));
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: start;
  padding: 14px 6px 15px 18px;
  border-radius: 18px 18px 4px 18px;
  background: rgba(9, 12, 23, 0.9);
  backdrop-filter: blur(14px) saturate(1.2);
  -webkit-backdrop-filter: blur(14px) saturate(1.2);
  border: 1px solid ${({ theme, $rage }) => ($rage ? `rgba(${RED}, 0.55)` : theme.lineStrong)};
  box-shadow: 0 28px 50px -26px rgba(0, 0, 0, 0.95);
  transform-origin: 100% 100%;
  transition: border-color 400ms ease;
  ${({ $rage }) =>
    $rage &&
    css`
      ${Speaker} {
        color: rgb(${RED});
      }
    `}
  animation: ${captionIn} 640ms ${ease} both;
  ${({ $leaving }) =>
    $leaving &&
    css`
      animation: ${captionOut} 260ms ease-in both;
    `}
  @media (max-width: 640px) {
    right: 0;
    bottom: calc(100% + 12px);
    width: calc(100vw - 32px);
    max-width: none;
    border-radius: 18px 18px 4px 18px;
  }
`;

export const CaptionBody = styled.button`
  display: grid;
  gap: 6px;
  padding: 0;
  border: 0;
  background: none;
  text-align: left;
  cursor: pointer;
  color: ${({ theme }) => theme.text};
  &:focus-visible {
    outline-offset: 6px;
  }
`;

export const Speaker = styled.span`
  font-size: 0.6875rem;
  font-weight: 800;
  letter-spacing: 0.18em;
  color: ${({ theme }) => theme.accent};
`;

export const Spoken = styled.span`
  font-family: ${({ theme }) => theme.fontDisplay};
  font-optical-sizing: auto;
  font-style: italic;
  font-size: 1.0625rem;
  line-height: 1.42;
  text-wrap: pretty;
`;

export const IconButton = styled.button<{ $active?: boolean }>`
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  border: 0;
  border-radius: 50%;
  background: none;
  color: ${({ theme, $active }) => ($active ? theme.accent : theme.textMuted)};
  cursor: pointer;
  flex-shrink: 0;
  transition:
    color 200ms ease,
    background-color 200ms ease;
  svg {
    width: 18px;
    height: 18px;
  }
  &:hover {
    color: ${({ theme }) => theme.text};
    background: rgba(127, 176, 234, 0.1);
  }
`;

// ── Console: unfurls out of the lens ─────────────────────────────────────────

const unfurl = keyframes`
  from { clip-path: circle(0% at var(--ox) var(--oy)); opacity: 0.4; }
  to   { clip-path: circle(150% at var(--ox) var(--oy)); opacity: 1; }
`;

const furl = keyframes`
  from { clip-path: circle(150% at var(--ox) var(--oy)); opacity: 1; }
  to   { clip-path: circle(0% at var(--ox) var(--oy)); opacity: 0.2; }
`;

const slideIn = keyframes`
  from { transform: translateX(24px); opacity: 0; }
  to   { transform: none; opacity: 1; }
`;

const riseIn = keyframes`
  from { transform: translateY(24px); opacity: 0; }
  to   { transform: none; opacity: 1; }
`;

// A.E.G.I.S. mode: a column beside the page on wide or short screens, a sheet below elsewhere.
const dockedPanel = css`
  /* Doubled selector: the floating panel's own media queries must not win here. */
  && {
    top: auto;
    left: 0;
    right: 0;
    bottom: 0;
    width: auto;
    height: var(--aegis-sheet);
    border-radius: 22px 22px 0 0;
    border-width: 1px 0 0;
    animation: ${riseIn} 420ms ${ease} both;
  }
  @media (min-width: 1024px), (max-height: 560px) and (min-width: 641px) {
    && {
      top: 0;
      left: auto;
      right: 0;
      bottom: 0;
      width: var(--aegis-dock);
      height: auto;
      border-radius: 0;
      border-width: 0 0 0 1px;
      animation: ${slideIn} 420ms ${ease} both;
    }
  }
  &&[data-keyboard='true'] {
    top: auto;
    bottom: var(--kb);
    height: min(calc(var(--vvh) - 8px), var(--aegis-sheet));
  }
`;

export const Panel = styled.section<{ $closing: boolean; $rage: boolean; $docked: boolean }>`
  --ox: calc(100% - 34px);
  --oy: calc(100% + 50px);
  position: fixed;
  z-index: 41;
  right: max(20px, env(safe-area-inset-right));
  bottom: 104px;
  width: min(408px, calc(100vw - 40px));
  height: min(624px, calc(100svh - 196px));
  display: grid;
  grid-template-rows: auto minmax(0, 1fr) auto;
  border-radius: 24px;
  border: 1px solid ${({ theme, $rage }) => ($rage ? `rgba(${RED}, 0.5)` : theme.lineStrong)};
  overflow: hidden;
  transition: border-color 400ms ease;
  background:
    radial-gradient(140% 70% at 0% 0%, rgba(252, 163, 17, 0.075), transparent 55%),
    radial-gradient(120% 80% at 100% 100%, rgba(29, 78, 137, 0.24), transparent 60%),
    #090c17;
  box-shadow: 0 48px 90px -36px rgba(0, 0, 0, 0.95);
  animation: ${unfurl} 680ms cubic-bezier(0.16, 1, 0.3, 1) both;
  ${({ $closing }) =>
    $closing &&
    css`
      animation: ${furl} 300ms cubic-bezier(0.55, 0, 0.75, 0.2) both;
    `}
  @media (max-width: 640px) {
    --ox: calc(100% - 32px);
    --oy: calc(100% + 40px);
    left: 12px;
    right: 12px;
    bottom: 84px;
    width: auto;
    height: min(72svh, 600px);
    border-radius: 22px;
  }
  /* Landscape phones and short windows: full height, beside the lens. */
  @media (max-height: 560px) and (min-width: 641px) {
    --ox: calc(100% + 48px);
    --oy: calc(100% - 42px);
    top: 12px;
    bottom: 12px;
    right: calc(max(20px, env(safe-area-inset-right)) + 82px);
    width: min(440px, calc(100vw - 124px));
    height: auto;
    /* No height to spare: drop the acronym's expansion and the footnote. */
    p:first-of-type {
      display: none;
    }
  }
  /* On-screen keyboard open: sit on top of it, within what is still visible. */
  &[data-keyboard='true'] {
    top: auto;
    bottom: calc(var(--kb) + 8px);
    height: min(calc(var(--vvh) - 16px), 600px);
  }
  ${({ $docked }) => $docked && dockedPanel}
`;

export const Head = styled.header`
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 16px 12px 16px 16px;
  border-bottom: 1px solid ${({ theme }) => theme.line};
  /* Very narrow phones: the navbar button already toggles the mode. */
  @media (max-width: 400px) {
    gap: 10px;
    padding: 12px 8px 12px 12px;
    .aegis-mode-toggle {
      display: none;
    }
  }
`;

export const HeadText = styled.div`
  flex: 1;
  min-width: 0;
  display: grid;
  gap: 3px;
`;

export const Title = styled.h2`
  font-family: ${({ theme }) => theme.fontDisplay};
  font-optical-sizing: auto;
  font-weight: 600;
  font-size: 1.375rem;
  line-height: 1;
  letter-spacing: 0.06em;
  color: ${({ theme }) => theme.text};
`;

export const Expansion = styled.p`
  font-size: 0.75rem;
  line-height: 1.35;
  color: ${({ theme }) => theme.textMuted};
  @media (max-width: 400px) {
    display: none;
  }
`;

const breathe = keyframes`
  0%, 100% { opacity: 1; }
  50%      { opacity: 0.25; }
`;

export const State = styled.p<{ $mode: AegisMode; $rage: boolean }>`
  display: inline-flex;
  align-items: center;
  gap: 7px;
  margin-top: 3px;
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  color: ${({ theme, $rage }) => ($rage ? `rgb(${RED})` : theme.blueText)};
  &::before {
    content: '';
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: ${({ theme, $rage }) => ($rage ? `rgb(${RED})` : theme.accent)};
    box-shadow: 0 0 8px ${({ $rage }) => ($rage ? `rgba(${RED}, 0.8)` : 'rgba(252, 163, 17, 0.7)')};
    animation: ${breathe} ${({ $mode }) => ($mode === 'idle' ? '3.2s' : '0.9s')} ease-in-out infinite;
  }
`;

export const Log = styled.ol`
  list-style: none;
  overflow-y: auto;
  overscroll-behavior: contain;
  display: flex;
  flex-direction: column;
  gap: 18px;
  padding: 20px 20px 12px;
  scrollbar-width: thin;
`;

const word = keyframes`
  from { opacity: 0; filter: blur(6px); transform: translateY(0.3em); }
  to   { opacity: 1; filter: blur(0); transform: none; }
`;

export const Word = styled.span`
  display: inline-block;
  animation: ${word} 560ms ${ease} both;
  animation-delay: calc(var(--i) * 34ms);
`;

export const AegisLine = styled.li`
  font-family: ${({ theme }) => theme.fontDisplay};
  font-optical-sizing: auto;
  font-size: 1.0625rem;
  line-height: 1.5;
  color: ${({ theme }) => theme.text};
  text-wrap: pretty;
`;

const rise = keyframes`
  from { opacity: 0; transform: translateY(6px); }
  to   { opacity: 1; transform: none; }
`;

export const YouLine = styled.li`
  align-self: flex-end;
  max-width: 82%;
  padding: 9px 14px;
  border-radius: 16px 16px 4px 16px;
  border: 1px solid ${({ theme }) => theme.line};
  background: rgba(20, 33, 61, 0.85);
  font-size: 0.9375rem;
  font-weight: 600;
  line-height: 1.45;
  color: ${({ theme }) => theme.text};
  overflow-wrap: anywhere;
  animation: ${rise} 360ms ${ease} both;
`;

export const Late = styled.div`
  animation: ${rise} 420ms ${ease} both;
`;

export const Block = styled.pre`
  margin-top: 12px;
  padding: 12px 14px;
  border-radius: 12px;
  border: 1px solid ${({ theme }) => theme.line};
  background: rgba(17, 26, 48, 0.55);
  font-family: ${mono};
  font-size: 0.78rem;
  line-height: 1.65;
  color: ${({ theme }) => theme.textMuted};
  overflow-x: auto;
`;

export const Tools = styled.ul`
  list-style: none;
  display: grid;
  gap: 6px;
  margin-top: 12px;
`;

const spin = keyframes`
  to { transform: rotate(360deg); }
`;

export const Tool = styled.li<{ $status: 'pending' | 'done' | 'failed' }>`
  display: flex;
  align-items: center;
  gap: 8px;
  font-family: ${mono};
  font-size: 0.78rem;
  line-height: 1.4;
  color: ${({ theme, $status }) => ($status === 'failed' ? '#ff9c8f' : theme.blueText)};
  overflow-wrap: anywhere;
  svg {
    flex-shrink: 0;
    width: 14px;
    height: 14px;
    color: ${({ theme, $status }) => ($status === 'failed' ? '#ff9c8f' : theme.accent)};
  }
  .spinner {
    flex-shrink: 0;
    width: 12px;
    height: 12px;
    border-radius: 50%;
    border: 1.5px solid rgba(252, 163, 17, 0.25);
    border-top-color: ${({ theme }) => theme.accent};
    animation: ${spin} 700ms linear infinite;
  }
  .sig {
    flex: 1;
    min-width: 0;
  }
`;

export const Links = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 12px;
`;

export const Pill = styled.a`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 36px;
  padding: 0 14px;
  border-radius: 999px;
  border: 1px solid ${({ theme }) => theme.lineStrong};
  background: rgba(11, 14, 26, 0.5);
  font-family: ${({ theme }) => theme.fontBody};
  font-size: 0.875rem;
  font-weight: 700;
  color: ${({ theme }) => theme.text};
  text-decoration: none;
  cursor: pointer;
  transition: border-color 200ms ease;
  svg {
    color: ${({ theme }) => theme.accent};
  }
  &:hover {
    border-color: ${({ theme }) => theme.accent};
  }
`;

const dot = keyframes`
  0%, 80%, 100% { opacity: 0.2; transform: translateY(0); }
  40%           { opacity: 1; transform: translateY(-2px); }
`;

export const Thinking = styled.li`
  display: inline-flex;
  align-items: baseline;
  gap: 8px;
  font-family: ${({ theme }) => theme.fontDisplay};
  font-style: italic;
  font-size: 1rem;
  color: ${({ theme }) => theme.textMuted};
  animation: ${rise} 300ms ${ease} both;
  span {
    display: inline-flex;
    gap: 4px;
  }
  i {
    width: 4px;
    height: 4px;
    border-radius: 50%;
    background: ${({ theme }) => theme.accent};
    animation: ${dot} 1.1s ease-in-out infinite;
  }
  i:nth-child(2) {
    animation-delay: 0.15s;
  }
  i:nth-child(3) {
    animation-delay: 0.3s;
  }
`;

export const Chips = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding: 4px 20px 14px;
`;

export const Chip = styled.button`
  min-height: 36px;
  padding: 0 14px;
  border-radius: 999px;
  border: 1px solid ${({ theme }) => theme.lineStrong};
  background: rgba(11, 14, 26, 0.5);
  font-size: 0.875rem;
  font-weight: 600;
  color: ${({ theme }) => theme.text};
  cursor: pointer;
  animation: ${rise} 420ms ${ease} both;
  transition:
    border-color 200ms ease,
    color 200ms ease;
  &:hover {
    border-color: ${({ theme }) => theme.accent};
    color: ${({ theme }) => theme.accentSoft};
  }
  &:disabled {
    opacity: 0.5;
    cursor: default;
  }
`;

export const Composer = styled.form`
  padding: 12px 14px 14px;
  border-top: 1px solid ${({ theme }) => theme.line};
`;

export const Field = styled.div<{ $mic: boolean }>`
  position: relative;
  input {
    width: 100%;
    height: 50px;
    padding: 0 ${({ $mic }) => ($mic ? '100px' : '58px')} 0 18px;
    border-radius: 999px;
    border: 1px solid ${({ theme }) => theme.lineStrong};
    background: ${({ theme }) => theme.surface};
    font-size: 1rem;
    font-weight: 500;
    color: ${({ theme }) => theme.text};
    transition:
      border-color 200ms ease,
      box-shadow 200ms ease;
  }
  input:focus-visible {
    outline: none;
    border-color: ${({ theme }) => theme.accent};
    box-shadow: 0 0 0 3px rgba(252, 163, 17, 0.25);
  }
`;

export const Send = styled.button`
  position: absolute;
  top: 6px;
  right: 6px;
  display: grid;
  place-items: center;
  width: 38px;
  height: 38px;
  border: 0;
  border-radius: 50%;
  background: ${({ theme }) => theme.accent};
  color: ${({ theme }) => theme.ink};
  cursor: pointer;
  transition:
    background-color 200ms ease,
    transform 200ms ${ease};
  svg {
    width: 18px;
    height: 18px;
  }
  &:hover:not(:disabled) {
    background: ${({ theme }) => theme.accentSoft};
  }
  &:active:not(:disabled) {
    transform: scale(0.94);
  }
  &:disabled {
    background: rgba(252, 163, 17, 0.22);
    color: rgba(242, 243, 244, 0.45);
    cursor: default;
  }
`;

const pulse = keyframes`
  0%   { box-shadow: 0 0 0 0 rgba(252, 163, 17, 0.45); }
  100% { box-shadow: 0 0 0 10px rgba(252, 163, 17, 0); }
`;

export const Mic = styled.button<{ $on: boolean }>`
  position: absolute;
  top: 6px;
  right: 50px;
  display: grid;
  place-items: center;
  width: 38px;
  height: 38px;
  border: 1px solid ${({ theme, $on }) => ($on ? theme.accent : 'transparent')};
  border-radius: 50%;
  background: ${({ $on }) => ($on ? 'rgba(252, 163, 17, 0.16)' : 'none')};
  color: ${({ theme, $on }) => ($on ? theme.accent : theme.textMuted)};
  cursor: pointer;
  transition:
    color 200ms ease,
    background-color 200ms ease;
  ${({ $on }) =>
    $on &&
    css`
      animation: ${pulse} 1.2s ease-out infinite;
    `}
  svg {
    width: 17px;
    height: 17px;
  }
  &:hover {
    color: ${({ theme }) => theme.text};
  }
`;

export const Footnote = styled.p`
  @media (max-width: 400px) {
    display: none;
  }
  margin-top: 10px;
  font-size: 0.75rem;
  line-height: 1.4;
  text-align: center;
  color: ${({ theme }) => theme.textMuted};
`;

// ── X-ray: how the transformer read a sentence ──────────────────────────────

export const XRay = styled.section`
  display: grid;
  gap: 12px;
  padding: 14px 16px;
  border-radius: 14px;
  border: 1px solid ${({ theme }) => theme.lineStrong};
  background: rgba(17, 26, 48, 0.6);
  font-family: ${({ theme }) => theme.fontBody};
  animation: ${rise} 420ms ${ease} both;
`;

export const XRayRow = styled.div`
  display: grid;
  gap: 6px;
`;

export const XRayLabel = styled.p`
  font-size: 0.75rem;
  font-weight: 700;
  color: ${({ theme }) => theme.textMuted};
`;

export const XRayValue = styled.p`
  font-family: ${mono};
  font-size: 0.78rem;
  color: ${({ theme }) => theme.blueText};
  overflow-wrap: anywhere;
`;

export const Tokens = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
`;

// Background strength is how much [CLS] attended to this piece in the last layer.
export const TokenChip = styled.span<{ $cls: boolean }>`
  padding: 3px 7px;
  border-radius: 6px;
  font-family: ${mono};
  font-size: 0.78rem;
  color: ${({ theme, $cls }) => ($cls ? theme.textMuted : theme.text)};
  background: rgba(252, 163, 17, calc(0.08 + var(--a) * 0.6));
  border: 1px solid ${({ $cls, theme }) => ($cls ? theme.line : 'rgba(252, 163, 17, 0.35)')};
`;

export const Bars = styled.div`
  display: grid;
  gap: 6px;
`;

export const Bar = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 9.5rem) minmax(0, 1fr) 3.6rem;
  align-items: center;
  gap: 8px;
  font-family: ${mono};
  font-size: 0.75rem;
  color: ${({ theme }) => theme.blueText};
  .name {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .track {
    height: 6px;
    border-radius: 999px;
    background: rgba(127, 176, 234, 0.12);
    overflow: hidden;
  }
  .track span {
    display: block;
    height: 100%;
    width: calc(var(--p) * 100%);
    border-radius: inherit;
    background: ${({ theme }) => theme.accent};
  }
  .value {
    text-align: right;
    font-variant-numeric: tabular-nums;
    color: ${({ theme }) => theme.text};
  }
`;

export const XRayFoot = styled.p`
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 6px 12px;
  font-size: 0.75rem;
  color: ${({ theme }) => theme.textMuted};
  a {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    color: ${({ theme }) => theme.accent};
    font-weight: 700;
  }
`;
