import type { RetrievalCase } from './retrieval-types';

/**
 * Human-authored relevance judgements for the current eight-event catalogue.
 *
 * Grades:
 * 3 = direct / strong match
 * 2 = meaningful secondary match
 * 1 = tangential match
 * 0 = irrelevant
 *
 * Events omitted from a case's relevance map are implicitly grade 0.
 * These are initial judgements and should be reviewed before treating
 * aggregate scores as a quality baseline.
 */
export const retrievalCases: RetrievalCase[] = [
  {
    id: 'social-tabletop-beginner',
    category: 'social',
    query: 'I want a relaxed social activity where I can meet new people through tabletop games. I am a complete beginner and do not own any games.',
    relevance: { 6: 3 },
  },
  {
    id: 'career-networking',
    category: 'networking',
    query: 'I would like to meet other students and early-career professionals, make connections, and exchange practical career advice in an informal setting.',
    relevance: { 3: 3, 6: 1 },
  },
  {
    id: 'creative-writing-feedback',
    category: 'creative',
    query: 'I would like a low-pressure opportunity to practice expressing myself through words, with some time to write and optionally share my work with others.',
    relevance: { 7: 3 },
  },
  {
    id: 'accessible-ux-design',
    category: 'technology',
    query: 'I want to learn how to design more accessible and user-friendly digital interfaces through practical examples and collaborative activities.',
    relevance: { 5: 3, 1: 1 },
  },
  {
    id: 'ai-ml-community',
    category: 'technology',
    query: 'I am interested in meeting local people who build machine learning and generative AI applications, sharing demos, and learning from their experiences.',
    relevance: { 1: 1, 2: 3 },
  },
  {
    id: 'typescript-code-quality',
    category: 'technology',
    query: 'I want to improve how I build reliable web applications, especially by learning better ways to catch mistakes and make my code easier to maintain.',
    relevance: { 1: 3, 5: 1 },
  },
  {
    id: 'food-community-culture',
    category: 'community',
    query: 'I would enjoy discovering local food makers, small creative businesses, and community organizations at a lively neighbourhood gathering.',
    relevance: { 8: 3 },
  },
  {
    id: 'independent-film',
    category: 'arts',
    query: 'I am looking for an evening of independent short films followed by a casual discussion with other people who enjoy cinema.',
    relevance: { 4: 3 },
  },
  {
    id: 'technology-for-developers',
    category: 'multi-match',
    query: 'I want to connect with people in technology and improve my software development skills, including practical programming techniques and modern AI tools.',
    relevance: { 1: 3, 2: 3, 5: 2 },
  },
  {
    id: 'creative-culture-activities',
    category: 'multi-match',
    query: 'I am looking for an engaging creative or cultural activity where I can explore ideas, enjoy something artistic, or connect with my local community.',
    relevance: { 7: 3, 8: 2, 4: 2 },
  },
  {
    id: 'negative-rock-climbing',
    category: 'negative-control',
    query: 'I am looking for an outdoor rock climbing competition with professional climbers and advanced routes.',
    relevance: {},
  },
  {
    id: 'negative-cooking-certification',
    category: 'negative-control',
    query: 'I need a professional cooking certification course with formal culinary instruction and an accredited qualification.',
    relevance: {},
  },
];
