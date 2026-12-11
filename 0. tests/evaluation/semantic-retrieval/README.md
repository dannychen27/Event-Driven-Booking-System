# Semantic Retrieval Evaluation

## 1. Overview

This directory contains the benchmark and evaluation artifacts for the
event search system's semantic retrieval capabilities.

The evaluation measures two stages:

1. **Vector retrieval:** How effectively database vector search retrieves
   relevant events using query embeddings.
2. **Full pipeline:** How effectively the deployed natural-language search
   endpoint returns relevant events after query interpretation and
   downstream processing.

The benchmark contains 12 cases:

- 10 positive cases representing supported event-search intents.
- 2 negative controls representing queries that should not match the
  available event catalogue.

The benchmark uses an eight-event catalogue.

## 2. Evaluation artifacts

| File                                  | Purpose                                                                |
| ------------------------------------- | ---------------------------------------------------------------------- |
| `retrieval-cases.ts`                  | Benchmark queries and human-assigned relevance grades.                 |
| `ranking-metrics.ts`                  | Shared ranking metric calculations.                                    |
| `retrieval-metrics.ts`                | Vector retrieval metric integration.                                   |
| `full-pipeline-metrics.ts`            | Full-pipeline negative-control metrics.                                |
| `results.json`                        | Original vector retrieval results.                                     |
| `full-pipeline-results.json`          | Original saved deployed API responses.                                 |
| `reviewed-results.json`               | Vector results recalculated using reviewed relevance judgments.        |
| `reviewed-full-pipeline-results.json` | Full-pipeline results recalculated using reviewed relevance judgments. |
| `recalculate-reviewed-metrics.ts`     | Local-only recalculation from saved results.                           |

The original result files are preserved as historical snapshots.
Reviewed reports are generated separately and do not overwrite them.

## 3. Relevance judgments

Each query assigns a relevance grade to individual events:

| Grade | Interpretation      |
| ----- | ------------------- |
| 0     | Not relevant        |
| 1     | Marginally relevant |
| 2     | Relevant            |
| 3     | Highly relevant     |

For binary relevance metrics, an event is considered relevant when
its grade is at least 2.

Grade 1 is therefore excluded from Recall, Precision, and MRR relevance
calculations, but remains part of graded nDCG calculations.

The reviewed relevance judgments are maintained in `retrieval-cases.ts`.
The reviewed reports use those current judgments when recalculating
metrics from the previously saved rankings and API responses.

## 4. Metric definitions

### Binary ranking metrics

- **Recall@K:** Fraction of relevant events retrieved within the top K.
- **Precision@K:** Number of relevant events within the top K divided by K.
- **MRR:** Mean reciprocal rank of the first relevant result.

Precision uses a fixed K denominator, including when fewer than K
results are returned.

### Graded ranking metrics

- **nDCG@K:** Normalized discounted cumulative gain, using relevance
  grades and gain of `2^grade - 1`.

nDCG accounts for both relevance strength and ranking position.

### Negative-control metrics

- **Correct rejection rate:** Fraction of negative queries returning no events.
- **False-positive rate:** Fraction of negative queries returning at least one event.
- **Average returned event count:** Mean number of events returned across negative controls.

## 5. Reviewed results

The following results use the reviewed relevance judgments.

### 5.1 Vector retrieval

| Metric      |   Score |
| ----------- | ------: |
| Recall@1    |  86.67% |
| Recall@3    |  96.67% |
| Recall@5    | 100.00% |
| Recall@8    | 100.00% |
| Precision@1 |  83.33% |
| Precision@3 |  36.11% |
| Precision@5 |  23.33% |
| Precision@8 |  14.58% |
| MRR         | 100.00% |
| nDCG@5      |  97.09% |
| nDCG@8      |  97.55% |

### 5.2 Full pipeline

| Metric      |   Score |
| ----------- | ------: |
| Recall@1    |  86.67% |
| Recall@3    | 100.00% |
| Recall@5    | 100.00% |
| Recall@8    | 100.00% |
| Precision@1 | 100.00% |
| Precision@3 |  46.67% |
| Precision@5 |  28.00% |
| Precision@8 |  17.50% |
| MRR         | 100.00% |
| nDCG@5      |  97.52% |
| nDCG@8      |  97.52% |

### 5.3 Negative controls

| Metric                       |   Score |
| ---------------------------- | ------: |
| Correct rejection rate       | 100.00% |
| False-positive rate          |   0.00% |
| Average returned event count |       0 |
| Evaluated cases              |       2 |

## 6. Interpretation

The evaluated system demonstrates strong retrieval coverage on this
benchmark.

Vector retrieval achieves 96.67% Recall@3, while the full pipeline
achieves 100% Recall@3 and 100% Precision@1.

Both negative controls are correctly rejected, with no false-positive
event results.

Precision decreases at larger K values partly because the endpoint
often returns fewer than K events while Precision@K uses a fixed K
denominator. These values should therefore be interpreted alongside
the actual result-list lengths and recall metrics.

## 7. Reproducibility and data integrity

The reviewed reports are recalculated locally from:

- The saved vector retrieval rankings.
- The saved full-pipeline API responses.
- The current reviewed benchmark relevance judgments.

The recalculation script does not query the database or call the
deployed API.

It writes to separate reviewed report files and refuses to overwrite
existing output files.

SHA-256 checksums of both original result files are compared before
and after recalculation to verify that the historical snapshots
remain unchanged.

## 8. Limitations

This benchmark is intentionally small:

- Only 10 positive queries are used to measure retrieval quality.
- Only 2 negative controls are used to measure rejection behaviour.
- The catalogue contains only 8 events.
- Results on this benchmark do not establish generalization to larger,
  more diverse production catalogues.
- The benchmark reflects manually assigned relevance judgments,
  which may not capture every user's interpretation of relevance.

The results should be treated as a controlled evaluation of the
current implementation, not as a claim of production-wide search
accuracy.
