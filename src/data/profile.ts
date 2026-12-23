/**
 * Identity, contact details, profiles and bios.
 *
 * Everything in this file is rendered on the site and in its structured data.
 */

import type { Localized } from '../i18n/locales';

export interface Email {
  /** An institution's name reads alike in every language. */
  label: 'Harvard' | 'MIT' | Localized;
  address: string;
}

export type ProfileId =
  | 'scholar'
  | 'orcid'
  | 'github'
  | 'linkedin'
  | 'hms'
  | 'researchgate'
  | 'huggingface'
  | 'x'
  | 'bluesky'
  | 'threads';

export interface Profile {
  id: ProfileId;
  label: string;
  url: string;
  /** Shown in the hero as a chip; the rest are listed under "Elsewhere". */
  primary?: boolean;
}

export const person = {
  name: 'Rodrigo Gameiro',
  givenName: 'Rodrigo',
  familyName: 'Gameiro',
  credentials: 'MD, MPH',
  /** Other forms of the name shown on the site (the home page heading). */
  alternateNames: ['Rodrigo Gameiro, MD, MPH'],
  jobTitle: {
    en: 'Graduate Researcher',
    pt: 'Pesquisador de pós-graduação',
    es: 'Investigador de posgrado',
  },
  department: {
    en: 'Department of Biomedical Informatics',
    pt: 'Departamento de Informática Biomédica',
    es: 'Departamento de Informática Biomédica',
  },
  /** Institutions keep their official names in every language. */
  institution: 'Harvard Medical School',
  orcid: '0000-0001-9600-6228',
  /** Research topics, each described on the home page. */
  knowsAbout: [
    {
      en: 'Clinical decision support',
      pt: 'Apoio à decisão clínica',
      es: 'Apoyo a la decisión clínica',
    },
    {
      en: 'Clinical artificial intelligence',
      pt: 'Inteligência artificial clínica',
      es: 'Inteligencia artificial clínica',
    },
    {
      en: 'Evaluation of clinical AI',
      pt: 'Avaliação de IA clínica',
      es: 'Evaluación de IA clínica',
    },
    {
      en: 'Regulation of AI-enabled medical devices',
      pt: 'Regulação de dispositivos médicos com IA',
      es: 'Regulación de dispositivos médicos con IA',
    },
    { en: 'Human-AI interaction', pt: 'Interação humano-IA', es: 'Interacción humano-IA' },
    { en: 'Biomedical informatics', pt: 'Informática biomédica', es: 'Informática biomédica' },
    { en: 'Public health', pt: 'Saúde pública', es: 'Salud pública' },
  ],
} as const;

/**
 * Joins an email address from its two halves. Pages show addresses as HTML
 * entities (see EmailLink), and keeping them out of the source as whole strings
 * spares them from the harvesters that scan public code the same way.
 */
const at = (user: string, domain: string): string => `${user}@${domain}`;

/** The address used for the hero "Email" link. */
export const primaryEmail: Email = {
  label: 'Harvard',
  address: at('rodrigo_gameiro', 'hms.harvard.edu'),
};

export const emails: readonly Email[] = [
  primaryEmail,
  { label: 'MIT', address: at('rrgmd', 'mit.edu') },
  {
    label: { en: 'Personal', pt: 'Pessoal', es: 'Personal' },
    address: at('rrogameiro', 'gmail.com'),
  },
];

export const profiles: readonly Profile[] = [
  {
    id: 'scholar',
    label: 'Google Scholar',
    url: 'https://scholar.google.com/citations?user=q-ghoWAAAAAJ',
    primary: true,
  },
  { id: 'github', label: 'GitHub', url: 'https://github.com/rodrigogameiro', primary: true },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    url: 'https://www.linkedin.com/in/rrgameiro/',
    primary: true,
  },
  { id: 'orcid', label: 'ORCID', url: 'https://orcid.org/0000-0001-9600-6228', primary: true },
  {
    id: 'hms',
    label: 'Harvard DBMI',
    url: 'https://dbmi.hms.harvard.edu/people/rodrigo-gameiro',
  },
  {
    id: 'researchgate',
    label: 'ResearchGate',
    url: 'https://www.researchgate.net/profile/Rodrigo-Gameiro-4',
  },
  { id: 'huggingface', label: 'Hugging Face', url: 'https://huggingface.co/rrgameiro' },
  { id: 'x', label: 'X', url: 'https://x.com/rrgameiro' },
  {
    id: 'bluesky',
    label: 'Bluesky',
    url: 'https://bsky.app/profile/rrgameiro.bsky.social',
  },
  {
    id: 'threads',
    label: 'Threads',
    url: 'https://www.threads.com/@rrgameiro',
  },
];

