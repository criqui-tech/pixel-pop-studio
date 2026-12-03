#!/usr/bin/env python3
"""Royalty-free audio library: locate, index, search, and synthesize missing SFX.

Usage (run with the engine's python, or any python3 with ffmpeg on PATH):
  library.py where   [--project DIR]                       -> prints the library folders that will be searched
  library.py index   [--project DIR] [--bpm]               -> writes manifest.json in each library (duration, LUFS, tags, bpm)
  library.py search  music|sfx QUERY [--min S] [--max S] [--bpm N] [--limit N] [--project DIR]
                                                           -> JSON list of matches, best first
  library.py make-sfx "DESCRIPTION" OUT.wav                -> synthesizes a SFX with earshot (if installed)
  library.py license PATH                                  -> license line for a file (from LICENSES.md), for credits.md
  library.py import  [DIR] [--to LIB] [--bpm]              -> copies the catalog's files found in DIR (by file name) into the
                                                              personal library, records their license and indexes; without DIR
                                                              it only reports which catalog files are present or missing

Library folders, in priority order (first match wins on ties):
  1. <project>/.pixelpop/assets/audio          (the brand's own audio)
  2. <project>/.pixelpop/config.json -> audioLibraryDir
  3. $PIXELPOP_AUDIO
  4. ~/.pixelpop/library/audio                 (the personal library; $PIXELPOP_HOME moves ~/.pixelpop)
  5. the path recorded by setup.sh in <engine>/.library (plugin or repo library/audio)
  6. <engine>/../library/audio                 (repo checkout)
Layout: music/<tag>/<file>, sfx/<tag>/<file>. Sub-folder names and file names are the tags.

catalog.json (next to LICENSES.md) lists audio that may be used but not redistributed (e.g. Pixabay): the repo ships only
the list with each source URL; the files are downloaded by each person and placed with `import`.
"""
import json
import os
import re
import shutil
import subprocess
import sys

ENGINE = os.path.dirname(os.path.dirname(os.path.realpath(__file__)))
AUDIO_EXT = {".mp3", ".wav", ".ogg", ".m4a", ".flac", ".aac", ".aif", ".aiff"}


def arg(flag, default=None):
    if flag in sys.argv:
        i = sys.argv.index(flag)
        if i + 1 < len(sys.argv):
            return sys.argv[i + 1]
    return default


def user_library():
    return os.path.join(os.environ.get("PIXELPOP_HOME") or os.path.join(os.path.expanduser("~"), ".pixelpop"), "library", "audio")


def libraries(project=None):
    project = os.path.abspath(project or os.getcwd())
    out = []
    add = lambda p: p and os.path.isdir(p) and os.path.abspath(p) not in out and out.append(os.path.abspath(p))
    add(os.path.join(project, ".pixelpop", "assets", "audio"))
    cfg = os.path.join(project, ".pixelpop", "config.json")
    if os.path.isfile(cfg):
        try:
            d = json.load(open(cfg, encoding="utf8")).get("audioLibraryDir") or ""
            add(d if os.path.isabs(d) else os.path.join(project, d))
        except Exception:
            pass
    add(os.environ.get("PIXELPOP_AUDIO"))
    add(user_library())
    rec = os.path.join(ENGINE, ".library")
    if os.path.isfile(rec):
        add(open(rec, encoding="utf8").read().strip())
    add(os.path.join(ENGINE, "..", "library", "audio"))
    return out


def probe(path):
    r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "json", path],
                       capture_output=True, text=True)
    try:
        return float(json.loads(r.stdout)["format"]["duration"])
    except Exception:
        return 0.0


def loudness(path):
    r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", path, "-af", "ebur128=peak=true", "-f", "null", "-"],
                       capture_output=True, text=True)
    m = re.findall(r"I:\s+(-?[\d.]+) LUFS", r.stderr)
    return float(m[-1]) if m else None


def bpm(path, dur):
    script = os.path.join(ENGINE, "scripts", "beats.py")
    if not os.path.isfile(script):
        return None
    r = subprocess.run([sys.executable, script, path, "0", str(min(dur, 60))], capture_output=True, text=True)
    try:
        return round(float(json.loads(r.stdout.strip().splitlines()[-1])["bpm"]), 1) or None
    except Exception:
        return None


