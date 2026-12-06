#!/usr/bin/env python3
"""Finish release documents only from completed, successful candidate02 gates."""
from pathlib import Path
from datetime import datetime, timezone
import hashlib,json,re
root=Path(__file__).resolve().parents[2]
base=root/'evidence/iteration-07'
records={name:json.loads((base/name/'browser-gates.json').read_text()) for name in ('release-02','independent-browser-02')}
counts={'production-e2e':173,'static':24,'firefox':5}
for name,g in records.items():
    assert g['passed'] and 'endedUtc' in g,(name,'incomplete browser gates')
    assert [x['label'] for x in g['commands']]==['production-e2e','static','firefox','freeze-after-browser']
    for command in g['commands']:
        assert command['exitCode']==0,(name,command['label'])
        if command['label'] in counts:
            raw=(base/name/(command['label']+'.log')).read_text()
            clean=re.sub(r'\x1b\[[0-9;]*[A-Za-z]','',raw)
            assert re.search(r'\b'+str(counts[command['label']])+r' passed\b',clean),(name,command['label'],'missing actual expected pass count')
            assert not re.search(r'^\s+\d+ (failed|skipped)\b',clean,re.M),(name,'failed or skipped')
freeze=json.loads((base/'release-freeze.json').read_text())
start=datetime.fromisoformat(freeze['freezeRecordedUtc'])
last=max(datetime.fromisoformat(g['endedUtc']) for g in records.values())
elapsed=(last-start).total_seconds()
assert elapsed>=1200,('Final actual release phase has not yet reached 20 minutes',elapsed)
build=json.loads((base/'independent-02/build-gates.json').read_text());assert build['passed']
now=datetime.now(timezone.utc)
phase={'taskStartedUtc':'2026-12-05T03:29:25+00:00','firstFreezeUtc':'2026-12-05T04:31:29+00:00',
       'finalFreezeUtc':start.isoformat(),'completedBrowserGatesUtc':last.isoformat(),
       'frozenThroughCompletedGatesSeconds':round(elapsed,3),'frozenThroughCompletedGatesMinutes':round(elapsed/60,3),
       'actualPhasePurpose':'Freeze, independent archive extraction/install/rebuild, complete original and independent production/static/Firefox gates, mathematical/documentation review. No artificial wait.',
       'finalPackagingAndExternalVerification':'Subsequent archive checks have a separate outside-ZIP receipt to avoid self-reference.',
       'documentFinalizedUtc':now.isoformat(),'passed':True}
(base/'release-phase.json').write_text(json.dumps(phase,ensure_ascii=False,indent=2)+'\n')

def replace_marker(text,tag,body):
    a='<!-- '+tag+' -->';b='<!-- END_'+tag+' -->'
    assert text.count(a)==1 and text.count(b)==1,tag
    i=text.index(a);j=text.index(b)+len(b)
    return text[:i]+body+text[j:]
g=records['independent-browser-02']; by={x['label']:x for x in g['commands']}
body='''最终候选02在新目录的完整生产浏览器、普通静态根/子路径与Firefox **全部通过**。实际执行 '''+g['startedUtc']+' → '+g['endedUtc']+'''，使用新目录重新编译的knotcheck和重新构建的dist，未使用开发站或原目录产物代替。

| 独立门禁 | 实际结果 | 子进程用时 |
|---|---:|---:|
'''+''.join('| '+label+' | '+result+' | '+f"{by[key]['seconds']:.3f}"+'s |\n' for key,label,result in [
    ('production-e2e','生产Chromium','173通过、0失败、0跳过'),('static','静态根/子路径','24通过、0失败、0跳过'),
    ('firefox','实际Firefox','5通过、0失败、0跳过'),('freeze-after-browser','浏览器后freeze','464 runtime +171 dist逐字节相同')])+'''
完整回执与原始stdout/stderr位于 `evidence/iteration-07/independent-browser-02/`。首个独立候选的172/1失败记录仍单独保留；最终通过来自第二候选的完整新一轮，并非只重试失败项。两轮及两个目录不叠加为额外测试数量。
'''
for name in ['VALIDATION.md','INDEPENDENT-UNPACK.md']:
    p=root/'docs/iteration-07'/name;s=p.read_text();s=replace_marker(s,'INDEPENDENT_BROWSER_RESULTS',body)
    if name=='VALIDATION.md':
        endbody='''最终运行时自 **'''+start.isoformat()+'''** 冻结，至独立完整浏览器、静态、Firefox和末次freeze全部完成的 **'''+last.isoformat()+'''**，已实际持续 **'''+f'{elapsed/60:.3f}'+'''分钟**，超过专用于发布验收的20分钟。期间执行真实独立安装、项目重编与全套回归，没有用空等填预算。随后仅完成文档/证据归档和最终ZIP外部核验；这些后续准确时间保存在包外发布回执，避免把最终ZIP自身哈希写入自己。

任务开始03:29:25 UTC；从开始至上述最终门禁完成约'''+f"{(last-datetime.fromisoformat(phase['taskStartedUtc'])).total_seconds()/60:.3f}"+'''分钟。180分钟是预算，不伪称实际工作了180分钟。完整相位回执：`evidence/iteration-07/release-phase.json`。'''
        s=replace_marker(s,'RELEASE_END',endbody)
        s=s.replace('修复测试后重新生成候选02，完整最终门禁正在执行；最终结果将在本报告由实际回执更新。','修复测试后重新生成候选02，完整最终门禁已通过，实际回执与结果见下节。')
    p.write_text(s)
# Exact receipt of real HTTP acceptance/refusal in both directories.
http=[]
for name in records:
    for kind in ['real-lean','fox']:
        p=base/name/kind/'http-receipts.json';d=json.loads(p.read_text())
        assert d['mocked'] is False and d['productionPreview'] is True
        assert d['executableSha256']==build['rebuiltChecker']['sha256']
        http.append({'run':name,'kind':kind,'source':str(p.relative_to(root)),
                     **{k:d[k] for k in ['accepted','rejected','leanRejected','transportRejected'] if k in d},
                     'checkerSha256':d['executableSha256'],'mocked':False,'productionPreview':True})
(base/'final-http-regression-summary.json').write_text(json.dumps(http,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'phase':phase,'http':http},ensure_ascii=False,indent=2))
