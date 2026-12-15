## Why

Tools and atoms each carry a manifest, but nothing reads them yet. This PR adds the factory that does. It makes the rules in `ARCHITECTURE.md` into checks, puts tools on PATH and into skills, and serves them over MCP.

## What changed

- `factory list | status | doctor | test | run | link | unlink | mcp`, built from one registry of validated manifests. `doctor` also warns when model weights are not in the Hugging Face cache.
- `factory test` runs seven rules, then `factory/test` and every `test/test.sh`. The rules cover cross-atom imports, tool calls outside `uses`, undeclared binaries, the files each tool kind holds, and caching or cost that contradicts the kind.
- A repo `PreToolUse` hook, `factory/hooks/guard.mjs`, blocks a Bash call to a model atom once today's spend reaches the cap. It asks for confirmation before a Bash call to an `act` atom.

## Scope

- Covers the F4 box of `docs/plans/factory-v1.md` and the fixes from the first review round.
- The rules read source text. They stop the drift an honest author writes by accident, not a deliberate bypass such as `importlib`, names built at run time, or `os.exec*`. The top of `factory/lib/rules.mjs` lists these limits.
- Leaves out `factory new`, the dashboard, a yt-dlp age report in `doctor`, and a guard for `act` atoms called over MCP.

## Blast Radius

The factory only reads atoms and tools, and writes to the data home. Manifests did not change, so atoms and the tool behave as before. The hook runs on every Bash call in this repo, and it only blocks or asks when a command names a model or `act` atom with one of its verbs.

## Verification

- `node factory/bin/factory.mjs test` passes the rules, `factory/test`, and all 8 `test.sh` files. The 46 unit tests plant each rule violation with its literal message, compare the hook's budget parser with the kit's, and drive the MCP server over stdio.
- Live lanes 3, 4, 5, 8, and 10 pass again at the head. Lanes 1 to 10 passed in the first round, including an MCP `tools/call` for `youtube`.
- `factory list` takes 28 ms, and MCP adds a median of 1 ms over the direct CLI. The trail in `docs/plans/factory-v1-trail.tsv` has the runs and captures.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
