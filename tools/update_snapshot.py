#!/usr/bin/env python3
"""Refresh the saved results copy built into index.html and rebuild the downloads.

Usage:
    python3 tools/update_snapshot.py            # fetch the feed from protiming.co.za
    python3 tools/update_snapshot.py r1.json    # use a local copy of the feed
"""
import io
import json
import pathlib
import re
import shutil
import sys
import urllib.request
import zipfile

ROOT = pathlib.Path(__file__).resolve().parent.parent
FEED = "https://protiming.co.za/live/r1.json"
APP_FILES = ["index.html", "manifest.webmanifest", "sw.js", "icons/icon.svg", "icons/icon-192.png", "icons/icon-512.png"]


def read_feed():
    if len(sys.argv) > 1:
        raw = pathlib.Path(sys.argv[1]).read_bytes()
    else:
        with urllib.request.urlopen(FEED, timeout=30) as res:
            raw = res.read()
    feed = json.load(io.StringIO(raw.decode("utf-8-sig")))
    if not isinstance(feed.get("Colonnes"), list) or not isinstance(feed.get("Donnees"), list):
        sys.exit("Feed does not look like a results file")
    return feed


def main():
    feed = read_feed()
    # "</" must not appear inside an inline script block.
    blob = json.dumps(feed, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")
    index = ROOT / "index.html"
    html = index.read_text(encoding="utf-8")
    pattern = re.compile(r'(<script id="snapshot" type="application/json">).*?(</script>)', re.S)
    if not pattern.search(html):
        sys.exit("snapshot block not found in index.html")
    index.write_text(pattern.sub(lambda m: m.group(1) + blob + m.group(2), html, count=1), encoding="utf-8")

    out = ROOT / "downloads"
    out.mkdir(exist_ok=True)
    shutil.copyfile(index, out / "results-search.html")
    with zipfile.ZipFile(out / "results-search-app.zip", "w", zipfile.ZIP_DEFLATED) as z:
        for name in APP_FILES:
            z.write(ROOT / name, "results-search-app/" + name)
    print(f"Saved copy: {feed.get('Titre')} ({len(feed['Donnees'])} rows, {feed.get('HeureJourUTC')})")


if __name__ == "__main__":
    main()
