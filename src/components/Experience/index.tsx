import { useId, useRef, useState } from 'react';
import styled from 'styled-components';
import { FiArrowUpRight, FiChevronDown } from 'react-icons/fi';
import { usePortfolio } from '../../context/PortfolioContext';
import { Section, Inner, SectionHeader, H2, Intro, Tag, TagList, satinSheen } from '../ui';
import type { Experience as ExperienceItem } from '../../types';
import { mark, slug, useAegisCommand } from '../Aegis/bridge';

const List = styled.ol`
  list-style: none;
  display: grid;
  gap: 16px;
`;

const Item = styled.li<{ $current: boolean }>`
  ${satinSheen}
  display: grid;
  grid-template-columns: 180px minmax(0, 1fr);
  gap: 8px 32px;
  padding: clamp(20px, 3vw, 32px);
  border-radius: 20px;
  border: 1px solid ${({ theme, $current }) => ($current ? 'rgba(252, 163, 17, 0.4)' : theme.line)};
  background: ${({ theme, $current }) =>
    $current
      ? 'linear-gradient(135deg, rgba(29, 78, 137, 0.38), rgba(20, 33, 61, 0.6))'
      : theme.surface};
  @media (max-width: 720px) {
    grid-template-columns: 1fr;
  }
`;

const When = styled.div`
  display: grid;
  align-content: start;
  gap: 10px;
`;

const DateText = styled.p`
  color: ${({ theme }) => theme.textMuted};
  font-size: 0.875rem;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
`;

const Badge = styled.span`
  justify-self: start;
  padding: 5px 10px;
  border-radius: 999px;
  font-size: 0.75rem;
  font-weight: 800;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  background: ${({ theme }) => theme.accent};
  color: ${({ theme }) => theme.ink};
`;

const Head = styled.div`
  display: flex;
  align-items: center;
  gap: 16px;
`;

const Logo = styled.img`
  width: 48px;
  height: 48px;
  flex-shrink: 0;
  border-radius: 12px;
  object-fit: contain;
  background: #fff;
  padding: 4px;
`;

const Role = styled.h3`
  font-family: ${({ theme }) => theme.fontDisplay};
  font-optical-sizing: auto;
  font-weight: 500;
  font-size: clamp(1.375rem, 2.4vw, 1.75rem);
  line-height: 1.15;
  color: ${({ theme }) => theme.text};
`;

const Company = styled.p`
  color: ${({ theme }) => theme.blueText};
  font-weight: 700;
  font-size: 0.9375rem;
`;

const Body = styled.div`
  grid-column: 2;
  display: grid;
  gap: 16px;
  margin-top: 8px;
  @media (max-width: 720px) {
    grid-column: 1;
  }
`;

const Desc = styled.p`
  max-width: 68ch;
  color: ${({ theme }) => theme.textMuted};
`;

const Toggle = styled.button`
  justify-self: start;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 40px;
  padding: 0;
  border: none;
  background: none;
  color: ${({ theme }) => theme.blueText};
  font-weight: 700;
  font-size: 0.9375rem;
  cursor: pointer;
  svg {
    transition: transform 300ms cubic-bezier(0.22, 1, 0.36, 1);
  }
  &[aria-expanded='true'] svg {
    transform: rotate(180deg);
  }
  &:hover {
    color: ${({ theme }) => theme.text};
  }
`;

const Panel = styled.div`
  display: grid;
  gap: 16px;
  &[hidden] {
    display: none;
  }
`;

const Visit = styled.a`
  justify-self: start;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: ${({ theme }) => theme.accent};
  font-weight: 700;
  font-size: 0.9375rem;
`;

const ExperienceCard = ({ item }: { item: ExperienceItem }) => {
  const { constants } = usePortfolio();
  const t = constants.copy.experience;
  const [open, setOpen] = useState(Boolean(item.current));
  const panelId = useId();
  const ref = useRef<HTMLLIElement>(null);
  const id = slug(item.company);

  // A.E.G.I.S. can open or close this card by company.
  useAegisCommand('experience.expand', (p) => {
    if (p.id !== id) return;
    setOpen(true);
    mark(ref.current);
    return item.company;
  });
  useAegisCommand('experience.collapse', (p) => {
    if (p.id ? p.id !== id : !open) return;
    setOpen(false);
    mark(ref.current, Boolean(p.id));
    return item.company;
  });

  return (
    <Item ref={ref} $current={Boolean(item.current)} data-aegis={`experience:${id}`}>
      <When>
        <DateText>{item.date}</DateText>
        {item.current && <Badge>{t.current}</Badge>}
      </When>
      <Head>
        <Logo src={item.img} alt="" width={48} height={48} loading="lazy" decoding="async" />
        <div>
          <Role>{item.role}</Role>
          <Company>{item.company}</Company>
        </div>
      </Head>
      <Body>
        <Panel id={panelId} hidden={!open}>
          <Desc>{item.desc}</Desc>
          <TagList aria-label="Stack">
            {item.skills.map((skill) => (
              <Tag key={skill}>{skill}</Tag>
            ))}
          </TagList>
          {item.link && (
            <Visit href={item.link} target="_blank" rel="noopener noreferrer">
              {t.visit} <FiArrowUpRight aria-hidden="true" />
            </Visit>
          )}
        </Panel>
        <Toggle type="button" aria-expanded={open} aria-controls={panelId} onClick={() => setOpen((o) => !o)}>
          {open ? t.showLess : t.showMore}
          <FiChevronDown aria-hidden="true" />
        </Toggle>
      </Body>
    </Item>
  );
};

const Experience = () => {
  const { constants } = usePortfolio();
  const t = constants.copy.experience;

  return (
    <Section id="experience" aria-labelledby="experience-title">
      <Inner>
        <SectionHeader>
          <H2 id="experience-title">{t.title}</H2>
          <Intro>{t.intro}</Intro>
        </SectionHeader>
        <List>
          {constants.experiences.map((item) => (
            <ExperienceCard key={item.id} item={item} />
          ))}
        </List>
      </Inner>
    </Section>
  );
};

export default Experience;
