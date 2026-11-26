import styled from 'styled-components';
import { FiMail } from 'react-icons/fi';
import { FaGithub, FaLinkedinIn } from 'react-icons/fa6';
import { usePortfolio } from '../../context/PortfolioContext';

const Wrap = styled.footer`
  padding: 48px 24px 40px;
  border-top: 1px solid ${({ theme }) => theme.line};
  @media (max-width: 640px) {
    padding-inline: 16px;
  }
`;

const Inner = styled.div`
  max-width: 1120px;
  margin: 0 auto;
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 28px 40px;
  align-items: center;
  @media (max-width: 760px) {
    grid-template-columns: 1fr;
  }
`;

const Name = styled.p`
  font-family: ${({ theme }) => theme.fontDisplay};
  font-optical-sizing: auto;
  font-weight: 600;
  font-size: 1.75rem;
  letter-spacing: -0.02em;
  color: ${({ theme }) => theme.text};
  span {
    display: block;
    margin-top: 4px;
    font-family: ${({ theme }) => theme.fontBody};
    font-size: 0.9375rem;
    font-weight: 600;
    letter-spacing: 0;
    color: ${({ theme }) => theme.accent};
  }
`;

const Links = styled.ul`
  list-style: none;
  display: flex;
  flex-wrap: wrap;
  gap: 4px 24px;
  a {
    display: inline-flex;
    align-items: center;
    min-height: 44px;
    color: ${({ theme }) => theme.textMuted};
    font-weight: 600;
    text-decoration: none;
    &:hover {
      color: ${({ theme }) => theme.text};
    }
  }
`;

const Socials = styled.ul`
  list-style: none;
  display: flex;
  gap: 10px;
  a {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 44px;
    height: 44px;
    border-radius: 999px;
    border: 1px solid ${({ theme }) => theme.lineStrong};
    color: ${({ theme }) => theme.text};
    font-size: 1.125rem;
    transition: border-color 200ms ease, color 200ms ease;
    &:hover {
      border-color: ${({ theme }) => theme.accent};
      color: ${({ theme }) => theme.accent};
    }
  }
`;

const Small = styled.p`
  grid-column: 1 / -1;
  padding-top: 20px;
  border-top: 1px solid ${({ theme }) => theme.line};
  color: ${({ theme }) => theme.textMuted};
  font-size: 0.875rem;
`;

const Footer = () => {
  const { constants } = usePortfolio();
  const { Bio, copy } = constants;
  const sections = ['experience', 'projects', 'skills', 'education', 'contact'] as const;

  return (
    <Wrap>
      <Inner>
        <div>
          <Name>
            {Bio.name}
            <span>
              {Bio.role} · {Bio.company}
            </span>
          </Name>
        </div>
        <Socials>
          <li>
            <a href={Bio.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub">
              <FaGithub aria-hidden="true" />
            </a>
          </li>
          <li>
            <a href={Bio.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">
              <FaLinkedinIn aria-hidden="true" />
            </a>
          </li>
          <li>
            <a href={`mailto:${Bio.email}`} aria-label={`Email: ${Bio.email}`}>
              <FiMail aria-hidden="true" />
            </a>
          </li>
        </Socials>
        <nav aria-label={copy.nav.menu}>
          <Links>
            {sections.map((id) => (
              <li key={id}>
                <a href={`#${id}`}>{copy.nav[id]}</a>
              </li>
            ))}
          </Links>
        </nav>
        <Small>
          © {new Date().getFullYear()} {Bio.name}. {copy.footer.rights}
        </Small>
      </Inner>
    </Wrap>
  );
};

export default Footer;
