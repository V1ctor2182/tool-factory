# F1 round 2 findings (root triage of the swarm at dc40416)

All round 1 fixes verified. Every live lane passed. These are minor fixes. Each code fix gets a test that fails before and passes after.

## Fix

1. **`transcribe --language auto` returns `"language":"auto"` and poisons the auto cache entry.** `transcribe.py:66` (`language or detected`) and `:78` (`language or 'auto'`). Treat `auto` the same as no flag (normalize at the boundary), so the output always carries the detected language and the cache key stays consistent. Add a test: `--language auto` then a plain run gives the detected language both times. Capture: /private/tmp/swarm-f1r2/worker-12/probe-language-auto.txt. (Lane 12.)
2. **`captions parse` on valid JSON of the wrong shape returns `internal`** (`[]` gives AttributeError, an event without `tStartMs` gives KeyError; `captions.py:59-62`). Return `invalid_source` with a clear message, as SKILL.md promises. Add a test for `[]`. Capture: /private/tmp/swarm-f1r2/worker-12/probe-captions-parse.txt. (Lane 12.)
3. **Non-default model weights undeclared.** `needs.models` lists only the default; `--model <other>` downloads other weights (`transcribe.py:35`). Declare the pattern or list every model the verb's input schema allows, so the manifest is the truth. (Lane 11, N2.)
4. **Decision file nits** in `docs/decisions/0001-whisper-backend.md`:
   - Line 25's figures (26836868 bytes, 86 segments, 94.0 %) have no saved capture. Point at a reproducible command or drop them.
   - Line 45 says the limiter figures come from `/usr/bin/time -l`; only one run used `-l`. Name the real timer per figure.
   - Line 23 "first 1656 words" is 1655.
   - Line 71 "repeats round 2" is loose: say the committed bench runs faster-whisper directly, and that its 73.4 s falls outside round 2's 65.2 to 66.8 s range (load differed).
   - Line 53 "two cold runs gave the same transcript" has no reproducing script. Point at one or drop it. (Lane 11 N4, lane 12 items 3 to 6.)

## Dismissed, with reasons

- ARCHITECTURE.md drift (`needs` shape, `runs` missing from the kit table). Outside F1's file boundary. The root carries it to F4, which formalizes the manifest schema.
- Test-only tools (jq, say, python3, check-jsonschema) not in `needs`. `needs` declares atom runtime dependencies.
- Transcribe cache key omits decode settings and the whisper.cpp version. The version is pinned below 2 and the settings are fixed in code; revisit if either becomes an input.
- yt-dlp retry noise on stderr. Rule 6 sends logs to stderr.
