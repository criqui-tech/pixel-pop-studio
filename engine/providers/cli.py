"""`pixelpop` CLI: AI generation through the provider layer.

    pixelpop gen image --prompt-file p.txt --size 4:5 --n 2 --out content/pieces/x/assets [--yes|--dry-run]
    pixelpop gen video --prompt-file p.txt --size 9:16 --out ... [--ref frame.png] [--yes|--dry-run]
    pixelpop task <task_id> [--out DIR]       # re-poll / download a task (URLs expire ~24 h)
    pixelpop models [--kind image|video]
    pixelpop key set | key status

Nothing is spent without --yes. Without --yes (or with --dry-run) the plan and the
estimated cost are printed and the command exits with status 3 ("needs confirmation"),
or 0 for --dry-run. No API key is needed for --dry-run.
"""

from __future__ import annotations

import argparse
import base64
import datetime as dt
import getpass
import json
import mimetypes
import re
import sys
from pathlib import Path
from typing import Any

from .base import (CREDENTIALS_PATH, GenRequest, ProviderError, get_provider, load_registry,
                   read_api_key, save_api_key)

EXIT_NEEDS_CONFIRM = 3


def _slug(text: str, n: int = 40) -> str:
    s = re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")
    return (s[:n].rstrip("-")) or "gen"


def _ref_to_url(ref: str, kind: str) -> str:
    if re.match(r"^(https?:|data:)", ref):
        return ref
    p = Path(ref).expanduser()
    if not p.exists():
        raise ProviderError(f"Reference not found: {ref}")
    if kind == "video":
        raise ProviderError("Video references must be public http(s) URLs (APIMart does not accept data URIs for video).")
    mime = mimetypes.guess_type(p.name)[0] or "image/png"
    return f"data:{mime};base64," + base64.b64encode(p.read_bytes()).decode()


def _prompts_json_path(out: Path, explicit: str | None) -> Path:
    if explicit:
        return Path(explicit)
    # content/pieces/<piece>/assets -> content/pieces/<piece>/prompts.json
    return (out.parent if out.name in ("assets", "renders") else out) / "prompts.json"


def _append_record(path: Path, record: dict[str, Any]) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    data: dict[str, Any] = {"version": 1, "generations": []}
    if path.exists():
        try:
            data = json.loads(path.read_text(encoding="utf-8"))
        except ValueError:
            raise ProviderError(f"{path} is not valid JSON; fix it before generating.")
        data.setdefault("generations", [])
    gens = data["generations"]
    for i, g in enumerate(gens):
        if g.get("id") == record["id"]:
            gens[i] = record
            break
    else:
        gens.append(record)
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def _print_plan(kind, provider, model_id, minfo, payload, n, est, out, pj, refs) -> None:
    print("=== pixelpop generation plan ===")
    print(f"provider : {provider.name}")
    print(f"model    : {model_id} — {minfo.get('label', '')}")
    print(f"kind     : {kind}")
    print(f"count    : {n}")
    shown = {k: (v if k != "image_urls" else f"[{len(v)} reference(s)]") for k, v in payload.items() if k != "prompt"}
    print(f"params   : {json.dumps(shown, ensure_ascii=False)}")
    print(f"prompt   : {payload['prompt'][:280]}{'…' if len(payload['prompt']) > 280 else ''}")
    if est["total_usd"] is None:
        print("est. cost: UNKNOWN — " + est["note"])
    else:
        flag = "" if minfo.get("price_verified") else "  (UNVERIFIED estimate)"
        print(f"est. cost: ~${est['total_usd']:.4f} USD total (~${est['each_usd']} each){flag}")
        print(f"           {est['note']}")
    print(f"output   : {out}/")
    print(f"log      : {pj}")


