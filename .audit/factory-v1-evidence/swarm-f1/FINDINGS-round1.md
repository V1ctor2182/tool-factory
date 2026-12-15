# F1 round 1 findings (root triage of the swarm at bf860b6)

Fix every item under "Fix". Items under "Dismissed" need no change. Each fix gets a test or check that fails before and passes after where it can.

## Fix

1. **Kit must not import yt-dlp.** `kit/py/src/factory_kit/ytdlp.py` imports `yt_dlp`, and `kit/py/pyproject.toml` adds a `yt-dlp` extra. ARCHITECTURE.md "Who may use what" allows the kit only the standard library and the model backend, and CLAUDE.md says the kit holds plumbing and the one shared model adapter. Move the yt-dlp code out of the kit. Keep in the kit only stdlib plumbing that is genuinely shared (for example the http(s) URL check, if two atoms use it). Each of `captions` and `download` owns its own yt-dlp setup, error mapping, and cache-key code in its `src/`. Duplication between the two atoms is the accepted cost of rule 2. (Lane 11.)
2. **yt-dlp cache dir leaks out of the data home.** yt-dlp writes `~/.cache/yt-dlp` by default. Set yt-dlp's `cachedir` under the atom's data-home folder (or disable it) in both atoms. (Lane 11, rule 3.)
3. **node version.** yt-dlp's node runtime needs node 22 or newer. Node 20 is also installed on this Mac. Document the minimum in both atoms' SKILL.md and in the manifest `needs` (for example `"bin": ["node>=22"]` or keep `node` and add a note field; pick one shape and use it in both, F4's schema will formalize it). (Lane 11.)
4. **Model weights are an undeclared dependency.** `transcribe` downloads about 574 MB from huggingface.co on first use. Declare it in `atoms/transcribe/manifest.json` `needs` (for example `"models": ["huggingface.co/ggerganov/whisper.cpp ggml-large-v3-turbo-q5_0.bin"]`). Also check the input file before fetching weights, so `transcribe file README.md` or a missing file fails without touching the network (`transcribe.py:46-47`). (Lane 11, rule 5.)
5. **numpy is imported but undeclared** in transcribe's inline script dependencies (`transcribe.py:3`, `:16`). Declare it. (Lane 11.)
6. **Undocumented error code.** `transcribe` can return `network_error`, but `atoms/transcribe/SKILL.md` does not list it. List every code each atom can return in its SKILL.md. (Lane 11.)
7. **`transcribe srt --json` cannot deliver subtitles.** With `--json` it returns the plain transcript, so a consumer through MCP (F4 spawns the CLI with `--json`) never gets SRT. Make `srt --json` return the transcript plus an `srt` string field (add it to the transcript schema as optional, or give the verb its own small contract), and test it against `expected/hello.srt`. Plain `srt` without `--json` keeps printing SubRip. (Lane 7.)
8. **download test is not literal.** `atoms/download/test/test.sh` checks schema, cacheHit, path, and bytes, but never the media record. Assert the literal expected record (extractor, id, kind, title, durationSec) from the served clip. (Lane 12, kinds table: transform tests assert a literal output.)
9. **download cache hit trusts any file at the path.** `download.py:38` checks only `is_file`. Store the size (or hash) in the cache entry and treat a mismatch as a miss. (Lane 12.)
10. **`captions parse` is not cached** although the atom is a transform. Cache it by file hash, or drop the verb's transform claim by making it test-only and saying so in the manifest description. Prefer caching by content hash. (Lane 12.)
11. **transcribe language keys untested.** Add a unit assertion that `auto` and `--language en` create separate cache entries. (Lane 12.)
12. **Decision file reproducibility.** In `docs/decisions/0001-whisper-backend.md`: commit the word-match scoring script next to it (for example `docs/decisions/0001-whisper-backend/score.py` plus the bench script) and name its settings (punctuation to spaces, `SequenceMatcher(autojunk=False)`); fix "4.8 in 30.4" to the raw 30.5; either add raw captures for the faster-whisper 264.8 s user CPU figure, the thread probe (14.7/16.1/21.3 s), and "three cold srt runs gave the same bytes", or drop those claims; say that the `say` fixture is not byte-stable across runs so numbers vary slightly; and do not rely on commit `481fa3d` for reproduction, since a squash merge orphans it (the bench script must be able to run faster-whisper itself). (Lane 12.)

## Dismissed, with reasons

- `hash.py` has one user at this head. The plan's F1 file list names it explicitly and `digest` in F2 caches by transcript hash, so it gets its second user next PR.
- pywhispercpp private API (`_ctx`). Pinned `<2` and covered by the unit test. Note it in the decision file risks section if not already there.
- Owner self-run capture gaps (lane 12 items 9 to 14). The swarm reran every lane with its own captures, so the self-run is not evidence the verdict relies on.
- Lane 3's "video unavailable" came from the verifier's bare yt-dlp CLI. The atom downloads `7VE8U3Z_av8` fine (root probe, 132 s audio).
