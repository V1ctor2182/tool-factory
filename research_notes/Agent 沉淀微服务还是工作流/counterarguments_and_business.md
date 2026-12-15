# Counterarguments and business judgment: "capture microservices rather than workflows"

Current as of 2026-11-06. Evidence labels: **[P]** I read the primary page. **[S]** secondary coverage or a search excerpt, primary not opened. **[V]** vendor or company claim, not independently audited. Statements are paraphrased, with one short direct quote, so check the source before quoting anyone. Anything inferred sits under Inferences.

## Why do buyers pay for workflows? Does value lie in company-specific process, approvals, policy, and context?

### Takeaway
Buyers pay for finished work that fits their process, and the survey data links returns to workflow redesign rather than to access to capabilities. That evidence is correlational and much of it comes from parties selling something. It supports "workflow and context matter" more firmly than it supports "buyers purchase workflows as a product."

### Cited Findings
- McKinsey's 2025 global survey: about 6% of respondents are high performers, meaning 5% or more of EBIT attributed to AI. High performers are about three times as likely to fundamentally redesign workflows. 62% are at least experimenting with agents, and 23% are scaling agents in at least one function. **[S]** [Aktagon summary](https://signals.aktagon.com/articles/2025/12/the-state-of-ai-in-2025-agents-innovation-and-transformation/), [McKinsey report page](https://www.mckinsey.com/capabilities/tech-and-ai/our-insights/the-state-of-ai-2025). The McKinsey page timed out when I fetched it, and I could not confirm sample size or survey date.
- MIT NANDA's "GenAI Divide" (2025) reports that about 95% of pilots show no measurable P&L return. Its lead author blames poor integration into existing systems rather than model quality. **[S]** [Fortune via Yahoo](https://finance.yahoo.com/news/mit-report-95-generative-ai-105412686.html). Write-ups define the 95% differently, and the method was described as 150 interviews, 350 employee surveys, and 300 public deployments. **[S]** [Tech.co](https://tech.co/news/mit-enterprise-ai-pilots-fail-revenues). Treat it as directional.
- Gartner (June 2025) predicts that over 40% of agentic projects will be canceled by end of 2027, citing cost, unclear value, and weak risk controls. It also advises rethinking processes rather than bolting agents onto legacy systems. This is a forecast, not an observation. **[S]** [Gartner press release](https://www.gartner.com/en/newsroom/press-releases/2025-06-25-gartner-predicts-over-40-percent-of-agentic-ai-projects-will-be-canceled-by-end-of-2027). The page returned 403 to me, so I relied on search excerpts.
- Sierra defines outcome pricing as paying only when the software achieves a defined valuable result (December 2024). **[P][V]** [Sierra](https://sierra.ai/blog/outcome-based-pricing-for-ai-agents). Sierra's site lists a $100M ARR milestone (November 2025) and over $150M ARR (February 2026), and claims over 40% of the Fortune 50 as customers. **[P][V]** [Sierra, May 2026](https://sierra.ai/blog/better-customer-experiences-built-on-sierra). Third parties report about $200M ARR and a $15.8B valuation in May 2026. **[S]** [Value Add VC](https://valueaddvc.com/blog/sierra-ai-valuation-2026-15-8b-series-e-enterprise-ai-agents). Rates are unpublished, and the $1 to $2.50 per-resolution figures are estimates. **[S]** [eesel](https://eesel.ai/blog/sierra-ai-pricing)
- OpenAI's Frontier (February 2026) bundles a shared business-context layer, agent identity and permissions, and Forward Deployed Engineers who help design workflows. Reported early adopters include HP, Intuit, Oracle, State Farm, Thermo Fisher, and Uber. **[S][V]** [InfoQ](https://www.infoq.com/news/2026/02/openai-frontier-agent-platform), [The Register](https://www.theregister.com/2026/02/05/openai_debuts_frontier_platform/), [Constellation](https://www.constellationr.com/insights/news/openai-launches-openai-frontier-aims-be-ai-agent-orchestrator). Launch reports differ on the customer list.
- OutSystems' 2026 vendor survey of about 1,900 IT leaders: 96% use agents, 94% worry about sprawl, and 12% have a central platform to manage it. **[S][V]** [SD Times release](https://sdtimes.com/ai/agentic-ai-goes-mainstream-in-the-enterprise-but-94-raise-concern-about-sprawl-outsystems-research-finds/). OutSystems sells such a platform.
- Vendor surveys rank integration and governance as top barriers. CrewAI: data readiness and integration 35%, security and governance 34%. **[S][V]** [CrewAI](https://crewai.com/ai-agent-survey). Futurum (n=838): integration complexity 29.3%, lack of transactional write-back 24.6%. **[S]** [Futurum PDF](https://futurumgroup.com/wp-content/uploads/2026/04/Gemini-Enterprise-Governing-and-Scaling-the-Agentic-Enterprise.pdf). That report's filename suggests a link to Google's Gemini Enterprise, so treat it as possibly sponsored.

### Inferences
- The McKinsey correlation is the best single item against the thesis, but it measures organizations redesigning their own work. It does not show that capturing workflows in an artifact beats capturing tools. High performers may also simply be better-run companies.
- Sierra is often cited as "workflow wins." A sharper reading is that buyers purchase a recognizable job with a billable result. That matches a job-level microservice as well as it matches a workflow.
- OpenAI sending engineers to design customer workflows is strong revealed preference. A company with the best general capabilities still found that it needed company-specific deployment work.

### Gaps
- I found no controlled study comparing capture of tools against capture of workflows. All evidence here is surveys, vendor claims, or analogy.
- I found no reliable data isolating approvals or policy as the paid-for element. Surveys bundle these under governance.
- One search excerpt said two-thirds of IT leaders find human-in-the-loop checkpoints technically hard, but I could not trace it to a primary report, so it should not be used.

## Are generic tools commoditizing?

### Takeaway
Partly. Generic capabilities are being bundled and priced toward zero on model platforms, which hurts the thesis's business case for owning them. But standalone tool companies are still raising at high valuations, and bundled search costs more than independent search. I found no evidence of a bundling-driven shakeout.

### Cited Findings
- Anthropic's current pricing: web search is $10 per 1,000 searches plus tokens, web fetch has no additional charge, code execution is free when used with current web search or fetch tool versions and otherwise billed by execution time, and computer use follows standard tool pricing. **[P]** [Anthropic pricing](https://platform.claude.com/docs/en/about-claude/pricing)
- October 2026 comparison of listed search prices per 1,000: OpenAI $10, Anthropic $10, Exa $7, Tavily $8 to $16, Brave $5, Parallel $1 to $5, Perplexity $1 to $5, DeepSeek $0.75, Cloudflare with Ceramic $0.25. The author warns that headline price rarely equals the final bill. **[P, third-party tracker]** [Digital Applied](https://www.digitalapplied.com/blog/web-search-apis-for-ai-agents-compared-2026)
- Nebius announced the Tavily acquisition in February 2026 to add search to its agent stack. The release left the value undisclosed, claimed over 3M monthly SDK downloads, and said Tavily keeps its brand. **[P][V]** [SEC 6-K exhibit](https://www.sec.gov/Archives/edgar/data/1513845/000110465926012492/tm265786d1_ex99-1.htm). Press reported $275M. **[S]** [Yahoo Finance](https://finance.yahoo.com/news/nebius-agrees-acquire-tavily-275-145527432.html). A search excerpt of a later filing cites $177.3M cash at closing plus escrow, unreconciled with the press number. **[S]** [Nebius 20-F](https://www.sec.gov/Archives/edgar/data/0001513845/000110465926052948/nbis-20251231x20f.htm)
- Microsoft retired the Bing Search API on August 11, 2025 per most sources, and points users to Grounding with Bing in Azure AI Foundry. **[S]** [Linkup](https://www.linkup.so/blog/what-s-the-best-alternative-to-the-bing-search-api), [Firecrawl](https://www.firecrawl.dev/blog/bing-search-api-alternatives). Bright Data gives 2026, which conflicts and looks wrong. **[S]** [Bright Data](https://brightdata.com/blog/web-data/best-bing-search-apis). These secondary sources are all competitors or adjacent vendors.
- Counterevidence: Exa reportedly raised $250M at $2.2B in May 2026, and Parallel raised $100M at $2B in spring 2026. **[S]** [Media Copilot](https://mediacopilot.ai/exa-2-2-billion-valuation-who-pays-content/), [Sourcery](https://www.sourcery.vc/p/breaking-ex-twitter-ceos-new-2b-web). Sources disagree on Exa's totals and Parallel's date.
- Workflow packaging is exposed too. Anthropic's Cowork plugins for legal, finance, sales, and similar functions coincided with a February 2026 software selloff, with Thomson Reuters down 16%. **[S]** [Implicator](https://www.implicator.ai/software-lost-300-billion-in-a-day-anthropic-was-just-the-excuse/). Loss estimates range from about $285B to far higher depending on the basket. Implicator argues that the launch was a trigger for margin pressure already building since 2024, so causation is disputed.

### Inferences
- Web fetch and code execution priced at zero extra on one major platform means a thin wrapper around them has little standalone margin there. A personal repo gains reuse from such a wrapper, not an asset.
- Bundled search at $10 versus independents at $0.25 to $8 means vendors are selling convenience, not the lowest price. "Commoditized" is accurate for margin direction, while "absorbed" overstates it.
- Tavily looks like consolidation into a stack, not failure. One exit cannot establish a pattern.
- The Cowork episode is the thesis's best business counterpunch. If a lab can ship a generic legal workflow as a plugin, then generic workflow templates are no more defensible than generic tools. The defensible part narrows to company-specific context, data, permissions, and accountability.

### Gaps
- I found no standalone agent-tool shutdown clearly caused by model-vendor bundling. No such shutdown should be claimed.
- Current E2B and Browserbase figures were stale (latest found are 2024 and 2025 rounds), so they say little about 2026 sandbox and browser bundling.
- Valuations are not proof of durable margins. I found no reliable audited revenue for Exa or Parallel.

## What does durable workflow infrastructure show about demand for explicit workflows?

### Takeaway
Demand for durable agent execution is real and large, but it is not the same as demand for hand-authored workflows. OpenAI's Agent Builder shutdown is the sharpest evidence for that split. Temporal is also a generic primitive, so its success partly helps the thesis.

### Cited Findings
- Temporal raised $550M at $12.55B in September 2026, up from $5B in February. It claims a run rate above $250M (up over 200% year on year), net dollar retention above 200%, over 4,300 paying customers, and over 1.9 trillion Cloud actions in August. **[S][V]** [The Next Web](https://thenextweb.com/news/temporal-550m-series-e-12-55bn-valuation-lightspeed). Its CEO says each added agent step adds a failure point. In February it claimed 380% revenue growth. **[S][V]** [Yahoo release](https://finance.yahoo.com/news/temporal-raises-300m-series-d-150000705.html). The two growth figures are not directly comparable.
- LangChain raised $125M at $1.25B in October 2025 and shipped LangGraph 1.0, claiming about 90M monthly downloads across LangChain and LangGraph. **[S][V]** [TechCrunch](https://techcrunch.com/2025/10/21/open-source-agentic-startup-langchain-hits-1-25b-valuation). Downloads are not paying production use.
- Temporal argues that LangGraph checkpoints are not full durable execution and shipped a plugin to run LangGraph on Temporal (July 2026). **[S][V]** [Temporal blog](https://temporal.io/blog/temporal-langgraph-plugin-durable-execution). This is a competitor's framing.
- n8n reached a reported $5.2B valuation in May 2026 after SAP invested and planned to embed it in Joule Studio. **[S]** [Bolsamania release](https://www.bolsamania.com/nota-de-prensa_email/mercados/n8n-valuation-doubles-to-52bn-as-sap-makes-strategic-investment-and-plans-to-embed-the-ai-platform-into-joule-studio--22470787.html). Its ARR is uncertain: about $40M disclosed as of August 2025 versus a third-party estimate of $100M in April 2026. **[S]** [Value Add VC](https://valueaddvc.com/blog/n8n-valuation-2026-5-2b-40m-arr-and-how-it-compares-to-zapier-and-make), [Sacra](https://sacra.com/c/n8n/)
- OpenAI launched AgentKit on October 6, 2025, posted a deprecation notice for the visual Agent Builder and Evals on June 3, 2026, and removes them on November 30, 2026, which is 24 days from this note. Named destinations are the code-first Agents SDK and natural-language Workspace Agents. **[S]** [MCP.Directory](https://mcp.directory/blog/openai-agentkit-deprecation-2026). Forum users confirm the shutdown date and migration pain, and one said little support followed launch. **[P]** [OpenAI forum](https://community.openai.com/t/deprecation-notice-agent-builder/1382650). OpenAI's own page returned 403 to me. No official reason or usage data was found.

### Inferences
- Temporal's numbers include non-agent use. Netflix and JPMorgan were named as customers, but the article does not split agent revenue, so the share attributable to agent workflows is unknown.
- Durable execution saves state whether the path is fixed or chosen by a model. So its traction proves demand for reliability across steps, not for predefined business process.
- Agent Builder's closure cuts against "buyers want drawn workflow graphs." It does not cut against workflows, because OpenAI kept code and natural-language routes for expressing them. The likely loser is the hosted canvas, though no official reason confirms this.
- The thesis survives in one important way: Temporal is a horizontal primitive that captured far more visible value here than most named workflow-authoring products. Whether that generality can be copied by a solo builder is another question, because Temporal's advantage is hard infrastructure, not a thin wrapper.

### Gaps
- I found no reliable Inngest traction data. Only a comparison blog turned up, so no claim is made about it.
- I found no independent production-usage number for LangGraph. A figure of 12M daily executions on one site was uncited and is excluded.
- I could not confirm any Agent Builder adoption numbers beyond launch testimonials.

## What is the cost of the microservice approach for an agent?

### Takeaway
Composition knowledge does not vanish when tools are general. It moves to the model, to prompts, or to a human, and benchmarks show that this is where agents lose the most. The software microservices cases are useful only as a warning about granularity. They are weak analogies, and Prime Video does not show what it is usually cited for.

### Cited Findings
- EnterpriseOps-Gym (arXiv, March 2026): across 1,150 expert-curated stateful enterprise tasks and 14 frontier models, the best success rate was 37.4%. Giving agents human-written oracle plans raised performance by 14 to 35 percentage points, and the authors conclude that strategic reasoning is the main bottleneck. The best model correctly refused infeasible tasks 53.9% of the time. **[P, abstract]** [arXiv](https://arxiv.org/abs/2603.13594)
- IBM's VAKRA analysis (April 2026) places failures in tool selection, arguments, values, and final synthesis. Accuracy fell as hops grew, and most models lost accuracy when a policy restricted the most relevant source. Some models also made correct calls but gave wrong final answers. **[P via a proxy mirror]** [Hugging Face canonical URL](https://huggingface.co/blog/ibm-research/vakra-benchmark-analysis). The error percentages are in chart images, so I have none.
- Anthropic (September 2025) calls thin API wrappers a common mistake and recommends combining operations, such as one `schedule_event` tool rather than separate list and create calls. It also warns that more tools do not always improve outcomes. **[P]** [Anthropic](https://www.anthropic.com/engineering/writing-tools-for-agents)
- Arize's GitHub eval (500 trials, one model, 25 tasks, vendor-run) found correctness in a tight band from 0.826 to 0.845, with the no-skill shell baseline highest. Skills improved cost and latency rather than correctness. It warns that a proprietary internal CLI would likely need a skill or MCP because the model lacks pretraining on it. **[P][V]** [Arize](https://arize.com/blog/mcp-vs-cli-skills-for-agents-what-our-eval-found-and-which-you-should-use/)
- Compounding arithmetic: 20 steps at 95% each gives about 36% end to end. This is a calculation, not a measurement. **[S, arithmetic rechecked by me]** [LayerLens excerpt](https://layerlens.ai/blog/multi-agent-evaluation-system-failure)
- Segment (2018, verified): it consolidated over 140 per-destination services into one. Overhead grew linearly with each destination, and shared-library updates forced broad redeploys and version drift. It admits losing fault isolation and some cache performance. **[P]** [Twilio Segment](https://www.twilio.com/en-us/blog/developers/best-practices/goodbye-microservices/)
- Prime Video (2023, verified with limits): the team's serverless monitoring design hit a scaling limit at about 5% of expected load, and moving components into one process cut infrastructure cost by over 90%. **[S, excerpts of original]** [Michael Tsai](https://mjtsai.com/blog/?p=39291). Scope was one monitoring tool, not Prime Video as a whole. **[P]** [The Stack](https://www.thestack.technology/amazon-prime-video-microservices-monolith/). Adrian Cockcroft attributes the costs to frequent Step Functions transitions and chatty S3 calls, and says the result is still a microservice. **[S]** [Michael Tsai](https://mjtsai.com/blog/?p=39291). The original URL now redirects to a general Amazon page.

### Inferences
- The oracle-plan result is the strongest technical objection: same tools, large gain from process knowledge. Two limits apply. Those plans are task-specific and human-written, so they do not prove that a reusable stored workflow delivers the same lift. And 14 to 35 points still leaves many failures.
- "When and how to combine tools" is a workflow by definition. A tool catalog without that knowledge defers the capture rather than avoiding it.
- Anthropic's `schedule_event` shows that good tools already embed small workflows. The boundary is a spectrum, so "microservice versus workflow" is partly a false choice.
- Compounding hits both designs if each step uses a model. Fixed code paths reduce it only where steps become deterministic. It should not be presented as a penalty unique to microservices.
- Prime Video is awkward for this argument, because the costly part was per-step orchestration in a workflow engine. It warns against fine-grained orchestration at high volume, whichever camp that embarrasses. Segment and Prime Video concern deployment topology and operations, not agent knowledge. Use them for "granularity has a price," not "workflows beat microservices."
- Segment's shared-library pain may be softer in a single monorepo with a shared kit, because one owner can update everything together. Its per-destination overhead lesson still applies to many narrow services.

### Gaps
- I found no measured study on tool-ordering knowledge specifically, and CRMArena did not surface in my search.
- High-end failure rates such as 35 to 65% for long workflows came from a compilation with unclear methods and are excluded.

## What do credible practitioners say on this exact question?

### Takeaway
None of the people checked frame it as this binary. Their combined position is general primitives plus packaged procedure, with fixed workflows when a task is well defined. That undercuts the thesis's stated reason more than its practical instinct.

### Cited Findings
- Anthropic, "Building effective agents" (December 2024): "workflows offer predictability and consistency for well-defined tasks." Agents suit cases needing flexibility and model-driven decisions at scale, and teams should choose the simplest solution that works. **[P]** [Anthropic](https://www.anthropic.com/engineering/building-effective-agents). The page now notes that the tooling has since changed.
- Anthropic, Agent Skills (October 2025, updated December 2025): skills are folders of instructions, scripts, and resources that capture procedural knowledge, compared to an onboarding guide for a new hire. They can teach multi-step workflows using external tools, and Anthropic plans to explore how they complement MCP rather than replace it. **[P]** [Anthropic](https://www.anthropic.com/engineering/equipping-agents-for-the-real-world-with-agent-skills)
- Simon Willison (October 2025) praises skills as simple Markdown telling a model how to do something, suggests they may matter more than MCP, says almost everything he might do with MCP can be done with a CLI, and notes that the folder can move across agent tools. **[P]** [Willison](https://simonwillison.net/2025/Oct/16/claude-skills/). In November 2025 he said CLI utilities and libraries work better for him than MCP with coding agents. **[P]** [Willison](https://simonwillison.net/2025/Nov/4/code-execution-with-mcp/). The same post covers Anthropic's idea of letting models wire MCP tools together in code.
- Andrej Karpathy (about February 24, 2026) reportedly called CLIs exciting because they are legacy technology, showed an agent building a Polymarket dashboard, and urged builders to make products for agents. **[S, not verified on X]** [gu-log](https://gu-log.vercel.app/en/posts/en-clawd-picks-20260225-karpathy-cli-for-agents), which links [the post](https://x.com/karpathy/status/2026360908398862478). I could not open X, so the wording should not be quoted as verified. It is about interfaces, not workflows versus tools.
- YC's Lightcone (November 2024) argues that vertical agents can draw on labor budgets, with summaries saying startups should replace whole workflows. **[S, summaries, not a transcript]** [Virtualization Review](https://virtualizationreview.com/Articles/2024/12/05/The-Future-of-AI-Follow-the-Money.aspx), [Recall summary](https://www.recall.it/summary/artificial-intelligence/why-vertical-ai-agents-could-be-10x-bigger-than-saas). It is two years old and comes from investors, and I did not verify exact wording.

### Inferences
- "Workflows are abstract and hard to reproduce" runs against Anthropic's definition, under which a workflow is the predictable, repeatable form. What is hard to reproduce is a tacit human process, which is a capture problem, not a property of workflows.
- Skills are cheap, portable, plain-text workflow capture. If a Markdown file can hold procedure, the cost argument for avoiding workflow capture weakens sharply.
- Willison and Karpathy lend real support to the thesis on the capability side, in that general composable CLIs beat elaborate protocol wrappers for a developer. Neither says to stop capturing procedure, and Willison's enthusiasm for skills implies the opposite.

### Gaps
- I found no verified statement from Karpathy, Willison, or YC partners directly answering "microservices or workflows." Attributing such a view to them would be invented.

## Under what conditions is the thesis clearly right? Does a personal repo generalize to a company?

### Takeaway
The thesis holds best for one technical owner with varied, long-tail tasks and a capable agent. It does not transfer to a company where process, permission, and accountability are the product. Stable high-frequency tasks are a poor example for the thesis, because that is where fixed workflows are most justified.

### Cited Findings
- Anthropic's guidance favors fixed paths for well-defined tasks and dynamic agents for flexible ones. **[P]** [Anthropic](https://www.anthropic.com/engineering/building-effective-agents)
- Arize's eval favored CLIs for local developer work with a well-known tool, and MCP for remote proprietary tools, OAuth, shared state, and enterprise access control. **[P][V]** [Arize](https://arize.com/blog/mcp-vs-cli-skills-for-agents-what-our-eval-found-and-which-you-should-use/)
- Willison describes building a useful domain agent with a folder of Markdown and a few scripts, while stressing that it needs a safe execution environment. **[P]** [Willison](https://simonwillison.net/2025/Oct/16/claude-skills/)
- a16z's 2025 CIO survey found a shift toward buying third-party apps, with internal tools described as hard to maintain and rarely a business advantage. Regulated sectors are the stated exception. Agentic workflows also made model swaps harder. **[P][V, investor]** [a16z](https://a16z.com/ai-enterprise-2025/)
- This repo's rules define a microservice as one job Victor recognizes, built by calling listed atom CLIs. The working tree also contains `factory/lib/flows/job-applier.mjs`, and a recent commit shows pipeline runs on `/flows`. **[P, local]** `CLAUDE.md`, `git status`, `git log`. I did not read `ARCHITECTURE.md` or the flow code.

### Inferences
- Conditions favoring the thesis: one owner who holds the process in their head, no approvals beyond self, low cost of failure, tasks that recur in changing combinations, and capabilities the model can discover through `--help`.
- Conditions against it: multiple actors, irreversible actions, audit needs, proprietary systems the model has not seen, or a fixed task at high volume. A stable high-frequency task should be frozen into a deterministic path to save tokens and errors. This revises the framing that stable frequency favors microservices.
- A solo repo escapes approvals and policy capture because the owner supplies them live. Companies cannot rely on that, so the personal result does not generalize. Solo evidence is also survivor-biased toward strong technical users.
- In this repo's own vocabulary, a microservice is already a named workflow over atoms. "Microservices over workflows" here really means "package each workflow as a callable job with a contract, on top of reusable atoms." That is defensible, but it is a different thesis from the one stated.

### Gaps
- I found no data comparing solo and company outcomes for either approach. This section relies on reasoning from adjacent evidence.

## Business judgment: where do value and defensibility land?

### Takeaway
Thesis as stated: wrong on its reason, incomplete on its conclusion, and a false choice in practice. A surviving version is "capture reusable capabilities as units, and capture procedure as a separate, versioned, testable layer." Value is most defensible at the two ends, hard infrastructure and company-specific context, while thin tools and generic workflow templates in the middle are both exposed.

### Cited Findings
| Layer | Evidence | Direction |
|---|---|---|
| Thin generic tools | Anthropic web fetch has no extra fee and code execution is free with current search or fetch tools. [Anthropic](https://platform.claude.com/docs/en/about-claude/pricing) | Margin falling |
| Deep standalone capability | Exa and Parallel at about $2B, reported. [Media Copilot](https://mediacopilot.ai/exa-2-2-billion-valuation-who-pays-content/), [Sourcery](https://www.sourcery.vc/p/breaking-ex-twitter-ceos-new-2b-web) | Investor confidence, unproven margins |
| Reliability infrastructure | Temporal at $12.55B and a run rate over $250M, company-claimed. [TNW](https://thenextweb.com/news/temporal-550m-series-e-12-55bn-valuation-lightspeed) | Strong |
| Hosted workflow canvas | Agent Builder leaves the platform on November 30, 2026. [MCP.Directory](https://mcp.directory/blog/openai-agentkit-deprecation-2026), [forum](https://community.openai.com/t/deprecation-notice-agent-builder/1382650) | Weak at one major vendor |
| Generic workflow templates | Cowork plugins coincided with a software selloff, with causation disputed. [Implicator](https://www.implicator.ai/software-lost-300-billion-in-a-day-anthropic-was-just-the-excuse/) | Exposed |
| Outcome-priced vertical jobs | Sierra's claimed ARR and outcome pricing. [Sierra](https://sierra.ai/blog/better-customer-experiences-built-on-sierra), [Sierra pricing post](https://sierra.ai/blog/outcome-based-pricing-for-ai-agents) | Strong, but funded and young |
| Company context and governance | Frontier sells it, and McKinsey links redesign to returns. [InfoQ](https://www.infoq.com/news/2026/02/openai-frontier-agent-platform), [Aktagon](https://signals.aktagon.com/articles/2025/12/the-state-of-ai-in-2025-agents-innovation-and-transformation/) | Strong demand, contested owner |

### Inferences
- **Strongest objection:** process knowledge measurably changes outcomes with tools held constant (EnterpriseOps-Gym), and successful enterprise returns correlate with workflow redesign. Capturing only tools leaves that value uncaptured.
- **Weakest objection, do not lean on it:** Prime Video and Segment as proof against microservices for agents, and the MIT 95% figure as proof about workflows. The first pair is an analogy with a topology mismatch, and the second is soft on definition.
- **Where the thesis survives:** generality does aid reuse across unforeseen tasks. Hand-drawn workflow products can die quickly. Generic workflow templates commoditize as easily as tools. Models can improvise composition for popular, well-known tools (Arize). Temporal shows that a horizontal primitive can capture large value.
- **Decision rule:** make a tool when the need is a reusable deterministic capability. Write a workflow or skill when sequence, policy, or approvals are what makes the result correct. Freeze a path into code once it is stable and frequent. Sell or defend only what includes proprietary context, integrations with write access, accountability, or hard infrastructure.
- **What would change this view:** models scoring well on stateful enterprise benchmarks without plans, or evidence that outcome-priced vendors are losing to generic agents plus MCP tools. Either would strengthen the thesis substantially.

### Gaps
- Private valuations and company-reported ARR are weak proof of defensibility, and this market is under two years old in most categories. No longitudinal retention or margin data was found for workflow-capture or tool-capture businesses.
- No evidence yet settles who will own the context layer: model labs, systems of record such as SAP, or vertical applications.
