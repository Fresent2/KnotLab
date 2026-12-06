#!/usr/bin/env python3
"""Actual release commands with raw logs and incrementally persisted exit receipts.

This is release evidence infrastructure, not an application or mathematical checker.
The independent build reuses only third-party Lean package caches and host npm
package downloads; no project .lake/build, node_modules or dist is copied.
"""
from pathlib import Path
from datetime import datetime, timezone
import argparse, hashlib, json, os, shutil, subprocess, sys, time
p=argparse.ArgumentParser(description=__doc__)
p.add_argument('--root',type=Path,required=True)
p.add_argument('--logs',type=Path,required=True)
p.add_argument('--mode',choices=['build','browser'],required=True)
p.add_argument('--dependency-cache',type=Path)
p.add_argument('--chromium',type=Path,required=True)
a=p.parse_args(); root=a.root.resolve(); out=a.logs.resolve(); out.mkdir(parents=True,exist_ok=True)
now=lambda: datetime.now(timezone.utc).isoformat()
report={'mode':a.mode,'root':str(root),'startedUtc':now(),'commands':[],'passed':False}
receipt=out/(a.mode+'-gates.json')
def save(): receipt.write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
def run(label,argv,extra=None):
    env=os.environ.copy(); env.update(extra or {})
    log=out/(label+'.log'); record={'label':label,'argv':argv,'cwd':str(root),'startedUtc':now(),'log':str(log),'environmentOverrides':extra or {}}
    report['commands'].append(record); save(); start=time.monotonic()
    with log.open('w') as f:
        result=subprocess.run(argv,cwd=root,env=env,stdout=f,stderr=subprocess.STDOUT)
    record.update({'endedUtc':now(),'seconds':round(time.monotonic()-start,3),'exitCode':result.returncode});save()
    print(json.dumps({'label':label,'exitCode':result.returncode,'seconds':record['seconds']},ensure_ascii=False),flush=True)
    if result.returncode: raise RuntimeError(label+' failed; raw output in '+str(log))
try:
    if a.mode=='build':
        assert not (root/'node_modules').exists(),'Independent npm install must start without node_modules'
        assert not (root/'formalization/.lake/build').exists(),'Project compiled artifacts must be absent'
        assert not (root/'formalization/.lake/packages').exists(),'Dependency directory must start absent'
        assert a.dependency_cache and a.dependency_cache.is_dir(),'Provide pinned third-party Lean package cache'
        report['preflight']={'nodeModulesAbsent':True,'projectLakeBuildAbsent':True,'packagesInitiallyAbsent':True,
            'distPresentInArchive':(root/'apps/web/dist/index.html').is_file(),'npmCacheReuse':'Host npm download cache only; npm ci creates new project node_modules.',
            'leanCacheReuse':'Only formalization/.lake/packages from the pinned dependency cache; no project .lake/build or knotcheck copied.'};save()
        cache=root/'formalization/.lake/packages'; cache.parent.mkdir(parents=True,exist_ok=True)
        start=time.monotonic(); shutil.copytree(a.dependency_cache,cache,symlinks=True)
        pins=json.loads((root/'formalization/lake-manifest.json').read_text())['packages']; checked=[]
        for pin in pins:
            value=subprocess.check_output(['git','-C',str(cache/pin['name']),'rev-parse','HEAD'],text=True).strip()
            assert value==pin['rev'],(pin['name'],value,pin['rev']);checked.append({'name':pin['name'],'actualCommit':value,'lockedCommit':pin['rev']})
        report['dependencyCache']={'source':str(a.dependency_cache.resolve()),'copySeconds':round(time.monotonic()-start,3),'verifiedPins':checked,'projectBuildStillAbsent':not(root/'formalization/.lake/build').exists()};save()
        run('npm-version',['npm','exec','--yes','--package=npm@11.13.0','--','npm','--version'])
        run('npm-ci',['npm','exec','--yes','--package=npm@11.13.0','--','npm','ci','--ignore-scripts'])
        run('formal-prepare',['npm','run','formal:prepare'],{'LEAN_NUM_THREADS':'2'})
        run('formal-verify',['npm','run','formal:verify'],{'LEAN_NUM_THREADS':'2'})
        run('data-export',['npm','run','data:export'])
        run('spatial-export',['npm','run','spatial:export'])
        run('figures-export',['npm','run','figures:export'])
        run('witness-export',['node','scripts/export-spatial-witnesses.mjs'])
        shutil.rmtree(root/'apps/web/dist');report['archivedDistRemovedBeforeBuild']=True;save()
        run('build',['npm','run','build'])
        run('unit',['npm','test'])
        run('freeze-rebuild',['python3','scripts/check-release-freeze.py'])
        run('textbook-independent',['python3','scripts/check-textbook-math-07.py'])
        binary=root/'formalization/.lake/build/bin/knotcheck'
        report['rebuiltChecker']={'bytes':binary.stat().st_size,'sha256':hashlib.sha256(binary.read_bytes()).hexdigest()};save()
    else:
        env={'PLAYWRIGHT_EXECUTABLE_PATH':str(a.chromium.resolve()),'KNOTLAB_E2E_PREVIEW':'1',
            'KNOTLAB_EVIDENCE_DIR':str(out/'real-lean'),'KNOTLAB_FOX_EVIDENCE_DIR':str(out/'fox'),
            'KNOTLAB_SPATIAL_FOX_EVIDENCE_DIR':str(out/'spatial-fox')}
        run('production-e2e',['npm','run','test:e2e','--','--output='+str(out/'test-results/e2e')],env)
        run('static',['npm','run','test:static','--','--output='+str(out/'test-results/static')],env)
        run('firefox',['npm','run','test:firefox','--','--output='+str(out/'test-results/firefox')],env)
        run('freeze-after-browser',['python3','scripts/check-release-freeze.py'])
    report.update({'passed':True,'endedUtc':now()});save()
except Exception as error:
    report.update({'error':str(error),'endedUtc':now()});save();print(str(error),file=sys.stderr);sys.exit(1)
