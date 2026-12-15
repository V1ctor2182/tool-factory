#!/bin/sh
set -eu
test_dir=$(cd "$(dirname "$0")" && pwd)
repo=$(cd "$test_dir/../../.." && pwd)
bin="$test_dir/../bin/page-record"
steps="$test_dir/fixtures/steps.json"
page="file://$test_dir/fixtures/component.html"
TOOL_FACTORY_HOME=$(mktemp -d)
export TOOL_FACTORY_HOME
trap 'rm -rf "$TOOL_FACTORY_HOME"' EXIT
out="$TOOL_FACTORY_HOME/out"
mkdir "$out"

fail() { echo "FAIL page-record: $1" >&2; exit 1; }

"$bin" capture "$steps" --url "$page" --json > "$out/first.json"
"$repo/contracts/check" page-recording "$out/first.json" || fail "capture output does not match page-recording.schema.json"
[ "$(jq -r .source "$out/first.json")" = "$page" ] || fail "--url did not override the steps file's url"
[ "$(jq '.states | length' "$out/first.json")" = 3 ] || fail "the recording does not hold 3 states"
[ "$(jq '[.states[].frames | length]' -c "$out/first.json")" = '[0,3,0]' ] || fail "frames {everyMs: 100, forMs: 300} did not give 3 frames on the second state only"
[ "$(jq -r '.states[0].styles' "$out/first.json" | xargs jq -r '.[":scope > :nth-child(1)"]["background-color"]')" = "rgb(29, 78, 216)" ] \
	|| fail "the hovered button's settled background is not the :hover color"
[ "$(jq -c '[.states[1].animations[] | [.type, .name, .duration, .keyframes[0].easing, .target]]' "$out/first.json")" = '[["CSSAnimation","slide",300,"ease-out",":scope > :nth-child(2)"]]' ] \
	|| fail "the click did not record the 300ms slide animation on the dot"
[ "$(jq '.states[2].animations | length' "$out/first.json")" = 0 ] || fail "a finished animation was recorded as running"
motion=$(jq -r '.states[1].motion' "$out/first.json")
[ "$(jq '.tracks[":scope > :nth-child(6)"].opacity | map(tonumber) | [., [1, 0.6667, 0.3333]] | transpose | map(.[0] - .[1] | fabs < 0.01) | length == 3 and all' "$motion")" = true ] \
	|| fail "the bar's main-thread fade was not sampled at 0, 100, and 200 ms: $(jq -c '.tracks[":scope > :nth-child(6)"]' "$motion")"
[ "$(jq -c '.tracks[":scope > :nth-child(2)"].transform | map(split(", ")[4] | tonumber | round)' "$motion")" = '[0,78,135]' ] \
	|| fail "the dot's 300ms ease-out slide to 160px is not at 0, 78, and 135px at 0, 100, and 200 ms: $(jq -c '.tracks[":scope > :nth-child(2)"].transform' "$motion")"
[ "$(jq '.everyMs' "$motion")" = 100 ] || fail "the motion file does not record everyMs 100"
[ "$(jq -c . "$(jq -r '.states[0].motion' "$out/first.json")")" = '{"everyMs":null,"tracks":{}}' ] \
	|| fail "a state without frames has motion tracks"
for dom in $(jq -r '.states[].dom' "$out/first.json"); do
	if grep -qi '<script' "$dom"; then fail "$dom keeps a script element"; fi
done
grep -q 'class="on"' "$(jq -r '.states[1].dom' "$out/first.json")" || fail "the toggled class is missing from the DOM"
grep -q '>saved<' "$(jq -r '.states[1].dom' "$out/first.json")" || fail "the settled state did not wait for the click's 1000ms timeout"

"$bin" capture "$steps" --url "$page" --json > "$out/second.json"
for i in 0 1 2; do
	cmp -s "$(jq -r ".states[$i].screenshot" "$out/first.json")" "$(jq -r ".states[$i].screenshot" "$out/second.json")" \
		|| fail "state $i's settled screenshot differs between two runs"
done
for k in 0 1 2; do
	cmp -s "$(jq -r ".states[1].frames[$k]" "$out/first.json")" "$(jq -r ".states[1].frames[$k]" "$out/second.json")" \
		|| fail "frame $k differs between two runs"