def cmd_gen(a: argparse.Namespace) -> int:
    reg = load_registry()
    pname = a.provider or reg["default_provider"]
    pcfg = reg["providers"][pname]
    api_key = None if a.dry_run else read_api_key(pcfg["env_var"])
    provider = get_provider(pname, api_key)
    model_id = a.model or pcfg["default_models"][a.kind]
    minfo = provider.model_info(model_id)

    if a.prompt_file:
        prompt = Path(a.prompt_file).read_text(encoding="utf-8").strip()
    elif a.prompt:
        prompt = a.prompt.strip()
    else:
        raise ProviderError("Give --prompt-file (preferred) or --prompt")
    if not prompt:
        raise ProviderError("Prompt is empty")

    refs = [_ref_to_url(r, a.kind) for r in (a.ref or [])]
    req = GenRequest(kind=a.kind, model=model_id, prompt=prompt, size=a.size, n=a.n,
                     resolution=a.resolution, duration=a.duration, references=refs, seed=a.seed)
    payload = provider.build_payload(req)
    est = provider.estimate_cost(req)
    out = Path(a.out)
    pj = _prompts_json_path(out, a.prompts_json)
    _print_plan(a.kind, provider, model_id, minfo, payload, a.n, est, out, pj, refs)
    if a.seed is not None and not minfo.get("supports_seed"):
        print(f"note     : {model_id} has no documented seed parameter; seed is recorded but not sent.")

    if a.dry_run:
        print("\nDRY RUN — nothing sent, no credits spent.")
        return 0
    if not a.yes:
        print("\nNOT SENT. Show this plan and cost to the user; re-run with --yes only after they approve.")
        return EXIT_NEEDS_CONFIRM
    if not api_key:
        raise ProviderError(f"No API key: set {pcfg['env_var']} or run `pixelpop key set`.")

    now = dt.datetime.now(dt.timezone.utc)
    gen_id = f"{now.strftime('%Y%m%dT%H%M%SZ')}-{_slug(prompt, 24)}"
    record: dict[str, Any] = {
        "id": gen_id, "created": now.isoformat(), "kind": a.kind, "provider": pname,
        "model": model_id, "prompt": prompt, "prompt_file": a.prompt_file,
        "params": {k: v for k, v in payload.items() if k not in ("prompt", "image_urls")},
        "references": [r if not r.startswith("data:") else "(local file)" for r in refs] + [],
        "reference_files": a.ref or [], "n": a.n, "seed": a.seed,
        "estimated_cost_usd": est["total_usd"], "cost_usd": None, "credits_cost": None,
        "tasks": [], "files": [], "status": "submitted",
    }
    submit = provider.generate_image if a.kind == "image" else provider.generate_video
    tasks = submit(req)
    record["tasks"] = [{"task_id": t.id, "status": t.status} for t in tasks]
    _append_record(pj, record)
    print(f"\nsubmitted {len(tasks)} task(s): {', '.join(t.id for t in tasks)}")

    out.mkdir(parents=True, exist_ok=True)
    total_cost, total_credits, failures = 0.0, 0.0, 0
    for i, t in enumerate(tasks, 1):
        def tick(s, i=i):
            print(f"  [{i}/{len(tasks)}] {s.id} {s.status} {s.progress}%", file=sys.stderr)
        final = provider.wait(t.id, timeout=a.timeout, on_tick=tick)
        entry = next(x for x in record["tasks"] if x["task_id"] == t.id)
        entry.update(status=final.status, cost=final.cost, credits_cost=final.credits_cost, error=final.error)
        total_cost += final.cost or 0
        total_credits += final.credits_cost or 0
        if final.status != "completed":
            failures += 1
            print(f"  task {t.id} {final.status}: {final.error}", file=sys.stderr)
            continue
        for j, url in enumerate(final.urls, 1):
            ext = Path(url.split("?")[0]).suffix or (".png" if a.kind == "image" else ".mp4")
            dest = out / f"{gen_id}-{i}{'-' + str(j) if len(final.urls) > 1 else ''}{ext}"
            provider.download(url, dest)
            record["files"].append(str(dest))
            print(f"  saved {dest}")
    record["cost_usd"] = round(total_cost, 4)
    record["credits_cost"] = round(total_credits, 4)
    record["status"] = "completed" if failures == 0 else ("partial" if record["files"] else "failed")
    _append_record(pj, record)
    print(f"\ndone: {len(record['files'])} file(s), provider-reported cost ${record['cost_usd']} "
          f"({record['credits_cost']} credits). Logged in {pj}")
    return 0 if failures == 0 else 1


