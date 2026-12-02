"""Acceleration: uses the graphics card when available (CUDA on NVIDIA, DirectML on Windows, CoreML on Mac) and falls back to the CPU if anything fails.
To force the CPU: environment variable PIXELPOP_CPU=1.
"""
import os, sys
import onnxruntime as ort

ort.set_default_logger_severity(3)
_ORDER = ["CUDAExecutionProvider", "DmlExecutionProvider", "CoreMLExecutionProvider"]
_warned = set()


def providers():
    if os.environ.get("PIXELPOP_CPU") == "1":
        return ["CPUExecutionProvider"]
    avail = ort.get_available_providers()
    return [p for p in _ORDER if p in avail] + ["CPUExecutionProvider"]


class Session:
    """onnxruntime wrapper: starts on the GPU and, if a frame fails, continues on the CPU without losing the work."""

    def __init__(self, path):
        self.path = path
        self.s = None
        for prov in providers():
            try:
                options = {"MLComputeUnits": "ALL"} if prov == "CoreMLExecutionProvider" else {}
                plist = ["CPUExecutionProvider"] if prov == "CPUExecutionProvider" else [(prov, options), "CPUExecutionProvider"]
                self.s = ort.InferenceSession(path, providers=plist)
                self.prov = prov
                break
            except Exception:
                continue
        if self.s is None:
            self.s = ort.InferenceSession(path, providers=["CPUExecutionProvider"])
            self.prov = "CPUExecutionProvider"
        key = (os.path.basename(path), self.prov)
        if key not in _warned:
            _warned.add(key)
            print(f"accelerator: {self.prov.replace('ExecutionProvider', '')} ({os.path.basename(path)})", file=sys.stderr, flush=True)

    def get_inputs(self):
        return self.s.get_inputs()

    def run(self, outputs, inputs):
        try:
            return self.s.run(outputs, inputs)
        except Exception:
            if self.prov == "CPUExecutionProvider":
                raise
            print("accelerator: the GPU failed on this model; continuing on the CPU", file=sys.stderr, flush=True)
            self.s = ort.InferenceSession(self.path, providers=["CPUExecutionProvider"])
            self.prov = "CPUExecutionProvider"
            return self.s.run(outputs, inputs)
