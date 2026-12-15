# F6 round 1 findings (root triage of the swarm at a74ea35)

All gates and lanes 1 to 10 passed, and the dependency audit passed. Fix these, test-first where code. Then regenerate the review media last, at your final code head.

## Fix
1. **One corrupt run-log line zeroes the whole week** (runs.mjs:47, status.mjs:44). Build the history from every readable line, and surface the unreadable ones: a count and the first line number, in the model and as a banner. The budget stays "unknown", because the hook and kit fail closed on a corrupt log. The page must never show real zeros for data it could not read. Test it in status.test.mjs with a fixture that has one corrupt line among good ones. (Lane 12.)
2. **Tools look idle when Victor runs them directly.** `tools/<x>/run` writes no tool line, and only `factory run` and MCP do. So the youtube card says "0 runs in 7 days" after real runs (lane 2 to 10 note). Root decision: a tool's activity comes from the atom lines whose `caller` is that tool, in addition to any tool lines. Count one tool run per distinct invocation where you can tell. If you cannot tell, show "N atom calls" honestly. Failures come from those lines too. Keep the "calls" tile free of double counting. Test with fixture lines that have caller=youtube and no tool line. (Lanes 2 to 10.)
3. **Spend label.** The tool card's "$X spent" needs its window ("7 days"). (Lane 12.)
4. **Budget 0 meter.** `TOOL_FACTORY_BUDGET_USD=0` renders a red bar of width 0. Show it as "no model spend allowed" instead. (Lane 12.)
5. **Skill tools show empty run stats.** Skill tools never run through the factory. Show "skill only, used by the agent" in place of runs and spend. (Lane 12.)
6. **A non-array links.json crashes status** (status.mjs:64). The dashboard then returns 500. Treat it like an unreadable log: report it, and show links as unknown. This predates F6, but F6 renders it. (Lane 11.)
7. **Framing.** Send `Content-Security-Policy: frame-ancestors 'none'` (or X-Frame-Options DENY) on the page. (Lane 11.)
8. Remove the double blank line at factory/lib/doctor.mjs:32-33. (Lane 11.)

## Then: regenerate the review media at your final code head
Recapture lanes 2, 3, 7, and 8 into `docs/plans/media/f6-review-<slug>.png` from a data home seeded with real runs (call the tools directly so finding 2 shows), plus `docs/plans/media/f6-review.mp4` at 30 to 60 s. A screenshot sequence is acceptable. Say so in the PR body, along with the head SHA it shows. If the built-in browser can record motion, or you can capture frames of real interaction (expanding a row, toggling dark mode), prefer that.

## Dismissed, with reasons
- Health dots reflect binaries, not failure rate. That is the doctor's meaning of health, and failures have their own column.
- The plan's F6 perf baseline line ("trunk lacks status") is wrong. The root carries it to the docs follow-up.
- The median includes cache hits, by design.
