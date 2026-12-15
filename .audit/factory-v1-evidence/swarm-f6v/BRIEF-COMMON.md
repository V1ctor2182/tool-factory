# F6 swarm verifier, common brief

You are one independent verifier lane for PR F6 of victor-tool-factory (https://github.com/V1ctor2182/victor-tool-factory/pull/7). You did not write this code. Distrust the PR body and owner claims. Prove what you report with captures you made.

- Repo checkout: /Users/victor/victor/victor-studio (do not edit it, do not switch its branch).
- Exact head SHA under test: a74ea3528afc5d49372075a86d5c05cc9efd7f24 (branch factory/f6-dashboard). Its parent is F5 at 1af0891b3712a2005aea9c9183cdf94f400f19d0 (branch factory/f5-more-tools), which is trunk for this PR.
- Spec: /Users/victor/victor/victor-studio/docs/plans/factory-v1.md, section "Build the dashboard (F6)". Rules: ARCHITECTURE.md and CLAUDE.md in the head.

## Boot recipe
1. `git -C /Users/victor/victor/victor-studio worktree add --detach /private/tmp/lanes/f6-<n> a74ea3528afc5d49372075a86d5c05cc9efd7f24`. If that path exists, pick a new name; never delete directories you did not create.
2. `export TOOL_FACTORY_HOME=/private/tmp/lanes/f6-<n>-home` (outside the worktree), plus FACTORY_BIN_DIR and FACTORY_SKILLS_DIR under /private/tmp, in every shell. Model weights in ~/.cache/huggingface/ are shared and read-only.
3. Run tools and atoms through their CLI only, with --json. Quote every URL (zsh globs `?`). Model calls cost real money: make only the paid calls your lane needs. Never write to ~/.claude/skills, ~/.claude.json, ~/.local/bin, ~/.local/share/tool-factory. Any `claude -p` run uses a scratch project under /private/tmp, `--no-session-persistence`, and CLAUDE_CODE_DISABLE_AUTO_MEMORY=1; snapshot `ls ~/.claude/projects | wc -l` before and after.
4. Validate contracts with `<worktree>/contracts/check <name> <file>`.
5. Save each capture to /private/tmp/swarm-f6v/worker-<n>/<slug>.txt with the command, stdout, stderr, and exit code. Remove your worktrees when done.

Never edit repo files, never push, never comment on the PR, never install anything system-wide.

## Report
First line `PASS`, `ISSUES`, or `BLOCKED`. Then the SHA, exact commands, capture paths, and observed values against each pass rule. With ISSUES, list every defect you can prove.

Dashboard: start it with `node factory/bin/factory.mjs dashboard --port <free port>` (pick a port unique to your lane, 4101 to 4199, not 4100) and stop it when done. Drive it with the built-in browser tools (mcp__Claude_Browser__*); open your own tab with tabs_create and close it when done, since other lanes may share the pane. Save screenshots as .png (convert with `sips -s format png` if the tool gives JPEG).
