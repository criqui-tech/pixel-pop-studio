#!/usr/bin/env python3
"""Royalty-free audio library: locate, index, search, and synthesize missing SFX.

Usage (run with the engine's python, or any python3 with ffmpeg on PATH):
  library.py where   [--project DIR]                       -> prints the library folders that will be searched
  library.py index   [--project DIR] [--bpm]               -> writes manifest.json in each library (duration, LUFS, tags, bpm)
  library.py search  music|sfx QUERY [--min S] [--max S] [--bpm N] [--limit N] [--project DIR] [--online|--offline]
                     [--hear "DESCRIPTION"] [--no-listen]
                                                           -> JSON list of matches, best first. With no local match it
                                                              lists Openverse candidates ("online": true; get one with fetch).
                                                              earshot listens to every candidate (online ones are downloaded
                                                              to a cache first) and adds "heard": how well it fits the words
  library.py ears    ARGS...                               -> runs earshot (the ears: describe, match, rank, find, ab, realness,
                                                              measure, timeline, sheet, critique...) from the engine's install
  library.py online  music|sfx QUERY [--min S] [--max S] [--limit N]
                                                           -> Openverse candidates only (CC0, public domain or CC-BY)
  library.py fetch   OPENVERSE_ID music|sfx [--tag NAME]   -> downloads that sound into the personal library, records its
                                                              license and credit, indexes it; prints the entry with "file"
  library.py get-real-sfx [--force]                        -> downloads Clipwing's real-sfx skill (pinned commit) and indexes
                                                              its CC0 interface-sound pack (uisfx) as the last-resort library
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
  7. ~/.pixelpop/real-sfx/library              (uisfx CC0 pack from real-sfx, after get-real-sfx)
When none of them has a match, `search` asks Openverse (https://api.openverse.org/v1/, sources Freesound and Jamendo) for
CC0 / public-domain / CC-BY audio; `fetch` saves the chosen one in the personal library so the next search finds it locally.
PIXELPOP_OFFLINE=1 (or --offline) turns the online step off.

Ears: nobody running this can hear, so every pick is checked by earshot's listening models when they are installed
(setup.sh installs them). `search` orders candidates by what was heard, not by their names; without earshot the result says
"heard": null and stderr prints EARS_UNAVAILABLE. --no-listen (or PIXELPOP_NO_LISTEN=1) skips listening for speed.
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


# real-sfx (Clipwing): a sound-design skill whose only bundled sounds are the uisfx pack (CC0). Not vendored: fetched at
# this exact commit. Openverse: open-licence audio search; only licences usable in commercial videos are requested.
REAL_SFX_REPO = "https://github.com/Clipwing/skills.git"
REAL_SFX_COMMIT = "edbefcbc3474869e6cc1e8a7ca583b0efd0dab7e"
OPENVERSE = "https://api.openverse.org/v1/audio/"
OPEN_LICENSES = {"cc0": "CC0", "pdm": "Public Domain Mark", "by": "CC BY"}
USER_AGENT = "pixel-pop-studio-audio-library"


def home():
    return os.environ.get("PIXELPOP_HOME") or os.path.join(os.path.expanduser("~"), ".pixelpop")


def user_library():
    return os.path.join(home(), "library", "audio")


def real_sfx_dir():
    return os.path.join(home(), "real-sfx")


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
    add(os.path.join(real_sfx_dir(), "library"))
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
    def analyse(job):
        kind, base, root, n, full, rel, size = job
        dur = probe(full)
        entry = {"path": rel, "kind": kind, "size": size, "duration": round(dur, 2),
                 "lufs": loudness(full),
                 "tags": sorted(set(words(os.path.relpath(root, base)) + words(os.path.splitext(n)[0]))),
                 "bpm": bpm(full, dur) if (with_bpm and kind == "music") else None}
        print(f"  {rel}  {entry['duration']}s  {entry['lufs']} LUFS  {entry['bpm'] or ''}", file=sys.stderr)
        return entry

    files, jobs = [], []
    for kind in ("music", "sfx"):
        base = os.path.join(lib, kind)
        for root, dirs, names in os.walk(base):
            dirs.sort()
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
                files.append(None)  # keeps the order; filled in below
                jobs.append((len(files) - 1, (kind, base, root, n, full, rel, st.st_size)))
    if jobs:
        from concurrent.futures import ThreadPoolExecutor
        with ThreadPoolExecutor(max_workers=min(8, os.cpu_count() or 2)) as pool:
            for (slot, _), entry in zip(jobs, pool.map(analyse, [j for _, j in jobs])):
                files[slot] = entry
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
            # partial matches need 3+ letters on both sides: a one-letter tag would match every query
            near = lambda w: len(w) > 2 and any(len(t) > 2 and (w in t or t in w) for t in tags)
            score = sum(2 if w in tags else (1 if near(w) else 0) for w in q)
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
        rows.append((e["path"], e.get("source", ""), e["license"], e["credit"]))
    add_license_rows(dest, rows)
    if imported:
        index(dest, with_bpm)
    return {"library": dest, "imported": imported, "already_there": len(present), "missing": missing}


def cell(text):
    return re.sub(r"\s+", " ", str(text or "")).replace("|", "/").strip()


def slug(text, limit=48):
    return re.sub(r"[^a-z0-9]+", "-", str(text or "").lower()).strip("-")[:limit].strip("-")


def add_license_rows(lib, rows):
    """rows: (path, source, license, credit). Appends the ones LICENSES.md does not list yet."""
    lic = os.path.join(lib, "LICENSES.md")
    known = open(lic, encoding="utf8").read() if os.path.isfile(lic) else ""
    new = [f"| `{p}` | {cell(src)} | {cell(li)} | {cell(cr)} |\n" for p, src, li, cr in rows if f"`{p}`" not in known]
    if new:
        os.makedirs(lib, exist_ok=True)
        with open(lic, "a", encoding="utf8") as fh:
            fh.write(("" if known else LICENSE_HEAD) + ("" if not known or known.endswith("\n") else "\n") + "".join(new))


def offline():
    return "--offline" in sys.argv or os.environ.get("PIXELPOP_OFFLINE", "") not in ("", "0")


def curl(url, out=None, timeout=40):
    """curl instead of urllib: it uses the system certificates, which some Python installs lack."""
    exe = shutil.which("curl")
    if not exe:
        raise RuntimeError("curl not found")
    cmd = [exe, "-fsSL", "--max-time", str(timeout), "-A", USER_AGENT] + (["-o", out] if out else []) + [url]
    r = subprocess.run(cmd, capture_output=True)
    if r.returncode != 0:
        raise RuntimeError(f"curl {r.returncode}: {r.stderr.decode('utf8', 'replace').strip()[:200]}")
    return r.stdout


def license_label(item):
    name = OPEN_LICENSES.get((item.get("license") or "").lower())
    return f"{name} {item.get('license_version') or ''}".strip() if name else None


def online(kind, query, dmin=None, dmax=None, limit=8):
    """Openverse candidates. Sound effects come from Freesound, music from Jamendo; other licences are never requested."""
    from urllib.parse import urlencode
    params = {"q": query, "license": ",".join(OPEN_LICENSES), "page_size": 20,
              "source": "jamendo" if kind == "music" else "freesound"}
    data = json.loads(curl(OPENVERSE + "?" + urlencode(params)).decode("utf8"))
    out = []
    for r in data.get("results", []):
        lic, dur = license_label(r), round((r.get("duration") or 0) / 1000, 2)
        if not lic or r.get("mature") or not r.get("url"):
            continue
        if (dmin is not None and dur < dmin) or (dmax is not None and dur > dmax):
            continue
        out.append({"online": True, "id": r["id"], "kind": kind, "title": r.get("title"), "creator": r.get("creator"),
                    "license": lic, "duration": dur, "source": r.get("source"), "page": r.get("foreign_landing_url"),
                    "url": r["url"], "fetch": f"library.py fetch {r['id']} {kind}"})
    return out[:limit]


def fetch(ident, kind, tag=None):
    """Downloads one Openverse result into the personal library and records where it came from."""
    if not re.fullmatch(r"[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}", ident or ""):
        return {"error": "NOT_AN_OPENVERSE_ID"}
    r = json.loads(curl(OPENVERSE + ident + "/").decode("utf8"))
    lic = license_label(r)
    if not lic:
        return {"error": f"LICENSE_NOT_ALLOWED {r.get('license')}"}
    if r.get("mature") or not r.get("url"):
        return {"error": "NOT_AVAILABLE"}
    ext = "." + re.sub(r"[^a-z0-9]", "", (r.get("filetype") or "mp3").lower())
    ext = ".mp3" if ext.startswith(".mp3") or ext not in AUDIO_EXT else ext
    lib = user_library()
    name = "-".join(x for x in (slug(r.get("title")), slug(r.get("creator"), 24), ident[:8]) if x) + ext
    rel = os.path.join(kind, slug(tag) or "openverse", name).replace(os.sep, "/")
    full = os.path.join(lib, rel)
    if not os.path.isfile(full):
        os.makedirs(os.path.dirname(full), exist_ok=True)
        cached = audition_path(r)
        if os.path.isfile(cached):
            shutil.copyfile(cached, full + ".part")
        else:
            curl(r["url"], out=full + ".part", timeout=180)
        if probe(full + ".part") <= 0:
            os.remove(full + ".part")
            return {"error": "DOWNLOAD_NOT_AUDIO", "page": r.get("foreign_landing_url")}
        os.replace(full + ".part", full)
    credit = r.get("attribution") if (r.get("license") or "").lower() == "by" else ""
    add_license_rows(lib, [(rel, r.get("foreign_landing_url") or r.get("url"), f"{lic} ({r.get('license_url')})", credit)])
    index(lib, kind == "music")
    entry = next((f for f in load(lib) if f["path"] == rel), {"path": rel})
    return {**entry, "file": full, "license": lic, "credit": credit}


def get_real_sfx(force=False):
    """Downloads real-sfx at the pinned commit and turns its uisfx sounds (CC0) into a library the search can read."""
    git = shutil.which("git")
    if not git:
        return {"error": "GIT_MISSING"}
    base = real_sfx_dir()
    repo, lib, pin = os.path.join(base, "skills"), os.path.join(base, "library"), os.path.join(base, "COMMIT")
    skill = os.path.join(repo, "skills", "real-sfx")
    sounds = os.path.join(skill, "vendor", "node_modules", "uisfx", "sounds")
    done = os.path.isfile(pin) and open(pin, encoding="utf8").read().strip() == REAL_SFX_COMMIT and os.path.isdir(sounds)
    if force or not done:
        shutil.rmtree(repo, ignore_errors=True)
        os.makedirs(base, exist_ok=True)
        run = lambda *a: subprocess.run([git, *a], capture_output=True, text=True)
        r = run("clone", "-q", "--filter=blob:none", "--no-checkout", REAL_SFX_REPO, repo)
        if r.returncode != 0:  # old git or a host without partial clone
            shutil.rmtree(repo, ignore_errors=True)
            r = run("clone", "-q", "--no-checkout", REAL_SFX_REPO, repo)
        if r.returncode == 0:
            run("-C", repo, "sparse-checkout", "set", "skills/real-sfx")
            r = run("-C", repo, "checkout", "-q", REAL_SFX_COMMIT)
        if r.returncode != 0 or not os.path.isdir(sounds):
            return {"error": "REAL_SFX_DOWNLOAD_FAILED", "detail": (r.stderr or "").strip()[:200]}
        shutil.rmtree(lib, ignore_errors=True)
        for pack in sorted(os.listdir(sounds)):
            if os.path.isdir(os.path.join(sounds, pack)):
                shutil.copytree(os.path.join(sounds, pack), os.path.join(lib, "sfx", "ui-" + slug(pack)))
        os.makedirs(os.path.join(lib, "music"), exist_ok=True)
        add_license_rows(lib, [("sfx", "https://github.com/romainsimon/uisfx (bundled with Clipwing real-sfx)",
                                "CC0 1.0 (https://creativecommons.org/publicdomain/zero/1.0/)", "")])
        n = index(lib)
        open(pin, "w", encoding="utf8").write(REAL_SFX_COMMIT + "\n")
    else:
        n = len(load(lib))
    return {"real_sfx": skill, "library": lib, "files": n, "commit": REAL_SFX_COMMIT}


def earshot_exe():
    """The engine's own earshot first (the version setup.sh pinned), then one on PATH."""
    for rel in (("bin", "earshot"), ("Scripts", "earshot.exe")):
        venv = os.path.join(ENGINE, ".venv", *rel)
        if os.path.isfile(venv):
            return venv
    return shutil.which("earshot")


