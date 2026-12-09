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

### ChatGPT Project Instructions

- [ ] Add the terminal and development workflow conventions documented here to the ChatGPT Project instructions, 
so they persist across future project conversations.

