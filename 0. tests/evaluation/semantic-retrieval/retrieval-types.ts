export type RelevanceGrade = 0 | 1 | 2 | 3;

export type RetrievalCase = {
  id: string;
  category: string;
  query: string;
  relevance: Record<number, RelevanceGrade>;
};

export type RankedEvent = {
  eventId: number;
  combinedDistance: number;
  eventDistance: number | null;
  venueDistance: number | null;
  bestSource: 'event' | 'venue' | 'both';
};

export type RetrievalCaseResult = {
  testCase: RetrievalCase;
  rankedEvents: RankedEvent[];
  metrics: {
    recallAt1: number | null;
    recallAt3: number | null;
    recallAt5: number | null;
    recallAt8: number | null;
    precisionAt1: number;
    precisionAt3: number;
    precisionAt5: number;
    precisionAt8: number;
    reciprocalRank: number | null;
    ndcgAt5: number | null;
    ndcgAt8: number | null;
  };
  relevantCount: number;
};

export type RetrievalResultsFile = {
  version: 1;
  model: string;
  dimensions: number;
  updatedAt: string;
  methodology: string;
  results: RetrievalCaseResult[];
};