def heard(description, files):
    """earshot's reading of each file against the words: {realpath: {"z", "verdict", "sounds_like"}}.
    Returns None when earshot or its listening models are missing (the caller then says the pick was not listened to)."""
    exe = earshot_exe()
    if not exe or not files:
        return None
    try:
        r = subprocess.run([exe, "rank", description, *files, "--json"], capture_output=True, text=True, timeout=900)
        data = json.loads(r.stdout[r.stdout.index("{"):])
    except Exception:
        return None
    out = {}
    for x in data.get("results", []):
        out[os.path.realpath(x["path"])] = {"z": x.get("z"), "verdict": x.get("verdict"),
                                            "sounds_like": x.get("sounds_most_like")}
    return out or None


def audition_path(item):
    """Where an online candidate is kept while it is only being listened to (fetch reuses it)."""
    return os.path.join(home(), "cache", "audition", item["id"] + ".audio")


def listen_to(hits, description):
    """Adds "heard" to every candidate and puts the best-sounding first. Online candidates are downloaded to the cache."""
    files = {}
    for h in hits:
        if h.get("online"):
            path = audition_path(h)
            if not os.path.isfile(path):
                try:
                    os.makedirs(os.path.dirname(path), exist_ok=True)
                    curl(h["url"], out=path + ".part", timeout=180)
                    os.replace(path + ".part", path)
                except Exception:
                    continue
            files[h["id"]] = path
        elif h.get("file"):
            files[h["path"] + "@" + h["file"]] = h["file"]
    got = heard(description, list(files.values())) if files else None
    if got is None:
        for h in hits:
            h["heard"] = None
        print("EARS_UNAVAILABLE (candidates were NOT listened to: they are ordered by name only; "
              "install the ears with setup.sh --with-earshot)", file=sys.stderr)
        return hits
    for h in hits:
        key = h["id"] if h.get("online") else h.get("path", "") + "@" + h.get("file", "")
        h["heard"] = got.get(os.path.realpath(files[key])) if key in files else None
    # what was heard decides the order inside each group; files already on disk stay ahead of online ones
    z = lambda h: (h.get("heard") or {}).get("z")
    hits.sort(key=lambda h: (bool(h.get("online")), -(z(h) if z(h) is not None else -99)))
    return hits


