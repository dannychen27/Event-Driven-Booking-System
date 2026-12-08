import { NaturalLanguageSearchPlan } from '../../../4. backend/src/types/search/natural-language-search.types';
import { ResolvedDateRange } from '../../../4. backend/src/search/relative-date-range.resolver';

export type BenchmarkCategory =
  | 'semantic-intent'
  | 'relative-date'
  | 'weekday-business-day'
  | 'time-constraint'
  | 'absolute-date'
  | 'combined-constraints';

export type BenchmarkCase = {
  id: string;
  description: string;
  category: BenchmarkCategory;
  query: string;
  referenceDate: string;
  expected: Partial<NaturalLanguageSearchPlan>;
  reviewIntent?: boolean;
  expectedResolvedRange?: ResolvedDateRange;
};

export type BenchmarkResult = {
  testCase: BenchmarkCase;
  actual?: NaturalLanguageSearchPlan;
  schemaValid: boolean | null;
  structuralCorrect: boolean | null;
  temporalCorrect: boolean | null;
  resolutionCorrect: boolean | null;
  errorType?: 'invalid-plan' | 'execution';
  errors: string[];
};
