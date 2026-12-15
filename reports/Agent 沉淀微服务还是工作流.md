# 别选边，工具存能力，工作流存判断

你的做法大体可行，但理由不成立。"workflow 抽象、难复刻"被实验部分推翻，curated 的程序性知识把通过率提高了 16.6 个百分点，而且抽象的计划模板胜过了具体的执行历史。真正脆弱的是字面录屏回放和 agent 未经校验自写的程序。"microservices 非常通用"也只对了一半，工具的确更可重复，但公开生态里的工具大多是薄封装，你自己 repo 的 18 个 atom 里有 14 个只有一个消费者。更关键的是，tool-factory 已经在沉淀 workflow，每个 pipeline 都同时有 `run` 脚本和 `SKILL.md`。所以正确的说法是 atom 存确定性能力，microservice 存有名字的 job，SKILL.md 存顺序和判断。有公司在沉淀工具，Composio、Arcade、Exa、Speakeasy 都是，但它们卖通用连接器或 API，不是从自己的重复工作里长出工具。把重复工作校验后变成带 contract 的工具，我只找到 Amazon 的一篇论文和几个窄功能，没有找到成型产品。"很多 YC 公司"也要打折，严格口径约 10 家，占 2023 到 2026 年 2,535 家的 0.39%。最该先做的改动只有一个，给 job 记日志，因为现在你的 run log 回答不了这个问题。

证据标签如下。[实验] 是受控基准，多数是未经同行评审的 2026 年 arXiv 预印本。[生产] 是生产数据。[厂商] 是利益相关方自述。[报道] 是二手报道。[本地测量] 是我今天在你的 repo 和 `runs.jsonl` 上跑出来的结果。[推断] 是我的判断，没有被单独测量过。

## 前提要修正，严格做 workflow 沉淀的 YC 公司只有约 0.4%

