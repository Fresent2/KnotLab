#!/usr/bin/env python3
"""Compare runtime sources and built assets with the Iteration 10 release freeze.

This deliberately excludes handoff documents and evidence generated after the
freeze. Run after extracting the archive, and again after a clean rebuild.
"""
import argparse
import hashlib
import json
import importlib.util
from datetime import datetime, timezone
from pathlib import Path

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--root', type=Path, default=Path(__file__).resolve().parent.parent)
parser.add_argument('--manifest', type=Path)
args = parser.parse_args()
root = args.root.resolve()
manifest = args.manifest or root / 'evidence/iteration-10/release-freeze.json'
frozen = json.loads(manifest.read_text(encoding='utf-8'))
spec = importlib.util.spec_from_file_location('release_freeze', root / 'scripts/freeze-release.py')
module = importlib.util.module_from_spec(spec)
spec.loader.exec_module(module)
actual_groups = module.source_groups(root)
result = {'checkedAt': datetime.now(timezone.utc).isoformat(), 'groups': {}, 'failures': []}
for group in ['runtime', 'dist']:
    records = frozen[group]
    expected_paths = {record['path'] for record in records}
    actual_paths = {path.relative_to(root).as_posix() for path in actual_groups[group]}
    for extra in sorted(actual_paths - expected_paths):
        result['failures'].append({'group': group, 'path': extra, 'reason': 'new file outside tested freeze'})
    for record in records:
        path = (root / record['path']).resolve()
        if not path.is_relative_to(root) or not path.is_file():
            result['failures'].append({'group': group, 'path': record['path'], 'reason': 'missing or outside root'})
            continue
        body = path.read_bytes()
        if len(body) != record['bytes'] or hashlib.sha256(body).hexdigest() != record['sha256']:
            result['failures'].append({'group': group, 'path': record['path'], 'reason': 'bytes differ from tested freeze'})
    result['groups'][group] = {'checkedFiles': len(records)}
result['passed'] = not result['failures']
print(json.dumps(result, ensure_ascii=False, indent=2))
raise SystemExit(not result['passed'])
