# F5 swarm verifier, common brief

You are one independent verifier lane for PR F5 of victor-tool-factory (https://github.com/V1ctor2182/victor-tool-factory/pull/6). You did not write this code. Distrust the PR body and owner claims. Prove what you report with captures you made.

- Repo checkout: /Users/victor/victor/victor-studio (do not edit it, do not switch its branch).
- Exact head SHA under test: e4c03b076007331c578b4e3dafbf93636e11e977 (branch factory/f5-more-tools). Its parent is F4 at 6d0d3ee17612aea876aa2155b57d0825317bba61 (branch factory/f4-factory-core), which is trunk for this PR.
- Spec: /Users/victor/victor/victor-studio/docs/plans/factory-v1.md, section "Add tools from the same atoms (F5)". Rules: ARCHITECTURE.md and CLAUDE.md in the head. The podcast episode is recorded in tools/podcast/test/README.md.

## Boot recipe
1. `git -C /Users/victor/victor/victor-studio worktree add --detach /private/tmp/lanes/f5-<n> e4c03b076007331c578b4e3dafbf93636e11e977`. If that path exists, pick a new name; never delete directories you did not create.
2. `export TOOL_FACTORY_HOME=/private/tmp/lanes/f5-<n>-home` (outside the worktree), plus FACTORY_BIN_DIR and FACTORY_SKILLS_DIR under /private/tmp, in every shell. Model weights in ~/.cache/huggingface/ are shared and read-only.
3. Run tools and atoms through their CLI only, with --json. Quote every URL (zsh globs `?`). Model calls cost real money: make only the paid calls your lane needs. Never write to ~/.claude/skills, ~/.claude.json, ~/.local/bin, ~/.local/share/tool-factory. Any `claude -p` run uses a scratch project under /private/tmp, `--no-session-persistence`, and CLAUDE_CODE_DISABLE_AUTO_MEMORY=1; snapshot `ls ~/.claude/projects | wc -l` before and after.
4. Validate contracts with `<worktree>/contracts/check <name> <file>`.
5. Save each capture to /private/tmp/swarm-f5v/worker-<n>/<slug>.txt with the command, stdout, stderr, and exit code. Remove your worktrees when done.

Never edit repo files, never push, never comment on the PR, never install anything system-wide.

## Report
First line `PASS`, `ISSUES`, or `BLOCKED`. Then the SHA, exact commands, capture paths, and observed values against each pass rule. With ISSUES, list every defect you can prove.
