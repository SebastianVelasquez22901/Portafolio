import styled from 'styled-components';
import { FiArrowUpRight } from 'react-icons/fi';
import { usePortfolio } from '../../context/PortfolioContext';
import { Section, Inner, SectionHeader, H2 } from '../ui';

const Layout = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 2fr) minmax(0, 1fr);
  gap: 24px;
  @media (max-width: 860px) {
    grid-template-columns: 1fr;
  }
`;

const List = styled.ul`
  list-style: none;
  display: grid;
  gap: 16px;
`;

const School = styled.li`
  display: grid;
  grid-template-columns: 56px minmax(0, 1fr);
  gap: 18px;
  align-items: start;
  padding: clamp(20px, 3vw, 28px);
  border-radius: 20px;
  border: 1px solid ${({ theme }) => theme.line};
  background: ${({ theme }) => theme.surface};
`;

const Logo = styled.img`
  width: 56px;
  height: 56px;
  border-radius: 14px;
  object-fit: contain;
  background: #fff;
  padding: 4px;
`;

const Degree = styled.h3`
  font-family: ${({ theme }) => theme.fontDisplay};
  font-optical-sizing: auto;
  font-weight: 500;
  font-size: clamp(1.25rem, 2.2vw, 1.5rem);
  line-height: 1.2;
  color: ${({ theme }) => theme.text};
`;

const Meta = styled.p`
  margin-top: 4px;
  color: ${({ theme }) => theme.blueText};
  font-weight: 700;
  font-size: 0.9375rem;
`;

const Desc = styled.p`
  margin-top: 10px;
  color: ${({ theme }) => theme.textMuted};
`;

const Courses = styled.aside`
  align-self: start;
  padding: clamp(20px, 3vw, 28px);
  border-radius: 20px;
  border: 1px dashed ${({ theme }) => theme.lineStrong};
  h3 {
    font-family: ${({ theme }) => theme.fontDisplay};
    font-style: italic;
    font-weight: 400;
    font-size: 1.375rem;
    margin-bottom: 14px;
  }
  ul {
    list-style: none;
    display: grid;
    gap: 14px;
  }
  p {
    font-weight: 700;
    line-height: 1.35;
  }
  span {
    display: block;
    margin-top: 2px;
    color: ${({ theme }) => theme.textMuted};
    font-size: 0.9375rem;
  }
  a {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-height: 40px;
    color: ${({ theme }) => theme.accent};
    font-weight: 700;
    font-size: 0.9375rem;
  }
`;

const Education = () => {
  const { constants } = usePortfolio();
  const t = constants.copy.education;

  return (
    <Section id="education" aria-labelledby="education-title">
      <Inner>
        <SectionHeader>
          <H2 id="education-title">{t.title}</H2>
        </SectionHeader>
        <Layout>
          <List>
            {constants.education.map((item) => (
              <School key={item.id}>
                <Logo src={item.img} alt="" width={56} height={56} loading="lazy" decoding="async" />
                <div>
                  <Degree>{item.degree}</Degree>
                  <Meta>
                    {item.school} · {item.date}
                  </Meta>
                  <Desc>{item.desc}</Desc>
                </div>
              </School>
            ))}
          </List>
          <Courses aria-labelledby="courses-title">
            <h3 id="courses-title">{t.courses}</h3>
            <ul>
              {constants.courses.map((course) => (
                <li key={course.name}>
                  <p>
                    {course.name}
                    <span>{course.issuer}</span>
                  </p>
                  <a href={course.link} target="_blank" rel="noopener noreferrer">
                    {t.certificate} <FiArrowUpRight aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </Courses>
        </Layout>
      </Inner>
    </Section>
  );
};

export default Education;