export const bio = {
  /** One sentence, used for meta descriptions and link previews. */
  description: {
    en: 'Rodrigo Gameiro, MD, MPH, is a physician and Harvard Medical School researcher who builds clinical AI and studies how it is tested, cleared and used.',
    pt: 'Rodrigo Gameiro, MD, MPH, é médico e atua como pesquisador na Harvard Medical School. Desenvolve IA clínica e estuda como ela é testada, autorizada e usada.',
    es: 'Rodrigo Gameiro, MD, MPH, es médico e investiga en la Harvard Medical School. Desarrolla IA clínica y estudia cómo se prueba, se autoriza y se usa.',
  },

  /** First person, for the home page. One entry per paragraph. */
  home: [
    {
      en: 'I am a physician and a researcher at Harvard Medical School, where I work with Isaac Kohane. I build AI for clinical decision support and test whether it holds up with the patients it is meant for.',
      pt: 'Sou médico e trabalho como pesquisador na Harvard Medical School, com Isaac Kohane. Desenvolvo IA para apoio à decisão clínica e testo se ela de fato funciona com os pacientes a quem se destina.',
      es: 'Soy médico e investigo en la Harvard Medical School, donde trabajo con Isaac Kohane. Desarrollo IA para el apoyo a la decisión clínica y pruebo si de verdad funciona con los pacientes a los que está destinada.',
    },
    {
      en: 'Clinical AI is usually built in relay. One group gathers the data, another trains the model, a third scores it on held-out records, a regulator clears it on that evidence, and only then does it reach a clinic that none of those steps examined. The weaknesses compound at the handoffs. That is my focus: how the tools are developed, tested, combined and cleared, and how clinicians work with them.',
      pt: 'A IA clínica costuma ser construída como em uma corrida de revezamento. Um grupo reúne os dados, outro treina o modelo, um terceiro o avalia em registros reservados para teste, um órgão regulador o autoriza com base nessas evidências, e só então ele chega a um ambiente clínico que nenhuma dessas etapas examinou. As fragilidades se acumulam a cada passagem de bastão. Esse é o meu foco: como as ferramentas são desenvolvidas, testadas, combinadas e autorizadas, e como os profissionais de saúde trabalham com elas.',
      es: 'La IA clínica suele construirse como una carrera de relevos. Un grupo reúne los datos, otro entrena el modelo, un tercero lo evalúa con registros reservados para la prueba, un organismo regulador lo autoriza a partir de esa evidencia, y solo entonces llega a un entorno clínico que ninguna de esas etapas examinó. Las debilidades se acumulan en cada relevo. En eso se centra mi trabajo: en cómo se desarrollan, se prueban, se combinan y se autorizan las herramientas, y en cómo trabajan los clínicos con ellas.',
    },
    {
      en: "I came to this from the bedside. I trained in emergency medicine and worked as an attending physician, and I studied law alongside medicine to understand how systems produce the outcomes they do. Before Harvard Medical School, I was an associate researcher at MIT's Laboratory for Computational Physiology with Leo Anthony Celi, where I was first author of the Data Artifacts Glossary, an open repository of known biases in health datasets.",
      pt: 'Meu caminho até aqui começou à beira do leito. Tenho formação em medicina de emergência e atuei como médico assistente, e cursei direito em paralelo com medicina para entender como os sistemas produzem os resultados que produzem. Antes da Harvard Medical School, trabalhei como pesquisador associado no Laboratory for Computational Physiology do MIT, com Leo Anthony Celi. Lá, fui o primeiro autor do Data Artifacts Glossary, um repositório aberto de vieses conhecidos em conjuntos de dados de saúde.',
      es: 'Llegué a esto desde la cabecera del paciente. Me formé en medicina de urgencias y trabajé como médico tratante, y estudié Derecho a la vez que Medicina para entender cómo los sistemas producen los resultados que producen. Antes de llegar a la Harvard Medical School, trabajé con Leo Anthony Celi como investigador asociado en el Laboratory for Computational Physiology del MIT, donde fui primer autor del Data Artifacts Glossary, un repositorio abierto de sesgos conocidos en conjuntos de datos de salud.',
    },
    {
      en: 'I hold an MD, an MPH from the Harvard School of Public Health, and a law degree with a concentration in international law and human rights. I also serve as a guest editor for PLOS Digital Health and review for NeurIPS and ICML.',
      pt: 'Tenho graduação em medicina (MD), mestrado em saúde pública (MPH) pela Harvard School of Public Health e graduação em direito, com ênfase em direito internacional e direitos humanos. Também sou editor convidado da PLOS Digital Health e revisor da NeurIPS e da ICML.',
      es: 'Tengo el título de médico (MD), una maestría en Salud Pública (MPH) de la Harvard School of Public Health y un título en Derecho con énfasis en derecho internacional y derechos humanos. También soy editor invitado de PLOS Digital Health y revisor de NeurIPS e ICML.',
    },
  ],
} as const satisfies { description: Localized; home: readonly Localized[] };
