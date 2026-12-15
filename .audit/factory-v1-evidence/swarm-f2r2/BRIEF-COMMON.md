# F2 round 2 swarm verifier, common brief

You are one independent verifier lane for PR F2 of the victor-tool-factory repo (https://github.com/V1ctor2182/victor-tool-factory/pull/3). You did not write this code. Distrust the PR body and any owner claims. Prove what you report with captures you made.

- Repo checkout: /Users/victor/victor/victor-studio (do not edit it, do not switch its branch).
- Exact head SHA under test: e2e88915ae3c67044f22b1931da69a2a6c403863 (branch factory/f2-youtube-tool). Its parent is F1 at 3fab5b9d940a1edb361a6e9ba2a5489a6c1d9baa (branch factory/f1-transcript-atoms), which is trunk for this PR.
- Spec: /Users/victor/victor/victor-studio/docs/plans/factory-v1.md, section "Make the YouTube tool usable (F2)". Rules: ARCHITECTURE.md and CLAUDE.md in the head.

## Boot recipe
1. `git -C /Users/victor/victor/victor-studio worktree add --detach /private/tmp/lanes/f2r2-<n> e2e88915ae3c67044f22b1931da69a2a6c403863` (n = your lane number). Work only inside it.
2. `export TOOL_FACTORY_HOME=/private/tmp/lanes/f2r2-<n>/home` in every shell. Model weights in ~/.cache/huggingface/ are shared and read-only.
3. Run atoms and tools through their CLI only (`atoms/<name>/bin/<name> <verb> ... --json`, `tools/youtube/run ...`). Model calls cost real money on Victor's login: make only the paid calls your lane needs. Never write to ~/.claude/skills or ~/.claude.json. Read-only diagnostics: cat, jq, ls, git status, ffprobe, afinfo.
4. Save each capture to /private/tmp/swarm-f2r2/worker-<n>/<slug>.txt holding the command, stdout, stderr, and exit code.
5. When done, `git -C /Users/victor/victor/victor-studio worktree remove --force /private/tmp/lanes/f2r2-<n>`.

Never edit repo files, never push, never comment on the PR. Never install anything system-wide (no brew, no ~/.local/bin, no ~/.claude/skills writes).

## Report
First line: `PASS`, `ISSUES`, or `BLOCKED`. Then the SHA you tested, the exact commands, the capture paths, and the observed values against the pass rule. With ISSUES, list every defect you can prove, including small ones you would otherwise call a note.

Quote every URL in zsh (it globs `?`). Never run anything without TOOL_FACTORY_HOME set; never touch ~/.local/share/tool-factory.