done
if cmp -s "$(jq -r '.states[1].frames[0]' "$out/first.json")" "$(jq -r '.states[1].frames[2]' "$out/first.json")"; then fail "frames 0 and 2 are identical, so the bar's fade did not advance"; fi

jq '.states[1].frames = {"everyMs": 50, "forMs": 300}' "$steps" > "$out/fine.json"
"$bin" capture "$out/fine.json" --url "$page" --json > "$out/fine-out.json"
[ "$(jq '.states[1].frames | length' "$out/fine-out.json")" = 6 ] || fail "frames {everyMs: 50, forMs: 300} did not give 6 frames"
cmp -s "$(jq -r '.states[1].frames[2]' "$out/fine-out.json")" "$(jq -r '.states[1].frames[1]' "$out/first.json")" \
	|| fail "the frame at 100ms depends on how often frames are taken, so frame i is not at i * everyMs"

jq '.states[1].actions[0].selector = "#missing"' "$steps" > "$out/missing.json"
if "$bin" capture "$out/missing.json" --url "$page" --json > "$out/missing-out.json"; then fail "a missing selector exited 0"; fi
[ "$(jq -r .error.code "$out/missing-out.json")" = invalid_source ] || fail "a missing selector did not report invalid_source"
jq -r .error.message "$out/missing-out.json" | grep -q "state 'toggle dot' action 0" || fail "invalid_source does not name the state and action"

jq '.states[0].actions[0] = {"do": "hover"}' "$steps" > "$out/bad.json"
if "$bin" capture "$out/bad.json" --json > "$out/bad-out.json"; then fail "a hover with no selector exited 0"; fi
[ "$(jq -r .error.code "$out/bad-out.json")" = invalid_args ] || fail "a steps file that breaks the schema did not report invalid_args"

cat > "$out/scroll.json" <<EOF
{"url": "file://$test_dir/fixtures/scroll-timeline.html", "target": "#bar",
 "states": [{"name": "top", "actions": []}, {"name": "end", "actions": [{"do": "scroll", "selector": "#end"}]}]}
EOF
"$bin" capture "$out/scroll.json" --json > "$out/scroll-out.json" || fail "a scroll-driven animation failed the capture: $(jq -c .error "$out/scroll-out.json")"
if cmp -s "$(jq -r '.states[0].screenshot' "$out/scroll-out.json")" "$(jq -r '.states[1].screenshot' "$out/scroll-out.json")"; then
	fail "the scroll-driven bar looks the same at the top and the end of the page"
fi

echo '<!doctype html><div id="t"><button id="b" style="display: none">hidden</button></div>' > "$out/hidden.html"
echo '{"url": "file://'"$out"'/hidden.html", "target": "#t", "states": [{"name": "press hidden", "actions": [{"do": "click", "selector": "#b"}]}]}' > "$out/hidden.json"
start=$(date +%s)
if "$bin" capture "$out/hidden.json" --json > "$out/hidden-out.json"; then fail "a click on a hidden element exited 0"; fi
[ $(($(date +%s) - start)) -lt 15 ] || fail "a click on a hidden element took $(($(date +%s) - start))s to fail"
[ "$(jq -r .error.code "$out/hidden-out.json")" = invalid_source ] || fail "a click on a hidden element did not report invalid_source: $(jq -c .error "$out/hidden-out.json")"
jq -r .error.message "$out/hidden-out.json" | grep -q "state 'press hidden' action 0 (click).*not visible" || fail "the hidden-element error does not name the state, the action, and why: $(jq -r .error.message "$out/hidden-out.json")"

mkfifo "$out/port"
python3 -I "$test_dir/fixtures/stream-server.py" > "$out/port" &
server=$!
trap 'kill $server; rm -rf "$TOOL_FACTORY_HOME"' EXIT
port=$(head -n 1 "$out/port")
echo '{"url": "http://127.0.0.1:'"$port"'/", "target": "#t", "states": [{"name": "open streams", "actions": []}]}' > "$out/streams.json"
"$bin" capture "$out/streams.json" --json > "$out/streams-out.json" \
	|| fail "a page that holds a video and an event stream open failed the capture: $(jq -c .error "$out/streams-out.json")"

echo "PASS page-record"
