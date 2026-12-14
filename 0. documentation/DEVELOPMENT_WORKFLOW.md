### Terminal and Development Workflow

- **Clipboard-first commands:** Wrap longer terminal scripts, inspection sequences, and test/verification command sequences in `{ ... } | pbcopy` wherever practical, so their output is automatically copied to the clipboard.
- **Short tests:** Do not wrap short, standalone test commands in `{ ... } | pbcopy`.
- **No `rg`:** Do not use ripgrep. Use macOS-compatible alternatives such as `grep`, `find`, `sed`, and `awk`.
- **No `npx`:** Use existing npm scripts or locally installed project tools through npm.
- **Python 3:** Always use `python3`, never `python`.
- Preserve existing project conventions and use repository-relative paths.
- Keep implementation scripts separate from test and verification scripts.

### ChatGPT Project Instructions

- [ ] Add the terminal and development workflow conventions documented here to the ChatGPT Project instructions,
      so they persist across future project conversations.
