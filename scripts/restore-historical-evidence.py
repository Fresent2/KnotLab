#!/usr/bin/env python3
"""Preserve a current regression run, then restore inherited historical evidence.

Some retained browser tests intentionally still write their original historical
paths. Never present those overwritten files as the earlier release's evidence.
The supplied baseline ZIP is the actual received release, not a reconstructed
version. Every changed/new byte is captured before historical paths are restored.
"""
from pathlib import Path
import argparse
import hashlib
import json
import re
import zipfile

p = argparse.ArgumentParser(description=__doc__)
p.add_argument('--root', type=Path, default=Path(__file__).resolve().parent.parent)
p.add_argument('--baseline', type=Path, required=True)
p.add_argument('--capture', type=Path, required=True)
a = p.parse_args()
root, capture = a.root.resolve(), a.capture.resolve()
capture.mkdir(parents=True, exist_ok=True)
sha = lambda body: hashlib.sha256(body).hexdigest()
historical = re.compile(r'^(?:docs|evidence)/iteration-0[1-7]/')
records = []
with zipfile.ZipFile(a.baseline) as archive:
    package = [name for name in archive.namelist() if name.endswith('/package.json') and name.count('/') == 1]
    assert len(package) == 1, 'Expected one top-level source package'
    prefix = package[0].split('/')[0] + '/'
    entries = {name[len(prefix):]: name for name in archive.namelist()
               if name.startswith(prefix) and not name.endswith('/') and historical.match(name[len(prefix):])}
    current = {path.relative_to(root).as_posix(): path for directory in ['docs', 'evidence']
               for path in (root / directory).rglob('*') if path.is_file()
               and historical.match(path.relative_to(root).as_posix())}
    for relative in sorted(set(entries) | set(current)):
        path = root / relative
        assert path.resolve().is_relative_to(root), relative
        before = archive.read(entries[relative]) if relative in entries else None
        after = path.read_bytes() if relative in current else None
        if before == after:
            continue
        target = capture / relative
        if after is not None:
            target.parent.mkdir(parents=True, exist_ok=True)
            if target.exists() and target.read_bytes() != after:
                raise RuntimeError('Refusing to overwrite a different captured run: ' + relative)
            target.write_bytes(after)
        records.append({'historicalPath': relative, 'baselineSha256': sha(before) if before is not None else None,
                        'currentRunSha256': sha(after) if after is not None else None,
                        'capturedBytes': len(after) if after is not None else 0,
                        'action': 'restored baseline bytes' if before is not None else 'removed new historical-path output after capturing'})
        if before is not None:
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_bytes(before)
        elif path.exists():
            path.unlink()
    for relative, name in entries.items():
        assert (root / relative).read_bytes() == archive.read(name), relative
report = {'baseline': a.baseline.name, 'baselineSha256': sha(a.baseline.read_bytes()),
          'historicalScope': 'docs/evidence iteration01 through iteration07, exact original bytes',
          'preservedCurrentOutputs': records, 'historicalFilesChecked': len(entries), 'passed': True}
(capture / 'historical-evidence-preservation.json').write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n')
print(json.dumps({'passed': True, 'historicalFilesChecked': len(entries), 'capturedChanges': len(records)}, indent=2))
