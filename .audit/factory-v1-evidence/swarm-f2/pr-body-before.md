## Why

F1 built the transcript atoms, but Victor still had no command that turns a video into a summary. This PR adds the `digest` atom and the `youtube` tool. `tools/youtube/run <url>` now prints a summary, chapters, key points, and the transcript path.

## What changed

- `atoms/digest` sends the timed transcript to `claude -p --safe-mode --model sonnet` and returns the `digest` contract. It caches by transcript text, model, and prompt hash. It refuses with `budget_exceeded` once today's spend in `runs.jsonl` reaches $3, or `TOOL_FACTORY_BUDGET_USD`.
- `tools/youtube/run` calls `captions`. Only on `no_captions` does it call `download --audio` and `transcribe`. Then it calls `digest`. `--no-digest` stops at the transcript. In `SKILL.md`, an agent runs the script with `--no-digest` and writes the summary itself.
- Every run-log line now records `costUsd` and `caller`.

## Scope

- One video URL per call. Search, playlists, and `--visual` come in F3, and so does the move of the model adapter into the kit.
- `digest make` takes `--transcript <path>` as the plan names it, so the manifest does not list `transcript` as required. The kit turns required inputs into positionals.

## Blast Radius

The kit change adds two fields to each run-log line. No atom's stdout changes, and F1's captions output is identical at both heads. Every paid digest call goes through the budget check.

## Verification

- All five `test/test.sh` scripts and `kit/py/test` pass. The digest test makes one paid sonnet call of about $0.006.
- A cold run on `jNQXAC9IVRw` takes 5.3 to 6.1 s and costs $0.0054 to $0.0057. A cached run takes 0.39 to 0.47 s. The no-captions video `7VE8U3Z_av8` goes through whisper in 25 to 39 s.
- The skill form, run through `claude -p` by `tools/youtube/test/skill-form.sh`, calls `captions` and never `digest`, and its reply summarizes the video.

`docs/plans/media/f2-review.mp4` shows a cold run on the no-captions video. `docs/plans/media/f2-review-render.py` drew it from a real run recorded in a pty, with no screen capture.

![lane 2 terminal](https://github.com/V1ctor2182/victor-tool-factory/blob/factory/f2-youtube-tool/docs/plans/media/f2-review-terminal.png?raw=true)

🤖 Generated with [Claude Code](https://claude.com/claude-code)

