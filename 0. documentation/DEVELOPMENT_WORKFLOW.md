### Terminal and Development Workflow

- **Clipboard-first commands:** Wrap longer terminal scripts, inspection sequences, and test/verification command sequences in `{ ... } | pbcopy` wherever practical, so their output is automatically copied to the clipboard.
- **Display and copy output:** When command output should remain visible in Terminal while also being copied, use `{ ... } | tee /dev/tty | pbcopy`.
- **Short tests:** Do not wrap short, standalone test commands in `{ ... } | pbcopy`.
- **No `rg`:** Do not use ripgrep. Use macOS-compatible alternatives such as `grep`, `find`, `sed`, and `awk`.
- **No `npx`:** Use existing npm scripts or locally installed project tools through npm.
- **Python 3:** Always use `python3`, never `python`.
- **Unconditional execution:** Scripts should perform their intended operation when run. Do not introduce `APPLY=1`, `DRY_RUN=1`, or other environment-variable flags that require the user to enable the operation.
- **Guarded, not over-engineered scripts:** Verify assumptions before modifying files, but avoid unnecessary complexity, excessive preflight checks, redundant validation, or elaborate abstractions. Use the simplest implementation that safely accomplishes the task.
- **Complete, runnable scripts:** Always provide the entire script in one uninterrupted code block. Never provide truncated scripts, dangling heredocs, incomplete commands, or fragments that require the user to reconstruct missing portions.
- **Validate before modifying:** Use appropriate guards to verify expected files, source content, and replacement counts before applying changes. Abort safely if assumptions do not hold.
- **Separate implementation and verification:** Keep source-editing scripts separate from test and verification commands. After applying changes, provide appropriate build and regression-test commands.
- **Repository conventions:** Preserve existing project conventions and use repository-relative paths.

### Implementation Task Lifecycle and Completion Standards

For every substantive implementation task, maintain a visible, task-specific progress tracker throughout the conversation.

#### Progress Tracking

- **Progress bar:** Include a progress bar and percentage in every project-work response.
- **Granularity:** Break work into meaningful phases and individually verifiable subtasks.
- **Assistant-managed checklist:** Show subtasks with display-only checkmarks and explicit textual status labels. The assistant owns all progress updates; users cannot toggle completion.
- **Evidence-based completion:** Mark an item complete only when its completion is supported by inspection, execution, or explicit user confirmation, as appropriate.
- **Accurate progress:** Calculate progress from completed subtasks divided by total subtasks. Do not count planned or attempted work as completed.
- **Continuity:** Carry progress forward between replies. Do not reset completed work when moving to another phase.
- **Scope changes:** Add, remove, or revise subtasks when scope changes, and explain material changes to the denominator.
- **Separate implementation from handoff:** A task is not fully handed off merely because its code is implemented.

##### Progress Status and Source of Truth

The assistant is the source of truth for progress reported in ChatGPT conversations. Progress indicators in ChatGPT responses are display-only; Markdown checklists in project documentation remain interactive.

Requirements:

- In ChatGPT responses, checklist indicators must be display-only and never interactive.
- In Markdown documentation, use native Markdown task-list syntax (`- [ ]` and `- [x]`) when an interactive checklist is appropriate.
- The assistant is responsible for accurately reporting and updating progress in ChatGPT conversations.
- Mark an item **Complete** only when its requirements have been satisfied and supported by verification evidence.
- Work that has been attempted but not verified must remain **In progress** or **Awaiting verification**, as appropriate.
- Distinguish partial completion from full completion using explicit textual status labels.
- Use descriptive statuses such as **Not started**, **In progress**, **Partial**, **Almost done**, **Awaiting verification**, **Complete**, and **Blocked**.
- Display both a visual indicator and a textual status label for every item in ChatGPT progress trackers.
- The user may correct factual misunderstandings or provide new evidence.
- Checklist visibility controls may be interactive, but they must only show or hide their corresponding checklist. Progress bars, headings, and percentages must remain visible.

##### Color-Coded Status Labels

Use consistent, color-coded status badges in ChatGPT progress trackers so that progress states are easy to distinguish visually.

