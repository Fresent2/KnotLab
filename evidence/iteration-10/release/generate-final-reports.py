#!/usr/bin/env python3
"""Generate final release documentation only from completed, successful gates."""
from pathlib import Path
from datetime import datetime, timezone
import argparse, base64, hashlib, json, re

p = argparse.ArgumentParser()
p.add_argument('--root', type=Path, required=True)
a = p.parse_args()
r = a.root.resolve()
ev = r / 'evidence/iteration-10'
logs = ev / 'independent/logs'
docs = r / 'docs/iteration-10'
read = lambda path: json.loads(path.read_text())
build = read(logs / 'build-gates.json')
browser = read(logs / 'browser-gates.json')
freeze = read(ev / 'release-freeze.json')
inventory = read(ev / 'release-inventory.json')
candidate = read(ev / 'release/candidate-01/candidate-preparation.json')
preflight = read(logs / 'independent-preflight.json')
assert build['passed'] and browser['passed'] and inventory['passed']
assert all(x['exitCode'] == 0 for g in [build, browser] for x in g['commands'])
assert all(g['historicalEvidence']['originalBytesRestored'] for g in [build, browser])
reports = {name: read(logs / f'browser-report-{name}.json') for name in ['e2e', 'static', 'firefox']}
for name, report in reports.items():
    stats = report['stats']
    assert not stats['unexpected'] and not stats['flaky'] and not stats['skipped'], (name, stats)
unitlog = re.sub(r'\x1b\[[0-9;]*m', '', (logs / 'unit.log').read_text())
unit = int(re.search(r'\bTests\s+(\d+) passed', unitlog).group(1))
unitfiles = int(re.search(r'Test Files\s+(\d+) passed', unitlog).group(1))
formal = (logs / 'formal-verify.log').read_text()
cli = [line for line in formal.splitlines() if line.startswith(('Lean executable:', 'Actual Lean Fox CLI:', 'Actual Lean RIII CLI:'))]
assert len(cli) == 4
audit = read(r / 'data/knowledge/lean-audit.json')
axioms = sorted({name for row in audit['declarations'] for name in row['axioms']})
assert set(axioms) <= {'propext', 'Classical.choice', 'Quot.sound'}
frozen_hash = hashlib.sha256((ev / 'release-freeze.json').read_bytes()).hexdigest()
assert frozen_hash == candidate['freezeManifestSha256']

# Preserve successful inline JSON observations from the actual Playwright JSON reports.
observations = []
def walk(suite):
    for spec in suite.get('specs', []):
        for test in spec.get('tests', []):
            for result in test.get('results', []):
                for item in result.get('attachments', []):
                    yield spec, test, result, item
    for child in suite.get('suites', []):
        yield from walk(child)
for engine, report in reports.items():
    count = 0
    for suite in report['suites']:
        for spec, test, result, item in walk(suite):
            if item.get('body') and item.get('contentType') == 'application/json':
                data = base64.b64decode(item['body'])
                value = json.loads(data)
                count += 1
                slug = re.sub(r'[^A-Za-z0-9_-]+', '-', item['name']).strip('-')[:80] or 'observation'
                path = ev / f'independent/observations/{engine}/{count:03d}-{slug}.json'
                path.parent.mkdir(parents=True, exist_ok=True)
                path.write_bytes(data)
                observations.append({'path': path.relative_to(r).as_posix(), 'report': f'evidence/iteration-10/independent/logs/browser-report-{engine}.json', 'test': spec['title'], 'project': test.get('projectName'), 'resultStatus': result['status'], 'attachmentName': item['name'], 'sha256': hashlib.sha256(data).hexdigest(), 'bytes': len(data)})
(ev / 'independent/observations/index.json').write_text(json.dumps({'candidateSha256': candidate['candidate']['sha256'], 'freezeManifestSha256': frozen_hash, 'observations': observations}, ensure_ascii=False, indent=2) + '\n')

images = []
for folder in [logs / 'browser-artifacts', ev / 'independent/current-evidence/browser']:
    for path in sorted(folder.rglob('*')):
        if path.is_file() and path.suffix.lower() in {'.png', '.jpg', '.webp'}:
            data = path.read_bytes()
            images.append({'path': path.relative_to(r).as_posix(), 'bytes': len(data), 'sha256': hashlib.sha256(data).hexdigest()})
(ev / 'independent/screenshot-index.json').write_text(json.dumps({'candidateSha256': candidate['candidate']['sha256'], 'freezeManifestSha256': frozen_hash, 'browserStartedUtc': browser['startedUtc'], 'browserEndedUtc': browser['endedUtc'], 'scope': 'Screenshots produced by the final independent candidate browser run; earlier development and pre-freeze screenshots are separately retained.', 'files': images}, ensure_ascii=False, indent=2) + '\n')

