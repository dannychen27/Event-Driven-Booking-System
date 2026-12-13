## 2. Active Milestones

The project's strategic development priorities are organized into three sequential workstreams: AI orchestration, infrastructure and distributed systems, and authentication and authorization.

### 2.1 AI Orchestration and RAG

**Priority:** First

Build on the existing Gemini search interpreter with stateful orchestration, retrieval-augmented generation, and
semantic event discovery.

#### Learning and Further Exploration

- [ ] Study LangChain's core abstractions, including models, prompts, output parsers, and runnable composition.
- [x] Understand how LangChain integrates with embedding models and vector stores for semantic retrieval.
- [x] Explore document loading, text splitting, and chunking strategies for retrieval-augmented generation.
- [x] Compare LangChain's retrieval abstractions with the project's direct Gemini and PostgreSQL/pgvector integration.
- [x] Evaluate when LangChain components would provide meaningful benefits over the existing implementation without
      introducing unnecessary dependencies.

#### LangChain Evaluation

**Status:** Evaluated; no additional LangChain abstractions adopted.

- [x] Evaluate `ChatPromptTemplate` integration with the existing Gemini search interpreter.
- [x] Run interpreter regression tests after the integration experiment (13 tests passed).
- [x] Compare LangChain prompt composition against the existing native Gemini implementation.
- [x] Document the decision to retain native Gemini integration: formatting LangChain messages and flattening them into a string for `generateContent` added abstraction without meaningful benefit.
- [x] Retain LangGraph for stateful search orchestration.
- [x] Defer `RunnableSequence`, `BaseRetriever`, and `Embeddings` adapters until a concrete integration need justifies them.
- [x] Defer document loaders and text splitters until the application handles longer documents that benefit from chunking.

**Technical decision:** Use LangChain selectively rather than replacing working provider-native implementations. LangGraph provides the orchestration value we need; additional LangChain abstractions are not currently justified.

#### LangGraph Orchestration and Search Integration

**Status:** Implemented and tested.

- [x] Implement the LangGraph-powered natural-language search workflow.
- [x] Integrate Gemini interpretation, filter reconciliation, retrieval, and result ranking.
- [x] Preserve the existing structured-search and keyword-search paths.
- [x] Preserve calendar-only searches without unnecessary Gemini requests.
- [x] Add regression coverage for orchestration, validation, and provider failures.

#### RAG and Semantic Retrieval

**Status:** Implemented and tested; production schema, configuration, and persisted embeddings verified. Deployed semantic search verified through live application queries.

- [x] Implement Gemini document embeddings for event and venue information.
- [x] Persist embeddings with content hashes and model identifiers.
- [x] Implement semantic retrieval using PostgreSQL vector similarity.
- [x] Apply structured date and time constraints during retrieval.
- [x] Hydrate retrieved IDs using authoritative event records.
- [x] Preserve semantic relevance ordering and bounded candidate retrieval.
- [x] Add embedding, retrieval, and persistence regression tests.
- [x] Implement and test a read-only document-embedding backfill dry run, including insert/update/skip classification
      and per-document failure isolation.
- [x] Validate migration constraints and retrieval SQL against an isolated database.

**Production verification completed:**

- [x] Verify the production database contains the embedding schema introduced by migration 007 and the pgvector
      extension.
- [x] Confirm `GEMINI_API_KEY` is configured in the production backend environment.
- [x] Verify 12 persisted embeddings: 8 events and 4 venues, all with populated 768-dimensional vectors using
      `gemini-embedding-2`.

**Remaining operational work:**

- [x] Verify production document embeddings through endpoint inspection and read-only dry run; no write-enabled backfill
      was necessary (12 unchanged, 0 failures).
- [x] Add regression coverage for provider failures and preservation of existing search paths.
- [x] Verify existing search behavior when semantic retrieval returns no candidates.
- [x] Deploy the AI orchestration implementation.
- [x] Verify graceful fallback through automated tests covering semantic retrieval errors and empty candidate results.
- [x] Verify a semantic-retrieval fallback event in production logs.
- [x] Verify semantic search through the deployed application.