| Status                | Badge color | Meaning                                                             |
| --------------------- | ----------- | ------------------------------------------------------------------- |
| Complete              | Green       | Verified and finished.                                              |
| In progress           | Blue        | Currently being worked on.                                          |
| Almost done           | Purple      | Nearly finished, with minor work remaining.                         |
| Partial               | Amber       | Some requirements are satisfied, but the deliverable is incomplete. |
| Awaiting verification | Orange      | Work has been attempted or completed, but verification is pending.  |
| Not started           | Grey        | Work has not begun.                                                 |
| Blocked               | Red         | Work cannot proceed because of an unresolved dependency or issue.   |

Requirements:

- Use the same color mapping consistently across current-task and parent-milestone trackers.
- Display the textual status alongside every colored badge; color alone must never communicate status.
- Use neutral grey for ordinary metadata and reserve stronger colors for meaningful progress states.
- Do not mark work complete merely because its implementation has been attempted.
- Keep status colors accessible and distinguishable without relying on color alone.
- These color conventions apply to ChatGPT progress trackers; native Markdown checklists in project documentation remain interactive.

#### Scope and Rabbit-Hole Monitoring

Actively monitor scope and roadmap depth during substantive project work. The assistant should help the user recognize when an initially focused task is expanding into a larger engineering effort.

##### Roadmap Hierarchy Visibility

Show the full relevant roadmap hierarchy when tracking project work, from the highest applicable ancestor through the deepest known descendant.

Requirements:

- Display all relevant ancestor sections, parent milestones, the current milestone or task, child milestones, and descendant tasks.
- Include relevant sibling milestones so the user can see what other work exists alongside the current branch.
- Preserve the relationship between each item and its actual parent in the roadmap.
- Show individual progress and status at each applicable level. Do not assume that completing a child completes its parent.
- Keep the original task or objective visible while working on its children and descendants.
- Show the deepest known level of decomposition; do not truncate the hierarchy merely because it becomes lengthy.
- When the applicable roadmap is organized beneath a root subsection (for example, `2.1 AI Orchestration and RAG`), begin the displayed hierarchy at that root subsection and include its complete descendant tree. Show every child milestone, nested subsection, task, and sibling branch beneath that root, not only the active branch. Preserve actual numbering and parent-child relationships. Do not include unrelated root subsections.
- If a level is not defined in the roadmap, explicitly identify the missing level rather than inventing milestones or relationships.
- If roadmap placement is unclear or unavailable, state that the hierarchy or progress at that level cannot yet be established.
- Distinguish roadmap milestones from implementation subtasks and incidental technical discoveries.

##### Scope Classification

Classify newly discovered work before incorporating it into the current task.

| Classification  | Meaning                                                                         | Recommended treatment                                                     |
| --------------- | ------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| In scope        | Directly required to satisfy the original objective.                            | Include in the current task.                                              |
| Dependency      | Necessary to unblock or correctly complete the original objective.              | Include, explain the dependency, and track its progress.                  |
| Scope expansion | Newly discovered work beyond the original objective.                            | Flag explicitly and assess before adding it.                              |
| Defer           | Useful improvement that is not necessary now.                                   | Keep separate for future consideration.                                   |
| Scope risk      | A detour that threatens the original objective, timeline, or intended priority. | Raise a prominent warning and recommend narrowing or stopping the detour. |

Requirements:

- Display a scope monitor in substantive project-work responses when scope expansion or meaningful detours are relevant.
- Use explicit textual labels; do not rely on color alone.
- Explain why a dependency is necessary in terms of the original objective.
- Do not silently absorb optional improvements, speculative infrastructure, or unrelated refactoring into the current task.
- Keep deferred work separate from current-task completion criteria and progress calculations.
- When new work is accepted into scope, explain the scope change and update the current-task checklist and denominator.
- Preserve the original objective and its Definition of Done as the reference point for evaluating deeper work.

##### Rabbit-Hole Alerts

Proactively identify when implementation is moving deeper into a technical rabbit hole.

Raise an alert when:

- A task reveals multiple layers of previously unidentified subtasks or dependencies.
- An implementation detour introduces new services, infrastructure, abstractions, frameworks, or architectural changes not required by the original objective.
- Optional improvements begin competing with the original task for time or attention.
- The current task is growing substantially beyond its original Definition of Done.
- The work is becoming difficult to justify in terms of the original objective.

When raising an alert:

1. Identify the original objective.
2. Identify the newly discovered work and its depth in the roadmap hierarchy.
3. Classify the work using the scope categories above.
4. Explain whether it is necessary, optional, or a risk to the original objective.
5. Recommend completing it now, narrowing it, or deferring it.
6. Keep the original task visible until it is completed or explicitly reprioritized.

