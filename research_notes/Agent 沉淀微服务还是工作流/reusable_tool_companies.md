# Companies and projects that package agent capability as small, reusable tools

Read date for all live pages, GitHub star counts, and the registry API call: 2026-11-06, unless a line says otherwise. Older claims carry their own date. "Search summary" means the figure came from a search result digest and I did not open the page itself. Treat those as lower confidence.

## Closest analogues, and how tool-factory differs

### Takeaway
No project I found matches the full shape: typed atoms with one contract, composed two levels deep, classified by a `kind` that sets caching, tests, cost, and guards. The nearest neighbours each share one piece. CLI Printing Press shares the agent-facing output set (CLI, MCP, skill). Speakeasy shares multi-surface generation. Hermes Agent shares accumulation. Composio and Arcade share the "catalog of agent tools" market.

### Cited Findings
Baseline, tool-factory itself:
- An atom "owns one noun"; if it returns two shapes it is two atoms. A microservice owns one recognizable job, and microservices never call each other, so the graph stays two levels deep. — `/Users/victor/victor/victor-studio-docs/ARCHITECTURE.md`
- An atom's `kind` (`transform`, `model`, `observe`, `act`) decides caching, test assertion, cost, and guard. — same file
- It serves "One person on one Mac", with no manifest versions and no publishing. — same file
- Scale per the README: six microservices and eighteen atoms. — `/Users/victor/victor/victor-studio-docs/README.md`
- **Correction to the brief.** The manifest does not generate all surfaces. In the working repo, `factory/lib/mcp.mjs` builds MCP from manifests, and the README says the dashboard rows and per-verb docs come from them too. But `atoms/digest/bin/digest` and `atoms/digest/SKILL.md` are committed files, and `factory/lib/rules.mjs` only checks that a microservice's `SKILL.md` exists. The CLI is declared by the manifest and checked, not generated. CLAUDE.md's "skill docs derive from it" overstates what the code shows. — local check of `/Users/victor/victor/victor-studio/factory/lib/`

Analogues, closest first:

