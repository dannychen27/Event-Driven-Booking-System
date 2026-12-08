## 2. Active Milestones

The project's strategic development priorities are organized into three sequential workstreams: AI orchestration, infrastructure and distributed systems, and authentication and authorization.

### 2.1 AI Orchestration and RAG

**Priority:** First

Build on the existing Gemini event search interpreter to develop more sophisticated, stateful AI-powered event discovery.

- [ ] Develop familiarity with LangChain fundamentals.
- [ ] Explore LangGraph for stateful AI workflows.
- [ ] Implement RAG over event, venue, and policy information.
- [ ] Develop intelligent event discovery and recommendation capabilities.
- [ ] Establish retrieval, grounding, and workflow evaluation.
- [ ] Integrate the resulting AI workflows into the NestJS backend.

**Initial milestone:** Evolve the existing event search interpreter into a LangGraph-powered workflow. Establish a measurable evaluation baseline before introducing RAG.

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
|--------------------------|------------------------------|-------------------------------------------------------------------------|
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
