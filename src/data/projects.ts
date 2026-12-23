/**
 * Current work, grouped by research theme: a title and a short description per
 * project.
 */

import type { Localized } from '../i18n/locales';

export interface Project {
  id: string;
  title: Localized;
  body: Localized;
}

export interface WorkTheme {
  id: string;
  title: Localized;
  /** Glyph in src/components/Icon.astro. */
  icon: 'pulse' | 'scale' | 'human-ai';
  /** Tint of the icon tile, one of the three colors of the ambient light. */
  tone: 'blue' | 'violet' | 'teal';
  projects: readonly Project[];
}

export const workThemes: readonly WorkTheme[] = [
  {
    id: 'clinical-decision-support',
    title: {
      en: 'Clinical Decision Support',
      pt: 'Apoio à decisão clínica',
      es: 'Apoyo a la decisión clínica',
    },
    icon: 'pulse',
    tone: 'blue',
    projects: [
      {
        id: 'abbie',
        title: { en: 'ABBIE', pt: 'ABBIE', es: 'ABBIE' },
        body: {
          en: 'A system I am building that brings specialist diagnostic AI tools together to support clinicians. I also test how such tools perform across the full range of patients seen in practice.',
          pt: 'Um sistema que estou desenvolvendo e que reúne ferramentas especializadas de IA diagnóstica para apoiar os profissionais de saúde. Também testo como ferramentas desse tipo se saem com todos os perfis de paciente vistos na prática.',
          es: 'Un sistema que estoy desarrollando y que reúne herramientas especializadas de IA diagnóstica para apoyar a los clínicos. También pruebo cómo funcionan las herramientas de este tipo con toda la variedad de pacientes que se ven en la práctica.',
        },
      },
    ],
  },
  {
    id: 'ai-regulation',
    title: { en: 'AI Regulation', pt: 'Regulação da IA', es: 'Regulación de la IA' },
    icon: 'scale',
    tone: 'violet',
    projects: [
      {
        id: 'ai-devices-fda',
        title: {
          en: 'Regulation of AI Medical Devices',
          pt: 'Regulação de dispositivos médicos com IA',
          es: 'Regulación de dispositivos médicos con IA',
        },
        body: {
          en: 'I trace how AI-enabled medical devices are cleared for the US market, and what those clearances rest on.',
          pt: 'Investigo como dispositivos médicos com IA são autorizados para o mercado dos Estados Unidos e em que essas autorizações se baseiam.',
          es: 'Investigo cómo se autorizan los dispositivos médicos con IA para el mercado de Estados Unidos y en qué se basan esas autorizaciones.',
        },
      },
      {
        id: 'ai-drivers-license',
        title: {
          en: "A Driver's License for AI",
          pt: 'Uma carteira de motorista para a IA',
          es: 'Una licencia de conducir para la IA',
        },
        body: {
          en: 'I explore whether licensing AI, much as we license drivers, is a workable way to regulate it.',
          pt: 'Exploro se habilitar a IA, como fazemos com motoristas, é uma forma viável de regulá-la.',
          es: 'Exploro si otorgar licencias a la IA, como hacemos con los conductores, es una forma viable de regularla.',
        },
      },
    ],
  },
  {
    id: 'human-ai-interaction',
    title: {
      en: 'Human-AI Interaction',
      pt: 'Interação humano-IA',
      es: 'Interacción humano-IA',
    },
    icon: 'human-ai',
    tone: 'teal',
    projects: [
      {
        id: 'ai-recommendation-timing',
        title: {
          en: 'The Effect of AI on Decision Making',
          pt: 'O efeito da IA na tomada de decisão',
          es: 'El efecto de la IA en la toma de decisiones',
        },
        body: {
          en: "I study how the timing of an AI recommendation changes people's reliance on it.",
          pt: 'Estudo como o momento em que uma recomendação da IA aparece muda o quanto as pessoas se apoiam nela.',
          es: 'Estudio cómo el momento en que aparece una recomendación de la IA cambia cuánto se apoyan las personas en ella.',
        },
      },
    ],
  },
];