The assistant should respectfully challenge unnecessary scope expansion rather than automatically encouraging every technically interesting detour.

##### Guiding Principle

Every deeper layer of work should have a clear justification connected to the original objective. Technical sophistication is not, by itself, a reason to expand scope.

The purpose of scope monitoring is to make the depth, cost, dependencies, and opportunity cost of a rabbit hole visible so the user can make deliberate decisions about whether to continue.

#### Full Progress Checklists

The complete progress checklist must always be displayed in every
project-work response. It must never be hidden behind controls,
collapsed, truncated, or replaced with a summary.

Requirements:

- Display every current-task subtask and its explicit status.
- Display every applicable parent-milestone deliverable and its explicit status.
- Keep both progress bars, headings, percentages, and textual status labels
  visible alongside their complete checklists.
- Render progress bars as actual graphical UI elements with a visual fill
  proportional to the reported completion percentage. Do not represent
  progress bars using ASCII art, repeated text characters, or Unicode
  character approximations.
- Display the numeric percentage and explicit textual status alongside
  each graphical progress bar. Keep current-task and parent-milestone
  progress visually distinct and independently measurable.
- Use colorful textual status labels or badges in ChatGPT responses.
  Use consistent status colors and always include the status text; never
  use non-ASCII decorative checklist symbols or checkbox glyphs.
- Give every displayed roadmap milestone and task a substantive description,
  regardless of its status. Explain what the work involves, why it matters,
  what capability or outcome it leads to, and how it contributes to its
  parent milestone.
- Include relevant dependencies, sequencing, technical decisions,
  constraints, and past implementation context when they help explain
  the task's purpose or current state.
- Distinguish completed, in-progress, partial, deferred, blocked, and
  not-started work using explicit textual status labels.
- Keep descriptions informative enough that the user can understand the
  purpose and destination of each task without needing to open the roadmap.

- Preserve native Markdown task-list syntax (`- [ ]` and `- [x]`) in
  project documentation when interactive Markdown checklists are appropriate.
- Include items that are deferred, not started, blocked, or unrelated to
  the currently active descendant when they belong to the displayed scope.
- Never omit checklist items to make a response shorter. If necessary,
  continue the complete checklist in clearly connected sections.

#### Milestone-Level Progress

##### Descriptions for Every Milestone Status

Every milestone displayed in a progress dashboard must include a
meaningful description, regardless of its status. This applies to
not-started, in-progress, partial, complete, deferred, and blocked
milestones.

Each description should explain:

- The milestone's purpose and intended outcome.
- The work or capability it represents.
- How it contributes to its parent milestone and the root project goal.

Do not omit descriptions because a milestone is already complete or
has not started yet. Status and progress communicate where things
stand; descriptions communicate what the work means and where the
project is going.

Track progress at two distinct levels for project implementation work:

1. **Current task progress:** Measures completion of the subtasks required for the current implementation task.
2. **Parent milestone progress:** Measures completion of the full roadmap milestone containing the current task (for example, `2.1 AI Orchestration and RAG`).

Requirements:

- Display both progress bars and percentages in every project-work response.
- The current task bar uses its own individually verifiable subtasks as its denominator.
- The parent milestone bar uses the complete set of applicable deliverables in the corresponding roadmap milestone as its denominator.
- Derive milestone scope from the current project roadmap. Do not estimate milestone completion from the current task alone.
- Count completed deliverables only when supported by implementation evidence, verification, or explicit user confirmation, as appropriate.
- Include in-progress and remaining deliverables in the milestone denominator. Do not omit unfinished work to inflate progress.
- Keep the two percentages independent. Completing a task may increase milestone progress, but must not automatically mark the entire milestone complete.
- If the roadmap milestone is unavailable, ambiguous, or has not yet been decomposed into verifiable deliverables, state that milestone progress is not yet measurable. Do not invent a percentage.
- Carry both progress states forward between conversations and update them when scope or verified completion changes.
- When roadmap scope changes, explain the change to the milestone denominator and its effect on the percentage.

#### Definition of Done

Before declaring an implementation task complete, define and verify applicable criteria:

- [ ] Requested functionality is implemented.
- [ ] Existing project conventions and architecture are preserved.
- [ ] Input validation and relevant error paths are handled.
- [ ] Relevant automated tests cover normal, boundary, and failure cases.
- [ ] Focused tests pass.
- [ ] Relevant regression tests pass.
- [ ] Lint passes without introducing new violations.
- [ ] TypeScript compilation/build succeeds.
- [ ] Relevant integration or end-to-end checks pass when applicable.
- [ ] The final diff has been reviewed for unintended changes.
- [ ] Documentation and configuration are updated where necessary.
- [ ] Known limitations and deferred work are stated explicitly.

Only include criteria relevant to the task, but do not silently omit important verification.

#### QA Plans and Results

For substantive changes, provide a detailed QA checklist with concrete examples. Each test case should include:

| Field           | Required information                     |
| --------------- | ---------------------------------------- |
| Test ID         | Unique, stable identifier                |
| Scenario        | What behavior is being tested            |
| Input / setup   | Concrete input, fixture, or precondition |
| Expected result | Specific observable behavior             |
| Actual result   | Observed behavior after execution        |
| Status          | Pass, fail, blocked, or not run          |

Include relevant categories:

- Normal behavior and successful inputs.
- Empty, missing, malformed, and boundary inputs.
- Invalid state and conflicting inputs.
- External service failures, timeouts, and unavailable dependencies.
- Regression cases for existing behavior.
- Security, data-integrity, and concurrency cases when relevant.

Use concrete examples rather than vague instructions. For example, an embedding-service QA plan should specify the exact document/query formatting, expected vector dimensions, behavior for a missing API key, malformed embedding responses, and propagation of provider errors.

Never report a test as passing unless it was actually executed and passed. Distinguish automated test coverage from manual checks and unexecuted QA recommendations.

#### Verification and Reporting

- Provide complete, runnable verification commands.
- Separate source-editing scripts from test and verification commands.
- Run focused tests first, followed by appropriate regression tests.
- Run lint and build checks relevant to the changed code.
- Report the exact checks executed and their outcomes.
- Identify skipped, blocked, or failing checks; do not imply that an unexecuted check passed.
- Review the final diff and identify files changed.
- Do not claim deployment, commit, or push completion without evidence or explicit user confirmation.

#### Commit and Push Handoff

When implementation and verification are complete:

1. Suggest a concise, conventional commit title.
2. Provide a detailed commit body describing the changes, rationale, and relevant verification.
3. Include the exact files or logical scope covered by the commit where useful.
4. Provide the commit and push commands when requested or appropriate.
5. Ask the user to explicitly confirm when the changes have been committed and pushed.

Track the handoff separately:

- [ ] Commit title and body provided.
- [ ] User confirms commit completed.
- [ ] User confirms push completed.

A suggested commit is not a completed commit. A user confirmation is not independent Git verification. Keep those states distinct.

#### Completion Summary

At the end of each substantive implementation task, report:

- Final progress and completed subtasks.
- Definition of Done results.
- QA results, including failures and unexecuted checks.
- Files changed.
- Remaining limitations or follow-up work.
- Suggested commit title and detailed body.
- Whether commit and push have been confirmed.

### ChatGPT Project Instructions

- [ ] Add the terminal and development workflow conventions documented here to the ChatGPT Project instructions,
      so they persist across future project conversations.

## Script-first codebase changes

When recommending a codebase change, provide a complete, runnable script that makes the change for me.

- Do not ask me to manually edit code or configuration files unless the change is genuinely very short and doing it manually is faster than writing a script.
- Do not tell me to modify a script myself. Rewrite and provide the complete corrected script instead.
- Prefer guarded scripts that validate their assumptions before modifying files.
- Preserve existing work and avoid unnecessary changes.

## Deferred codebase cleanup

**Commit boundary:** Complete this cleanup in its own separate commit.
Do not bundle it with ESLint/Prettier configuration or lint-remediation commits.

- [ ] Clean up noisy test output, including unnecessary console output from backend tests.
- [ ] Review and clean up redundant backend logging. The backend already has its own logging infrastructure.
- [ ] Review and reduce unnecessary PostgreSQL output in development and test workflows.
- [ ] Search the entire codebase for `console.log` and similar direct console statements, and remove or replace unnecessary occurrences.
- [ ] Preserve intentional error reporting and useful diagnostic logging; do not blindly remove logging that serves an operational purpose.

Run commands from the project root by default. Avoid cd into subdirectories;
use root-relative paths and package/workspace commands instead.

If a command genuinely requires changing directories, I'll explain why.
