# Companies that capture workflows so agents can repeat them

Current as of 2026-11-06. Claims are self-reported by the vendor unless stated. "YC directory" means the third-party mirror of YC's directory at [yc-oss all.json](https://yc-oss.github.io/api/companies/all.json), queried on 2026-11-06. Its newest launch timestamp falls on about 2026-11-06, so the snapshot is current (computed). Company descriptions in it are founder-written and can be stale. Evidence labels are "read" (I read the page), "snippet" (search result summary only, page not read), and "inferred".

## Which YC companies and other startups capture a workflow, then reuse it?

### Takeaway
The category is real and has a clear recent YC cluster, but it is split in three. Few companies truly capture and replay. More generate a deterministic artifact from a description. Many more only store context and call it learning. Scribe, Tango, and n8n, three of the suggested candidates, do not fit the strict definition.

### Cited Findings

**Tier 1. Capture and reuse is the core pitch (9 active or acquired, 1 that left the category).**

| Company | Batch, status | Captures from | Evidence |
|---|---|---|---|
| Sola | S23, active | Human screen recording, recorded once | Recording becomes an agentic bot. [Series A post](https://www.sola.ai/series-a-announcement) (read). [YC directory](https://yc-oss.github.io/api/companies/all.json) |
| Autotab | S23, listed "Acquired" | Human video, demonstrations, SOPs, feedback | [YC launch](https://www.ycombinator.com/launches/Nsm-autotab-the-first-ai-agent-you-onboard-not-integrate) (read). Status from [YC directory](https://yc-oss.github.io/api/companies/all.json) |
| Eloquent AI | Spring 2025, active | Observing existing workflows and SOPs | [YC directory](https://yc-oss.github.io/api/companies/all.json). Mechanism not verified |
| Method | Spring 2025, active. Three former names | Repeated coding-agent work | [Method site](https://withmethod.ai/) (read). The page does not say it mines agent edits directly |
| Cyberdesk | S25, active | Its own first agent run on a desktop | [Launch HN, 2025-08-14](https://news.ycombinator.com/item?id=44901528) (read) |
| Wato | Spring 2026, active | Useful agent runs | [Wato site](https://www.watolabs.com/) (read). Replay mechanism not explained |
| screenpipe | S26, active | Continuous human screen and audio | [Launch HN](https://news.ycombinator.com/item?id=49024620) (read) |
| Glen | S26, active | Claude Code, Codex, and Cursor sessions, plus Slack, PRs, tickets, calls | [Glen site](https://www.tryglen.com/) (read) |
| GodHands | Fall 2026, active | Desktop app watches work in any app | [GodHands site](https://godhands.ai) (read) |
| Butter, formerly Pig | W25, active but left the category | Tool-call trajectories, then LLM message histories | [Muscle Mem repo](https://github.com/pig-dot-dev/muscle-mem) (read). [Show HN, 2025-10-28](https://news.ycombinator.com/item?id=45737948) (read). Now a sandbox company per [YC directory](https://yc-oss.github.io/api/companies/all.json) |

**Tier 2. Capture is a feature, or the artifact is deterministic but not captured from a person or trace.**

- Skyvern (S23). Agent product first. Its compile-to-Playwright mode arrived in October 2025. ([Skyvern post](https://www.skyvern.com/blog/asking-ai-to-build-scrapers-should-be-easy-right/), read.)
- Browser Use (W25). Core product is a live agent. Workflow Use is a side repo that its own README calls too early for production. ([repo](https://github.com/browser-use/workflow-use), read.)
- Notte (S25). Directory positions it as browser infrastructure. Its Demonstrate Mode records a session and emits code. ([Show HN](https://news.ycombinator.com/item?id=46779864), read. [YC directory](https://yc-oss.github.io/api/companies/all.json).)
- CloudCruise (W24). Builder Agent generates a deterministic workflow from a description or SOP. The launch post mentions no session recording. ([YC launch](https://www.ycombinator.com/launches/Qyz-cloudcruise-build-healthcare-browser-automations-faster), read.)
- Minicor (Spring 2026). You describe a workflow and get a self-healing Windows automation behind an API. ([YC directory](https://yc-oss.github.io/api/companies/all.json).)
- Pomerado (Fall 2026) and Parse (Fall 2025). They turn websites into deterministic APIs or MCP servers. ([YC directory](https://yc-oss.github.io/api/companies/all.json).)
- Intuned (S22, outside the batch window). Code-first automations that an agent builds and repairs. ([YC directory](https://yc-oss.github.io/api/companies/all.json).)
- Gumloop (W24). Agents reflect on their own runs and share skills. The directory entry explicitly says it is not a visual workflow builder. ([YC directory](https://yc-oss.github.io/api/companies/all.json).)
- Zep (W24). A memory company whose Agent Skills service compiles verified traces into versioned skills. ([arXiv 2611.01386](https://arxiv.org/html/2611.01386), read. Batch from [YC directory](https://yc-oss.github.io/api/companies/all.json).)
- Grep AI (Fall 2026). Claims agents learn from every run and get cheaper. Mechanism not verified. ([YC directory](https://yc-oss.github.io/api/companies/all.json).)
- Cofia (W26). Claims to learn how a team runs operations and automate top workflows. Mechanism not verified. ([YC directory](https://yc-oss.github.io/api/companies/all.json).)

**Tier 3. Adjacent. Stores context or finds candidates, with no replay shown.**

- Memory and company brain: Mem0 (S24), Memory Store (Spring 2026), Hyperspell (F25), Savant (Spring 2026), Janet AI (S25), ThirdLayer (W25). ([YC directory](https://yc-oss.github.io/api/companies/all.json).)
- Skill distribution: Mica AI (S24) is an internal marketplace where employees publish capabilities. ([YC directory](https://yc-oss.github.io/api/companies/all.json).)
- Discovery only: Linc (S23, process mining) and BaseFrame (W26, finds what to automate and explicitly avoids screen recording). ([YC directory](https://yc-oss.github.io/api/companies/all.json).)
- Trace improvement: Papaya (Fall 2026) ships approved fixes as PRs. BentoLabs (Spring 2026) suggests prompt, skill, or harness fixes. Laminar (S24) is observability with replay for debugging. ([YC directory](https://yc-oss.github.io/api/companies/all.json).)
- Training data, not reuse: Markov (S26) sells computer-use recordings to labs. ([YC directory](https://yc-oss.github.io/api/companies/all.json).)

**Non-YC companies checked.**

- Stagehand (Browserbase). Caches `act()` results and agent steps, server side or in a local directory. ([Stagehand docs](https://docs.stagehand.dev/v3/best-practices/caching), read.) Browserbase has no entry under that slug in the [YC directory](https://yc-oss.github.io/api/companies/all.json). Non-YC status is inferred from that.
- Mimica. Records clicks and keystrokes, produces process maps, and says it generates and deploys agents. ([Mimica site](https://mimica.ai/), read.)
- Scribe. Fits capture, not replay. Coverage describes recording tasks, generating guides, and flagging what could be automated. It does not describe execution. ([SiliconANGLE, November 2025](https://siliconangle.com/?p=720328), read.) Trap: the "Scribe" in YC's W17 batch is an unrelated AI sales company. ([YC directory](https://yc-oss.github.io/api/companies/all.json).)
- Tango. Click-through capture produces guides. The homepage says guides can become automations but does not explain how. No agent feature described. ([Tango site](https://www.tango.ai/), read.)
- n8n. Saves workflows as JSON, per its [docs](https://docs.n8n.io/workflows/export-import/) (read). The authoring model is a human or generator building a graph, so I class it as a workflow store and not capture (inferred).
- Sim (Spring 2025, listed elsewhere as X25). Builds a knowledge graph of company data, then users build agents and workflows with it. ([YC directory](https://yc-oss.github.io/api/companies/all.json).) Builder, not capture (inferred).

### Inferences
- Capture, compile, and remember are different businesses. Treating them as one category is what makes "many YC companies do this" sound true.
- Four of the nine Tier 1 companies come from 2026 batches, and three from 2025. Interest is rising (counted from a small, hand-classified sample).
- The source of capture is shifting. The 2023 entries record humans. The 2026 entries add agent sessions (Glen, Wato).

### Gaps
- Lindy and Relay were not verified. One search returned only a Latka funding line for Lindy and nothing on Relay. I make no claim about whether either captures workflows.
- Autotab's acquirer was not found. One search returned nothing relevant.
- Cofia's YC page returned no usable text, so only its directory line is cited.
- Asteroid (W25) advertises integrations that maintain themselves. I did not verify how they are created, so it is unclassified.

## What is the stored artifact in each case?

### Takeaway
Artifacts sit on a spectrum from executable code to prose. Browser and desktop companies store code or action caches. Companies capturing knowledge work store markdown playbooks, skills, or YAML. Nobody I read stores one universal format.

### Cited Findings
- **Playwright script plus intent metadata per action.** Skyvern. ([post](https://www.skyvern.com/blog/asking-ai-to-build-scrapers-should-be-easy-right/), read.)
- **Versioned deterministic code, exportable.** Notte, Playwright or CDP based according to a commenter. ([Show HN](https://news.ycombinator.com/item?id=46779864), read.)
- **PyAutoGUI output plus per-step screenshots and cached anomalies.** Cyberdesk. ([Launch HN](https://news.ycombinator.com/item?id=44901528), read.)
- **`.workflow.json` with variables, plus a metadata index.** Workflow Use. ([repo](https://github.com/browser-use/workflow-use), read.)
- **Action cache keyed on instruction and page content, or on instruction, start URL, and agent config for agents.** Stagehand. Keys use variable names, so one entry serves different inputs. ([docs](https://docs.stagehand.dev/v3/best-practices/caching), read.)
- **Tree of observed message histories, where forks are branches.** Butter. ([Show HN](https://news.ycombinator.com/item?id=45737948), read.)
- **Tool-call trajectories with capture and compare checks.** Muscle Mem. ([repo](https://github.com/pig-dot-dev/muscle-mem), read.)
- **YAML of inputs, steps, instructions, and checks, plus a run record per run and a version per change.** Method. ([site](https://withmethod.ai/), read.)
- **SKILL.md package backed by a structured contract, evidence links, immutable versions, and maturity tiers.** Zep. ([arXiv](https://arxiv.org/html/2611.01386), read.)
- **Skills as markdown, memories, transcripts, and artifacts.** Glen, for example `code-like-jason.md`. ([site](https://www.tryglen.com/), read.)
- **Playbook of steps, conditional rules, usage count, and a source citation per line.** GodHands. ([site](https://godhands.ai), read.)
- **Versioned memory and reusable skills, with runbooks as files in its demo.** Wato. ([site](https://www.watolabs.com/), read.)
- **Local SQLite, MP4, and sometimes markdown, exposed over a local API and MCP.** screenpipe stores raw evidence first and derives from it. ([Launch HN](https://news.ycombinator.com/item?id=49024620), read.)
- **Screenshot guides.** Tango and Scribe. ([Tango](https://www.tango.ai/), read. [SiliconANGLE](https://siliconangle.com/?p=720328), read.)
- **Process maps and automation blueprints.** Mimica. ([site](https://mimica.ai/), read.)
- **Bot or agent, format undisclosed.** Sola and Autotab. ([Sola](https://www.sola.ai/series-a-announcement), read. [Autotab](https://www.ycombinator.com/launches/Nsm-autotab-the-first-ai-agent-you-onboard-not-integrate), read.)

### Inferences
- The split follows task variance. Low-judgment portal and desktop work compiles to code. High-judgment knowledge work stays as instructions an agent interprets.
- Method, Cyberdesk's "focused action", and Workflow Use's agentic steps are all hybrids, with deterministic steps and marked model steps. This looks like the convergent shape for mixed work.

### Gaps
- Sola's and Eloquent AI's internal formats are not public in what I read.

## How do they handle failure, drift, UI changes, or different input? Is any replay success rate published?

### Takeaway
LLM fallback on failure is close to universal among the replay products I read. I found no published replay success rate from any company. Published numbers cover speed and cost or benchmark uplift, not how often replay works unaided.

### Cited Findings

**Failure handling.**
- Skyvern tries an alternate selector for the same intent, then asks the model once, then falls back to the original prompt. Its docs say cached-code failure also regenerates the code, and AI fallback is on by default. ([post](https://www.skyvern.com/blog/asking-ai-to-build-scrapers-should-be-easy-right/), read. [docs](https://www.skyvern.com/docs/developers/features/code-caching), read.)
- Skyvern admits each replay fixes its failures in isolation, and data extraction still calls the LLM every run. ([post](https://www.skyvern.com/blog/asking-ai-to-build-scrapers-should-be-easy-right/), read.)
- Cyberdesk checks the live screen against saved state at critical points with cheap vision models, falls back to computer use with context, and caches the anomaly. ([Launch HN](https://news.ycombinator.com/item?id=44901528), read.)
- CloudCruise's Maintenance Agent detects breakage, classifies it, fixes it, and escalates complex cases to a human. ([YC launch](https://www.ycombinator.com/launches/Qyz-cloudcruise-build-healthcare-browser-automations-faster), read.)
- Stagehand treats a changed page as a cache miss and calls the LLM. Docs advise clearing the local cache after big DOM changes, and describe no self-heal. ([docs](https://docs.stagehand.dev/v3/best-practices/caching), read.)
- Workflow Use falls back to Browser Use on a failed step. Its roadmap lists better fallback as open, calls the current one poor, and leaves automatic workflow-file repair unchecked. ([repo](https://github.com/browser-use/workflow-use), read.)
- Method has no automatic repair described. A failing step is recorded, then you ask your coding agent to investigate, edit, and rerun. Checks can return unknown, which must not pass. ([site](https://withmethod.ai/), read.)
- Muscle Mem validates with developer-written checks before or after a tool call. ([repo](https://github.com/pig-dot-dev/muscle-mem), read.)

**Failure modes that vendors and users named.**
- Butter names caching a bad run as the main risk, since it turns occasional failures into consistent ones. Its proposed fixes were ideas, not shipped. ([Show HN](https://news.ycombinator.com/item?id=45737948), read.)
- A commenter with similar experience warned that one bad fix can derail later steps, and regenerated whole flows after two failed runs. ([Workflow Use Show HN](https://news.ycombinator.com/item?id=44007065), read.)
- A former computer-agent builder said behavior caching gets in the way outside fully predictable environments. ([Butter Show HN](https://news.ycombinator.com/item?id=45737948), read.)

**Different input.**
- Parameterization is the common answer. Stagehand keys on variable names, Muscle Mem maps arguments to top-level params, Workflow Use has variables, and Butter uses templates it describes as still improving. (Sources as above.)
- Zep says its main experiments do not test transfer to new tasks, and most gain comes from tasks the teacher already solved. Tasks the teacher never passed gained only +0.6 points on τ3. ([arXiv](https://arxiv.org/html/2611.01386), read.)

**Published numbers, none of them a replay success rate.**
- Skyvern: 278.95s to 119.92s and $0.11 to $0.04 per run, averaged across customers. The post gives no replay success percentage. ([post](https://www.skyvern.com/blog/asking-ai-to-build-scrapers-should-be-easy-right/), read.)
- Workflow Use: claims 10x faster and about 90% cheaper, with no benchmark or failure rate shown, and warns it is not production ready. ([Show HN](https://news.ycombinator.com/item?id=44007065), read.)
- Cyberdesk: under $0.0001 for a fully deterministic run. No success rate. ([Launch HN](https://news.ycombinator.com/item?id=44901528), read.)
- Glen: 21% faster merges and 29% fewer tokens in a replay of 100 merged PRs. Methodology is thin. ([site](https://www.tryglen.com/), read.)
- Zep: skills raised pass rates in all 26 benchmark cells by 4.5 to 18.8 points for weaker executors. Skills also lost 14 to 32 tasks per cell on EnterpriseOps-Gym. Vendor-authored preprint. ([arXiv](https://arxiv.org/html/2611.01386), read.)
- Eloquent AI: automates up to 96% of tasks. Task coverage, not replay reliability, and unverified. ([YC directory](https://yc-oss.github.io/api/companies/all.json).)
- Activity Frames research: modeled local replay saves 40.8% against its baseline, and treats caching and replay as alternatives, not additive. ([arXiv 2608.05784](https://arxiv.org/pdf/2608.05784), snippet only.)

### Inferences
- The absence of success rates is a signal. Every vendor can measure replay hit rate and none publishes it. The likely reason is that the number is unflattering or varies by site (guess).
- Fallback means the agent never leaves the system. Replay reduces cost per run. It does not remove the need for a model, a key, or supervision.
- Skyvern's numbers imply replay is not pure. A 2.7x saving is far below what no-LLM runs would give if extraction and fallback were absent (inferred from the post's stated limitations).

### Gaps
- No independent third-party replay benchmark was found.
- Sola claims self-healing but does not explain it. ([Series A post](https://www.sola.ai/series-a-announcement), read.)
- [TraceCompiler, arXiv 2608.02680](https://arxiv.org/pdf/2608.02680) looks directly relevant by title. I did not read it.

## What evidence exists of traction, funding, pivots, or shutdowns?

### Takeaway
The largest funding sits with documentation and generic builders, not replay specialists. Among YC replay and capture companies, the best traction facts are CloudCruise's volume and Sola's Series A. The sharpest negative signal is Pig to Butter to a sandbox company.

### Cited Findings

**Funding and traction.**
- Scribe: $75M Series C at $1.3B, led by StepStone, November 2025. Claims more than 77,000 customer organizations and over 10 million documented tasks. ([SiliconANGLE](https://siliconangle.com/?p=720328), read.)
- n8n: $180M Series C at $2.5B, October 2025, led by Accel with NVentures. ([Bloomberg](https://www.bloomberg.com/news/articles/2025-10-09/ai-agent-startup-n8n-nets-2-5-billion-valuation-with-backing-from-nvidia), snippet.) A later $5.2B figure appears in one source only and is unconfirmed. ([Latka](https://getlatka.com/companies/n8n.io), snippet.)
- Gumloop: $50M Series B led by Benchmark, March 2026. Total raised is reported inconsistently, at $70M and $120M. ([SiliconANGLE](https://siliconangle.com/?p=734386), snippet.)
- Sola: $21M total, including $17.5M Series A led by a16z and $3.5M seed led by Conviction, about August 2025. Names no customer counts. ([Series A post](https://www.sola.ai/series-a-announcement), read.)
- Mimica: $26.2M Series B led by Paladin, most sources dating it to September 2025, with one conflicting date of April 2026. Total is $36.7M at CB Insights and $26.2M at VCBacked. ([CB Insights](https://www.cbinsights.com/company/mimica), snippet. [VCBacked](https://www.vcbacked.co/company/mimica-automation), snippet.) Site claims $24M saved at one F100 insurer. ([site](https://mimica.ai/), read.)
- Browser Use: $17M seed, March 2025. ([SiliconANGLE](https://siliconangle.com/?p=690661), snippet.) Directory claims 110k+ GitHub stars. ([YC directory](https://yc-oss.github.io/api/companies/all.json).) Workflow Use itself has 4.2k stars. ([repo](https://github.com/browser-use/workflow-use), read.)
- CloudCruise: over 500,000 browser automations in a month and dozens of teams. ([YC launch](https://www.ycombinator.com/launches/Qyz-cloudcruise-build-healthcare-browser-automations-faster), read.) The post shows only "5 months ago", so the date is imprecise.
- Eloquent AI: $500K ARR in four weeks. ([YC directory](https://yc-oss.github.io/api/companies/all.json).) Unverified.
- Autotab: six months of use with companies like DoorDash. ([YC launch](https://www.ycombinator.com/launches/Nsm-autotab-the-first-ai-agent-you-onboard-not-integrate), read.)
- Glen names Composio and Corgi Insurance among users. ([site](https://www.tryglen.com/), read.) screenpipe's launch gives no traction numbers. ([Launch HN](https://news.ycombinator.com/item?id=49024620), read.)
- Tango: 1M+ users. ([site](https://www.tango.ai/), read.)
- Sim: $7M Series A led by Standard Capital, dated inconsistently to 2025 or 2026. ([Dealroom](https://ai-startups.dealroom.co/news/feed/sim-studio-raises-7m-for-ai-platform), snippet.)
- Skyvern funding figures conflict, at about $730K ([CB Insights](https://www.cbinsights.com/company/ikonomos/financials), snippet) and $500K ([VCBacked](https://www.vcbacked.co/company/skyvern), snippet). Team of 11 in the directory. Treat as unconfirmed.

**Pivots and exits.**
- Pig (W25) abandoned Windows agents in May 2025. Its founder said customers wanted to "hand me money, and receive an automation." It moved to Muscle Mem. ([Yahoo Finance / TechCrunch](https://finance.yahoo.com/news/why-y-combinator-startup-tackling-223347567.html), read.)
- Pig then became Butter, an LLM proxy behavior cache, in October 2025. ([Show HN](https://news.ycombinator.com/item?id=45737948), read.) Butter's directory entry now describes only bVisor, an embedded sandbox runtime. ([YC directory](https://yc-oss.github.io/api/companies/all.json).) Muscle Mem's last dated dev log I saw is June 2025. ([repo](https://github.com/pig-dot-dev/muscle-mem), read.)
- Altrina (W25, the SOP Automation Platform, formerly General Agency and Tessa) is marked Inactive. ([YC directory](https://yc-oss.github.io/api/companies/all.json).)
- Gluetrail (W23, step-by-step articles from screen recordings) is marked Inactive. ([YC directory](https://yc-oss.github.io/api/companies/all.json).)
- Autotab (S23) is marked Acquired. ([YC directory](https://yc-oss.github.io/api/companies/all.json).)
- Basepilot (W24) now describes itself only as insurance-claims agents. ([YC directory](https://yc-oss.github.io/api/companies/all.json).) I recall it as an earlier general automation company, but I did not verify that, so treat any pivot as unconfirmed.
- Method lists former names Zenobia Pay, Dolphin, and Alpha Research, so it arrived here by pivot. ([YC directory](https://yc-oss.github.io/api/companies/all.json).)
- Intuned's founders reportedly concluded maintenance is the hard problem and rebuilt around repair. ([search result](https://innolope.com/pulse/startups/69d796b3511566d406f2a149), snippet, weak source.)

**Competition signals.**
- Asked on HN whether about 5,000 startups already do this, Notte's founder said there are a few. Another commenter noted IBM CoScripter did record and replay years ago. ([Show HN](https://news.ycombinator.com/item?id=46779864), read.)
- A screenpipe commenter said Claude and other tools now offer similar workflow recording. Comment only, not verified here. ([Launch HN](https://news.ycombinator.com/item?id=49024620), read.)
- Enterprise blockers are live. Commenters raised employer policies against desktop recorders, and one reported an automation sending local API keys, unverified in the thread. ([Launch HN](https://news.ycombinator.com/item?id=49024620), read.)

### Inferences
- A generic behavior cache looks like a weak standalone business. Pig tried the pure version twice and moved on. One company is an anecdote, and the reason for the last move is not stated.
- Money follows the finished outcome. Pig's customers wanted the automation, not the tool. CloudCruise and Asteroid went vertical into healthcare, and Sola sells bots to back offices. This fits, though it is a small sample.
- Replay is becoming a feature of agent platforms. Skyvern, Browser Use, Notte, Stagehand, and Gumloop each added a form of it without being defined by it.

### Gaps
- No revenue figures exist for most Tier 1 companies. Sola, Glen, GodHands, and Wato publish none I could find.
- No formal shutdown announcement was found for Altrina or Gluetrail. Their status comes from the directory only.

## How common is this approach among YC companies?

### Takeaway
The premise is half right. It is a visible cluster, and most of it is recent, but it is not common by share. About 10 YC companies from 2023 to 2026 have ever made capture and reuse their core pitch, roughly 0.4% of 2,535. My bounded estimate is 10 to 25 for the strict definition and up to about 50 with feature-level adopters, which is at most about 2%.

### Cited Findings
- Denominator: 2,535 companies across YC batches from 2023 through 2026, of which 863 mention "agent" in their one-liner or description (computed from [YC directory](https://yc-oss.github.io/api/companies/all.json)).
- Batch sizes in that set run from 94 (Fall 2024) to 274 (Winter 2023). (Same source.)

**How the count was derived.**
1. I ran two regex passes over name-blind directory text. The first looked for recording, replay, demonstration, self-healing, process mining, and turning work into skills or playbooks, and returned 87 hits. The second looked for browser agents, computer use, RPA, SOPs, memory, and company brain, and returned 51 more.
2. I read those rows by hand plus a named shortlist of about 35 companies, and sorted them into the tiers above.
3. Tier 1 is 9 live or acquired plus Butter, which equals 10 ever. That is 0.39% of 2,535 and 1.2% of the 863 agent-mentioning companies.
4. Tier 2 named here is 12 companies, 11 of them in the batch window, which gives about 21 strict-plus-feature companies with direct evidence.

**Upper bound (inferred).**
- The strict upper bound of 25 allows for up to 15 misses. The regex passes visibly missed things. The first pass did not catch Skyvern, Browser Use, or Glen, which I added by name.
- Vague marketing inflates the other direction. Cofia, Clarum, Dialogus, Janet, Enjamb, and Whitespace all say agents "learn how your team works" without showing a mechanism. I excluded these from Tier 1. Including them and similar would push the loose count toward 50.
- 50 is about 2% of all companies and about 6% of agent-mentioning companies.

### Inferences
- "Many" holds in absolute count and in attention. It fails as a share. A reader scanning YC launches would see several per batch, because 2026 batches alone hold four Tier 1 companies, which feels like a trend.
- The direction is up, but the count is small enough that one batch could change the picture.
- Capture from agent runs is the minority inside Tier 1. Only Cyberdesk, Butter's former product, and Wato or Glen in softer form work from agent runs rather than humans. In Tier 2, Skyvern and Workflow Use's generation mode and Stagehand's agent cache also compile from agent runs, but as features.

### Gaps
- Recall was not measured. No hand audit of all 2,535 entries was done, so the upper bounds are judgment, not statistics.
- The directory reflects current descriptions. Companies that once did this and have since rewritten their entry, as Butter did, are undercounted unless found another way.
- The YC directory site pages returned only titles to my fetch tool, so I relied on the mirror. I did not cross-check the mirror against ycombinator.com row by row.