| Project | Unit | Source of truth | Surfaces | Accumulates by itself? | Main difference from tool-factory |
|---|---|---|---|---|---|
| [CLI Printing Press](https://github.com/mvanhorn/cli-printing-press) (4.9k stars per page) | One CLI per external API | An API spec | Go CLI, MCP binary sharing its client and auth, Claude Code skill, `AGENTS.md`, `.printing-press.json` provenance manifest | No | Wraps other people's APIs. No atoms, composition, or kinds. |
| [Speakeasy](https://www.speakeasy.com/docs/sdks/core-concepts) | SDK or tool per API | OpenAPI | SDKs in 8 languages, MCP, API reference docs, Terraform, CLI (beta) | No | Commercial and API-first. The spec describes a remote API, not local code. |
| [Google Workspace CLI](https://github.com/googleworkspace/cli) (32.1k stars per page) | Commands per Google API | Google's Discovery documents at runtime | CLI, plus shipped `SKILL.md` files. The page does not mention MCP. | No | Single vendor. The page says it is "not an officially supported Google product". |
| [MCP Toolbox for Databases](https://github.com/googleapis/mcp-toolbox) | Tool in a toolset | `tools.yaml` | MCP server | No | Database only and config-driven. One surface. |
| [Hermes Agent](https://github.com/NousResearch/hermes-agent) (261,171 stars, [GitHub API](https://api.github.com/repos/NousResearch/hermes-agent)) | `SKILL.md` procedure | None. Skills are written by the agent. | Agent runtime | Yes | Accumulates procedure as markdown, with no typed contract or required test. |
| [gstack `/skillify`](https://github.com/garrytan/gstack) (140.4k stars per page) | Browser skill | The recorded flow | Skill | On request | Browser flows only. |
| [Composio](https://composio.dev/) | Toolkit | Vendor catalog | Hosted tools, MCP | No current claim | Hosted, multi-tenant SaaS connectors with OAuth. |
| [Arcade](https://www.arcade.dev/) | Tool | Vendor catalog plus custom MCP | MCP runtime | No | Sells authorization and governance at runtime. |

### Inferences
- Inferred: the sharpest difference is **what the source of truth describes**. Stainless, Speakeasy, Printing Press, and `gws` start from a description of a remote API, so a tool is roughly a wrapper over an endpoint. tool-factory's manifest describes capability built locally (`transcribe`, `frames`, `digest`), including its binaries and paid backends. Most of its atoms have no API to generate from.
- Inferred: commercial platforms solve multi-tenant problems, such as OAuth, per-user authorization, and credentials. tool-factory removes those by serving one user, and spends its design on determinism, cost logging, and caching. They overlap little today.
- Inferred: the `kind` field is the most distinctive idea. I found no analogue that ties caching, test style, and guards to one declared field. MCP's nearest concept is [tool annotations](https://blog.modelcontextprotocol.io/), which are per-tool hints with a narrower purpose. I read only the post's title in the blog index, not the post.
- Inferred: tool-factory does not accumulate by itself either. New tools start by copying the closest folder (`ARCHITECTURE.md`). Its claim is reuse by hand, not automatic growth.

### Gaps
- A search can't prove absence. A private or small project could match this shape.
- I did not read CLI Printing Press beyond its README, so its manifest's role may be larger than described.

## Who sells or builds reusable agent tools, and at what level?

### Takeaway
The market has four levels: connector and tool platforms, registries, skills, and raw capability APIs or sandboxes. Two consolidations landed in 2026: Arcade bought Smithery, and Anthropic bought Stainless. Workday's Pipedream purchase, announced in 2025, also appears closed.

### Cited Findings
**Tool and connector platforms**
- Composio sells "1500+ toolkits", OAuth, triggers, sessions, and custom tools. Hobby is $0 with 100,000 tool calls a month. Pro is $29 a month with overage at $0.0003 per call. — [Composio pricing](https://composio.dev/pricing)
- Composio's count conflicts across dates: 3,000+ apps and 200+ companies in July 2025 — [SiliconANGLE](https://siliconangle.com/?p=704588); versus 1,500+ apps on its site today — [Composio](https://composio.dev/). I can't explain the drop.
- Arcade calls itself "the MCP runtime that handles user authentication, authorization, policy enforcement, and tool execution", and advertises "8,000+ permission-aware tools". — [Arcade](https://www.arcade.dev/)
- Arcade's Free tier has 2,000 tool calls a month. Team is $25 a month plus $0.01 per call. — [Arcade pricing](https://www.arcade.dev/pricing)
- Workday agreed to buy Pipedream on 2025-11-19, with close expected by 2026-01-31. — [Workday press release](https://investor.workday.com/news-and-events/press-releases/news-details/2025/Workday-Signs-Definitive-Agreement-to-Acquire-Pipedream-11-19-2025/default.aspx) (search summary)
- Close is supported only by a [Workday executive's LinkedIn post](https://linkedin.com/in/wsbailey) (search summary). I found no primary close notice.
- Pipedream had 3,000+ connectors per Workday's announcement; its founder cited 5,000+ customers. — [IT Brief](https://itbrief.com.au/story/workday-expands-ai-capabilities-with-sana-integration-pipedream-deal) (search summary; the exact article for each figure was not confirmed)

**Registries**
- The official MCP Registry launched in preview on 2025-09-08. — [MCP blog index](https://blog.modelcontextprotocol.io/)
- The registry was still described as in preview on 2026-10-14. — [LocalCan](https://www.localcan.com/blog/state-of-mcp-server-development)
- Arcade acquired Smithery on 2026-08-05 and gave no server, tool, or user figures. — [Arcade blog](https://arcade.dev/blog/smithery-joins-arcade)
- Smithery's MCP Proxy and managed identity shut down on October 31, and the site remains as a directory that points to Arcade. — [Smithery](https://smithery.ai/); [Smithery notice](https://smithery.ai/future) (search summary)
- Terms of the Arcade deal were not disclosed. — [RuntimeWire](https://runtimewire.com/article/arcade-acquires-smithery-agent-tool-supply-chain) (search summary)

**Skills**
- Agent Skills are directories with a `SKILL.md`, loaded by progressive disclosure, and may include scripts. Published 2025-10-16; made an open standard 2025-12-18. — [Anthropic](https://www.anthropic.com/engineering/equipping-agents-for-the-real-world-with-agent-skills)
- OpenAI Codex skills build on the same standard at agentskills.io. — [OpenAI docs](https://learn.chatgpt.com/docs/build-skills)
- Stars: [anthropics/skills](https://github.com/anthropics/skills) 188,128; [agentskills/agentskills](https://github.com/agentskills/agentskills) 27,018. — GitHub API

**Sandboxes and code execution**
- Modal raised $355M at $4.65B in May 2026. — [SiliconANGLE](https://siliconangle.com/?p=761286) (search summary)
- Daytona raised a $24M Series A led by FirstMark in February 2026. — [Parsers](https://parsers.vc/news/260210-daytona-secures-24m-series-a-for-agent/) (search summary)
- E2B raised a $21M Series A led by Insight Partners in July 2025. — [Built In](https://builtin.com/articles/e2b-raises-21m-series-a-20250730) (search summary)

**API-as-tool companies**
- Exa raised an $85M Series B at $700M, led by Benchmark, on 2025-09-03, and says it serves "thousands of companies". — [Exa](https://exa.ai/blog/announcing-series-b)
- Firecrawl raised a $75M Series B on 2026-09-22 and launched Alexandria, with 100-plus data sources. No valuation is public. Secondary coverage only. — [RuntimeWire](https://runtimewire.com/article/firecrawl-raises-75m-series-b-alexandria-ai-agent-data); [TechJack](https://techjacksolutions.com/ai-brief/firecrawl-75m-series-b-ai-agent-web-scraping/) (search summaries)
- Firecrawl's figures conflict. Lead is "Smash Ventures" in [TechJack](https://techjacksolutions.com/ai-brief/firecrawl-75m-series-b-ai-agent-web-scraping/) and "Smash Capital" in [HedgeCo](https://hedgeco.net/news/09/2026/firecrawl-raised-75-million-series-b-led-by-smash-capital.html). The amount is $82M in [another RuntimeWire report](https://runtimewire.com/article/scoop-firecrawl-raises-82m-after-its-14-5m-series-a-warm-up). Developer count is 1.25M in TechJack against 1.5M users in [ARR Club](https://www.arr.club/signal/firecrawl-exceeds-1-5m-users-with-75m-series-b).
- Browserbase raised a $40M Series B led by Notable Capital in June 2025, reportedly at $300M. — [SiliconANGLE](https://siliconangle.com/2025/06/17/browserbase-reels-40m-browser-automation-tools/) (search summary)

### Inferences
- Inferred: tool-factory sits at none of these levels exactly. It is closest to a private, self-built mix of the skills layer and the capability-API layer, and a user of those levels rather than a competitor. An atom could call Exa or Firecrawl as a declared `paid` backend.
- Inferred: the money concentrates at both ends, in compute (Modal) and in capability APIs (Exa, Firecrawl). Registries consolidated instead. Smithery's hosted proxy closed within three months of its sale, which suggests discovery alone was a weak standalone business. This is one case.

### Gaps
- Arcade's funding: not checked to a primary source, so I report none.
- Current Pipedream MCP tool counts: the "10,000+ tools" figure appears only in [a third-party blog](https://eseospace.com/blog/pipedream-mcp/), so treat it as unverified. Pipedream's own docs were not retrieved.
- E2B, Daytona, Modal, and Browserbase pricing and session counts were not verified, and vendor-comparison pages were not used.

## Who has agents generate or accumulate their own tools over time?

### Takeaway
Yes, this exists, and Hermes Agent is the clearest shipped case. But what accumulates is nearly always a **skill**, meaning instructions with optional scripts. I found no product that turns repeated agent work into a durable, typed, tested tool with a fixed contract. Research prototypes and narrow features come closer.

### Cited Findings
- Hermes Agent "creates skills from experience, improves them during use". — [Hermes README](https://github.com/NousResearch/hermes-agent)
- Hermes triggers: a repeatable multi-step workflow, recovering from errors or dead ends, a user correction, or a background review after a session. The agent "writes skills freely" unless `skills.write_approval: true` staged review is on. An advisory linter never blocks a write. — [Hermes docs](https://hermes-agent.nousresearch.com/docs/user-guide/features/skills)
- Anthropic's Skills post named as a future goal to "enable agents to create, edit, and evaluate Skills on their own" (2025-10-16). — [Anthropic](https://www.anthropic.com/engineering/equipping-agents-for-the-real-world-with-agent-skills)
- Anthropic's code-execution post says agents "can also persist their own code as reusable functions", and adding a `SKILL.md` makes these a skill, building a toolbox over time (2025-11-04). This is a pattern, not a product. — [Anthropic](https://www.anthropic.com/engineering/code-execution-with-mcp)
- OpenAI ships `skill-creator` and Record & Replay, where a demonstration drafts a skill. The page describes no automatic detection of repeated work. — [OpenAI docs](https://learn.chatgpt.com/docs/build-skills)
- Manus lets users save a workflow as a Skill, call it by slash command, and share it with a team. — [Product Hunt](https://www.producthunt.com/products/manus-skills) (search summary; the official post was not retrieved)
- gstack: "`/skillify` turns the flow into a permanent browser-skill that runs in ~200ms next time." — [gstack README](https://github.com/garrytan/gstack)
- In July 2025, Composio said it had a reinforcement learning layer and that agents share task knowledge. — [SiliconANGLE](https://siliconangle.com/?p=704588)
- Composio's homepage today makes no such claim and pitches secure access to apps. — [Composio](https://composio.dev/)
- A Strands-based guide shows an agent writing a small tool, loading it, and reusing it. This is a tutorial. — [AWS Builder](https://builder.aws.com/content/3FakDvHaGzsThDUMx1kefHBoL8H/self-improving-ai-agents-turn-repeated-reasoning-into-tools-the-agent-writes-itself) (search summary)
- A paper compiles repeated procedural steps into validated, versioned tools before deployment, reporting 42% lower p50 latency and up to 53% lower error in an alarm-triage agent. — [arXiv 2607.08010](https://arxiv.org/html/2607.08010v1) (search summary; I did not read the method)
- ReUseIt synthesizes reusable agent workflows for web automation. — [arXiv 2510.14308](https://arxiv.org/html/2510.14308) (search summary)
- One essay argues "agents should compile workflows, not replay them". It is opinion. — [Antoine Buteau](https://www.antoinebuteau.com/agents-should-compile-workflows-not-replay-them/) (search summary)

### Inferences
- Inferred: there is a ladder of durability. Memory, then skill (procedure the model re-interprets), then script, then typed CLI with contract and tests. Products cluster on the skill rung because it is cheap and needs no verification. tool-factory sits on the top rung but climbs it by hand.
- Inferred: the open gap is **promotion**: noticing that a skill or trace has repeated and hardening it into a tested tool. This is the direct answer to "沉淀微服务还是工作流". Skills are the common way to save work, and hardening them into contract-bound tools is largely unbuilt as a product.
- Inferred: a Hermes-style writer with no blocking gate is the opposite of tool-factory's rule that `factory test` enforces shape. An unsupervised writer would have to pass those tests, and that seems to be the harder part.
- Inferred: Composio's dropped "learning" message suggests that pitch did not become its main sale, but a homepage change is weak evidence.

### Gaps
- I found no measurement of whether auto-created skills help over time in real use. Hermes's star count measures interest, not outcome.
- Whether Composio's 2025 learning layer still ships was not checked in its docs.

## Which projects use a manifest as the single source of truth for several surfaces?

### Takeaway
Spec-driven multi-surface generation is established, but it starts from a description of an external API. I found no project using a hand-owned manifest for local tools that also drives CLI wiring, MCP, docs, health checks, and policy.

### Cited Findings
- Anthropic says Stainless helps "generate SDKs, CLIs, and MCP servers". It acquired the company on 2026-05-18. — [Anthropic](https://www.anthropic.com/news/anthropic-acquires-stainless)
- Anthropic is winding down hosted Stainless products, including the generator. Customers keep generated SDKs. The $300M+ price is reporting by The Information, and terms were undisclosed. — [TechCrunch](https://techcrunch.com/2026/05/18/anthropic-has-acquired-the-dev-tools-startup-used-by-openai-google-and-cloudflare/)
- Speakeasy lists SDKs in 8 languages, MCP servers, API reference docs, Terraform providers, and a beta Go CLI, from an OpenAPI document. — [Speakeasy docs](https://www.speakeasy.com/docs/sdks/core-concepts)
- CLI Printing Press: "One spec -> cli-printing-press generate -> <api>-pp-cli". It also prints an MCP server and a Claude Code skill. — [GitHub](https://github.com/mvanhorn/cli-printing-press)
- `gws` "doesn't ship a static list of commands" and builds them from Google's Discovery Service at runtime. It also ships `SKILL.md` files. The README gives both "100+" and "40+" for the skill count. — [GitHub](https://github.com/googleworkspace/cli)
- MCP Toolbox's primary configuration is `tools.yaml`, covering sources, tools, toolsets, and prompts. — [GitHub](https://github.com/googleapis/mcp-toolbox) (search summary)
- Stacklok's mcp-builder takes an OpenAPI spec plus a scope YAML and generates an MCP server, one endpoint to one tool. — [GitHub](https://github.com/stacklok/mcp-builder) (search summary)

### Inferences
- Inferred: Speakeasy has the widest surface list, and Printing Press the closest agent-facing set. Neither has a `uses` graph, a `kind`, or a `needs` declaration checked by a `doctor` command, based on the pages I read.
- Inferred: the Stainless wind-down is a caution on relying on a hosted generator, and supports owning a small manifest reader. One event.
- Inferred: to claim this honestly, tool-factory should say the manifest *generates* MCP and dashboard docs, and *declares and checks* the CLI and `SKILL.md`. See the correction in the first section.

### Gaps
- FastMCP's CLI generation could not be confirmed; the search returned nothing on it.
- Fern and similar generators were not checked.

## What traction, funding, or adoption data exists?

### Takeaway
Supply and SDK downloads are huge and growing fast, but they are poor proxies for use. Measured quality is uneven. No source I found measures actual tool calls across the ecosystem.

### Cited Findings
**Server counts (official registry; third-party counts of its API)**
- 2026-09-10: 30,375 unique servers from 99,114 version records, about 18,200 publishers. — [Pelleti, DEV](https://dev.to/amareswer/the-mcp-registry-by-the-numbers-38nc)
- 2026-10-14: 43,012 active of 43,538 names, 150,595 versions. — [LocalCan](https://www.localcan.com/blog/state-of-mcp-server-development)
- 2026-10-21: 47,879 names, 47,267 active, 166,511 version records. — [Digital Applied](https://www.digitalapplied.com/blog/mcp-adoption-statistics-2026-model-context-protocol)
- My API call today confirmed that the [registry API](https://registry.modelcontextprotocol.io/v0/servers?limit=3) returns per-version records with an `isLatest` flag, so raw counts overstate servers.

**Downloads**
- npm `@modelcontextprotocol/sdk`: 231.9M in September 2026. PyPI `mcp`: 260.8M in the 30 days to 2026-10-20. — [Digital Applied](https://www.digitalapplied.com/blog/mcp-adoption-statistics-2026-model-context-protocol), citing npm and PyPI stats, not independently checked
- The MCP project reportedly said Tier 1 SDKs near half a billion monthly downloads on 2026-07-28. — same page, citing [the MCP blog](https://blog.modelcontextprotocol.io/posts/2026-07-28/); I did not open that post

**Quality**
- 7.0% of 500 sampled remote servers were dead or unreachable, about ±4.4 points. 51.8% completed a handshake with no credentials, which the author calls an upper bound on open servers. 23.0% of 257 parsable handshakes used a revision older than `2025-11-25`. The author is a tunnel vendor. — [LocalCan](https://www.localcan.com/blog/state-of-mcp-server-development)
- 62% of servers have one version. About 36% were last updated 90+ days ago. 22.9% link no source repo. One publisher has 1,505 servers. The registry has no field for install or usage counts or endpoint health. — [Pelleti, DEV](https://dev.to/amareswer/the-mcp-registry-by-the-numbers-38nc)
- Arcade's ToolBench reports only 0.5% of servers earning an A, across 43,400+ servers and 219,069 tools. — [Arcade white paper](https://www.arcade.dev/white-papers/state-of-mcp-tools) (search summary)
- ToolBench's rubric is written by Arcade, which sells the remedy. — [Neura News](https://www.neura.market/news/arcade-acquires-smithery-mcp-registry-execution-layer) (search summary)
- NVD: 382 CVE records mention MCP as of 2026-10-21, 79 rated Critical. — [Digital Applied](https://www.digitalapplied.com/blog/mcp-adoption-statistics-2026-model-context-protocol), not independently checked

**Funding and deals**: see the second section. Composio's $25M Series A led by Lightspeed, about $29M in total, was July 2025 — [SiliconANGLE](https://siliconangle.com/?p=704588). I found no newer Composio round.

**Developer interest**
- GitHub stars from the API today: [ComposioHQ/composio](https://github.com/ComposioHQ/composio) 30,951; [ArcadeAI/arcade-mcp](https://github.com/ArcadeAI/arcade-mcp) 1,081; [modelcontextprotocol/registry](https://github.com/modelcontextprotocol/registry) 7,450.

### Inferences
- Inferred: the jump from 30,375 to 43,012 in about five weeks, along with 62% single-version servers and one publisher holding 1,505, points to cheap, often machine-made supply. The figure measures publishing, not demand.
- Inferred: SDK downloads include CI and transitive installs, so they overstate active use by an unknown factor.
- Inferred: for a one-person tool set, the useful lesson from this data is quality. tool-factory's run log already records calls, failures, and cost per atom, which the registry cannot do. It holds data the ecosystem's public counts lack, at a scale of one user.

### Gaps
- No ecosystem-wide data on tool calls per server, or on the share of servers used by anyone.
- The official registry publishes no count I could find, so all counts come from third parties reading its API. A search summary also reported 52,294 on 2026-10-29, but I could not tie it to a specific source, so I do not rely on it.
- I found no independent replication of ToolBench.

## Is "microservices" used for agent tools, and is it the right term?

### Takeaway
It is used, but only informally, as an analogy for MCP servers. It is not a category name. The working vocabulary is **tools, skills, MCP servers, connectors, toolkits**. "Microservice" is a poor fit for tool-factory's top level, since these are local CLIs with no service process. "Atom" is unusual but accurate.

### Cited Findings
- The New Stack argues the MCP server "is now a critical microservice", meaning it needs backend testing rigor. — [The New Stack](https://thenewstack.io/why-the-mcp-server-is-now-a-critical-microservice/) (search summary)
- One write-up frames federated MCP networks as an analog of a microservices mesh. — [DEV](https://dev.to/programmingcentral/scaling-ai-beyond-the-monolith-multi-agent-coordination-via-federated-mcp-servers-37b7) (search summary)
- IBM warns that exposing agents as traditional SDKs or microservices can raise coupling, and keeps deterministic work in conventional microservices with MCP for context-aware interaction. — [IBM](https://developer.ibm.com/articles/mcp-architecture-patterns-ai-systems/) (search summary)
- Cisco Outshift argues reusable agents fit microservice principles such as loose coupling and high cohesion. — [Outshift](https://outshift.cisco.com/blog/mcp-acp-decoding-language-of-models-and-agents) (search summary)
- Parallel calls MCP servers, skills, and CLIs "three mechanisms", and the clients "harnesses". It says they are "converging on a division of labor": MCP for hosted, authenticated, typed services; skills for local know-how and CLI orchestration. — [Parallel](https://parallel.ai/articles/mcp-vs-skills-vs-clis)
- Other shorthand: "Skill = know-how. MCP = protocol. CLI = executable interface." — [heyuan110](https://www.heyuan110.com/posts/ai/2026-07-04-cli-skills-vs-mcp/) (search summary; the exact article for this quote was not confirmed)
- Vendor vocabulary: Composio says "toolkits" and "apps" ([Composio pricing](https://composio.dev/pricing)); Arcade says "tools" and "actions runtime" ([Arcade](https://www.arcade.dev/)); Pipedream says "connectors" ([IT Brief](https://itbrief.com.au/story/workday-expands-ai-capabilities-with-sana-integration-pipedream-deal), search summary); Anthropic and OpenAI say "skills".
- tool-factory's own README tagline says "Small command-line tools". Its architecture says the HTTP surface is "Not in v1", and each MCP call starts the CLI fresh. — `/Users/victor/victor/victor-studio-docs/README.md`, `/Users/victor/victor/victor-studio-docs/ARCHITECTURE.md`
- `atomic-agents` uses "atomic" for typed agent classes, and has a tool collection called `atomic-forge`. The term overlaps but isn't an established category. — [GitHub](https://github.com/Eigenwise/atomic-agents) (search summary)

### Inferences
- Inferred: "microservice" misleads here on its usual meaning: independently deployed, long-running, network-reachable, owned by a team, and versioned at its API. tool-factory's top-level units run on one laptop as processes, with no network API and no versions, and `writing-style` holds no code at all. What it does share is single responsibility and a contract boundary.
- Inferred: suggested wording. Keep **atom** for the bottom level, since it is precise and rule-backed. For the top level, **tool** matches the README's own tagline and every vendor's vocabulary. **Skill** would be wrong as the general term, because it now means a `SKILL.md` instruction package, and tool-factory has a `skill` kind for exactly that. Renaming is Victor's call. It would touch the repo layout, manifests, and docs.
- Inferred: for an outside description, "a manifest-driven monorepo of composable agent tools" uses words readers already know. I found no established category name.

### Gaps
- No usage counts for these terms. My read is from vendor pages and blog sampling, not a corpus study.
- The search for "agentic microservices" as a defined term returned nothing relevant, so it is unlikely to be established, though the search was not exhaustive.
