#!/usr/bin/env python3
"""Check an extracted release against its bundled file manifest (Python 3.10+)."""
import hashlib
import json
from pathlib import Path

root = Path(__file__).resolve().parent.parent
manifest = json.loads((root / "archive-manifest.json").read_text(encoding="utf-8"))
failures = []
for record in manifest["files"]:
    path = (root / record["path"]).resolve()
    if not path.is_relative_to(root):
        failures.append({"path": record["path"], "reason": "outside project root"})
        continue
    if not path.is_file():
        failures.append({"path": record["path"], "reason": "missing"})
        continue
    body = path.read_bytes()
    if len(body) != record["bytes"] or hashlib.sha256(body).hexdigest() != record["sha256"]:
        failures.append({"path": record["path"], "reason": "bytes differ from release"})
print(json.dumps({"checkedFiles": len(manifest["files"]), "failures": failures, "status": "passed" if not failures else "failed"}, indent=2))
raise SystemExit(bool(failures))
