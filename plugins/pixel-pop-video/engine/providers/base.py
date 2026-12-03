"""Provider interface for AI image/video generation.

Every provider (APIMart today, others later) implements `Provider`.
Adding a provider = one new module + an entry in registry.json.

Only the standard library is required. `requests` is used when installed,
otherwise we fall back to urllib (see `http_json` / `http_download`).
"""

from __future__ import annotations

import json
import os
import stat
import sys
import urllib.error
import urllib.request
from abc import ABC, abstractmethod
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any

try:  # optional dependency
    import requests  # type: ignore
except Exception:  # pragma: no cover - depends on environment
    requests = None

REGISTRY_PATH = Path(__file__).with_name("registry.json")
CREDENTIALS_PATH = Path.home() / ".pixelpop" / "credentials.env"


class ProviderError(RuntimeError):
    pass


@dataclass
class GenRequest:
    kind: str  # "image" | "video"
    model: str
    prompt: str
    size: str | None = None  # ratio ("4:5") or pixels ("1080x1350")
    n: int = 1
    resolution: str | None = None
    duration: int | None = None
    references: list[str] = field(default_factory=list)  # URLs or data URIs
    seed: int | None = None
    extra: dict[str, Any] = field(default_factory=dict)


@dataclass
class Task:
    id: str
    status: str  # submitted | pending | processing | completed | failed | cancelled
    progress: int = 0
    urls: list[str] = field(default_factory=list)
    cost: float | None = None  # provider-reported USD cost, when available
    credits_cost: float | None = None
    error: str | None = None
    raw: dict[str, Any] = field(default_factory=dict)

    @property
    def done(self) -> bool:
        return self.status in ("completed", "failed", "cancelled")


class Provider(ABC):
    name: str = "base"

    def __init__(self, config: dict[str, Any], api_key: str | None = None):
        self.config = config
        self.api_key = api_key

    # --- interface -------------------------------------------------------
    @abstractmethod
    def generate_image(self, req: GenRequest) -> list[Task]:
        """Submit an image job. Returns one Task per submitted job."""

    @abstractmethod
    def generate_video(self, req: GenRequest) -> list[Task]:
        """Submit a video job. Returns one Task per submitted job."""

    @abstractmethod
    def poll(self, task_id: str) -> Task:
        """Fetch the current state of a task."""

    def download(self, url: str, dest: Path) -> Path:
        dest.parent.mkdir(parents=True, exist_ok=True)
        http_download(url, dest)
        return dest

    def estimate_cost(self, req: GenRequest) -> dict[str, Any]:
        """Estimate cost from registry.json prices (USD). Never calls the API."""
        model = self.model_info(req.model)
        price = model.get("price_usd", {})
        unit = model.get("price_unit", "per_item")
        key = (req.resolution or model.get("default_resolution") or "default")
        each = price.get(key, price.get("default"))
        if each is None:
            return {"each_usd": None, "total_usd": None, "unit": unit,
                    "note": "No price in registry.json for this model; check apimart.ai pricing."}
        units = req.n
        if unit == "per_second":
            units = req.n * (req.duration or model.get("default_duration", 1))
        return {"each_usd": each, "total_usd": round(each * units, 4), "unit": unit,
                "note": model.get("price_note", "Estimate from registry.json; real cost is reported by the provider.")}

    # --- helpers ---------------------------------------------------------
    def model_info(self, model: str) -> dict[str, Any]:
        models = self.config.get("models", {})
        if model not in models:
            raise ProviderError(
                f"Unknown model '{model}' for provider '{self.name}'. Known: {', '.join(models)}")
        return models[model]


# --- registry / credentials ---------------------------------------------

def load_registry() -> dict[str, Any]:
    return json.loads(REGISTRY_PATH.read_text(encoding="utf-8"))


