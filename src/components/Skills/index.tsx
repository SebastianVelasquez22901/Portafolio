import styled from 'styled-components';
import { usePortfolio } from '../../context/PortfolioContext';
import { Section, Inner, SectionHeader, H2, Intro } from '../ui';

const Groups = styled.div`
  display: grid;
  gap: clamp(28px, 4vw, 44px);
`;

const Group = styled.div`
  display: grid;
  grid-template-columns: 220px minmax(0, 1fr);
  gap: 16px 32px;
  padding-top: clamp(20px, 3vw, 28px);
  border-top: 1px solid ${({ theme }) => theme.line};
  @media (max-width: 720px) {
    grid-template-columns: 1fr;
  }
`;

const GroupTitle = styled.h3`
  font-family: ${({ theme }) => theme.fontDisplay};
  font-optical-sizing: auto;
  font-style: italic;
  font-weight: 400;
  font-size: 1.375rem;
  line-height: 1.2;
  color: ${({ theme }) => theme.text};
`;

const Items = styled.ul<{ $primary: boolean }>`
  list-style: none;
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  li {
    padding: ${({ $primary }) => ($primary ? '10px 16px' : '8px 14px')};
    border-radius: 999px;
    font-weight: ${({ $primary }) => ($primary ? 700 : 600)};
    font-size: ${({ $primary }) => ($primary ? '1rem' : '0.9375rem')};
    line-height: 1.2;
    color: ${({ theme, $primary }) => ($primary ? theme.text : theme.textMuted)};
    background: ${({ $primary }) => ($primary ? 'rgba(29, 78, 137, 0.45)' : 'transparent')};
    border: 1px solid
      ${({ theme, $primary }) => ($primary ? 'rgba(127, 176, 234, 0.35)' : theme.line)};
  }
`;

const Skills = () => {
  const { constants } = usePortfolio();
  const t = constants.copy.skills;

  return (
    <Section id="skills" aria-labelledby="skills-title">
      <Inner>
        <SectionHeader>
          <H2 id="skills-title">{t.title}</H2>
          <Intro>{t.intro}</Intro>
        </SectionHeader>
        <Groups>
          {constants.skills.map((group, index) => (
            <Group key={group.title}>
              <GroupTitle>{group.title}</GroupTitle>
              <Items $primary={index === 0}>
                {group.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </Items>
            </Group>
          ))}
        </Groups>
      </Inner>
    </Section>
  );
};

export default Skills;
