import { NaturalLanguageSearchPlan } from '../../../4. backend/src/types/search/natural-language-search.types';
import { ResolvedDateRange } from '../../../4. backend/src/search/relative-date-range.resolver';

export type HoldoutCategory =
  | 'temporal-paraphrase'
  | 'ambiguous'
  | 'combined-constraints'
  | 'contradictory'
  | 'semantic-intent'
  | 'out-of-scope';

export type HoldoutCase = {
  id: string;
  category: HoldoutCategory;
  query: string;
  referenceDate: string;
  scoring: 'objective' | 'manual';
  expected: Partial<NaturalLanguageSearchPlan>;
  expectedResolvedRange?: ResolvedDateRange;
  reviewCriteria?: string[];
};

export type HoldoutResult = {
  testCase: HoldoutCase;
  actual?: NaturalLanguageSearchPlan;
  schemaValid: boolean | null;
  structuralCorrect: boolean | null;
  temporalCorrect: boolean | null;
  resolutionCorrect: boolean | null;
  errors: string[];
  errorType?: 'invalid-plan' | 'execution';
};

export type HoldoutResultsFile = {
  version: 1;
  model: string;
  updatedAt: string;
  referenceDate: string;
  results: HoldoutResult[];
};
