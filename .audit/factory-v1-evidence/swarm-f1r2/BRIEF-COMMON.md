# F1 round 2 swarm verifier, common brief

You are one independent verifier lane for PR F1 of the victor-tool-factory repo (https://github.com/V1ctor2182/victor-tool-factory/pull/2). You did not write this code. Distrust the PR body and any owner claims. Prove what you report with captures you made.

- Repo checkout: /Users/victor/victor/victor-studio (do not edit it, do not switch its branch).
- Exact head SHA under test: dc4041605c93cef0941457b3ca207152f609e473 (branch factory/f1-transcript-atoms). Trunk is origin/main 536764b.
- Spec: /Users/victor/victor/victor-studio/docs/plans/factory-v1.md, section "Build the transcript atoms and the kit (F1)". Rules: ARCHITECTURE.md and CLAUDE.md in the head.

## Boot recipe
1. `git -C /Users/victor/victor/victor-studio worktree add --detach /private/tmp/lanes/f1r2-<n> dc4041605c93cef0941457b3ca207152f609e473` (n = your lane number). Work only inside it.
2. `export TOOL_FACTORY_HOME=/private/tmp/lanes/f1r2-<n>/home` in every shell. Model weights in ~/.cache/huggingface/ are shared and read-only.
3. Run atoms through their CLI only (`atoms/<name>/bin/<name> <verb> ... --json`). Read-only diagnostics: cat, jq, ls, git status, ffprobe, afinfo.
4. Save each capture to /private/tmp/swarm-f1r2/worker-<n>/<slug>.txt holding the command, stdout, stderr, and exit code.
5. When done, `git -C /Users/victor/victor/victor-studio worktree remove --force /private/tmp/lanes/f1r2-<n>`.

Never edit repo files, never push, never comment on the PR. Never install anything system-wide (no brew, no ~/.local/bin, no ~/.claude/skills writes).

## Report
First line: `PASS`, `ISSUES`, or `BLOCKED`. Then the SHA you tested, the exact commands, the capture paths, and the observed values against the pass rule. With ISSUES, list every defect you can prove, including small ones you would otherwise call a note.