counts = {name: report['stats']['expected'] for name, report in reports.items()}
summary = {'recordedUtc': datetime.now(timezone.utc).isoformat(), 'iteration': 10, 'candidate': candidate['candidate'], 'freezeManifestSha256': frozen_hash, 'freezeRecordedUtc': freeze['freezeRecordedUtc'], 'freezeActualWriteUtc': freeze['rawHostTimestamp'], 'buildStartedUtc': build['startedUtc'], 'buildEndedUtc': build['endedUtc'], 'browserStartedUtc': browser['startedUtc'], 'browserEndedUtc': browser['endedUtc'], 'runtimeFiles': len(freeze['runtime']), 'distFiles': len(freeze['dist']), 'distBytes': sum(x['bytes'] for x in freeze['dist']), 'inventory': inventory['inventory'], 'unitTests': unit, 'unitFiles': unitfiles, 'browserTests': counts, 'auditedDeclarations': len(audit['declarations']), 'auditedTheorems': sum(x['theorem'] for x in audit['declarations']), 'axioms': axioms, 'nativeCliSummaries': cli, 'rebuiltChecker': build['rebuiltChecker'], 'allFinalGateExitCodesZero': True, 'historicalBytesRestored': True, 'successfulJsonObservations': len(observations), 'finalScreenshots': len(images), 'humanParticipants': {'teachers': 0, 'students': 0, 'reviewers': 0, 'sessions': 0}, 'formalIncrement': {'declarations': 0, 'theorems': 0, 'teachingUpgrades': 0}, 'finalArchiveHashPolicy': 'Final ZIP identity is external, recorded after packaging; candidate hash here is not the final ZIP hash.'}
(ev / 'release-summary.json').write_text(json.dumps(summary, ensure_ascii=False, indent=2) + '\n')

command_rows = []
for group in [build, browser]:
    for step in group['commands']:
        label = step['label']
        command_rows.append(f'| {label} | {step["exitCode"]} | {step["seconds"]:.3f} | [{label}.log](../../evidence/iteration-10/independent/logs/{label}.log) |')

