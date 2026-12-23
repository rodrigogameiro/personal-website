/**
 * Headings, labels and other short texts of the pages, in every language.
 * The longer texts (bio, current work, paper summaries) are in src/data/.
 */
import type { MediaItem } from '../lib/media';
import type { Publication } from '../lib/publications';
import type { Localized } from './locales';

interface Texts {
  readonly [name: string]: Localized | Texts;
}

export const ui = {
  skipToContent: {
    en: 'Skip to content',
    pt: 'Pular para o conteúdo',
    es: 'Saltar al contenido',
  },
  /** Followed by his name. */
  portraitOf: { en: 'Portrait of', pt: 'Retrato de', es: 'Retrato de' },

  nav: {
    /** Names the navigation bar for screen readers. */
    label: { en: 'Primary', pt: 'Principal', es: 'Principal' },
    publications: { en: 'Publications', pt: 'Publicações', es: 'Publicaciones' },
    contact: { en: 'Contact', pt: 'Contato', es: 'Contacto' },
    language: { en: 'Language', pt: 'Idioma', es: 'Idioma' },
    darkMode: { en: 'Dark mode', pt: 'Modo escuro', es: 'Modo oscuro' },
  },

  footer: {
    /** Followed by a month and year. */
    updated: { en: 'Updated', pt: 'Atualizado em', es: 'Actualizado en' },
    source: { en: 'Source', pt: 'Código-fonte', es: 'Código fuente' },
  },

  home: {
    /** In the page title, between his name and his institution. */
    field: { en: 'Clinical AI', pt: 'IA clínica', es: 'IA clínica' },
    links: { en: 'Contact and profiles', pt: 'Contato e perfis', es: 'Contacto y perfiles' },
    email: { en: 'Email', pt: 'E-mail', es: 'Correo' },
    /** Followed by his name. Must contain the label above (WCAG 2.5.3). */
    emailTo: { en: 'Email', pt: 'Enviar e-mail para', es: 'Enviar un correo a' },
    about: { en: 'About', pt: 'Sobre mim', es: 'Sobre mí' },
    work: { en: 'Current work', pt: 'Projetos atuais', es: 'Proyectos actuales' },
    selected: {
      en: 'Selected publications',
      pt: 'Publicações selecionadas',
      es: 'Publicaciones seleccionadas',
    },
    all: { en: 'All publications', pt: 'Todas as publicações', es: 'Todas las publicaciones' },
    contact: { en: 'Contact', pt: 'Contato', es: 'Contacto' },
    addresses: { en: 'Email', pt: 'E-mail', es: 'Correo electrónico' },
    elsewhere: { en: 'Elsewhere', pt: 'Perfis', es: 'Perfiles' },
  },

  publications: {
    title: { en: 'Publications', pt: 'Publicações', es: 'Publicaciones' },
    /** Kept under about 155 characters so search results show it whole. */
    description: {
      en: 'Papers and preprints by Rodrigo Gameiro, MD, MPH, on evaluating clinical AI, bias in health data, hallucination in medical AI and AI in medical education.',
      pt: 'Artigos e preprints de Rodrigo Gameiro, MD, MPH, sobre avaliação de IA clínica, vieses em dados de saúde, alucinações em IA médica e IA na educação médica.',
      es: 'Artículos y preprints de Rodrigo Gameiro, MD, MPH: evaluación de IA clínica, sesgos en datos de salud, alucinaciones en IA médica e IA en educación médica.',
    },
    intro: {
      en: 'Peer-reviewed papers and preprints, newest first.',
      pt: 'Artigos revisados por pares e preprints, do mais recente ao mais antigo.',
      es: 'Artículos revisados por pares y preprints, del más reciente al más antiguo.',
    },
    profiles: { en: 'Publication profiles', pt: 'Perfis acadêmicos', es: 'Perfiles académicos' },
    media: { en: 'Media', pt: 'Palestras e imprensa', es: 'Charlas y prensa' },
    mediaNote: {
      en: 'Selected talks and press coverage, newest first.',
      pt: 'Seleção de palestras e de notícias na imprensa, das mais recentes às mais antigas.',
      es: 'Selección de charlas y noticias de prensa, de las más recientes a las más antiguas.',
    },
  },

  notFound: {
    title: { en: 'Page not found', pt: 'Página não encontrada', es: 'Página no encontrada' },
    heading: {
      en: 'This page does not exist',
      pt: 'Esta página não existe',
      es: 'Esta página no existe',
    },
    intro: {
      en: 'The link may be out of date. Everything on this site is one step from the home page.',
      pt: 'O link pode estar desatualizado. Tudo neste site está a um clique da página inicial.',
      es: 'Es posible que el enlace esté desactualizado. Todo en este sitio está a un clic de la página de inicio.',
    },
    home: {
      en: 'Go to the home page',
      pt: 'Ir para a página inicial',
      es: 'Ir a la página de inicio',
    },
  },
} as const satisfies Texts;

/** The sections of the publications page. A section without papers is not shown. */
export const publicationSections: Record<
  Publication['section'],
  { title: Localized; note?: Localized }
> = {
  'clinical-ai': { title: { en: 'Clinical AI', pt: 'IA clínica', es: 'IA clínica' } },
  'under-review': { title: { en: 'Under review', pt: 'Em avaliação', es: 'En revisión' } },
  clinical: {
    title: {
      en: 'Clinical case reports and reviews',
      pt: 'Relatos de caso e revisões clínicas',
      es: 'Casos clínicos y revisiones',
    },
    note: {
      en: 'Case reports and a systematic review, mostly in ophthalmology, from medical school onwards.',
      pt: 'Relatos de caso e uma revisão sistemática, a maioria em oftalmologia, desde a faculdade de medicina.',
      es: 'Casos clínicos y una revisión sistemática, en su mayoría de oftalmología, desde mis años de estudiante de Medicina.',
    },
  },
};

/** What each publication is, shown as a tag. The data uses the English name. */
export const publicationKinds: Record<Publication['kind'], Localized> = {
  'Journal article': {
    en: 'Journal article',
    pt: 'Artigo em periódico',
    es: 'Artículo de revista',
  },
  Review: { en: 'Review', pt: 'Revisão', es: 'Revisión' },
  'Systematic review': {
    en: 'Systematic review',
    pt: 'Revisão sistemática',
    es: 'Revisión sistemática',
  },
  Preprint: { en: 'Preprint', pt: 'Preprint', es: 'Preprint' },
  'Book chapter': { en: 'Book chapter', pt: 'Capítulo de livro', es: 'Capítulo de libro' },
  'Workshop paper': { en: 'Workshop paper', pt: 'Artigo em workshop', es: 'Artículo de workshop' },
  'Workshop poster': { en: 'Workshop poster', pt: 'Pôster em workshop', es: 'Póster de workshop' },
  'Case report': { en: 'Case report', pt: 'Relato de caso', es: 'Caso clínico' },
  Manuscript: { en: 'Manuscript', pt: 'Manuscrito', es: 'Manuscrito' },
};

/** What each media entry is, shown as a tag. The data uses the English name. */
export const mediaKinds: Record<MediaItem['kind'], Localized> = {
  Keynote: { en: 'Keynote', pt: 'Palestra principal', es: 'Conferencia magistral' },
  'Invited talk': { en: 'Invited talk', pt: 'Palestra convidada', es: 'Ponencia invitada' },
  Panel: { en: 'Panel', pt: 'Painel', es: 'Panel' },
  News: { en: 'News', pt: 'Notícia', es: 'Noticia' },
};
