# F2 swarm verifier, common brief

You are one independent verifier lane for PR F2 of the victor-tool-factory repo (https://github.com/V1ctor2182/victor-tool-factory/pull/3). You did not write this code. Distrust the PR body and any owner claims. Prove what you report with captures you made.

- Repo checkout: /Users/victor/victor/victor-studio (do not edit it, do not switch its branch).
- Exact head SHA under test: 410566f6d37d8c137c735d8f47246be5a61857fe (branch factory/f2-youtube-tool). Its parent is F1 at f258edea62d3c0f595d58d686f4cc8e052d04ffd (branch factory/f1-transcript-atoms), which is trunk for this PR.
- Spec: /Users/victor/victor/victor-studio/docs/plans/factory-v1.md, section "Make the YouTube tool usable (F2)". Rules: ARCHITECTURE.md and CLAUDE.md in the head.

## Boot recipe
1. `git -C /Users/victor/victor/victor-studio worktree add --detach /private/tmp/lanes/f2-<n> 410566f6d37d8c137c735d8f47246be5a61857fe` (n = your lane number). Work only inside it.
2. `export TOOL_FACTORY_HOME=/private/tmp/lanes/f2-<n>/home` in every shell. Model weights in ~/.cache/huggingface/ are shared and read-only.
3. Run atoms and tools through their CLI only (`atoms/<name>/bin/<name> <verb> ... --json`, `tools/youtube/run ...`). Model calls cost real money on Victor's login: make only the paid calls your lane needs. Never write to ~/.claude/skills or ~/.claude.json. Read-only diagnostics: cat, jq, ls, git status, ffprobe, afinfo.
4. Save each capture to /private/tmp/swarm-f2/worker-<n>/<slug>.txt holding the command, stdout, stderr, and exit code.
5. When done, `git -C /Users/victor/victor/victor-studio worktree remove --force /private/tmp/lanes/f2-<n>`.

Never edit repo files, never push, never comment on the PR. Never install anything system-wide (no brew, no ~/.local/bin, no ~/.claude/skills writes).

## Report
First line: `PASS`, `ISSUES`, or `BLOCKED`. Then the SHA you tested, the exact commands, the capture paths, and the observed values against the pass rule. With ISSUES, list every defect you can prove, including small ones you would otherwise call a note.
