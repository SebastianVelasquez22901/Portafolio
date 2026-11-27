import { useRef } from 'react';
import styled from 'styled-components';
import { FiArrowUpRight } from 'react-icons/fi';
import { FaGithub } from 'react-icons/fa6';
import { usePortfolio } from '../../context/PortfolioContext';
import { Section, Inner, SectionHeader, H2, Intro, Tag, TagList, satinSheen } from '../ui';
import { mark, slug, useAegisCommand } from '../Aegis/bridge';

const Grid = styled.ul`
  list-style: none;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 24px;
  @media (max-width: 800px) {
    grid-template-columns: 1fr;
  }
`;

const Card = styled.li`
  ${satinSheen}
  display: grid;
  grid-template-rows: auto 1fr;
  border-radius: 24px;
  border: 1px solid ${({ theme }) => theme.line};
  background: ${({ theme }) => theme.surface};
  transition: border-color 300ms ease, transform 400ms cubic-bezier(0.22, 1, 0.36, 1);
  &:hover,
  &:focus-within {
    border-color: ${({ theme }) => theme.lineStrong};
    transform: translateY(-3px);
  }
`;

const Shot = styled.div`
  aspect-ratio: 16 / 10;
  overflow: hidden;
  border-bottom: 1px solid ${({ theme }) => theme.line};
  background: ${({ theme }) => theme.surfaceRaised};
  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    transition: transform 900ms cubic-bezier(0.22, 1, 0.36, 1);
  }
  ${Card}:hover & img {
    transform: scale(1.03);
  }
`;

const Body = styled.div`
  display: grid;
  align-content: start;
  gap: 14px;
  padding: clamp(20px, 3vw, 28px);
`;

const Title = styled.h3`
  font-family: ${({ theme }) => theme.fontDisplay};
  font-optical-sizing: auto;
  font-weight: 500;
  font-size: clamp(1.5rem, 2.6vw, 1.875rem);
  line-height: 1.1;
  color: ${({ theme }) => theme.text};
`;

const When = styled.p`
  margin-top: -6px;
  color: ${({ theme }) => theme.blueText};
  font-size: 0.875rem;
  font-weight: 700;
`;

const Desc = styled.p`
  color: ${({ theme }) => theme.textMuted};
`;

const Links = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 10px 20px;
  margin-top: 4px;
`;

const CardLink = styled.a<{ $primary?: boolean }>`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 44px;
  padding: 0 18px;
  border-radius: 999px;
  font-weight: 700;
  font-size: 0.9375rem;
  text-decoration: none;
  border: 1px solid ${({ theme, $primary }) => ($primary ? theme.accent : theme.lineStrong)};
  color: ${({ theme, $primary }) => ($primary ? theme.ink : theme.text)};
  background: ${({ theme, $primary }) => ($primary ? theme.accent : 'transparent')};
  transition: background-color 200ms ease, border-color 200ms ease;
  &:hover {
    background: ${({ theme, $primary }) => ($primary ? theme.accentSoft : 'rgba(127, 176, 234, 0.1)')};
  }
`;

const Projects = () => {
  const { constants } = usePortfolio();
  const t = constants.copy.projects;
  const cards = useRef(new Map<string, HTMLElement>());

  useAegisCommand('projects.focus', (p) => {
    const project = constants.projects.find((pr) => slug(pr.title) === p.id);
    if (!project) return;
    mark(cards.current.get(slug(project.title)) ?? null);
    return project.title;
  });

  return (
    <Section id="projects" aria-labelledby="projects-title">
      <Inner>
        <SectionHeader>
          <H2 id="projects-title">{t.title}</H2>
          <Intro>{t.intro}</Intro>
        </SectionHeader>
        <Grid>
          {constants.projects.map((project) => (
            <Card
              key={project.id}
              data-aegis={`project:${slug(project.title)}`}
              ref={(el: HTMLElement | null) => {
                if (el) cards.current.set(slug(project.title), el);
              }}
            >
              <Shot>
                <img src={project.image} alt="" width={800} height={500} loading="lazy" decoding="async" />
              </Shot>
              <Body>
                <Title>{project.title}</Title>
                <When>{project.date}</When>
                <Desc>{project.description}</Desc>
                <TagList aria-label="Stack">
                  {project.tags.map((tag) => (
                    <Tag key={tag}>{tag}</Tag>
                  ))}
                </TagList>
                <Links>
                  {project.webapp && (
                    <CardLink $primary href={project.webapp} target="_blank" rel="noopener noreferrer">
                      {t.live} <FiArrowUpRight aria-hidden="true" />
                      <span className="sr-only">: {project.title}</span>
                    </CardLink>
                  )}
                  {project.github && (
                    <CardLink href={project.github} target="_blank" rel="noopener noreferrer">
                      <FaGithub aria-hidden="true" /> {t.code}
                      <span className="sr-only">: {project.title}</span>
                    </CardLink>
                  )}
                </Links>
              </Body>
            </Card>
          ))}
        </Grid>
      </Inner>
    </Section>
  );
};

export default Projects;
