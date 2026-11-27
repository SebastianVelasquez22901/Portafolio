import type { CSSProperties } from 'react';
import { FiArrowUpRight } from 'react-icons/fi';
import type { Lang } from '../../types';
import { aegisCopy } from './copy';
import { getNLU } from './nlu/load.ts';
import type { Understanding } from './nlu/nlu.ts';
import * as S from './styles';

const MODEL_CARD = 'https://github.com/SebastianVelasquez22901/Portafolio/blob/main/aegis-model/README.md';

// How the transformer read the visitor's last sentence: the pieces it saw, where
// [CLS] looked, what it concluded and how sure it was.
const XRay = ({ u, lang }: { u: Understanding; lang: Lang }) => {
  const t = aegisCopy[lang];
  const spec = getNLU()?.spec;
  const peak = Math.max(...u.attention.slice(1), 1e-6);
  const entities = Object.entries(u.entities);

  return (
    <S.XRay aria-label={t.xrayTitle}>
      <S.Speaker as="p">{t.xrayTitle}</S.Speaker>
      <S.XRayRow>
        <S.XRayLabel>{t.xrayTokens}</S.XRayLabel>
        <S.Tokens>
          {u.pieces.map((piece, i) => (
            <S.TokenChip
              key={i}
              $cls={i === 0}
              style={{ '--a': i === 0 ? 0 : (u.attention[i] / peak).toFixed(3) } as CSSProperties}
              title={`${(u.attention[i] * 100).toFixed(1)} %`}
            >
              {piece}
            </S.TokenChip>
          ))}
        </S.Tokens>
      </S.XRayRow>
      <S.XRayRow>
        <S.XRayLabel>{t.xrayIntent}</S.XRayLabel>
        <S.Bars>
          {u.top3.map(({ intent, p }) => (
            <S.Bar key={intent} style={{ '--p': p } as CSSProperties}>
              <span className="name">{intent}</span>
              <span className="track" aria-hidden="true">
                <span />
              </span>
              <span className="value">{(p * 100).toFixed(1)} %</span>
            </S.Bar>
          ))}
        </S.Bars>
      </S.XRayRow>
      <S.XRayRow>
        <S.XRayLabel>{t.xrayEntities}</S.XRayLabel>
        <S.XRayValue>{entities.length ? entities.map(([k, v]) => `${k} → ${v}`).join(' · ') : t.xrayNone}</S.XRayValue>
      </S.XRayRow>
      <S.XRayFoot>
        {spec
          ? t.xrayFoot(u.ms.toFixed(1), (spec.bytes / 1024).toFixed(0), spec.params.toLocaleString(lang === 'es' ? 'es-GT' : 'en-US'))
          : `${u.ms.toFixed(1)} ms`}
        <a href={MODEL_CARD} target="_blank" rel="noopener noreferrer">
          {t.xrayCard} <FiArrowUpRight aria-hidden="true" />
        </a>
      </S.XRayFoot>
    </S.XRay>
  );
};

export default XRay;