def words(s):
    return [w for w in re.split(r"[^a-z0-9áéíóúñü]+", s.lower()) if w and not w.isdigit()]


def index(lib, with_bpm=False):
    old = {}
    mf = os.path.join(lib, "manifest.json")
    if os.path.isfile(mf):
        try:
            old = {x["path"]: x for x in json.load(open(mf, encoding="utf8"))["files"]}
        except Exception:
            old = {}
    files = []
    for kind in ("music", "sfx"):
        base = os.path.join(lib, kind)
        for root, _, names in os.walk(base):
            for n in sorted(names):
                if os.path.splitext(n)[1].lower() not in AUDIO_EXT:
                    continue
                full = os.path.join(root, n)
                rel = os.path.relpath(full, lib)
                st = os.stat(full)
                prev = old.get(rel)
                if prev and prev.get("size") == st.st_size and (prev.get("bpm") is not None or not with_bpm or kind != "music"):
                    files.append(prev)
                    continue
                dur = probe(full)
                entry = {"path": rel, "kind": kind, "size": st.st_size, "duration": round(dur, 2),
                         "lufs": loudness(full),
                         "tags": sorted(set(words(os.path.relpath(root, base)) + words(os.path.splitext(n)[0]))),
                         "bpm": bpm(full, dur) if (with_bpm and kind == "music") else None}
                files.append(entry)
                print(f"  {rel}  {entry['duration']}s  {entry['lufs']} LUFS  {entry['bpm'] or ''}", file=sys.stderr)
    json.dump({"version": 1, "files": files}, open(mf, "w", encoding="utf8"), indent=1, ensure_ascii=False)
    return len(files)


def load(lib):
    mf = os.path.join(lib, "manifest.json")
    if not os.path.isfile(mf):
        index(lib)
    return json.load(open(mf, encoding="utf8"))["files"]


def search(kind, query, project=None, dmin=None, dmax=None, target_bpm=None, limit=8):
    q = words(query)
    hits = []
    for rank, lib in enumerate(libraries(project)):
        for f in load(lib):
            if f["kind"] != kind:
                continue
            if dmin is not None and f["duration"] < dmin:
                continue
            if dmax is not None and f["duration"] > dmax:
                continue
            tags = set(f["tags"])
            score = sum(2 if w in tags else (1 if any(w in t or t in w for t in tags) else 0) for w in q)
            if q and score == 0:
                continue
            if target_bpm and f.get("bpm"):
                score += max(0, 2 - abs(f["bpm"] - target_bpm) / 10)
            score -= rank * 0.25  # brand audio wins ties
            hits.append({**f, "file": os.path.join(lib, f["path"]), "score": round(score, 2)})
    hits.sort(key=lambda x: -x["score"])
    return hits[:limit]


def license_for(path):
    path = os.path.abspath(path)
    for lib in libraries(arg("--project")):
        if not path.startswith(lib + os.sep):
            continue
        rel = os.path.relpath(path, lib)
        lic = os.path.join(lib, "LICENSES.md")
        if not os.path.isfile(lic):
            return None
        best = None
        for line in open(lic, encoding="utf8"):
            cells = [c.strip() for c in line.strip().strip("|").split("|")]
            if len(cells) >= 3 and cells[0] and not cells[0].startswith("-") and cells[0] != "Path (file or folder)":
                key = cells[0].strip("`").rstrip("/")
                if rel == key or rel.startswith(key + "/"):
                    if best is None or len(key) > len(best[0]):
                        best = (key, cells)
        if best:
            c = best[1]
            return {"path": rel, "source": c[1], "license": c[2], "credit": c[3] if len(c) > 3 else ""}
    return None


LICENSE_HEAD = ("# Audio licenses\n\n| Path (file or folder) | Source URL | License | Credit line (if CC-BY) |\n"
                "|---|---|---|---|\n")


