#!/usr/bin/env python3
"""Refresh exact CSP hashes after authorized HTML edits. Run from site repo root.
Default is check-only; pass --write to update existing policy content in place.
New HTML without CSP requires a reviewed source policy first.
Do not run against unreviewed HTML or scripts: hashes authorize their execution.
"""
import argparse
import base64
import hashlib
import re
from html.parser import HTMLParser
from pathlib import Path

META = re.compile(r'<meta\s[^>]*http-equiv=["\']Content-Security-Policy["\'][^>]*>', re.I)
CONTENT = re.compile(r'content="([^"]+)"', re.I)
SCRIPT = re.compile(r'<script\b([^>]*)>(.*?)</script\s*>', re.I | re.S)
class Handlers(HTMLParser):
    def __init__(self):
        super().__init__()
        self.values = []
    def handle_starttag(self, tag, attrs):
        for key, value in attrs:
            if value and key.startswith("on"):
                self.values.append(value)
            if value and value.lower().startswith("javascript:"):
                raise ValueError("javascript: navigation needs individual review")

def digest(text):
    canonical = text.replace("\r\n", "\n").replace("\r", "\n")
    b64 = base64.b64encode(hashlib.sha256(canonical.encode("utf-8")).digest()).decode()
    return "'sha256-" + b64 + "'"

def refresh(s):
    m = META.search(s)
    if not m:
        raise ValueError("Missing CSP: establish policy with approved resource origins first")
    if len(META.findall(s)) != 1:
        raise ValueError("Expected exactly one CSP")
    c = CONTENT.search(m.group())
    if not c:
        raise ValueError("Unsupported CSP meta format")
    dirs = {v.split()[0]: v.split()[1:] for v in map(str.strip, c[1].split(";")) if v}
    if "script-src" not in dirs:
        raise ValueError("Missing explicit script-src")
    old = dirs["script-src"]
    if any(x in old for x in ("'unsafe-inline'", "'unsafe-eval'", "'strict-dynamic'")):
        raise ValueError("Review permissive or special script restrictions first")
    sources = [x for x in old if not re.match(r"'sha(?:256|384|512)-", x) and x != "'unsafe-hashes'"]
    hashes = []
    for sm in SCRIPT.finditer(s):
        if re.search(r"\bsrc\s*=", sm[1], re.I):
            continue
        if re.search(r"\btype\s*=\s*[\"']application/(?:ld\+json|json)[\"']", sm[1], re.I):
            continue
        if sm[2].strip():
            hashes.append(digest(sm[2]))
    parser = Handlers()
    parser.feed(s)
    event_hashes = sorted(set(map(digest, parser.values)))
    dirs["script-src"] = list(dict.fromkeys(sources + hashes))
    if event_hashes:
        dirs["script-src-attr"] = ["'unsafe-hashes'"] + event_hashes
        dirs["script-src"] = list(dict.fromkeys(dirs["script-src"] + ["'unsafe-hashes'"] + event_hashes))
    else:
        dirs["script-src-attr"] = ["'none'"]
    policy = "; ".join(" ".join([key] + values) for key, values in dirs.items())
    tag = m.group()[:c.start(1)] + policy + m.group()[c.end(1):]
    return s[:m.start()] + tag + s[m.end():]

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--write", action="store_true", help="refresh hashes in place")
    args = parser.parse_args()
    changed = errors = checked = 0
    pending = []
    for p in Path(".").rglob("*.html"):
        if p.name == "google2c0fa6031991abe3.html" and p.read_bytes() == b"google-site-verification: google2c0fa6031991abe3.html":
            continue
        try:
            raw = p.read_bytes()
            updated = refresh(raw.decode("utf-8")).encode("utf-8")
            checked += 1
            if raw != updated:
                print(f"STALE {p}")
                changed += 1
                pending.append((p, updated))
        except (ValueError, UnicodeError) as e:
            print(f"ERROR {p}: {e}")
            errors += 1
    # Validate entire tree first; avoid a half-updated tree.
    if args.write and not errors:
        for p, data in pending:
            p.write_bytes(data)
    print(f"Checked {checked}; stale {changed}; errors {errors}; write={args.write}")
    raise SystemExit(1 if errors or (changed and not args.write) else 0)

if __name__ == "__main__":
    main()
