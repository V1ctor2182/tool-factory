# F3 round 1 findings (root triage of the swarm at 02c513f)

Gates and all ten live lanes passed (perf pending). Fix these, code fixes test-first.

## Fix

1. **A boolean cost slips through.** `kit/py/src/factory_kit/model.py:117` checks `isinstance(cost, (int, float))`; a reply with `total_cost_usd: true` logs `costUsd: true` for both see and digest and `spent_today` counts it as $1. Reject bool (treat as unknown, charge the cap). Test in kit/py/test/test_model.py. (Lane 11.)
2. **digest's image-notes path has no model-kind test.** `atoms/digest/test/test.sh` never passes `--image-notes`, so the `visual` field has no schema-plus-facts check. Add one real call on a small fixture transcript with fixture image notes and assert the schema and that `visual` carries a required fact from the notes. (Lane 12.)
3. **`contracts/digest-list.schema.json` cannot resolve its `$ref` without `--base-uri`.** Give every contract an absolute `$id` under one base (for example `https://victor-tool-factory.local/contracts/<name>.schema.json`) so a validator that loads all of contracts/ resolves refs, and make routing.sh and any other test load them that way (or keep `--base-uri` in one shared place). Keep a single copy of the digest schema. (Lane 11.)
4. **The skill form's visual path is paid.** ARCHITECTURE.md lines 58 and 247 say the skill form gathers transcript and image notes and the agent summarizes with no digest call; `tools/youtube/SKILL.md` sends agents to `get --visual`, which calls digest. Tell the agent to run `run transcript <url>` and, for visual, the `download --video`, `frames get`, and `see describe` atom CLIs itself (the skill form names the atoms to call), then summarize. No new verb. (Lane 11.)
5. **`kit/py/uv.lock` is committed.** It is a build artifact that lists only the package. Remove it. (Lane 11.)
6. **Document the soft cap.** claude's `--max-budget-usd` stops after a turn, so one call can overshoot its cap by one turn (lane 10 saw $0.0055 on a $0.0002 cap). Say so in atoms/see/SKILL.md and atoms/digest/SKILL.md next to the ceiling text, with the bound: the per-call ceiling limits how far a day overshoots. (Lane 10.)

## Dismissed, with reasons
- Top-level `contract` on a multi-verb tool. ARCHITECTURE's manifest table predates per-verb outputs; the root carries this to the docs follow-up with the other drift (frames path, youtube data folders, example manifest verbs).
- `needs.paid: []` on the tool. Matches the ARCHITECTURE example; atoms declare the paid backend.
- Empty `find-url/yt-dlp/` in the data home. That is yt-dlp's own cache dir, kept inside the data home on purpose; no results are cached.
- Run log carries no argv. Not required by the run-log shape.
