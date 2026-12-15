# F3 integration brief (root decisions)

Rebase `factory/f3-search-visual` onto F2 tip 06ea273ea34b381818ec64d2a43ff77733383dec (code a9934e3). The root names this exact base and lets you run the rebase because the conflicts are semantic. Resolve them as below, then push with `--force-with-lease=factory/f3-search-visual:f7398001a9178ed5953395e7008c95f525843701`.

## What F2 changed under you (keep all of it)
- `kit/py/src/factory_kit/cli.py`: `"x-flag": true` marks a required input passed as `--flag`; `AtomError.cost_usd`; costUsd and caller in the run record.
- `atoms/digest`: per-call ceiling `min(remaining, TOOL_FACTORY_CALL_BUDGET_USD default 0.25)` passed as `--max-budget-usd`; an unknown, negative, or non-finite cost is charged that cap; a cap that rounds to 0 at 6 decimals refuses with budget_exceeded before calling claude; budgets and ceilings must be finite and >= 0 or invalid_args; a cache hit returns without reading the budget; `transcript` is required with x-flag.
- `tools/youtube`: verbs `get` (digest) and `transcript` (transcript); bare `run <url>` means get, `--no-digest` means transcript; the boundary catches every exception as `internal`; skill form calls `run transcript`.

## Decisions for the merge
1. **One model adapter.** `factory_kit.model` owns the budget for both `see` and `digest` with F2's final rules above, including the per-call ceiling. Drop F3's "charge the whole remaining cap" rule; it locks out a day on one hung call. Port F2's stub tests for these rules to `kit/py/test/test_model.py` and keep digest's CLI-level stub tests passing.
2. **One JSON object per run, one contract per verb** (ARCHITECTURE rule 6 and rule 1). Replace JSON Lines output:
   - `get <video url>` returns one `digest` (with `visual` when `--visual`).
   - `transcript <video url>` returns one `transcript`.
   - New verb `search <words | playlist or channel url> [--limit n] [--visual]` returns a new contract `digest-list`: `{"items": [digest...], "failed": [{"url", "error": {"code","message"}}]}`. Exit 0 when at least one item succeeded, else 1 with the first error.
   - Bare input routing: a single video URL goes to `get`; a list URL or non-URL words go to `search`. The plan's lane 4 (`run "me at the zoo" --limit 2` printing two digests) then prints one digest-list with two items.
   - `--no-digest --visual` on `get`: return the transcript as before, and the image notes inside a `visual` field only if the transcript contract allows it; otherwise refuse `--no-digest --visual` with invalid_args. Pick the smaller change and log it.
   - Add `contracts/digest-list.schema.json` and declare each verb's output in the manifest.
3. Keep F3's routing rule for list URLs, `find-url parse`, `missing_bin`, and `no_results`.

## Then
Run every `atoms/*/test/test.sh`, `tools/youtube/test/test.sh`, kit pytest; add an offline test for the tool's routing (video URL vs list URL vs words) using a stub or recorded fixture. Self-check plan lanes 2, 4, 7, 10 at the new head. `/simplify`, no-comments. Append trail rows (phase f3) mapping your old SHAs with `/private/tmp/root-tools/remap-shas.sh /Users/victor/victor/victor-studio f7398001a9178ed5953395e7008c95f525843701 HEAD 06ea273ea34b381818ec64d2a43ff77733383dec`. Update the PR body. Push and stop.