validation = f'''# Iteration10 · 最终验证

本文件只报告冻结候选01独立解包后的最终结果。候选ZIP为 **{candidate['candidate']['bytes']:,}字节**，SHA-256 **`{candidate['candidate']['sha256']}`**；冻结清单SHA-256 **`{frozen_hash}`**。最终完整发布ZIP在保留同一冻结运行时的前提下加入本次报告和证据，外部身份另列，不把候选哈希冒充交付哈希。

## 实际结果

| 验证项 | 结果 |
| --- | --- |
| 固定依赖与数据重导出 | npm11.13.0重新ci；数据、Schema、所有新旧图与空间见证重导出／检查均退出0 |
| TypeScript与生产构建 | `npm run build`实际依次执行完整data:validate、tsc和Vite；退出0 |
| 全单元 | **{unit}项，{unitfiles}文件，通过** |
| 完整生产浏览器 | **{counts['e2e']}项，通过** |
| 普通静态根与子路径 | **{counts['static']}项，通过** |
| 实际Firefox | **{counts['firefox']}项，通过** |
| 正式Lean与公理 | **{summary['auditedDeclarations']}声明／{summary['auditedTheorems']}theorem**；仅`propext`、`Classical.choice`、`Quot.sound` |
| 冻结源码／数据／Lean／测试／关键输入 | **{summary['runtimeFiles']}文件**重建后及浏览器后均一致 |
| 生产dist | **{summary['distFiles']}文件／{summary['distBytes']:,}字节**，文件集合与字节差异0 |
| 原内容保留 | 25类inventory核对通过；38课、410旧段、191完整旧题及顺序、53旧SVG和全部旧ID保留 |

原生CLI实际结果：

'''+ '\n'.join('- '+line for line in cli)+f'''

数学检查器二进制是在独立目录重编的，大小 **{build['rebuiltChecker']['bytes']:,}字节**，SHA-256 **`{build['rebuiltChecker']['sha256']}`**。相同哈希是重编后的比较结果，不是复制旧二进制。

## 每条正式命令

所有npm门禁由`npm exec --yes --package=npm@11.13.0 -- npm …`运行；完整argv、工作目录、环境覆盖、开始／结束UTC时间在[build-gates.json](../../evidence/iteration-10/independent/logs/build-gates.json)与[browser-gates.json](../../evidence/iteration-10/independent/logs/browser-gates.json)。下列秒数来自实际进程计时，未把后台等待写成数学工作。

| 命令阶段 | 退出码 | 秒 | 原始日志 |
| --- | ---: | ---: | --- |
'''+ '\n'.join(command_rows)+f'''

## 浏览器验收的实际范围

最终测试在独立新目录重建的生产dist上运行，生产服务由Playwright自己的webServer进程树启动。Chromium159.0.8154.6、Firefox159.0；端口分别为4173、4187／4188和4189，输出目录独立。JSON报告的unexpected、flaky和skipped均为0。使用实际鼠标／键盘和真实原生检查器；延迟场景只扣住真实Worker或HTTP结果，没有用虚构Lean接受替代。

新路径覆盖13历史节点的原文定位、边界和提示答案，8课24段16题、历史检索与键盘、错误深链接、课程／知识／证明往返，四图的实际加载／放大／下载SHA，390px深浅主题及导航不遮挡。实际鼠标创建三叶、送入同图推导、选中Fox矩阵、全镜像、历史绕行、撤销的结果保持由交叉符号检查，不只比较外形。

旧功能覆盖当前绘图与xyz、空间安全／中途碰撞／不确定连续运动、完整投影证据、Jones／Fox／Burau、手术、RII／单态／受限RIII、正确Fox接受后篡改系数的拒绝、取消与迟到File／Worker／HTTP隔离、静态不可用状态及完整Lean模块下载。数学定理假设与软件预算分别保留。

Firefox在本环境测得WebGL2不可用，实际验证了其回退阅读／数值编辑／Worker路径；Chromium另测得WebGL2可用。没有把两个引擎的截图或能力互换。Safari/WebKit和实体手机没有测试；390px指浏览器视口。真人教师、学生、真人审稿和教学场次均为0。

## 证据身份、截图与成功附件

保存了 **{len(images)}份最终截图**和 **{len(observations)}份成功测试JSON观察附件**。截图索引为[independent/screenshot-index.json](../../evidence/iteration-10/independent/screenshot-index.json)，每项含候选身份、路径、大小和SHA。成功附件从Playwright原始JSON报告中解码另存[independent/observations/index.json](../../evidence/iteration-10/independent/observations/index.json)，保留原报告、用例、项目与内容哈希。它们不替代中文语义审阅，更不称为学生反馈。

结构化回执统一记录UTC；原始工具日志自身的时间显示格式保持原样。中文审阅日期按America/Los_Angeles记录。旧01–09 evidence若被历史测试写入，守卫将本次不同输出另存10后恢复继承字节；两阶段originalBytesRestored均为true。原始失败没有被新成功覆盖。

## 实际失败与修复

1. 开发数据同步曾遗漏新增小节的两个阅读完成度字段；改为从不可变09的course-study保留其他全部字段并重算计数。新SVG标题ID不符合原有可访问性契约，生成器改为每图唯一ID后重导出。原单元失败日志保留在development。
2. 新测试的JSON导入缺少Node24所需import attributes，首轮业务用例未加载；补明`with {{ type: 'json' }}`后执行，不能把最初空收集当作通过。
3. 390px截图发现第六导航按钮遮挡阅读工具条；改为三列两行自动高度，并增加实际按钮边界和工具条不相交断言。17项新增／原阅读联合复验通过。
4. 首轮完整生产测试为**201通过／1失败**：旧余子式测试仅按Fox书名定位，新课程带来第二个不同页段的合法引用。修正为原确切页码且断言唯一，保留全部原证明／链接检查；定点2项通过，本次最终全{counts['e2e']}项再次通过。首轮截图、error-context与trace.zip保留。
5. 来源与图独立审阅修正了跨度推论的单结连通范围、Thomson会议／卷标日期，以及镜像图负系数标签位置。图的错误交叉和错误系数负例只改临时副本，取得预期拒绝，正式数据未被污染。
6. 环境恢复的Firefox首下载失败后改用官方镜像；构建／数学门禁的实际日志保留。部署准备的一次路径比较误用了相对Path父目录，纠正绝对工作目录后194份待部署dist与冻结清单完全相同；没有修改应用文件。

开发、冻结前、独立最终验收分别列目录。09冷基线的401单元和189dist仅说明输入可复建，不计为10的最终结果。本轮新增Lean声明／theorem／教学状态升级均为0。

完整内容与边界见[RELEASE-NOTES](RELEASE-NOTES.md)、[数学审查](MATHEMATICAL-REVIEW.md)、[课程审查](CURRICULUM-REVIEW.md)、[历史来源核读](HISTORY-SOURCE-REVIEW.md)及[独立解包](INDEPENDENT-UNPACK.md)。
'''
(docs / 'VALIDATION.md').write_text(validation)