def make_sfx(desc, out):
    exe = earshot_exe()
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
        limit = int(arg("--limit", 8))
        hits = search(sys.argv[2], sys.argv[3], project, f("--min"), f("--max"), f("--bpm"), limit)
        listen = "--no-listen" not in sys.argv and os.environ.get("PIXELPOP_NO_LISTEN", "") in ("", "0")
        words_heard = arg("--hear") or sys.argv[3]
        if hits and listen:
            hits = listen_to(hits, words_heard)
        # "found" means it SOUNDS right when there are ears (strong or plausible); without ears, a name match has to do
        ears = any(h.get("heard") for h in hits)
        found = any((h.get("heard") or {}).get("verdict") in ("strong", "plausible") for h in hits) if ears else bool(hits)
        if ("--online" in sys.argv or not found) and not offline():
            try:
                more = online(sys.argv[2], sys.argv[3], f("--min"), f("--max"), limit)
                hits += listen_to(more, words_heard) if (more and listen) else more
            except Exception as e:  # no network: the local answer still stands
                print(f"ONLINE_UNAVAILABLE {e}", file=sys.stderr)
        for h in hits:
            h.pop("url", None)
        print(json.dumps(hits, indent=1, ensure_ascii=False))
    elif cmd == "ears":
        exe = earshot_exe()
        if not exe:
            print("EARS_UNAVAILABLE (earshot is not installed: run the video plugin's setup.sh --with-earshot)")
            return 2
        return subprocess.run([exe, *sys.argv[2:]]).returncode
    elif cmd == "online":
        if len(sys.argv) < 4 or sys.argv[2] not in ("music", "sfx"):
            print("usage: library.py online music|sfx QUERY")
            return 1
        f = lambda k: float(arg(k)) if arg(k) else None
        try:
            found = online(sys.argv[2], sys.argv[3], f("--min"), f("--max"), int(arg("--limit", 8)))
            for h in found:
                h.pop("url", None)
            print(json.dumps(found, indent=1, ensure_ascii=False))
        except Exception as e:
            print(f"ONLINE_UNAVAILABLE {e}")
            return 1
    elif cmd == "fetch":
        if len(sys.argv) < 4 or sys.argv[3] not in ("music", "sfx"):
            print("usage: library.py fetch OPENVERSE_ID music|sfx [--tag NAME]")
            return 1
        try:
            res = fetch(sys.argv[2], sys.argv[3], arg("--tag"))
        except Exception as e:
            res = {"error": f"ONLINE_UNAVAILABLE {e}"}
        print(json.dumps(res, indent=1, ensure_ascii=False))
        return 1 if "error" in res else 0
    elif cmd == "get-real-sfx":
        res = get_real_sfx("--force" in sys.argv)
        print(json.dumps(res, indent=1, ensure_ascii=False))
        return 1 if "error" in res else 0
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
