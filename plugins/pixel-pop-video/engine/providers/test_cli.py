"""Offline test of the --yes flow with a mocked APIMart. Run: python3 engine/providers/test_cli.py"""
import sys, json, pathlib, tempfile
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from providers import base, cli
calls=[]
def fake_json(method, url, headers, body=None, timeout=60):
    calls.append((method,url,body))
    if method=="POST": return {"code":200,"data":[{"status":"submitted","task_id":"task_X%d"%len(calls)}]}
    return {"code":200,"data":{"id":url.split('/')[-1].split('?')[0],"status":"completed","progress":100,"cost":0.15,"credits_cost":1.5,"result":{"images":[{"url":["https://upload.apimart.ai/f/a.png"],"expires_at":1}]}}}
def fake_dl(url,dest,timeout=300): pathlib.Path(dest).write_bytes(b"\x89PNG")
base.http_json=fake_json; base.http_download=fake_dl
import providers.apimart as ap; ap.http_json=fake_json
import os; os.environ["APIMART_API_KEY"]="k"
d=tempfile.mkdtemp(); out=pathlib.Path(d)/"piece"/"assets"
rc=cli.main(["gen","image","--prompt","hola","--size","4:5","--n","2","--seed","7","--out",str(out),"--yes"])
pj=json.loads((out.parent/"prompts.json").read_text())
g=pj["generations"][0]
assert rc==0 and len(g["files"])==2 and g["cost_usd"]==0.3 and g["seed"]==7 and g["model"]=="gpt-image-2", g
assert calls[0][2]=={"model":"gpt-image-2","prompt":"hola","n":1,"size":"4:5","resolution":"1k"}, calls[0]
print("mock --yes flow ok", g["status"], g["cost_usd"])
