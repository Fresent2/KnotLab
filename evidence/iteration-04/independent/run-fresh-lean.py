#!/usr/bin/env python3
"""Build extracted KnotLab modules using only separately copied external dependencies."""
import argparse, hashlib, json, os, pathlib, subprocess, sys, time
p = argparse.ArgumentParser()
p.add_argument('root', type=pathlib.Path)
a = p.parse_args()
root = a.root.resolve()
workspace = pathlib.Path(__file__).resolve().parent
cache = workspace/'lean-dependency-cache'
formal = root/'formalization'
audit = root/'data/knowledge/lean-audit.json'
result_path = workspace/'fresh-lean-result.json'
assert root != pathlib.Path('/workspace/scratch/a49ae950c756/KnotLab-Iteration-04'), 'Do not use original project'
assert root.is_relative_to(workspace), 'Expected independent extraction beneath verify-iteration-04'
assert (root/'archive-manifest.json').is_file(), 'Fresh archive manifest is required'
assert not (formal/'.lake/build').exists(), 'Project build artifacts must not be reused'
assert not (formal/'.lake/packages').exists(), 'Dependency target must start absent'
assert (cache/'mathlib/lean-toolchain').is_file()
sha = lambda data: hashlib.sha256(data).hexdigest()
packed = audit.read_bytes()
(workspace/'packed-lean-audit.json').write_bytes(packed)
result = {'freshProject':str(root),'externalCache':str(cache),'startedAtUnix':time.time(),
          'projectBuildAbsentBefore':True,'scope':'External dependency cache reused; all extracted KnotLab modules and checker are rebuilt from source.',
          'packedAuditSha256':sha(packed)}
(formal/'.lake/packages').mkdir(parents=True)
copy = subprocess.run(['cp','-a','--reflink=auto',str(cache)+'/.',str(formal/'.lake/packages')+'/'])
result['dependencyCopyExitCode'] = copy.returncode
if copy.returncode:
    result_path.write_text(json.dumps(result,indent=2)+'\n')
    sys.exit(copy.returncode)
manifest=json.loads((formal/'lake-manifest.json').read_text())
pins=[]
for package in manifest['packages']:
    package_dir=formal/'.lake/packages'/package['name']
    actual=subprocess.check_output(['git','-C',str(package_dir),'rev-parse','HEAD'],text=True).strip()
    assert actual == package['rev'], (package['name'],actual,package['rev'])
    pins.append({'name':package['name'],'revision':actual})
result['dependencyPins']=pins
result_path.write_text(json.dumps(result,indent=2)+'\n')
env=os.environ.copy();env['LEAN_NUM_THREADS']='2'
with (workspace/'fresh-lean-verify.log').open('w') as log:
    run=subprocess.run(['npm','run','formal:verify'],cwd=root,env=env,stdout=log,stderr=subprocess.STDOUT)
result['formalVerifyExitCode']=run.returncode
current=audit.read_bytes()
(workspace/'rebuilt-lean-audit.json').write_bytes(current)
result['rebuiltAuditSha256']=sha(current)
result['auditByteIdentical']=current==packed
before=json.loads(packed);after=json.loads(current)
result['changedAuditTopLevelFields']=[k for k in sorted(set(before)|set(after)) if before.get(k)!=after.get(k)]
result['sourceHash']=after['sourceHash']
result['declarations']=len(after['declarations'])
result['theorems']=sum(row['theorem'] for row in after['declarations'])
allowed={'propext','Classical.choice','Quot.sound'}
result['axiomWhitelistPassed']=all(set(row['axioms'])<=allowed for row in after['declarations'])
checker=formal/'.lake/build/bin/knotcheck'
result['checkerExists']=checker.is_file()
if checker.is_file(): result['checkerSha256']=sha(checker.read_bytes())
with (workspace/'fresh-lean-freeze-after.json').open('w') as log:
    freeze=subprocess.run(['python3','scripts/check-release-freeze.py'],cwd=root,stdout=log,stderr=subprocess.STDOUT)
result['releaseFreezeExitCode']=freeze.returncode
result['finishedAtUnix']=time.time()
result['elapsedSeconds']=round(result['finishedAtUnix']-result['startedAtUnix'],2)
result_path.write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(result,ensure_ascii=False,indent=2))
sys.exit(run.returncode or freeze.returncode or (not result['auditByteIdentical']))
