## Why

`youtube` took one video URL and read only what was said. Now it also takes search words or a YouTube playlist or channel URL. With `--visual` the digest also says what appears on screen. `see` is the second model atom, so the model call and the daily budget move from `digest` into the kit.

## What changed

- `factory_kit.model` is the one model adapter for `digest` and `see`. It sends `claude -p` stream-json content blocks, so a call can carry images. It keeps F2's budget rules, including the $0.25 per-call ceiling.
- New atoms `find-url` (observe, never cached), `frames` (ffmpeg scene detection), and `see` (haiku, cached per image), with `url-list`, `frame-set`, and `image-notes` contracts.
- `tools/youtube` has three verbs, each with one contract. `get` returns a digest, with a `visual` field under `--visual`. `transcript` returns a transcript. The new `search` returns one `digest-list` of digests and failed videos. A bare `run` picks the verb from its input.

## Scope

- Covers the F3 section of `docs/plans/factory-v1.md`.
- The skill form names the `download`, `frames`, and `see` CLIs for visual notes, so an agent never calls `digest`.
- `--no-digest --visual` is refused with `invalid_args`, because the transcript contract has no `visual` field.
- Search words with `--no-digest` no longer print transcripts. A list of transcripts would need its own contract.

## Tradeoffs

- The tool, not `find-url`, decides that a URL is a YouTube list. Asking `find-url` about every URL adds a network call to every plain video run.
- `search` exits 0 when at least one video has a digest, and lists the rest in `failed`, so one private video does not hide the others.

## Blast Radius

Every `digest` cache entry misses once, because the prompt changed. Every contract now has an absolute `$id`, so `digest-list` resolves its `$ref` to `digest.schema.json` in any validator that loads the contracts folder. `contracts/check` is that validator for the tests.

## Verification

- Every atom `test/test.sh`, the tool test, and kit pytest pass at the head. The new offline `routing.sh` checks video, list, and word routing against stub atoms and a recorded search.
- Live lanes 2, 4, 7, and 10 pass at the head. Lane 4 prints one `digest-list` with two digests.
- Perf from the previous head, before the rebase: non-visual 5.14 s against 6.72 s at the F2 tip, and `--visual` 10.4 to 11.8 s at about $0.0088.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

