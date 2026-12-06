#!/usr/bin/env python3
"""Retain actual browser artifacts and restore inherited historical evidence bytes.

Run only after the relevant browser gate has ended. This release utility does
not modify runtime sources, frozen data, Lean sources, test sources or dist.
"""
from pathlib import Path
from datetime import datetime, timezone
import argparse, hashlib, json, shutil, zipfile

p=argparse.ArgumentParser(description=__doc__)
p.add_argument('--root',type=Path,required=True)
p.add_argument('--logs',type=Path,required=True)
p.add_argument('--baseline',type=Path,required=True)
p.add_argument('--restore-historical',action='store_true')
a=p.parse_args(); root=a.root.resolve(); out=a.logs.resolve()
gates=json.loads((out/'browser-gates.json').read_text())
assert 'endedUtc' in gates,'Collect only after browser gate termination'
start=datetime.fromisoformat(gates['startedUtc']).timestamp()
report={'collectedUtc':datetime.now(timezone.utc).isoformat(),'sourceRoot':str(root),
        'browserStartedUtc':gates['startedUtc'],'browserPassed':gates['passed'],
        'artifacts':[],'historical':[],'restoredHistorical':a.restore_historical,
        'excluded':'Nested trace ZIPs and temporary directories are not delivered. PNG/JSON/Markdown and raw stdout/stderr remain.'}
def retain(source,dest,kind):
    dest.parent.mkdir(parents=True,exist_ok=True)
    body=source.read_bytes()
    if dest.exists() and dest.read_bytes()!=body:
        raise RuntimeError('Refusing to replace a preserved artifact: '+str(dest))
    shutil.copy2(source,dest)
    record={'source':str(source),'saved':str(dest),'kind':kind,'bytes':len(body),
            'sha256':hashlib.sha256(body).hexdigest(),'originalMtimeNs':source.stat().st_mtime_ns}
    return record
for name in ('screenshots','firefox','curriculum'):
    source=root/'evidence/iteration-07'/name
    if source.exists():
        for path in sorted(source.rglob('*')):
            if path.is_file() and path.suffix.lower() in ('.png','.json','.md') and path.stat().st_mtime>=start:
                report['artifacts'].append(retain(path,out/name/path.relative_to(source),'browser-written project evidence'))
source=out/'test-results'
if source.exists():
    for path in sorted(source.rglob('*')):
        if path.is_file() and path.suffix.lower() in ('.png','.json','.md'):
            report['artifacts'].append(retain(path,out/'browser-artifacts'/path.relative_to(source),'browser output'))
with zipfile.ZipFile(a.baseline) as archive:
    prefix=next(n for n in archive.namelist() if n.endswith('/package.json') and n.count('/')==1).split('/')[0]+'/'
    names=set(archive.namelist())
    for iteration in ('iteration-05','iteration-06'):
        source=root/'evidence'/iteration
        if not source.exists():continue
        for path in sorted(source.rglob('*')):
            if not path.is_file():continue
            relative=path.relative_to(root).as_posix(); member=prefix+relative
            old=archive.read(member) if member in names else None
            if old==path.read_bytes():continue
            record=retain(path,out/'historical-test-outputs'/path.relative_to(root/'evidence'),'new test output in historical path')
            record['baselineMemberPresent']=old is not None
            report['historical'].append(record)
            if a.restore_historical:
                if old is None:path.unlink()
                else:path.write_bytes(old)
(out/'artifact-collection.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'artifacts':len(report['artifacts']),'historical':len(report['historical']),
                  'restored':a.restore_historical,'receipt':str(out/'artifact-collection.json')},indent=2))
