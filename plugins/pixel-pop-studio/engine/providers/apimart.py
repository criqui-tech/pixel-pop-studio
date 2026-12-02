"""APIMart provider (https://api.apimart.ai).

Verified against docs.apimart.ai (2026-12-02):
- POST /v1/images/generations  -> {"code":200,"data":[{"status":"submitted","task_id":"task_..."}]}
- POST /v1/videos/generations  -> same shape
- GET  /v1/tasks/{task_id}     -> {"code":200,"data":{"id","status","progress","cost","credits_cost",
                                    "result":{"images":[{"url":[...],"expires_at":...}] | "videos":[...]},
                                    "error":{"code","message","type"}}}
- Auth: Authorization: Bearer $APIMART_API_KEY
- Result URLs expire (~24 h): always download right away.
"""

from __future__ import annotations

import math
import time
from typing import Any

from .base import GenRequest, Provider, ProviderError, Task, http_json


def _ratio_from_pixels(size: str, allowed: list[str]) -> str:
    w, h = (int(x) for x in size.lower().split("x"))
    target = w / h
    best = min(allowed, key=lambda r: abs(math.log((int(r.split(":")[0]) / int(r.split(":")[1])) / target)))
    return best


class APIMartProvider(Provider):
    name = "apimart"

    # --- request building (pure, used by --dry-run) ----------------------
    def build_payload(self, req: GenRequest) -> dict[str, Any]:
        m = self.model_info(req.model)
        if m["kind"] != req.kind:
            raise ProviderError(f"Model '{req.model}' is a {m['kind']} model, not {req.kind}")
        body: dict[str, Any] = {"model": req.model, "prompt": req.prompt}
        if req.kind == "image":
            body["n"] = 1  # APIMart requires n=1; we submit N separate tasks
            if req.size:
                body["size"] = self._image_size(req.size, m)
            res = req.resolution or m.get("default_resolution")
            if res:
                if m.get("resolutions") and res not in m["resolutions"]:
                    raise ProviderError(f"resolution '{res}' not in {m['resolutions']}")
                body["resolution"] = res
            limit = m.get("max_prompt_chars")
            if limit and len(req.prompt) > limit:
                raise ProviderError(f"Prompt is {len(req.prompt)} chars; '{req.model}' allows {limit}")
        else:
            if req.size:
                ar = req.size if ":" in req.size else _ratio_from_pixels(req.size, m["aspect_ratios"])
                if ar not in m["aspect_ratios"]:
                    raise ProviderError(f"aspect ratio '{ar}' not in {m['aspect_ratios']}")
                body["aspect_ratio"] = ar
            if m.get("durations"):
                d = req.duration or m.get("default_duration")
                if d not in m["durations"]:
                    raise ProviderError(f"duration {d}s not allowed for {req.model}: {m['durations']}")
                body["duration"] = d
            if req.resolution:
                body["resolution"] = req.resolution
        if req.references:
            maxr = m.get("max_references", 0)
            if len(req.references) > maxr:
                raise ProviderError(f"{len(req.references)} references > max {maxr} for {req.model}")
            body["image_urls"] = req.references
        if req.seed is not None and m.get("supports_seed"):
            body["seed"] = req.seed
        body.update(req.extra)
        return body

    def _image_size(self, size: str, m: dict[str, Any]) -> str:
        if size == "auto" or size in m["sizes"]:
            return size
        if "x" in size.lower():
            return size.lower() if m.get("accepts_pixel_size") else _ratio_from_pixels(size, m["sizes"])
        raise ProviderError(f"size '{size}' not supported by this model: {m['sizes']}")

    # --- HTTP -------------------------------------------------------------
    def _headers(self) -> dict[str, str]:
        if not self.api_key:
            raise ProviderError(
                f"No API key. Set {self.config['env_var']} or run `pixelpop key set` "
                f"(stored in ~/.pixelpop/credentials.env, chmod 600). Get one at {self.config['keys_url']}")
        return {"Authorization": f"Bearer {self.api_key}", "Content-Type": "application/json"}

    def _url(self, key: str, **kw: str) -> str:
        return self.config["base_url"].rstrip("/") + self.config["endpoints"][key].format(**kw)

    def _submit(self, kind: str, req: GenRequest) -> list[Task]:
        body = self.build_payload(req)
        tasks = []
        for _ in range(req.n):
            data = http_json("POST", self._url(kind), self._headers(), body)
            items = data.get("data")
            if isinstance(items, dict):
                items = [items]
            if not items or "task_id" not in items[0]:
                raise ProviderError(f"Unexpected submit response: {data}")
            for it in items:
                tasks.append(Task(id=it["task_id"], status=it.get("status", "submitted"), raw=it))
        return tasks

    def generate_image(self, req: GenRequest) -> list[Task]:
        return self._submit("image", req)

    def generate_video(self, req: GenRequest) -> list[Task]:
        return self._submit("video", req)

    def poll(self, task_id: str) -> Task:
        data = http_json("GET", self._url("task", task_id=task_id) + "?language=en", self._headers())
        d = data.get("data") or {}
        urls: list[str] = []
        result = d.get("result") or {}
        for bucket in ("images", "videos"):
            for item in result.get(bucket, []) or []:
                u = item.get("url") if isinstance(item, dict) else item
                if isinstance(u, list):
                    urls.extend(u)
                elif isinstance(u, str):
                    urls.append(u)
        err = d.get("error")
        return Task(
            id=d.get("id", task_id), status=d.get("status", "unknown"),
            progress=int(d.get("progress") or 0), urls=urls,
            cost=d.get("cost"), credits_cost=d.get("credits_cost"),
            error=(err.get("message") if isinstance(err, dict) else err), raw=d)

    def wait(self, task_id: str, timeout: int = 900, interval: float = 4.0, on_tick=None) -> Task:
        start = time.time()
        while True:
            t = self.poll(task_id)
            if on_tick:
                on_tick(t)
            if t.done:
                return t
            if time.time() - start > timeout:
                raise ProviderError(f"Timed out waiting for {task_id} (last status {t.status})")
            time.sleep(interval)
