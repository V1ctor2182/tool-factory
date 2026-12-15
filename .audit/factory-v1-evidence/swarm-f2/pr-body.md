## Why

F1 built the transcript atoms, but Victor still had no command that turns a video into a summary. This PR adds the `digest` atom and the `youtube` tool. `tools/youtube/run <url>` now prints a summary, chapters, key points, and the transcript path.

## What changed

- `atoms/digest` sends the timed transcript to `claude -p --safe-mode --model sonnet` and returns the `digest` contract. It caches by transcript text, model, and prompt hash. It refuses with `budget_exceeded` once today's spend in `runs.jsonl` reaches $3, or `TOOL_FACTORY_BUDGET_USD`.
- `tools/youtube/run` calls `captions`. Only on `no_captions` does it call `download --audio` and `transcribe`. Its `get` verb then calls `digest` and returns a digest. Its `transcript` verb stops at the transcript. `run <url>` means `get`, and `run <url> --no-digest` means `transcript`. In `SKILL.md`, an agent runs `run transcript <url>` and writes the summary itself.
- Every run-log line now records `costUsd` and `caller`. A manifest input marked `"x-flag": true` stays a required `--flag`, so `digest make` lists `transcript` as required and still takes `--transcript`.

## Scope

- One video URL per call. Search, playlists, and `--visual` come in F3, and so does the move of the model adapter into the kit.
- Each call passes `--max-budget-usd` the lower of the rest of today's budget and a per-call ceiling, $0.25 by default or `TOOL_FACTORY_CALL_BUDGET_USD`. A failed call whose reply shows no cost, such as a timeout, is charged that cap, so today's total errs high by at most one ceiling and a crash no longer locks out the day. A budget or ceiling of `nan`, `inf`, or below 0 fails with `invalid_args`.

## Blast Radius

The kit change adds two fields to each run-log line and the `x-flag` marker. F1's atoms parse and print the same, and their tests pass. Every paid digest call goes through the budget check.

## Verification

- All five `test/test.sh` scripts and `kit/py/test` pass. The digest test makes one paid sonnet call of about $0.006. A stub `claude` on PATH covers the budget and failed-call cases, and the youtube `get` verb.
- A cold run on `jNQXAC9IVRw` takes 5.3 to 6.1 s and costs $0.0054 to $0.0057. A cached run takes 0.39 to 0.47 s. The no-captions video `7VE8U3Z_av8` goes through whisper in 25 to 39 s.
- The skill form, run through `claude -p` by `tools/youtube/test/skill-form.sh`, calls `captions` and never `digest`, and its reply summarizes the video. It saves no session and logs to a temp data home.

`docs/plans/media/f2-review.mp4` shows a cold run on the no-captions video. `docs/plans/media/f2-review-render.py` drew it from a real run recorded in a pty, with no screen capture.

![lane 2 terminal](https://github.com/V1ctor2182/victor-tool-factory/blob/factory/f2-youtube-tool/docs/plans/media/f2-review-terminal.png?raw=true)

🤖 Generated with [Claude Code](https://claude.com/claude-code)