def catalog_entries(project=None):
    """Entries of every catalog.json found in the libraries (and next to this engine), first one wins per path."""
    seen, out = set(), []
    for lib in libraries(project) + [os.path.join(ENGINE, "..", "library", "audio")]:
        cf = os.path.join(lib, "catalog.json")
        if not os.path.isfile(cf):
            continue
        try:
            cat = json.load(open(cf, encoding="utf8"))
        except Exception:
            continue
        for f in cat.get("files", []):
            if f.get("path") and f["path"] not in seen:
                seen.add(f["path"])
                out.append({**f, "license": f.get("license") or cat.get("license", ""),
                            "credit": (f.get("credit") or cat.get("credit", "")).replace("{author}", f.get("author", ""))})
    return out


def import_catalog(src=None, dest=None, with_bpm=False, project=None):
    dest = os.path.abspath(dest or user_library())
    entries = catalog_entries(project)
    found = {}
    if src:
        for root, _, names in os.walk(src):
            for n in names:
                if os.path.splitext(n)[1].lower() in AUDIO_EXT:
                    found.setdefault(n, os.path.join(root, n))
    lic = os.path.join(dest, "LICENSES.md")
    known = open(lic, encoding="utf8").read() if os.path.isfile(lic) else ""
    rows, imported, present, missing = [], [], [], []
    for e in entries:
        target = os.path.join(dest, e["path"])
        if os.path.isfile(target):
            present.append(e["path"])
        elif os.path.basename(e["path"]) in found:
            os.makedirs(os.path.dirname(target), exist_ok=True)
            shutil.copy2(found[os.path.basename(e["path"])], target)
            imported.append(e["path"])
        else:
            missing.append({"path": e["path"], "source": e.get("source", "")})
            continue
        if f"`{e['path']}`" not in known:
            rows.append(f"| `{e['path']}` | {e.get('source', '')} | {e['license']} | {e['credit']} |\n")
    if rows:
        os.makedirs(dest, exist_ok=True)
        with open(lic, "a", encoding="utf8") as fh:
            fh.write(("" if known else LICENSE_HEAD) + ("" if not known or known.endswith("\n") else "\n") + "".join(rows))
    if imported:
        index(dest, with_bpm)
    return {"library": dest, "imported": imported, "already_there": len(present), "missing": missing}


def make_sfx(desc, out):
    exe = shutil.which("earshot")
    venv = os.path.join(ENGINE, ".venv", "bin", "earshot")
    if not exe and os.path.isfile(venv):
        exe = venv
    if not exe:
        print("EARSHOT_MISSING: install with: <engine>/.venv/bin/pip install 'earshot @ git+https://github.com/Leonxlnx/earshot'"
              " (or run the video plugin's setup.sh --with-earshot)", file=sys.stderr)
        return 2
    r = subprocess.run([exe, "make", desc, "-o", out])
    return r.returncode


def main():
    if len(sys.argv) < 2:
        print(__doc__)
        return 1
    cmd = sys.argv[1]
    project = arg("--project")
    if cmd == "where":
        print(json.dumps(libraries(project), indent=1))
    elif cmd == "index":
        libs = libraries(project)
        if not libs:
            print("NO_LIBRARY")
            return 1
        for lib in libs:
            print(f"{lib}: {index(lib, '--bpm' in sys.argv)} files")
    elif cmd == "search":
        if len(sys.argv) < 4 or sys.argv[2] not in ("music", "sfx"):
            print("usage: library.py search music|sfx QUERY")
            return 1
        f = lambda k: float(arg(k)) if arg(k) else None
        print(json.dumps(search(sys.argv[2], sys.argv[3], project, f("--min"), f("--max"), f("--bpm"), int(arg("--limit", 8))),
                         indent=1, ensure_ascii=False))
    elif cmd == "make-sfx":
        return make_sfx(sys.argv[2], sys.argv[3])
    elif cmd == "license":
        print(json.dumps(license_for(sys.argv[2]), ensure_ascii=False))
    elif cmd == "import":
        src = sys.argv[2] if len(sys.argv) > 2 and not sys.argv[2].startswith("--") else None
        if src and not os.path.isdir(src):
            print(f"NOT_A_FOLDER {src}")
            return 1
        print(json.dumps(import_catalog(src, arg("--to"), "--bpm" in sys.argv, project), indent=1, ensure_ascii=False))
    else:
        print(__doc__)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
