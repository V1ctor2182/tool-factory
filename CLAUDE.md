# tool-factory

Read `ARCHITECTURE.md` before touching `factory/`, `kit/`, `contracts/`, or any `manifest.json`: it is the design, and the rules below are its load-bearing parts.

## Rules

- A microservice lives in `microservices/<name>/` and does one job Victor recognizes. An atom lives in `atoms/<name>/` and owns one noun. Each returns one contract.
- Microservices call only the atom CLIs listed in their `uses`, never another microservice or an atom's code, and atoms import only `kit/`, so each part can change without breaking another.
- An atom's `kind` (`transform`, `model`, `observe` or `act`) decides its caching, tests, cost and guards, per the kinds table in `ARCHITECTURE.md`.
- `kit/` holds plumbing and the one shared model adapter, and no domain logic, because every atom imports it.
- Runtime data lives under `$TOOL_FACTORY_HOME` (default `~/.local/share/tool-factory/`), not in the repo.
- Declare every binary, secret and paid backend in `manifest.json`, so `factory doctor` can check them.
- Derive MCP tools, dashboard rows and skill docs from `manifest.json` instead of hand-writing a verb's schema, because a second copy drifts.
- Code moves into `factory/` or `kit/` only when a second atom needs it, so shared code is never speculative.
- `act` atoms need confirmation on every run (`factory/hooks/guard.mjs` enforces it), and model spend goes through the kit's budget, because both cost real money or change real things.

## Conventions

- `factory/` is Node 24 with zero dependencies, run directly with type stripping.
- A Python atom runs through `uv run` with inline script dependencies until it passes about 300 lines.
- Tests call the CLI the way a consumer does. `transform` atoms assert a literal expected output. `model` atoms assert the schema plus required facts.
- Commit messages and PR descriptions follow `writing-style`. Run `/simplify` over the diff before a commit.

## Commands

```
node factory/bin/factory.mjs list
node factory/bin/factory.mjs doctor
node factory/bin/factory.mjs test
node factory/bin/factory.mjs status
```
