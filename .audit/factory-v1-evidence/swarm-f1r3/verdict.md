## Root verdict: clean at f258ede

STACK-READY. This PR is the base of the factory-v1 stack.

- **Round 1 at bf860b6.** Gates, ten live lanes, and the perf lane passed. The two audit lanes found 12 issues: the kit imported yt-dlp, the yt-dlp cache sat outside the data home, model weights were undeclared, `srt --json` had no subtitles, some tests were not literal, and parts of the decision file did not reproduce.
- **Round 2 at dc40416.** All 12 were fixed. A fresh full swarm passed every live lane and the perf lane. It found `--language auto` corrupting the cache and wrong-shape json3 returning `internal`.
- **Round 3 at f258ede.** One verifier passed the gates, both fixes live, and a regression set.
- **Perf.** A ten-minute file transcribes in 30.6 s cold (budget 300 s) and 0.05 s cached (budget 1 s).
- **Backend.** whisper.cpp replaces the plan's faster-whisper. It runs about 2x faster on this Mac with equal word match. See `docs/decisions/0001-whisper-backend.md`.

Known follow-up outside this PR: `ARCHITECTURE.md` still names faster-whisper and documents `needs` as bin, secrets, and paid. F4 formalizes the manifest shape.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
