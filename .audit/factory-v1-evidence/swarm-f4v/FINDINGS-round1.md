# F4 round 1 findings (root triage of the swarm at e0a9016)

Gates and all ten live lanes passed (perf pending). The audits found rule gaps and guard gaps.

## Root decision on the rules' scope (read first)
The rules are static and lexical. They exist to stop honest drift by Victor or an agent, not to stop a determined adversary. So close the bypasses an ordinary author would write by accident, dismiss the adversarial ones, and state the limit in one place: a short paragraph at the top of factory/lib/rules.mjs, plus one line in `factory test --help` or the PR body. Every fix below gets a planted case in factory/test/rules.test.mjs that fails before and passes after.

## Fix: rule gaps an honest author hits
1. **Cross-atom imports** (rules.mjs ~4-75): catch `from atoms.captions.src import captions` and `import atoms.captions...` (lane 4); an import after `;` on one line (C1); an indented or conditional `import` (C2); skip `test/` and `prompts/` only at the atom's top level, not at any depth (C6); scan each atom's `bin/` entry scripts too, so a shell entry calling `../../captions/bin/captions` fails (C7).
2. **Tools calling outside `uses`** (~104-121): flag any string literal in a tool's run script that names an existing atom not in `uses`, so `SEE = "see"; atom(SEE, ...)` fails (T1).
3. **Undeclared binaries** (~58-136): catch `from subprocess import run`, `import subprocess as sp`, `run([*cmd])`, `run(args=[...])` (B1b, B1c, B1f, B1h); scan shell entries under `bin/` (B1g); treat a yt-dlp `js_runtimes` key as launching that runtime, so dropping `node>=22` from captions fails (lane 5).
4. **Caching rule ignores comments** (K3): strip comments before matching `Cache(`.
5. **A free atom must not reach the paid backend.** A non-model atom that lists a paid backend binary (claude) in `needs.bin`, or spawns it, fails `kind-decides-cost` (P1).
6. **Misleading extra error**: when an atom manifest is invalid, do not also report "tool youtube uses X, which is not an atom" (lane 12 item 6).

## Fix: kinds and guards
7. **Tool kinds** (service.schema.json, rules): a `skill` tool has SKILL.md and a manifest only (no entry, run, verbs, or uses required; `uses` optional and empty); a `pipeline` tool must have SKILL.md, its entry, verbs, and `uses`. F5 adds the first skill tool, so get this right (lane 12 item 4).
8. **The `act` confirmation guard**: ARCHITECTURE.md and CLAUDE.md require confirmation on every run of an `act` atom, enforced by a hook. Extend the PreToolUse hook so a Bash call to an act atom (or `factory run <act-atom>`) returns the hook's "ask" permission decision with a message naming the atom, and test it with a temp manifest re-kinded to act (lane 12 item 3). No act atom exists yet.
9. **Kinds table completeness**: add the "tests assert" column to the KINDS lookup in registry.mjs so the table lives in one place (lane 12 item 1).
10. **doctor checks models**: for each `needs.models` entry, report `warn` when the weights are not in the Hugging Face cache (download on first use), `ok` when present (lane 12 item 5).

## Fix: budget hook parity with the kit
11. Match quoted entry paths (`"atoms/digest/bin/digest" make`) (H1).
12. A corrupt run-log line: the kit fails closed (`internal`); make the hook fail closed too, blocking with a message that names the file and line (H2).
13. Parse the cap with the kit's grammar: reject hex like `0x10`; accept what Python `float()` accepts that a person would type (H3). Share one test table between the hook test and kit expectations where you can.
14. The block message says to set TOOL_FACTORY_BUDGET_USD, which does not work inline. Say to export it in the shell that runs Claude Code, or to raise it in the environment the hook sees (H4).

## Fix: tests
15. Extend factory/test/mcp.test.mjs so tools/list is checked against every manifest, not three (lane 0 note).
16. Negotiate `protocolVersion` to one the server supports instead of echoing the client's (lane 8 note).

## Dismissed, with reasons
- Adversarial bypasses: `importlib.import_module(...)` (C3, T2, P2), names held in lists or computed paths (C4, C5), `os.execvp`/`spawnlp` (B1d, B1i), a binary name held in a constant (B1e), `Store = Cache` or `getattr` aliasing (K1, K2). Out of scope per the decision above; name them in the limits paragraph.
- Observe "for a day" caching: the kit has no TTL cache, so "never" is the only branch in use. Revisit if a day cache appears.
- Model cache key coverage cannot be checked statically; the per-atom tests cover it.
- Tool-level run lines with costUsd null: both spend sums treat null as 0 (root checked kit model.py:42, factory runs.mjs:43).
- A pipeline tool passes the hook at the cap by design; the kit budget refuses the paid atom call.
