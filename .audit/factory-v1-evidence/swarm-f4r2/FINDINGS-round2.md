# F4 round 2 findings (root triage of the swarm at ff94272)

Gates and all ten live lanes passed; every round-1 fix has a red-then-green test; no in-scope round-1 bypass is open. The rules scope decision from /private/tmp/swarm-f4v/FINDINGS-round1.md still holds. Fix these, each with a planted test red before and green after. Captures: /private/tmp/swarm-f4r2/worker-11/ (newforms.py, newforms-raw.txt, hook-typed-cost.txt, spend-parity.txt) and worker-12/.

## Fix: false positives (a rule must not flag honest code)
1. Shell entries: `if/then/elif/else/fi`, `case/esac`, `for/while/until/do/done`, and other POSIX reserved words and builtins are not binaries (rules.mjs:19-20). (D1)
2. Quoted atom names: a quoted atom name used as a dict key, `.get("x")`, or `["x"]` subscript is data, not a call, in tools and atoms (rules.mjs:107). Keep the T1 case (`SEE = "see"` then used as a call target) failing. (D2)

## Fix: honest-author bypasses still open
3. Tuple commands `run(("ffprobe", ...))` and `cmd = ("ffprobe", ...)`; `run(shlex.split("ffprobe -v"))`; a shell env prefix `LC_ALL=C jq .`. (D3)

## Fix: hook parity and failure mode
4. The hook must fail closed on anything it cannot read: a non-number `costUsd` (`"2"`), a JSON line that is not an object, or any internal error. Block with exit 2 and a message naming the file and line, the same way a corrupt line blocks now. Wrap the whole hook so no path exits 1. (D4)
5. `factory mcp` must refuse an act atom: drop its tools from tools/list and refuse a tools/call to it with a clear error, until a confirmation handshake exists. CLAUDE.md requires confirmation on every run, and an MCP client never sees the Bash hook. Test it with a temp manifest re-kinded to act. (lane 12 defect 3)

## Fix: tool kinds
6. A skill tool holds only `manifest.json` and `SKILL.md` (plus `.md` reference files if you want); any other file, executable or not, fails tool-kind-shape (rules.mjs:172). (lane 12 defect 1)
7. A skill tool's `adapters` may only be `["skill"]` (contracts/service.schema.json:51-58). (lane 12 defect 2)

## Fix: hygiene and messages
8. `factory/test/guard.test.mjs` runs `uv run --project kit/py` in the checkout and leaves `kit/py/uv.lock` and `kit/py/.venv`. Run the kit parser from a temp copy of kit/py (or with an env outside the repo) so the tree stays clean; `git status --porcelain --ignored` must be empty after `node --test factory/test` and `factory test`. (lane 0, D5)
9. Do not follow directory symlinks in the file walk (rules.mjs:24-30), so a loop cannot crash the scan. (D6)
10. Derived schema errors: an invalid kind should report only the kind error, not "lacks uses" or "must not have model" lines that follow from it. (D7, lane 12 defect 4)

## Dismissed, with reasons
- Hook over-matching `echo digest make` or a commit message: it errs toward blocking and a person can rephrase; a shell parser is out of scope.
- Arabic-Indic digits in the cap: no one types them.
- Tool rows of KINDS absent from ARCHITECTURE.md, and observe "for a day": the root's docs follow-up.
- unlink leaving empty `.claude/skills` dirs in a project: harmless.
