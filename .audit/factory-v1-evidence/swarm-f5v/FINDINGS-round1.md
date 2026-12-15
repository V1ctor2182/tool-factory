# F5 round 1 findings (root triage of the swarm at e4c03b0)

Gates, all ten live lanes, and the kinds audit passed. Fix these. Code fixes go test-first.

## Fix
1. **atom() trusts JSON over a nonzero exit.** In tools/meeting-notes/run:38-46, tools/podcast/run:39-47 and tools/youtube/run:42-50, a stub atom that prints valid JSON and exits 1 is taken as a success. Treat any nonzero exit without an error object as `internal` (name the atom and its exit code), and require the parsed result to be a JSON object. Fix all three copies the same way, and add a stub case to each tool's test.sh: prints JSON, exits 1, and the tool must exit 1 with `internal`. (Lane 11; capture /private/tmp/swarm-f5v/worker-11/f5-l11-exitcode-stub.txt.) tools/youtube is inside F5's tools/ boundary.
2. **Plain-mode `get` passes digest's raw exit code through** (meeting-notes run:70-71, podcast run:71-74, youtube's stream_digest). Rule 6 says exit 0 or 1, so map any failure to 1. (Lane 11.)
3. **tools/podcast/SKILL.md** says find-url "lists the matches", but plain find-url prints only URLs. Tell the agent to run find-url with `--json`, so it can see titles and pick an episode. (Lane 12.)
4. **tools/podcast/test/README.md** gives the episode as 104 s. The download is 136 s, because an ad is included. Fix the number. (Lane 3.)

## Root decisions and dismissals
- **Three copies of the tool runner.** They follow the rules as written, because tools may not import the kit or each other. Before a fourth pipeline tool, ARCHITECTURE needs a decision, so the root reports this to Victor. Not a gate for F5.
- **Podcast search defaults to YouTube** (`--site ytsearch`). Keep it, since it is the one search yt-dlp supports broadly. A podcast-specific default is a product choice, so the root reports it to Victor.
- **An unused `uses` entry is caught only by each tool's test.sh, not by a rule.** Accepted, because factory test runs those scripts.
- **The skill form's allowed-tools glob also allows `run get`.** That is an instruction, not a block, the same as youtube's.