def cmd_task(a: argparse.Namespace) -> int:
    reg = load_registry()
    pname = a.provider or reg["default_provider"]
    provider = get_provider(pname, read_api_key(reg["providers"][pname]["env_var"]))
    t = provider.poll(a.task_id)
    print(json.dumps({"id": t.id, "status": t.status, "progress": t.progress, "urls": t.urls,
                      "cost": t.cost, "credits_cost": t.credits_cost, "error": t.error}, indent=2))
    if a.out and t.urls:
        out = Path(a.out)
        for j, url in enumerate(t.urls, 1):
            ext = Path(url.split("?")[0]).suffix or ".bin"
            dest = out / f"{t.id}-{j}{ext}"
            provider.download(url, dest)
            print(f"saved {dest}")
    return 0


def cmd_models(a: argparse.Namespace) -> int:
    reg = load_registry()
    for pname, p in reg["providers"].items():
        for mid, m in p["models"].items():
            if a.kind and m["kind"] != a.kind:
                continue
            price = m.get("price_usd", {})
            v = "" if m.get("price_verified") else " (unverified)"
            dflt = " [default]" if p["default_models"].get(m["kind"]) == mid else ""
            print(f"{pname:8} {m['kind']:5} {mid:34} {json.dumps(price)}{v}{dflt}")
    return 0


def cmd_key(a: argparse.Namespace) -> int:
    reg = load_registry()
    pname = a.provider or reg["default_provider"]
    env_var = reg["providers"][pname]["env_var"]
    if a.action == "status":
        key = read_api_key(env_var)
        print(f"{env_var}: {'set (…' + key[-4:] + ')' if key else 'NOT SET'}  file: {CREDENTIALS_PATH}")
        return 0 if key else 1
    value = sys.stdin.readline().strip() if not sys.stdin.isatty() else getpass.getpass(f"{env_var}: ")
    if not value:
        raise ProviderError("Empty key")
    path = save_api_key(env_var, value)
    print(f"saved {env_var} to {path} (chmod 600)")
    return 0


def build_parser() -> argparse.ArgumentParser:
    p = argparse.ArgumentParser(prog="pixelpop", description="Pixel Pop AI generation CLI")
    p.add_argument("--provider", help="provider name from registry.json (default: apimart)")
    sub = p.add_subparsers(dest="cmd", required=True)

    g = sub.add_parser("gen", help="generate image or video")
    g.add_argument("kind", choices=["image", "video"])
    g.add_argument("--prompt-file")
    g.add_argument("--prompt")
    g.add_argument("--model")
    g.add_argument("--size", help="ratio like 4:5 / 9:16, or pixels like 1080x1350 (mapped to nearest ratio when needed)")
    g.add_argument("--resolution", help="image: 1k|2k|4k ; video: 720p|1080p|4k")
    g.add_argument("--duration", type=int, help="video seconds")
    g.add_argument("--n", type=int, default=1)
    g.add_argument("--ref", action="append", help="reference image (URL or local file for images; URL for video). Repeatable")
    g.add_argument("--seed", type=int)
    g.add_argument("--out", required=True, help="output dir, e.g. content/pieces/<piece>/assets")
    g.add_argument("--prompts-json", help="log file (default: <piece>/prompts.json)")
    g.add_argument("--timeout", type=int, default=900)
    g.add_argument("--yes", action="store_true", help="explicit approval to spend credits")
    g.add_argument("--dry-run", action="store_true", help="print plan/cost only; no key needed")
    g.set_defaults(func=cmd_gen)

    t = sub.add_parser("task", help="poll a task and optionally download results")
    t.add_argument("task_id")
    t.add_argument("--out")
    t.set_defaults(func=cmd_task)

    m = sub.add_parser("models", help="list models and estimated prices")
    m.add_argument("--kind", choices=["image", "video"])
    m.set_defaults(func=cmd_models)

    k = sub.add_parser("key", help="store or check the API key (~/.pixelpop/credentials.env)")
    k.add_argument("action", choices=["set", "status"])
    k.set_defaults(func=cmd_key)
    return p


def main(argv: list[str] | None = None) -> int:
    a = build_parser().parse_args(argv)
    if getattr(a, "n", 1) < 1:
        print("error: --n must be >= 1", file=sys.stderr)
        return 2
    try:
        return a.func(a)
    except ProviderError as e:
        print(f"error: {e}", file=sys.stderr)
        return 1
    except KeyboardInterrupt:
        print("\ninterrupted — submitted tasks keep running; recover them with `pixelpop task <id> --out DIR`",
              file=sys.stderr)
        return 130


if __name__ == "__main__":
    sys.exit(main())
