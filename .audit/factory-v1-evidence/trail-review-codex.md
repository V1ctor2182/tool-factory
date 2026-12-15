- `2026-10-26T00:26:39Z`. “All six STACK-READY” still leaves F2 and F6 awaiting Victor’s review. It does not mean the plan’s approval and completion boxes are satisfied.

- `2026-10-26T00:22:22Z`. F6 explicitly added behavior but received one verifier instead of the required fresh full swarm. Rerunning ten live scenarios does not replace the two independent audit lanes.

- `2026-10-25T23:10:27Z`, `23:35:20Z`, and `23:58:48Z`. The coordinator grouped live lanes into fewer agents, ultimately assigning all nine dashboard browser lanes to one agent. F4 also carried earlier performance results instead of rerunning them after changes.

- `2026-10-25T23:36:16Z`. The root approved its own final act-rule change instead of obtaining an independent verifier. At `23:49:11Z`, that rule’s test broke when podcast entered the stack, exposing a missed integration assumption.

- `2026-10-25T20:51:51Z`. The root changed lane 3 from BLOCKED to PASS using a download probe. The original capture does show `no_captions`, but the added evidence points to an audio file rather than a saved command, output, and exit-code capture.

- [F6 performance report](/private/tmp/swarm-f6r2/worker-13/f6-perf.txt). The advertised 25 ms page load measures `curl`, and the report explicitly excludes client rendering. The [owner’s final self-check](/private/tmp/f6r1-cap/f6-selfcheck.txt) reports a separate 73 ms browser render, so the verdict conflates two measurements.

- `2026-10-25T21:21:29Z`. Performance ran alongside F2 work despite the plan requiring isolated performance lanes. Later F4 and F6 performance reports also record competing activity, so the claimed isolation was not maintained.

- `2026-10-26T00:26:39Z`. The roughly $0.75 total excludes removed homes and estimates skill-session costs. The $3 budget is also per data home, not an overnight aggregate, and [F2 findings](/private/tmp/swarm-f2/FINDINGS-round1.md) explicitly dismiss concurrent budget races.

- `2026-10-25T20:48:59Z` and `20:55:47Z`. whisper.cpp became the default, and moving yt-dlp out of the kit deliberately accepted duplicated setup and error handling. The backend choice was delegated by the architecture and has measurements, but those measurements cover synthetic speech on this Mac.

- [F3 integration brief](/private/tmp/root-tools/F3-integration.md). The coordinator introduced `search`, `digest-list`, and exit 0 on partial success without operator review. The final YouTube skill still directs search through paid digests despite telling agents not to call digest, a product question parked at `22:54:50Z`.

- `2026-10-25T22:52:28Z`, `23:19:01Z`, and `23:33:41Z`. Rules became lexical drift checks with accepted bypasses, while act atoms became unavailable through MCP and forbidden in pipelines. These are lasting capability decisions, including classifying ordinary constant-held binary names as adversarial bypasses.

- `2026-10-25T19:47:17Z` and the findings files. The root trail remains untracked, much evidence lives under `/private/tmp`, and repeated architecture corrections were deferred to an unfinished documentation follow-up. Preserve that distinction when assessing whether the stack has a durable, internally consistent decision record.