def get_provider(name: str | None = None, api_key: str | None = None) -> Provider:
    reg = load_registry()
    name = name or reg["default_provider"]
    if name not in reg["providers"]:
        raise ProviderError(f"Unknown provider '{name}'")
    cfg = reg["providers"][name]
    if name == "apimart":
        from .apimart import APIMartProvider
        return APIMartProvider(cfg, api_key)
    raise ProviderError(f"Provider '{name}' has no implementation module yet")


def read_api_key(env_var: str) -> str | None:
    """Key comes from the environment or ~/.pixelpop/credentials.env, never from the project."""
    val = os.environ.get(env_var)
    if val:
        return val.strip()
    if CREDENTIALS_PATH.exists():
        mode = stat.S_IMODE(CREDENTIALS_PATH.stat().st_mode)
        if mode & 0o077:
            print(f"warning: {CREDENTIALS_PATH} is readable by others (mode {oct(mode)}); "
                  f"run: chmod 600 {CREDENTIALS_PATH}", file=sys.stderr)
        for line in CREDENTIALS_PATH.read_text(encoding="utf-8").splitlines():
            line = line.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            k, v = line.split("=", 1)
            k = k.strip().removeprefix("export ").strip()
            if k == env_var:
                return v.strip().strip('"').strip("'")
    return None


def save_api_key(env_var: str, value: str) -> Path:
    CREDENTIALS_PATH.parent.mkdir(parents=True, exist_ok=True)
    os.chmod(CREDENTIALS_PATH.parent, 0o700)
    lines: list[str] = []
    if CREDENTIALS_PATH.exists():
        lines = [l for l in CREDENTIALS_PATH.read_text(encoding="utf-8").splitlines()
                 if not l.strip().removeprefix("export ").startswith(env_var + "=")]
    lines.append(f"{env_var}={value.strip()}")
    fd = os.open(CREDENTIALS_PATH, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
    with os.fdopen(fd, "w", encoding="utf-8") as fh:
        fh.write("\n".join(lines) + "\n")
    os.chmod(CREDENTIALS_PATH, 0o600)
    return CREDENTIALS_PATH


# --- HTTP (requests if available, urllib otherwise) ----------------------

def http_json(method: str, url: str, headers: dict[str, str], body: Any = None,
              timeout: int = 60) -> dict[str, Any]:
    if requests is not None:
        r = requests.request(method, url, headers=headers, json=body, timeout=timeout)
        try:
            data = r.json()
        except ValueError:
            raise ProviderError(f"HTTP {r.status_code}: {r.text[:300]}")
        if r.status_code >= 400:
            raise ProviderError(_err_text(r.status_code, data))
        return data
    data_bytes = json.dumps(body).encode() if body is not None else None
    req = urllib.request.Request(url, data=data_bytes, method=method, headers=headers)
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            return json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as e:
        raw = e.read().decode("utf-8", "replace")
        try:
            raise ProviderError(_err_text(e.code, json.loads(raw)))
        except ValueError:
            raise ProviderError(f"HTTP {e.code}: {raw[:300]}")


def http_download(url: str, dest: Path, timeout: int = 300) -> None:
    if requests is not None:
        with requests.get(url, stream=True, timeout=timeout) as r:
            r.raise_for_status()
            with open(dest, "wb") as fh:
                for chunk in r.iter_content(1 << 16):
                    fh.write(chunk)
        return
    with urllib.request.urlopen(url, timeout=timeout) as resp, open(dest, "wb") as fh:
        while chunk := resp.read(1 << 16):
            fh.write(chunk)


def _err_text(status: int, data: Any) -> str:
    err = data.get("error") if isinstance(data, dict) else None
    if isinstance(err, dict):
        msg = f"HTTP {status} {err.get('code', '')} {err.get('type', '')}: {err.get('message', '')}"
    else:
        msg = f"HTTP {status}: {json.dumps(data)[:300]}"
    if status == 401:
        msg += " (check APIMART_API_KEY)"
    elif status == 402:
        msg += " (insufficient APIMart balance)"
    return msg
