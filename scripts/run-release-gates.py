#!/usr/bin/env python3
"""Actual release commands with raw logs and incrementally persisted exit receipts.

This is release evidence infrastructure, not an application or mathematical checker.
The independent build reuses only third-party Lean package caches and host npm
package downloads; no project .lake/build, node_modules or dist is copied.
"""
from pathlib import Path
from datetime import datetime, timezone
import argparse, hashlib, json, os, shutil, subprocess, sys, time, importlib.util
p=argparse.ArgumentParser(description=__doc__)
p.add_argument('--root',type=Path,required=True)
p.add_argument('--logs',type=Path,required=True)
p.add_argument('--mode',choices=['build','browser','pre-freeze-browser'],required=True)
p.add_argument('--dependency-cache',type=Path)
p.add_argument('--cache-copy',choices=['hardlink','copy'],default='hardlink',help='Reuse only third-party compiled dependency caches; never copy project artifacts.')
p.add_argument('--chromium',type=Path,required=True)
a=p.parse_args(); root=a.root.resolve(); out=a.logs.resolve(); out.mkdir(parents=True,exist_ok=True)
now=lambda: datetime.now(timezone.utc).isoformat()
report={'mode':a.mode,'root':str(root),'startedUtc':now(),'commands':[],'passed':False}
spec=importlib.util.spec_from_file_location('historical_evidence',root/'scripts/historical-evidence.py')
historical=importlib.util.module_from_spec(spec);spec.loader.exec_module(historical)
guard=historical.HistoricalEvidence(root,out.parent/'current-evidence'/a.mode)
receipt=out/(a.mode+'-gates.json')
def save(): receipt.write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
def run(label,argv,extra=None):
    # Pin the runner as well as npm ci. Child scripts inherit this npm's PATH.
    if argv[0]=='npm' and (len(argv)<2 or argv[1]!='exec'):
        argv=['npm','exec','--yes','--package=npm@11.13.0','--',*argv]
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
            'leanCacheReuse':'Only pinned third-party formalization/.lake/packages. Hardlinks share their cached bytes on this filesystem; no project .lake/build or knotcheck is copied. All project Lean modules and checker are rebuilt.'};save()
        cache=root/'formalization/.lake/packages'; cache.parent.mkdir(parents=True,exist_ok=True)
        start=time.monotonic(); shutil.copytree(a.dependency_cache,cache,symlinks=True,copy_function=os.link if a.cache_copy=='hardlink' else shutil.copy2)
        pins=json.loads((root/'formalization/lake-manifest.json').read_text())['packages']; checked=[]
        for pin in pins:
            value=subprocess.check_output(['git','-C',str(cache/pin['name']),'rev-parse','HEAD'],text=True).strip()
            assert value==pin['rev'],(pin['name'],value,pin['rev']);checked.append({'name':pin['name'],'actualCommit':value,'lockedCommit':pin['rev']})
        report['dependencyCache']={'source':str(a.dependency_cache.resolve()),'copySeconds':round(time.monotonic()-start,3),'mode':a.cache_copy,'verifiedPins':checked,'projectBuildStillAbsent':not(root/'formalization/.lake/build').exists()};save()
        run('node-version',['node','--version'])
        run('npm-version',['npm','exec','--yes','--package=npm@11.13.0','--','npm','--version'])
        run('lean-version',['lean','--version'])
        run('lake-version',['lake','--version'])
        run('npm-ci',['npm','exec','--yes','--package=npm@11.13.0','--','npm','ci','--ignore-scripts'])
        run('formal-prepare',['npm','run','formal:prepare'],{'LEAN_NUM_THREADS':'2'})
        run('formal-verify',['npm','run','formal:verify'],{'LEAN_NUM_THREADS':'2',
            'KNOTLAB_FOX_EVIDENCE_DIR':str(out/'fox-cli'), 'KNOTLAB_R3_EVIDENCE_DIR':str(out/'r3-cli')})
        run('data-export',['npm','run','data:export'])
        run('spatial-export',['npm','run','spatial:export'])
        run('figures-export',['npm','run','figures:export'])
        run('witness-export',['node','scripts/export-spatial-witnesses.mjs'])
        shutil.rmtree(root/'apps/web/dist');report['archivedDistRemovedBeforeBuild']=True;save()
        run('build',['npm','run','build'])
        run('unit',['npm','test'])
        run('freeze-rebuild',['python3','scripts/check-release-freeze.py'])
        run('textbook-independent',['python3','scripts/check-textbook-math-07.py'])
        run('route-independent',['python3','evidence/iteration-08/lean/check-route-math.py'])
        run('reference-independent',['python3','evidence/iteration-08/research/independent-reference.py'])
        run('source-algebra-independent',['python3','evidence/iteration-08/research/independent-algebra.py'])
        run('cofactor-independent',['python3','scripts/check-alexander-cofactor-cases.py','--output',str(out/'cofactor-independent.json')])
        run('cofactor-figures-independent',['python3','scripts/check-cofactor-figures.py','--output',str(out/'cofactor-figures-independent.json')])
        run('learning-export-consistency',['node','scripts/export-iteration10-learning.mjs','--check'])
        run('course-enrichment-independent',['python3','scripts/check-course-enrichment.py','--output',str(out/'course-enrichment-independent.json')])
        run('course-figures-independent',['python3','scripts/check-course-figures-10.py','--output',str(out/'course-figures-independent.json')])
        run('history-schema-and-links',['node','scripts/validate-knot-history.mjs'])
        run('history-figures-independent',['python3','scripts/check-knot-history-figures.py'])
        binary=root/'formalization/.lake/build/bin/knotcheck'
        report['rebuiltChecker']={'bytes':binary.stat().st_size,'sha256':hashlib.sha256(binary.read_bytes()).hexdigest()};save()
    else:
        env={'PLAYWRIGHT_EXECUTABLE_PATH':str(a.chromium.resolve()),'KNOTLAB_E2E_PREVIEW':'1',
            'KNOTLAB_EVIDENCE_DIR':str(out/'real-lean'),'KNOTLAB_FOX_EVIDENCE_DIR':str(out/'fox'),
            'KNOTLAB_SPATIAL_FOX_EVIDENCE_DIR':str(out/'spatial-fox'),
            'KNOTLAB_R3_EVIDENCE_DIR':str(out/'r3'),
            'KNOTLAB_MATH_EVIDENCE_DIR':str(out.parent/'current-evidence'/a.mode/'math-browser'),
            'KNOTLAB_R3_BROWSER_EVIDENCE_DIR':str(out.parent/'current-evidence'/a.mode/'r3-browser')}
        run('production-e2e',['npm','run','test:e2e','--','--reporter=list,json','--output='+str(out/'browser-artifacts/e2e')],
            {**env,'PLAYWRIGHT_JSON_OUTPUT_FILE':str(out/'browser-report-e2e.json')})
        run('static',['npm','run','test:static','--','--reporter=list,json','--output='+str(out/'browser-artifacts/static')],
            {**env,'PLAYWRIGHT_JSON_OUTPUT_FILE':str(out/'browser-report-static.json')})
        run('firefox',['npm','run','test:firefox','--','--reporter=list,json','--output='+str(out/'browser-artifacts/firefox')],
            {**env,'PLAYWRIGHT_JSON_OUTPUT_FILE':str(out/'browser-report-firefox.json')})
        if a.mode != 'pre-freeze-browser':
            run('freeze-after-browser',['python3','scripts/check-release-freeze.py'])
    report.update({'passed':True,'endedUtc':now()});save()
except Exception as error:
    report.update({'error':str(error),'endedUtc':now()});save();print(str(error),file=sys.stderr);sys.exit(1)
finally:
    try:
        report['historicalEvidence']=guard.restore()
        if not report['historicalEvidence']['originalBytesRestored']:
            report.update({'passed':False,'error':'Inherited evidence did not restore byte for byte','endedUtc':now()})
            save();sys.exit(1)
        save()
    except Exception as restoration_error:
        report.update({'passed':False,'historicalEvidenceError':str(restoration_error),'endedUtc':now()})
        save();print(str(restoration_error),file=sys.stderr);sys.exit(1)