pins = '\n'.join(f'| {x["name"]} | `{x["actualCommit"]}` |' for x in build['dependencyCache']['verifiedPins'])
independent = f'''# Iteration10 · 独立解包与重建

## 被重建的候选

候选01ZIP **{candidate['candidate']['bytes']:,}字节**，SHA-256 **`{candidate['candidate']['sha256']}`**。独立ZIP核对及全新目录安装前核对均检查6311份payload／461,544,200字节，并拒绝重复、大小写碰撞、危险路径、符号链接、缺失／额外成员。两次实际退出0。完整身份和命令在[independent-preflight.json](../../evidence/iteration-10/independent/logs/independent-preflight.json)。

独立项目目录为`{build['root']}`。它最初没有node_modules、项目.lake/build或packages目录。固定npm11.13.0实际ci重新建立node_modules；只复用主机npm包下载缓存。第三方Lean packages以硬链接复用，逐一核对9个仓库的实际commit等于锁文件。没有带入任何项目olean、项目C对象或knotcheck。

| 第三方包 | 实测锁定commit |
| --- | --- |
{pins}

## 实际构建

构建阶段从 **{build['startedUtc']}** 至 **{build['endedUtc']}**，全部25项命令退出0。formal:prepare使用固定第三方缓存，formal:verify从空项目build实际编译45数学模块与入口／runner，执行完整公理、类型／依赖导出和全部原生CLI。日志的3039个任务含第三方依赖和C对象，不能读成3039个新数学模块。

数据、空间案例、全部SVG和见证重新导出后，脚本明确删除候选中已有的`apps/web/dist`，再执行数据／Schema／TS／生产构建。单元{unit}项／{unitfiles}文件通过。详细25项命令和原始输出见[构建门](../../evidence/iteration-10/independent/logs/build-gates.json)与[构建审阅](INDEPENDENT-BUILD-REVIEW.md)。

冻结清单SHA-256为 **`{frozen_hash}`**。重建后、完整浏览器结束后分别核对 **{summary['runtimeFiles']}份冻结运行时文件**与 **{summary['distFiles']}份dist文件／{summary['distBytes']:,}字节**：缺失、额外、字节不同均为0。独立dist比较另存[dist-byte-comparison.json](../../evidence/iteration-10/independent/logs/dist-byte-comparison.json)。

重编原生checker为 **{build['rebuiltChecker']['bytes']:,}字节**，SHA-256 **`{build['rebuiltChecker']['sha256']}`**；与原构建相同。工具链和浏览器本身是已记录版本的外部构建工具，不声称重新编译这些第三方工具，也不将它们装入交付包。

## 完整浏览器复验

独立浏览器阶段从 **{browser['startedUtc']}** 至 **{browser['endedUtc']}**，生产{counts['e2e']}、普通静态根／子路径{counts['static']}、Firefox{counts['firefox']}全部通过；无跳过、无flaky、无未预期失败。所有截图与成功观察附件绑定同一候选及冻结清单，参见[VALIDATION](VALIDATION.md)。旧证据守卫在构建及浏览器阶段均恢复继承原字节，当前输出另行留存。

冻结清单的实际写入UTC为 **{freeze['rawHostTimestamp']}**，权威会话时钟读数为 **{freeze['freezeRecordedUtc']}**。最终完整发布完成时间及冻结后实际阶段时长将由包外发布回执记录，不能用早期候选创建时间冒充整个流程已完成。

## 最终ZIP与候选的关系

最终完整ZIP在冻结运行时和dist不变的前提下，补充本次独立日志、截图、成功附件、文档审阅、启动说明与实际部署回执；因此最终ZIP哈希与候选不同。最终归档的全payload验证、另一个未安装目录的完整解包核对及冻结检查，以包外发布回执记录的实际结果为准。本文记录的是生成最终归档之前对同一运行时的独立重建。外部ZIP SHA与内嵌manifest SHA分别记录在包外回执，避免自包含循环。

交付包排除node_modules、工具链、浏览器和.lake缓存，保留历史材料及当前失败trace。普通阅读只需`node scripts/serve-static.mjs`；完整重建另需Python≥3.10（图生成／独立检查只使用标准库）。重新验证的固定npm与Lean准备步骤见根START-HERE。没有依赖缓存的首次安装需要获取锁定第三方依赖；本次只复用了明确列出的第三方缓存，不把项目构建复用当成独立重建。
'''
(docs / 'INDEPENDENT-UNPACK.md').write_text(independent)
print(json.dumps({'summary': str(ev / 'release-summary.json'), 'unit': unit, 'browser': counts, 'screenshots': len(images), 'observations': len(observations)}, ensure_ascii=False))
