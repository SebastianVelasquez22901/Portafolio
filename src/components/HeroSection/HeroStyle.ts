import styled from 'styled-components';

export const Hero = styled.section`
  position: relative;
  isolation: isolate;
  overflow: hidden;
  min-height: calc(100svh - 72px);
  display: flex;
  align-items: center;
  padding: clamp(48px, 8vw, 104px) 24px;
  @media (max-width: 640px) {
    padding: 32px 16px 56px;
    min-height: auto;
  }
`;

export const SilkLayer = styled.div`
  position: absolute;
  inset: 0;
  z-index: -2;
`;

// Darkens the cloth where text sits so it reads at full contrast, and lets the silk breathe on the right.
export const Veil = styled.div`
  position: absolute;
  inset: 0;
  z-index: -1;
  background:
    linear-gradient(90deg, rgba(11, 14, 26, 0.94) 0%, rgba(11, 14, 26, 0.82) 45%, rgba(11, 14, 26, 0.2) 100%),
    linear-gradient(180deg, transparent 70%, #0b0e1a 100%);
  @media (max-width: 860px) {
    background:
      linear-gradient(180deg, rgba(11, 14, 26, 0.55) 0%, rgba(11, 14, 26, 0.9) 40%, #0b0e1a 100%);
  }
`;

export const Content = styled.div`
  width: 100%;
  max-width: 1120px;
  margin: 0 auto;
  display: grid;
  grid-template-columns: minmax(0, 1.35fr) minmax(0, 0.65fr);
  align-items: center;
  gap: clamp(32px, 6vw, 80px);
  @media (max-width: 860px) {
    grid-template-columns: 1fr;
  }
`;

export const Text = styled.div`
  display: grid;
  justify-items: start;
`;

export const Name = styled.h1`
  font-family: ${({ theme }) => theme.fontDisplay};
  font-optical-sizing: auto;
  font-weight: 600;
  font-size: clamp(2.75rem, 7vw, 5.5rem);
  line-height: 0.98;
  letter-spacing: -0.035em;
  color: ${({ theme }) => theme.text};
  text-wrap: balance;
`;

export const Role = styled.p`
  margin-top: 18px;
  font-weight: 700;
  font-size: clamp(1rem, 1.6vw, 1.125rem);
  letter-spacing: 0.02em;
  color: ${({ theme }) => theme.accent};
  span {
    font-weight: 500;
    color: ${({ theme }) => theme.textMuted};
  }
`;

export const Lead = styled.p`
  margin-top: 28px;
  max-width: 26ch;
  font-family: ${({ theme }) => theme.fontDisplay};
  font-optical-sizing: auto;
  font-weight: 400;
  font-size: clamp(1.5rem, 3vw, 2.25rem);
  line-height: 1.22;
  letter-spacing: -0.015em;
  color: ${({ theme }) => theme.text};
  text-wrap: balance;
`;

export const Description = styled.p`
  margin-top: 18px;
  max-width: 54ch;
  color: ${({ theme }) => theme.textMuted};
  font-size: 1.0625rem;
`;

export const Ctas = styled.div`
  margin-top: 36px;
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
`;

export const Socials = styled.ul`
  margin-top: 28px;
  display: flex;
  flex-wrap: wrap;
  gap: 8px 22px;
  list-style: none;
`;

export const SocialLink = styled.a`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 32px;
  color: ${({ theme }) => theme.textMuted};
  font-weight: 600;
  font-size: 0.9375rem;
  text-decoration: none;
  overflow-wrap: anywhere;
  transition: color 200ms ease;
  svg {
    flex-shrink: 0;
    color: ${({ theme }) => theme.blueText};
  }
  &:hover {
    color: ${({ theme }) => theme.text};
    text-decoration: underline;
  }
`;

export const PortraitFrame = styled.figure`
  justify-self: end;
  width: 100%;
  max-width: 360px;
  padding: 10px;
  border-radius: 200px 200px 28px 28px;
  border: 1px solid rgba(252, 163, 17, 0.45);
  background: rgba(11, 14, 26, 0.35);
  box-shadow: 0 30px 60px -30px rgba(0, 0, 0, 0.8);
  @media (max-width: 860px) {
    order: -1;
    justify-self: start;
    max-width: 132px;
    padding: 5px;
    border-radius: 999px;
  }
`;

export const Portrait = styled.img`
  width: 100%;
  height: auto;
  aspect-ratio: 3 / 4;
  object-fit: cover;
  border-radius: 192px 192px 20px 20px;
  @media (max-width: 860px) {
    aspect-ratio: 1;
    border-radius: 999px;
  }
`;
