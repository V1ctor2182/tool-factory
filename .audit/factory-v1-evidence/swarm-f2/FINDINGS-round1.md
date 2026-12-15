# F2 round 1 findings (root triage of the swarm at 410566f)

All ten live lanes, gates, and perf passed. Audit lanes 11 and 12 found the items below. Fix each with a test that fails before and passes after where it can.

## Fix

1. **One contract per verb.** `tools/youtube/manifest.json:24` says `get` returns `digest`, but `--no-digest` prints a transcript. An MCP schema built from the manifest would lie. Split it into two verbs with honest outputs, for example `get` returning `digest` and `transcript` returning `transcript` (the skill form then calls `run transcript <input>`), and keep `--no-digest` only if it maps cleanly to the second verb. Update SKILL.md, tests, and the manifest together. (Lane 11 item 1.)
2. **The manifest must mark `transcript` required on `digest make`.** The kit turns required inputs into positionals, so the manifest dropped `required`. Fix it at the root in `kit/py/src/factory_kit/cli.py`: let a verb declare required flags (for example a per-property `"x-flag": true` or a verb-level list of flag inputs) so `required` stays the truth and the CLI still takes `--transcript`. The root extends F2's boundary to cover this kit change. Keep F1's atoms behaving the same (their tests must stay green). (Lane 11 item 2, lane 12 item 8.)
3. **Spend the budget cannot see.** On a timeout (`digest.py:83-84`) or non-JSON stdout (`digest.py:87-88`) the run logs cost 0, though claude may have spent money. Parse a cost when the output has one; when it cannot be known, log the `--max-budget-usd` value that call was allowed as its cost, so the daily total errs toward safe. Test with a stub `claude` on PATH. (Lane 11 item 5.)
4. **Budget value parsing.** `TOOL_FACTORY_BUDGET_USD=nan` and `inf` pass the check (`nan >= budget` is False) and reach claude. Reject non-finite and negative values with `invalid_args`. Make SKILL.md's error table say that a cache hit returns without reading the budget. Test with a stub `claude`. (Lane 7, lane 12 item 6.)
5. **The skill-form test leaks state.** `tools/youtube/test/skill-form.sh:11` runs `claude -p` without `--no-session-persistence` (three `~/.claude/projects/-private-tmp-youtube-skill-*` folders now exist) and does not set TOOL_FACTORY_HOME, so it logs to `~/.local/share/tool-factory/runs.jsonl`. Add `--no-session-persistence` and a temp data home. Do not delete the existing folders; the root reports them to Victor. (Lane 11 item 7.)
6. **Evidence pointers.** Trail rows cite commits that are not ancestors of the head (9bc0cb2, f1aecff, 0fd10a5, 02fc7bc) because the root rebased the branch. Append superseding rows that map each old SHA to its rebased commit (match by patch-id with `git patch-id`). Do not edit old rows. (Lane 12 item 1.)

## Deferred to the final head (do not do in this round)

- Regenerate the review-gate media (the three captures, the PNG, the video) at the final F2 head after the root rebases onto F1's final tip. The current media were recorded on an older F1 base. Next time also commit the raw pty recording, include the exit code and head SHA in the captures and the video, and include the digest schema validation step. The root dispatches this once the base is final.

## Dismissed, with reasons

- Budget inline in `digest`, not the kit, and no PreToolUse hook. The plan's F2 build box puts it inline; F3 moves it to `factory_kit.model`, and F4 adds the hook.
- ARCHITECTURE.md and CLAUDE.md drift (`noDigest`, shorter `uses`, budget location). Outside F2's boundary. The root carries it as a docs follow-up.
- `f2-review-render.py` under `docs/plans/media/`. It is the lever that makes the review media, and the root allowed `docs/plans/media/` for the gate.
- Start times floored to whole seconds in the cache key. The model only sees whole seconds, so equal keys give equal prompts.
- Skill form calls `run` rather than each atom. It keeps the fallback in one place, and it is the same tool.
- Budget race between parallel runs. One person on one Mac; the per-call `--max-budget-usd` cap bounds the overshoot.
