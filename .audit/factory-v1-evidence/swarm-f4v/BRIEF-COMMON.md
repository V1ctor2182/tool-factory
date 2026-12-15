# F4 swarm verifier, common brief

You are one independent verifier lane for PR F4 of the victor-tool-factory repo (https://github.com/V1ctor2182/victor-tool-factory/pull/5). You did not write this code. Distrust the PR body and any owner claims. Prove what you report with captures you made.

- Repo checkout: /Users/victor/victor/victor-studio (do not edit it, do not switch its branch).
- Exact head SHA under test: e0a9016141ab49d34717a060b477501b1d2ba3af (branch factory/f4-factory-core). Its parent is F3 at 02c513f95574b9d22e42bf986339125ecc190685 (branch factory/f3-search-visual), which is trunk for this PR.
- Spec: /Users/victor/victor/victor-studio/docs/plans/factory-v1.md, section "Build the factory core (F4)". The youtube tool now has verbs get, transcript, and search; `youtube --no-digest` still works. Rules: ARCHITECTURE.md and CLAUDE.md in the head.

## Boot recipe
1. `git -C /Users/victor/victor/victor-studio worktree add --detach /private/tmp/lanes/f4-<n> e0a9016141ab49d34717a060b477501b1d2ba3af` (n = your lane number). Work only inside it.
2. `export TOOL_FACTORY_HOME=/private/tmp/lanes/f4-<n>/home` in every shell. Model weights in ~/.cache/huggingface/ are shared and read-only.
3. Run atoms and tools through their CLI only (`atoms/<name>/bin/<name> <verb> ... --json`, `tools/youtube/run ...`). Model calls cost real money on Victor's login: make only the paid calls your lane needs. Never write to ~/.claude/skills or ~/.claude.json. Read-only diagnostics: cat, jq, ls, git status, ffprobe, afinfo.
4. Save each capture to /private/tmp/swarm-f4v/worker-<n>/<slug>.txt holding the command, stdout, stderr, and exit code.
5. When done, `git -C /Users/victor/victor/victor-studio worktree remove --force /private/tmp/lanes/f4-<n>`.

Never edit repo files, never push, never comment on the PR. Never install anything system-wide (no brew, no ~/.local/bin, no ~/.claude/skills writes).

## Report
First line: `PASS`, `ISSUES`, or `BLOCKED`. Then the SHA you tested, the exact commands, the capture paths, and the observed values against the pass rule. With ISSUES, list every defect you can prove, including small ones you would otherwise call a note.

Quote every URL in zsh (it globs `?`). Never run anything without TOOL_FACTORY_HOME set; never touch ~/.local/share/tool-factory.

Never let `factory link` write to ~/.local/bin or ~/.claude/skills: always set FACTORY_BIN_DIR and FACTORY_SKILLS_DIR to dirs under your lane, and use `--into` a scratch project under /private/tmp.
