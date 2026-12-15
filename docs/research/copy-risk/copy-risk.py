#!/usr/bin/env -S uv run --quiet --script
# /// script
# requires-python = ">=3.12"
# dependencies = []
# ///
"""How easy one site is to replicate, from page-bundle and page-read. Prints counts, never the values it found."""
import json
import os
import re
import subprocess
import sys
import urllib.request
from pathlib import Path
from urllib.parse import urljoin, urlparse

ATOMS = Path(__file__).resolve().parents[3] / "atoms"
ENV = {**os.environ, "TOOL_FACTORY_CALLER": "copy-risk"}
CHALLENGE = re.compile(r"security checkpoint|just a moment|attention required|verify you are human|access denied", re.I)
NAMED_NUMBER = re.compile(r"\b(?:const|let|var)\s+[A-Za-z_$][\w$]{2,}\s*=\s*-?(?:\d+\.?\d*|\.\d+)\b")
READABLE_LINE = 160
READABLE_INDENT = 0.25
CONSTANTS_FOR_FULL = 20
MAX_REMOTE_SCRIPTS = 15
SCRIPT_SRC = re.compile(r"<script[^>]*\bsrc=[\"']([^\"']+)", re.I)


def atom(name: str, verb: str, *args: str) -> tuple[dict | None, str | None]:
    p = subprocess.run([str(ATOMS / name / "bin" / name), verb, *args, "--json"], capture_output=True, text=True, env=ENV)
    try:
        out = json.loads(p.stdout)
    except json.JSONDecodeError:
        return None, (p.stderr.strip().splitlines() or ["no output"])[-1]
    return (None, out["error"]["code"]) if p.returncode else (out, None)


def readable(text: str) -> bool:
    lines = [l for l in text.splitlines() if l.strip()]
    if not lines:
        return False
    avg = sum(map(len, lines)) / len(lines)
    indented = sum(l[:1] in " \t" for l in lines) / len(lines)
    return avg < READABLE_LINE and indented > READABLE_INDENT


def remote_scripts(bundle: dict) -> list[str]:
    # page-bundle reads same-origin scripts only, and most production sites serve theirs from a CDN.
    page = bundle["files"][0]
    html = (Path(bundle["dir"]) / page["path"]).read_text(encoding="utf-8", errors="replace")
    host = urlparse(page["url"]).hostname
    urls = [urljoin(page["url"], u) for u in SCRIPT_SRC.findall(html)]
    texts = []
    for u in [u for u in urls if urlparse(u).hostname != host][:MAX_REMOTE_SCRIPTS]:
        try:
            req = urllib.request.Request(u, headers={"User-Agent": "copy-risk-prototype"})
            texts.append(urllib.request.urlopen(req, timeout=15).read().decode("utf-8", "replace"))
        except OSError:
            pass
    return texts


def source_axis(bundle: dict) -> dict:
    root = Path(bundle["dir"])
    texts = [(root / f["path"]).read_text(encoding="utf-8", errors="replace") for f in bundle["files"] if f["type"] == "script"]
    texts += remote_scripts(bundle)
    maps = [f for f in bundle["files"] if f["type"] == "sourcemap"]
    total = sum(map(len, texts)) or 1
    open_chars = sum(len(t) for t in texts if readable(t))
    constants = sum(len(NAMED_NUMBER.findall(t)) for t in texts if readable(t))
    share = open_chars / total if texts else 0.0
    return {
        "scripts": len(texts),
        "scriptKB": round(total / 1024),
        "readableShare": round(share, 2),
        "sourceMaps": len(maps),
        "sourceModules": len(bundle["modules"]) if maps else 0,
        "namedNumbers": constants,
        "score": 1.0 if maps else round(share, 2),
    }


def motion_axis(bundle: dict, named: int) -> dict:
    keyframes, easings = len(bundle["keyframes"]), len(bundle["easings"])
    return {"keyframes": keyframes, "easings": easings, "namedNumbers": named,
            "score": round(min(1.0, (easings + named) / CONSTANTS_FOR_FULL), 2)}


def capture_axis(facts: dict | None, error: str | None) -> dict:
    if facts is None:
        return {"loaded": False, "error": error, "score": 0.0}
    blocked = bool(CHALLENGE.search(facts.get("title") or ""))
    rendered = facts["scrollHeight"] > 200 or bool(facts["canvases"])
    return {"loaded": True, "blocked": blocked, "rendered": rendered,
            "canvases": len(facts["canvases"]), "animationsAtRest": facts["animations"]["clock"] + facts["animations"]["scrollDriven"],
            "score": 0.0 if blocked else (1.0 if rendered else 0.5)}


def advice(src: dict, mot: dict, cap: dict) -> list[str]:
    out = []
    if src["sourceMaps"]:
        out.append("Stop publishing source maps. They hand over the original source files.")
    elif src["readableShare"] > 0.5:
        out.append("Minify the scripts. Most of the shipped code reads like the source.")
    if mot["namedNumbers"] >= 10:
        out.append("Named motion and layout numbers are readable in the scripts. A minifier with name mangling hides the names.")
    if cap["score"] == 1.0:
        out.append("Headless browsers load the page freely. Bot protection such as a managed challenge slows scripted capture.")
    out.append("Anything that moves on screen can still be measured from frames. No setting protects that.")
    return out


def assess(url: str) -> dict:
    bundle, berr = atom("page-bundle", "fetch", url)
    facts, ferr = atom("page-read", "facts", url)
    unknown = {"error": berr, "score": None, "namedNumbers": 0, "sourceMaps": 0, "readableShare": 0}
    src = source_axis(bundle) if bundle else unknown
    mot = motion_axis(bundle, src["namedNumbers"]) if bundle else unknown
    cap = capture_axis(facts, ferr)
    scored = [a["score"] for a in (src, mot, cap) if a["score"] is not None]
    score = round(100 * sum(scored) / len(scored)) if len(scored) == 3 else None
    return {"url": url, "copyEase": score, "unscored": 3 - len(scored), "source": src, "motion": mot, "capture": cap, "advice": advice(src, mot, cap)}


if __name__ == "__main__":
    results = [assess(u) for u in sys.argv[1:]]
    print(json.dumps(results, indent=1))