我们手头的公司研究对 2,535 家 YC 公司做了两轮正则加人工分类，核心卖点是捕获并复用的公司，历史上共 10 家。这个数字是研究笔记里算出来的，数据源是 [YC 目录镜像](https://yc-oss.github.io/api/companies/all.json)，公司描述由创始人自写，可能过时。把漏检算进去的严格上限约 25 家，算上功能级采用者和模糊宣传约 50 家，也就是 2%。这两个上限是 [推断]，召回率没有测过。这个方向确实在升温，10 家里有 4 家来自 2026 年批次，但样本太小，一个批次就能改变图景。

这个类别内部其实是三门生意。Sola 和 Cyberdesk 真的捕获后复用，Skyvern 和 Stagehand 把运行结果编译或缓存成代码，Mem0 这类只存上下文。Scribe、Tango、n8n 常被算进来，但都不符合严格定义。公司明细如下，除标注外都是公司自述。

| 沉淀什么 | 公司 | 存储物 | 和你的差别 |
|---|---|---|---|
| 人或 agent 的工作流程 | [Sola](https://www.sola.ai/series-a-announcement)、[Method](https://withmethod.ai/)、[Glen](https://www.tryglen.com/)、[GodHands](https://godhands.ai) | bot、YAML、Markdown skill、playbook | 存程序，不存带 contract 的工具 |
| 把一次运行编译成代码 | [Skyvern](https://www.skyvern.com/blog/asking-ai-to-build-scrapers-should-be-easy-right/)、[Cyberdesk](https://news.ycombinator.com/item?id=44901528)、[Stagehand](https://docs.stagehand.dev/v3/best-practices/caching) | Playwright 脚本、PyAutoGUI、动作缓存 | 限于浏览器和桌面，失败时回退到模型 |
| 通用工具目录 | [Composio](https://composio.dev/pricing)、[Arcade](https://www.arcade.dev/)、[Exa](https://exa.ai/blog/announcing-series-b) | 连接器、hosted API | 多租户，解决 OAuth 和权限，你不需要这些 |
| 从 spec 生成多端工具 | [Speakeasy](https://www.speakeasy.com/docs/sdks/core-concepts)、[CLI Printing Press](https://github.com/mvanhorn/cli-printing-press) | SDK、CLI、MCP、skill | spec 描述远程 API，你的 manifest 描述本地能力 |
| agent 自己积累 | [Hermes Agent](https://hermes-agent.nousresearch.com/docs/user-guide/features/skills)、[gstack /skillify](https://github.com/garrytan/gstack)、[Zep](https://arxiv.org/html/2611.01386) | 几乎都是 skill | 不要求类型化 contract 和测试 |
| 把 SOP 编译成校验过的工具 | [Amazon 告警分诊系统](https://arxiv.org/abs/2607.08010) | 带版本的工具 | 最接近你的方向，但是单一系统的论文 |

没有找到和你形状一样的东西，也就是两层组合、`kind` 决定缓存测试成本和防护。这是一次搜索的结论 [推断]，搜索证明不了不存在。

## "workflow 难复刻"只对字面回放和未校验的自写程序成立

程序性知识本身能迁移。SkillsBench v4 用 87 个任务和 18 种模型配置测得，curated skill 把平均通过率从 33.9% 提到 50.5% [实验]([SkillsBench](https://arxiv.org/abs/2602.12670))。Agent Workflow Memory 自动归纳的文本工作流在 WebArena 上达到 35.5%，高于人写工作流的 33.0% 和基线的 23.5% [实验]([AWM](https://arxiv.org/html/2409.07429))。Agentic Plan Caching 在 FinanceBench 上，过滤后的计划模板得分 85.50%，完整历史只有 72.00%，抽象版反而更好 [实验]([APC](https://arxiv.org/abs/2506.14852))。这和你的直觉正好相反。

对你的论点最不利的是 EnterpriseOps-Gym。1,150 个有状态企业任务、14 个前沿模型，最好成绩只有 37.4%，给同样的工具加上人写的 oracle 计划后提高 14 到 35 个百分点 [实验]([EnterpriseOps-Gym](https://arxiv.org/abs/2603.13594))。工具不变，知识变了，结果就变了。这里的限制是那些计划针对单个任务且由人写成，所以它不能证明存下来的工作流也有同样增益 [推断]。

你的担心有一部分是对的，但问题出在别处。同一个 SkillsBench 里，agent 自写的 skill 比不用 skill 还低 8.1 到 11.5 个百分点，同配置下 curated 版高 18.2 到 24.8 个百分点 [实验]([SkillsBench v4](https://arxiv.org/html/2602.12670v4))。98 个公开软件工程 skill 的平均通过率只从 76.6% 变到 76.9%，92 个没有显著效果 [实验]([SWE-Skills-Bench](https://arxiv.org/abs/2603.15401))。跨网站迁移也很弱，AWM 在 Mind2Web 上跨站任务成功率接近零 [实验]([AWM](https://arxiv.org/html/2409.07429))。回放这条路的公开数字也很少，没有一家公司公布回放成功率，Skyvern 只公布了提速和省钱 [厂商]([Skyvern](https://www.skyvern.com/blog/asking-ai-to-build-scrapers-should-be-easy-right/))。Pig 两次尝试通用行为缓存后，目录条目已变成沙箱公司 ([目录](https://yc-oss.github.io/api/companies/all.json), [Butter Show HN](https://news.ycombinator.com/item?id=45737948))。这是单个案例，转型原因也没有公开。

定义上也有问题。Anthropic 的用词是 "workflows offer predictability and consistency for well-defined tasks" ([Anthropic](https://www.anthropic.com/engineering/building-effective-agents))。难复刻的是人脑中的隐性流程，这是捕获问题，不是 workflow 的属性 [推断]。

## "工具通用"混淆了可重复和通用，代码也会漂移

工具确实更可重复。Compiled AI 的编译产物可复现性是 100%，运行时推理是 95%，盈亏平衡约 17 次事务 [实验，厂商自评]([Compiled AI](https://arxiv.org/html/2604.05150v1))。Amazon 把 44 节点 SOP 的重复步骤编译成工具后，生产 p50 延迟降 42%，在 1,500 条历史告警上端到端错误最多降 53% [生产，厂商自评]([Amazon](https://arxiv.org/abs/2607.08010))。这是工具路线最强的证据，但这些工具成功的原因是贴着一个环境的 schema 和标注案例构建，不是通用。它的起点也正是一份 workflow。

通用性的证据弱得多。116 个官方 MCP server 中 92% 是裸 API 封装，中位只暴露 19% 的操作 [实验]([From REST to MCP](https://arxiv.org/abs/2507.16044))。六个市场的 server 有 21.9% 超过一年不活跃 [实验]([Guo et al.](https://arxiv.org/html/2509.25292v1))。Arize 的 500 次试验里，什么都不存的 shell 基线正确率 0.845，MCP 0.834，两种 skill 0.833 和 0.826 [厂商]([Arize](https://arize.com/blog/mcp-vs-cli-skills-for-agents-what-our-eval-found-and-which-you-should-use/))。这个结果只适用于 GitHub 这种模型已经熟悉的工具，Arize 自己也说私有 CLI 很可能需要 skill 或 MCP。

工具数量也有成本。HumanMCP 测得候选工具从 10 个增到 100 个，Top-1 命中率从约 98% 掉到约 88% [实验]([HumanMCP](https://arxiv.org/pdf/2602.23367))。一个语音平台上 Haiku 4.5 在 10 个工具时 91%，15 个时 87% [生产]([Rodrigues and Vas](https://arxiv.org/html/2606.30317v1))。Anthropic 报告 58 个工具在对话开始前就占约 55K token [厂商]([Anthropic](https://www.anthropic.com/engineering/advanced-tool-use))。CLI 和 MCP 孰优的厂商测评互相矛盾，不值得据此决策 ([Scalekit](https://www.scalekit.com/blog/mcp-vs-cli-use), [Nordic APIs](https://nordicapis.com/mcp-vs-cli-which-is-better-for-agentic-ai/))。

代码同样会漂移。SkillShift-Bench 的执行层变化下，文本工作流 AWM 总体 35.29、变化后 16.90，可执行技能 ASI 总体 36.29、变化后 15.79，二者损失相当 [实验]([SkillShift-Bench](https://arxiv.org/html/2610.33528))。这是唯一的直接比较，数字来自我们对一张错位表格的重新对齐，没有 no-skill 对照，也只测浏览器任务，稳定 API 上的工具没有测过。PreAct 还记录了回放 100% 覆盖但任务失败的程序，存储前校验值 1.75 到 2.6 个任务 [实验，厂商]([PreAct](https://arxiv.org/pdf/2606.17929))。纯规则也有上限，发票抽取只用 regex 的 KILE 是 20.3%，加一次受限模型调用后 80.0% [实验，厂商]([Compiled AI](https://arxiv.org/html/2604.05150v1))。

综合这些研究，比"工作流还是工具"更能预测效果的是三件事，谁写的、存之前校验过没有、运行时有没有回退。这是跨设计的综合 [推断]，没有研究在同一任务集上同时对比文本程序、代码工具和无记忆三个条件。

## 你的 repo 已经给出答案，你在沉淀 workflow，只是没计量

下面都是 [本地测量]，时间是 2026-11-06，`runs.jsonl` 覆盖 2026-10-25 到今天，约 5,190 条。

| 问题 | 测量结果 | 来源 |
|---|---|---|
| 程序写在哪 | 5 个 pipeline 都同时有 `run`（共 1,178 行）和 `SKILL.md`，6 个 microservice 的 SKILL 共 387 行，`writing-style` 只有 SKILL | `microservices/*` |
| atom 是否通用 | 18 个 atom 中 4 个有 2 个以上消费者，14 个只有 1 个 | 各 `manifest.json` 的 `uses` |
| 共享 atom 的用量 | `digest`、`transcribe`、`download`、`find-url` 合计 24 次调用，占 0.46% | `runs.jsonl` |
| agent 直调 atom | 约 907 次没有 caller，占 17.5%，其中 `page-record` 455 次，`motion-trace` 107 次 | `runs.jsonl` |
| job 级可观测性 | 只有 7 条 job 级记录，全是从 dashboard 发起的 youtube。`ui-clone` 7 天显示 0 次运行加 4,015 次 atom 调用 | `runs.jsonl`，`factory status` |
| 程序的测试 | 只有 youtube 有 `test/skill-form.sh`。`kind: skill` 的 `tests` 字段是 null，`rules.mjs` 只检查 SKILL.md 是否存在 | `factory/lib/registry.mjs`，`factory/lib/rules.mjs` |
| 重复工作长什么样 | `harvest` 扫 101 个 session，门槛是 3 个 session 加 2 个对象，留下 2 个候选，HTML 多方案后再构建对应 `design-shotgun`，CI 绿后合并再验线上对应 `land-and-deploy` | `~/.local/share/tool-factory/harvest/latest.json` |

这些数字的含义是 [推断]。第一，你的 microservice 就是一个 workflow 加上 contract。`site-clone/SKILL.md` 里有门禁、顺序、停止条件，还有 gsap.com 和 Shopify 上踩过的坑。这正是可迁移的判断，而且它明说干净的 diff 不等于克隆正确，和 PreAct 的发现一致。第二，atom 现在的主要价值是可测试、可缓存、可计费，通用性还没有被证明。这里有一个反方解释，repo 只有 12 天的日志，又被两个克隆循环占满，共享比例会随时间变化。直调的 907 次也说明 atom 能脱离 `run` 单独工作，不过 site-clone 的 skill 本身就要求这样调，所以这些调用大多还是同一个 job。第三，`harvest` 那两个候选都是"顺序加判断"，都已有 skill 覆盖，都不需要新 atom。这只是一次 Sonnet 调用的 2 个样本，而且那个 worktree 还没提交，只能当作提示，不能当作结论。

这个结论也不能外推到公司。你的论点成立的条件是一个技术负责人、审批由本人当场给出、失败成本低、任务组合多变。公司里审批、权限、问责本身就是产品，所以 Sierra 按结果收费 [厂商]([Sierra](https://sierra.ai/blog/outcome-based-pricing-for-ai-agents))，OpenAI Frontier 要派工程师帮客户设计流程 [报道]([InfoQ](https://www.infoq.com/news/2026/02/openai-frontier-agent-platform))。通用模板和通用工具都在被压价，Anthropic 的 web fetch 已不额外收费 ([定价](https://platform.claude.com/docs/en/about-claude/pricing))。你的论点在商业上最好的证据是横向基础设施，Temporal 报道估值 $12.55B，但它的收入没有拆出 agent 占比，而且它卖的是硬基础设施，不是薄封装 [报道，公司自述]([TNW](https://thenextweb.com/news/temporal-550m-series-e-12-55bn-valuation-lightspeed))。OpenAI 计划在 2026-11-30 移除可视化 Agent Builder，来源是二手页面和论坛，官方没有说明原因 ([MCP.Directory](https://mcp.directory/blog/openai-agentkit-deprecation-2026), [论坛](https://community.openai.com/t/deprecation-notice-agent-builder/1382650))。它只说明画布可能弱，不说明 workflow 弱，代码和自然语言路线都保留了。

## 对 tool-factory 的建议，先计量，再改规则，不建回放引擎

下表按优先级排序。这些建议都是 [推断]，依据见前文。

| # | 动作 | 改哪里 | 完成的判据 |
|---|---|---|---|
| 1 | 每次 `run` 写一条 job 级记录，含 job、verb、结果、停止原因、轮数、caller | `factory/lib/runs.mjs` 和各 `run` | 跑一次 `ui-clone rebuild` 后，`factory status` 的运行数不再是 0 |
| 2 | 改写论点，atom 存能力，microservice 存 job，SKILL.md 存顺序和判断。同时修正"skill docs derive from manifest"，SKILL.md 其实是手写的 | `ARCHITECTURE.md`，`CLAUDE.md` | 文档和 `rules.mjs` 的行为一致 |
| 3 | 给 `harvest` 候选加一个建议层级，默认不沉淀，第三次重复写 skill，步骤确定、可校验且频繁时再冻结成 `run` 或 atom | `microservices/harvest`，`contracts/job-candidates.schema.json` | 每个候选都带层级和理由 |
| 4 | atom 也用"第二消费者"规则，新逻辑先放 `run`，有第二个消费者再抽。例外是 `model` 和 `act`，它们需要预算和防护，仍然做成 atom | `CLAUDE.md`，`ARCHITECTURE.md` | 新 atom 的 PR 能说出第二个消费者或 kind 上的理由 |
| 5 | 把 `skill-form.sh` 的做法推广到 `site-clone`、`ui-clone`、`writing-style`，有 skill 和无 skill 各跑一次对比。这要花钱，只在 SKILL.md 改动时跑 | `microservices/*/test` | 每个 SKILL 都有证明其增益的结果，没增益的删 |
| 6 | MCP 默认只暴露 microservice 的 13 个 verb，atom 走 CLI 和 skill，目前共 38 个 | 各 `manifest.json` 的 `adapters` | 工具选择错误率和启动 token 都下降，否则回滚 |

第 1 条排最前，因为其他几条都依赖它。现在你没法回答一个 job 是否被复用、复用时是否成功。第 3 条的频率阈值是经验值，17 次的盈亏平衡来自厂商的单一实验，只能当量级参考。第 4 条会改一条现有规则的执行方式，是你要拍板的产品判断，不改的默认后果是 atom 继续比需要的多。第 6 条的依据多来自小模型，你常用的模型可能不受影响，所以要测，不要直接假定。

有几件事不建议做。不要建录屏回放引擎、工作流 DSL 或可视化编排器，理由是 Pig 的转型、Workflow Use 的 [早期状态](https://github.com/browser-use/workflow-use)，以及没有任何公开成功率。`harvest` 保持只提议不自动写入，SkillsBench 的自写结果是负的，Hermes 默认自由写入的做法不适合你。不要重命名 microservice，这个词确实不是行业类别，市场说 tools、skills、MCP servers ([Parallel](https://parallel.ai/articles/mcp-vs-skills-vs-clis))，而且你的单元是本地 CLI，不是服务进程。但 commit `fe231b3` 刚把 tools 改成 microservices，再改一次不值得，对外写 agent tools 就够了。不要把 SKILL.md 写长，Agent Skills Can Be Harmful 里，过量程序占效率退化的 62.6% ([arXiv](https://arxiv.org/abs/2608.11888))。这是案例计数，不是发生率。

## Conclusion

原来的问题是该存哪种东西。证据指向的问题是什么时候把一种东西升级成另一种。阶梯是 nothing、skill、`run`、atom，每升一级都要有重复次数和校验结果作为依据。升级环节在公开产品里基本是空白，产品都停在 skill 这一级，我的解释是它便宜，也不需要校验 [推断]。你已经有最难的两半，`factory test` 这个强制关卡和 `harvest` 这个重复探测器。把这两半接起来，比再加 atom 更符合你实际的工作方式 [推断]。

有两类证据会改变这个判断。如果模型不靠计划也能在 EnterpriseOps-Gym 这类有状态基准上拿到高分，你的原始论点就会强很多。如果 job 级日志跑两三个月后，共享 atom 的比例明显上升，而 SKILL.md 的对比测试显示没有增益，那也应该转向工具优先。目前没有研究在真实用户的跨周使用中测过这件事，你的 `runs.jsonl` 补上第 1 条之后，会是我们能拿到的最直接的数据。
