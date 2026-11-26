import { FiArrowRight, FiArrowUpRight, FiMail } from 'react-icons/fi';
import { FaGithub, FaLinkedinIn } from 'react-icons/fa6';
import Silk from '../Silk';
import { PrimaryButton, GhostButton } from '../ui';
import { usePortfolio } from '../../context/PortfolioContext';
import portrait from '../../images/sebastian.webp';
import {
  Hero,
  SilkLayer,
  Veil,
  Content,
  Text,
  Name,
  Role,
  Lead,
  Description,
  Ctas,
  Socials,
  SocialLink,
  Portrait,
  PortraitFrame,
} from './HeroStyle';

const HeroSection = () => {
  const { constants } = usePortfolio();
  const { Bio, copy, lang } = constants;
  const at = lang === 'es' ? 'en' : 'at';

  return (
    <Hero id="top">
      <SilkLayer>
        <Silk speed={2.4} scale={1.15} color="#1D4E89" noiseIntensity={1.2} rotation={0.35} />
      </SilkLayer>
      <Veil aria-hidden="true" />
      <Content>
        <Text>
          <Name>{Bio.name}</Name>
          <Role>
            {Bio.role} <span>{at}</span> {Bio.company}
          </Role>
          <Lead>{Bio.lead}</Lead>
          <Description>{Bio.description}</Description>
          <Ctas>
            <PrimaryButton href="#contact">
              <span>{copy.hero.contact}</span>
              <FiArrowRight aria-hidden="true" />
            </PrimaryButton>
            <GhostButton href={Bio.resume} target="_blank" rel="noopener noreferrer">
              {copy.hero.resume}
              <FiArrowUpRight aria-hidden="true" />
            </GhostButton>
          </Ctas>
          <Socials>
            <li>
              <SocialLink href={Bio.github} target="_blank" rel="noopener noreferrer">
                <FaGithub aria-hidden="true" /> GitHub
              </SocialLink>
            </li>
            <li>
              <SocialLink href={Bio.linkedin} target="_blank" rel="noopener noreferrer">
                <FaLinkedinIn aria-hidden="true" /> LinkedIn
              </SocialLink>
            </li>
            <li>
              <SocialLink href={`mailto:${Bio.email}`}>
                <FiMail aria-hidden="true" /> {Bio.email}
              </SocialLink>
            </li>
          </Socials>
        </Text>
        <PortraitFrame>
          <Portrait src={portrait} alt={copy.hero.photoAlt} width={800} height={1067} fetchPriority="high" />
        </PortraitFrame>
      </Content>
    </Hero>
  );
};

export default HeroSection;