#### Evaluation and Reliability

**Status:** Existing interpreter and semantic retrieval evaluations complete; production-scale validation remains
outstanding.

- [x] Build a 50-case Gemini regression benchmark.
- [x] Create an independent 35-query holdout suite.
- [x] Verify all 35 holdout queries produce schema-valid output.
- [x] Verify all 14 objectively scored holdout cases pass.
- [x] Add focused tests for embedding generation, persistence, retrieval, and provider errors.
- [x] Establish a controlled semantic retrieval benchmark using event and venue queries.
- [x] Record retrieval-quality results before considering additional retrieval infrastructure.

**Implementation constraints:**

- Keep retrieval and database access backend-controlled.
- Preserve structured search independently of semantic retrieval.
- Do not introduce approximate-nearest-neighbor indexes until data volume justifies them.
- Keep policy-document retrieval as future scope unless explicitly implemented.
- Never run migrations or backfills against `booking_system_showcase`.

**Initial milestone:** Complete. The LangGraph orchestration and semantic retrieval workflow are deployed and
verified. Prioritize focused operational verification and measured improvements before expanding the AI feature set.

### 2.2 Infrastructure and Distributed Systems

**Priority:** Second

Strengthen the application's operational architecture and develop practical experience with modern infrastructure and distributed systems.

- [ ] Introduce Docker and multi-stage builds.
- [ ] Explore Kubernetes deployments and orchestration.
- [ ] Introduce Terraform and infrastructure-as-code.
- [ ] Develop networking, scaling, and service discovery capabilities.
- [ ] Improve observability and explore deployment strategies.

### 2.3 Authentication and Authorization

**Priority:** Third

Evolve the booking system into a proper multi-user application with secure identity management and access control.

- [ ] Implement user registration and login.
- [ ] Introduce sessions and secure authentication.
- [ ] Enforce authorization and booking ownership boundaries.
- [ ] Implement user-specific booking experiences.
- [ ] Add security and access-control testing.

Authentication being scheduled third does not mean postponing basic security controls. AI and infrastructure work must still follow secure development practices and protect sensitive data.

### 2.4 Separate Engineering Workstreams

Keep supporting engineering work independent of the three strategic priorities. Create each branch when its work begins, branching from an appropriate, up-to-date `main`.

| Workstream               | Proposed Branch              | Purpose                                                                 |
| ------------------------ | ---------------------------- | ----------------------------------------------------------------------- |
| AI Orchestration and RAG | `feat/ai-orchestration`      | LangChain, LangGraph, tool calling, retrieval, and evaluation           |
| Infrastructure           | `feat/infrastructure`        | Docker, Kubernetes, Terraform, and deployment workflows                 |
| Authentication           | `feat/authentication`        | Authentication, authorization, and resource ownership                   |
| Dependency Maintenance   | `chore/dependabot-updates`   | Dependency upgrades and compatibility review                            |
| Codebase Maintainability | `refactor/codebase-cleanup`  | Refactoring and reducing unnecessary complexity                         |
| CI Improvements          | `chore/ci-improvements`      | CI workflows, status badges, and automated reporting                    |
| Test Coverage            | `test/coverage-improvements` | Backend, frontend, integration, and end-to-end coverage                 |
| Accessibility            | `feat/accessibility`         | Keyboard navigation, screen-reader support, and accessible interactions |
| Portfolio Readiness      | `test/portfolio-readiness`   | Concrete presentation improvements and production smoke-test follow-up  |

These workstreams do not need to begin simultaneously. Prioritize them according to their relevance to the active milestone.

### 2.5 Development Sequence

The intended progression is:

1. **Intelligent application:** Build on the existing AI search foundation and introduce more capable AI workflows.
2. **Production infrastructure:** Develop the operational architecture needed to deploy, monitor, and scale the application.
3. **Multi-user product:** Introduce authentication and authorization to support real users and secure ownership boundaries.

Do not introduce additional features or redesign completed interfaces merely to clear roadmap checkboxes. Prefer focused verification and evidence-based fixes.
