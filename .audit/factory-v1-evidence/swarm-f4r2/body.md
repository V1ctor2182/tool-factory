## Why

Tools and atoms each carry a manifest, but nothing reads them yet. This PR adds the factory that does. It makes the rules in `ARCHITECTURE.md` into checks, puts tools on PATH and into skills, and serves them over MCP.

## What changed

- `factory list | status | doctor | test | run | link | unlink | mcp`, built from one registry of validated manifests. `doctor` also warns when model weights are not in the Hugging Face cache.
- `factory test` runs seven rules, then `factory/test` and every `test/test.sh`. The rules cover cross-atom imports, tool calls outside `uses`, undeclared binaries, the files each tool kind holds, and caching or cost that contradicts the kind. A skill tool holds only its manifest, `SKILL.md`, and Markdown, lists only the `skill` adapter, and has no contract.
- A repo `PreToolUse` hook, `factory/hooks/guard.mjs`, blocks a Bash call to a model atom once today's spend reaches the cap, and blocks when it cannot read the run log. It asks for confirmation before a Bash call to an `act` atom. `factory mcp` does not serve `act` atoms.

## Scope

- Covers the F4 box of `docs/plans/factory-v1.md` and the fixes from two review rounds.
- The rules read source text. They stop the drift an honest author writes by accident, not a deliberate bypass such as `importlib`, names built at run time, or `os.exec*`. The top of `factory/lib/rules.mjs` lists these limits.
- Leaves out `factory new`, the dashboard, a yt-dlp age report in `doctor`, and a confirmation handshake that would let MCP serve `act` atoms.

## Blast Radius

The factory only reads atoms and tools, and writes to the data home. A skill tool manifest must now leave out `contract`, so the F5 writing-style tool drops that field when it rebases. The hook runs on every Bash call in this repo, and it only blocks or asks when a command names a model or `act` atom with one of its verbs, or when the hook itself fails.

## Verification

- `node factory/bin/factory.mjs test` passes the rules, `factory/test`, and all 8 `test.sh` files, and the tree stays clean after. The 76 unit tests plant each rule violation and false positive with its literal result, feed the hook bad run-log lines, and drive the MCP server over stdio, including an `act` atom.
- The bypass harnesses from both review rounds were rerun at the head. Each case still caught in round 2 is still caught, and the round 2 new forms now behave as the triage expects. The trail in `docs/plans/factory-v1-trail.tsv` has the runs and captures.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
