#!/bin/sh
# usage: remap-shas.sh <repo> <old-tip> <new-tip> [<base>]
# Prints "old_short new_short subject" for each commit reachable from old-tip whose patch-id matches a commit in base..new-tip.
set -e
repo=$1; old=$2; new=$3; base=${4:-}
new=$(git -C "$repo" rev-parse "$new"); old=$(git -C "$repo" rev-parse "$old"); range_new=${base:+$base..}$new
tmp=$(mktemp -d)
git -C "$repo" log --format=%H "$range_new" | while read c; do git -C "$repo" show "$c" | git patch-id --stable; done | sort > "$tmp/new"
git -C "$repo" log --format=%H "$old" | head -400 | while read c; do git -C "$repo" show "$c" | git patch-id --stable; done | sort > "$tmp/old"
join "$tmp/old" "$tmp/new" | while read pid o n; do [ "$o" = "$n" ] && continue; printf '%s %s %s\n' "$(echo $o | cut -c1-7)" "$(echo $n | cut -c1-7)" "$(git -C "$repo" log -1 --format=%s $n)"; done
rm -rf "$tmp"
