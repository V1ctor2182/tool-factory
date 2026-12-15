# F2 round 2 findings (root triage of the swarm at e2e8891)

Gates, all ten live lanes, and perf passed. Fix these, each code fix test-first, then regenerate the review media last.

## Fix

1. **Negative model cost is accepted.** `atoms/digest/src/digest.py:96` takes any finite `total_cost_usd`; a stub reply of -5 logged -5 and loosened the day's budget, and broke `minimum: 0` in contracts/digest.schema.json. Treat a negative cost as unknown and charge the call's cap. Stub test. (Lane 12; capture /private/tmp/swarm-f2r2/worker-12/f2-l12-digest-probes.txt section F.)
2. **A zero cap still calls claude.** `TOOL_FACTORY_CALL_BUDGET_USD=0`, or a remaining budget that rounds below the printed precision, calls claude with `--max-budget-usd 0.000000` (digest.py:72, :113). Refuse with `budget_exceeded` before any call when the cap is below what claude accepts. Stub test. (Lane 11; /private/tmp/swarm-f2r2/worker-11/f2-l11-zero-ceiling.txt.)
3. **The tool can break the CLI contract.** `tools/youtube/run:120` catches only `AtomFailed`; an OSError from `save()` or any other exception gives empty stdout and a traceback under `--json`. Catch the rest at the tool's boundary and print `{"error":{"code":"internal","message":...}}`, exit 1. Test with a data home where `youtube` is a file. (Lane 11; /private/tmp/swarm-f2r2/worker-11/f2-l11-tool-uncaught.txt.)
4. **Trail evidence SHAs are stale** because the root rebased the branch twice. Append rows mapping every cited F2 SHA to its commit at your final head. Use the root's lever: `/private/tmp/root-tools/remap-shas.sh /Users/victor/victor/victor-studio <old-tip> HEAD 3fab5b9d940a1edb361a6e9ba2a5489a6c1d9baa` for old tips `f758d9fbebf8636c1793ddca7d5c0c5e7be7184e` and `44a16f04265803b51d40c40e7ed007569a1cea9f`. Add one row saying SHAs in this trail are pre-squash and that a later rebase or squash merge needs the same remap. Do not edit old rows. (Lane 11 item 1.)

## Then, last: regenerate the review-gate media at your final code head

Per the plan's F2 review gate, in `docs/plans/media/`:
- `f2-review-captions-path.txt`, `f2-review-whisper-path.txt`, `f2-review-skill-form.txt`: real runs of plan lanes 2, 3, and 8 at your final code head, each starting with the head SHA, the exact command, then stdout, stderr, exit code, the digest schema validation step (lanes 2, 3), and the run-log lines.
- `f2-review-terminal.png`: lane 2's terminal output.
- `f2-review.mp4`: 30 to 60 seconds of `youtube` running on one video at that head, showing the SHA and the exit code. Screen recording needs a permission Victor has not granted, so keep the pty-recording render, commit the raw recording next to it (small), and say in the PR body how the video was made.
Keep every TOOL_FACTORY_HOME under /private/tmp and the skill-form run isolated.

## Dismissed, with reasons

- Ceiling `inf` untested: the root probed it; it returns invalid_args without calling claude.
- `run transcript <url> --no-digest` rejected: SKILL.md promises `--no-digest` only without a verb.
- ARCHITECTURE.md drift (top-level `contract`, `uses` list, x-flag undocumented, budget location, `budget.json`, the transcripts folder, `needs.paid` on the tool): outside F2's boundary; the root carries it as one docs follow-up.
- `run` repeats the data-home lookup: tools may not import the kit.
- Test tools (`check-jsonschema`, `jq`) undeclared: `needs` declares runtime dependencies.
