import json
from pathlib import Path
D=Path(__file__).resolve().parents[1]
def read(n):return json.loads((D/n).read_text())
def write(n,v):(D/n).write_text(json.dumps(v,ensure_ascii=False,indent=2)+'\n')
c=read('curriculum.json');lessons={l['id']:l for ch in c for l in ch['lessons']}
pr={
'read-diagram':[],'follow-components':['read-diagram'],'local-moves':['read-diagram'],
'crossing-arrows':['read-diagram'],'braid-ports':['follow-components','crossing-arrows'],'four-ports':['braid-ports'],'invariant-test':['local-moves'],'oriented-sign':['crossing-arrows'],'writhe-sum':['oriented-sign'],
'ab-smoothing':['four-ports'],'whole-state':['ab-smoothing'],'loop-weight':['whole-state'],'state-sum':['loop-weight'],'regular-isotopy':['state-sum','local-moves'],'curl-correction':['regular-isotopy','writhe-sum'],'jones-normalize':['curl-correction'],'jones-variable':['jones-normalize'],'mirror-jones':['jones-variable'],
'free-groups':['read-diagram'],'group-presentations':['free-groups'],'loops-and-gluing':['group-presentations'],'abelianization-homology':['loops-and-gluing'],'exterior-peripheral':['abelianization-homology'],'diagram-wirtinger':['group-presentations','exterior-peripheral','four-ports'],'wirtinger-trefoil':['diagram-wirtinger'],
'fox-calculus':['diagram-wirtinger','group-presentations'],'alexander-module':['fox-calculus','exterior-peripheral'],'fox-alexander-matrix':['alexander-module'],'cut-braid':['braid-ports','fox-calculus'],'generator-block':['cut-braid'],'row-column':['generator-block'],'burau-product':['row-column'],'alex-minor':['burau-product','fox-alexander-matrix'],'alex-unit':['alex-minor','fox-alexander-matrix'],
'primitive-slopes':['exterior-peripheral'],'dehn-filling-group':['primitive-slopes','loops-and-gluing'],'dehn-homology-examples':['dehn-filling-group','abelianization-homology'],'framed-link-homology':['dehn-homology-examples']}
stages=[
 dict(id='geometric-intuition',number=1,title='数学对象与几何直觉',subtitle='把空间中的结与纸上的图分清楚',outcome='能说明空间结、环境同痕与正则图；从空白画布构造闭合单圆。',lessons=['read-diagram','follow-components','local-moves'],capstone='从空白画出无交叉单圆；解释为何普通闭路同伦不足以解结。',example='unknot'),
 dict(id='diagram-combinatorics',number=2,title='纽结图与组合结构',subtitle='让图成为可追踪、可检查的数学数据',outcome='能识别上下穿、方向、四端口、盘外弧与分支，读取当前图的PD编码。',lessons=['crossing-arrows','braid-ports','four-ports','invariant-test','oriented-sign','writhe-sum'],capstone='画三叶轮廓，逐个确认上下穿，读出writhe与PD；改起点不改结。',example='trefoil'),
 dict(id='combinatorial-invariants',number=3,title='组合不变量与 Jones',subtitle='从每个平滑圈读到最后一个系数',outcome='能完整计算三叶八态，解释RI归一化和镜像变量取逆的原因。',lessons=['ab-smoothing','whole-state','loop-weight','state-sum','regular-isotopy','curl-correction','jones-normalize','jones-variable','mirror-jones'],capstone='独立算出V=t+t³−t⁴，再翻转全部上下穿预测镜像多项式。',example='mirror-trefoil'),
 dict(id='groups-and-exteriors',number=4,title='代数拓扑与纽结群',subtitle='从局部交叉关系走向整个补空间',outcome='能约化自由字、解释正规闭包、从一般图读取Wirtinger关系，并区分群和交换化。',lessons=['free-groups','group-presentations','loops-and-gluing','abelianization-homology','exterior-peripheral','diagram-wirtinger','wirtinger-trefoil'],capstone='从真实三叶弧写群呈示，双向消去一个生成元，再证明交换化为ℤ。',example='trefoil'),
 dict(id='alexander-theory',number=5,title='Alexander 理论',subtitle='把覆盖中的层平移变成 Laurent 多项式',outcome='能逐字Fox微分、解释模与删行列、精确求余子式并比较Fox/Burau/Seifert的单位类。',lessons=['fox-calculus','alexander-module','fox-alexander-matrix','cut-braid','generator-block','row-column','burau-product','alex-minor','alex-unit'],capstone='在八字结上比较两条实际算法，并用条件和单位因子解释原始式的不同。',example='figure-eight'),
 dict(id='low-dimensional-manifolds',number=6,title='从纽结到低维流形',subtitle='保留边界，经填充与手柄构造新空间',outcome='能检验本原斜率、写填充正规关系、计算手术H₁与整数链接矩阵的Smith余核。',lessons=['primitive-slopes','dehn-filling-group','dehn-homology-examples','framed-link-homology'],capstone='比较平凡结0/∞填充和Hopf(2,2)手术，解释为何相同H₁不代表同胚。',example='unknot')]
route=[i for s in stages for i in s['lessons']]
assert set(route)==set(lessons) and len(route)==len(set(route))
for i,deps in pr.items():
 for d in deps:assert route.index(d)<route.index(i),(i,d)
write('learning-paths.json',dict(version=1,relationSource='curated-learning-prerequisite',description='人工课程先修路线；独立于概念依赖、证明依赖和Lean实际声明依赖。',stages=stages,lessonPrerequisites=pr,traditionalChapterIds=[ch['id'] for ch in c]))
newids=['free-groups','group-presentations','diagram-wirtinger','fox-calculus','alexander-module','fox-alexander-matrix']
deepids=['read-diagram','four-ports','state-sum','jones-normalize','alex-minor','alex-unit','follow-components','crossing-arrows','braid-ports','invariant-test','ab-smoothing','whole-state','loop-weight','regular-isotopy','oriented-sign','writhe-sum','curl-correction','jones-variable','mirror-jones','cut-braid','generator-block','row-column','burau-product']
study={}
for i,l in lessons.items():
 st=next(s for s in stages if i in s['lessons']); pos=route.index(i)
 intro=next((s for s in l.get('sections',[]) if s['kind'] in ['explanation','definition']),None)
 theory=next((s for s in l.get('sections',[]) if s['kind'] in ['theorem','proof']),None)
 experiment='unknot' if i in ['read-diagram','free-groups','loops-and-gluing','alexander-module'] else 'figure-eight' if i in ['alex-minor','burau-product','row-column','generator-block'] else 'mirror-trefoil' if i=='mirror-jones' else 'trefoil'
 drawing= '#draw?example='+experiment
 if i in ['primitive-slopes','dehn-filling-group','dehn-homology-examples']:drawing='#surgery/dehn?p=5&q=2'
 if i=='framed-link-homology':drawing='#surgery/surgery-matrix?preset=hopf&f=2,2'
 study[i]=dict(stageId=st['id'],stageNumber=st['number'],question=l['question'],prerequisiteLessons=pr[i],nextLesson=route[pos+1] if pos+1<len(route) else None,experimentHref=drawing,experimentLabel='打开当前主题的真实计算实验',depths=[
 dict(id='intuition',title='几何直觉',goal=(intro['body'].split('。')[0]+'。') if intro else l['body'],targetSection=intro['id'] if intro else None),
 dict(id='theory',title='定义与证明',goal='按正文逐项检查假设、定义和推导；'+('本课包含完整代数论证，并明确标出所依赖的经典拓扑输入。' if i in newids+deepids else '已有论证的完整性与Lean范围按正文标记；短课不能代替尚未补齐的完整证明。'),targetSection=theory['id'] if theory else None),
 dict(id='calculation',title='计算与深入',goal=(l.get('workedExample',{}).get('title','完成本课实验与练习'))+'；先预测，再修改输入并核对，最后查看对应Lean或形式化缺口。',targetSection='worked-example')],theoremIds=sorted({s['theoremId'] for s in l.get('sections',[]) if s.get('theoremId')}),delivery='new-deep-lecture' if i in newids else 'substantially-deepened' if i in deepids else 'retained-and-path-connected',remainingGap='高级拓扑识别及一般算法等价仍按定理注册表列出证明义务。' if l.get('sections') else '保留原交互短课与算例；尚无独立完整连续讲义，不计为本轮新增完整课。')
# Explicitly cited foundational results remain visible even when this lesson does not prove them.
for i,ids in {'loops-and-gluing':['van-kampen'],'exterior-peripheral':['mayer-vietoris-sequence'],'alexander-module':['covering-space-classification','regular-cover-deck-group','abelianization-h-one','wirtinger-presentation'],'framed-link-homology':['mayer-vietoris-sequence']}.items():
 study[i]['theoremIds']=sorted(set(study[i]['theoremIds'])|set(ids))
# Completion records are editorial evidence, never a proxy for theorem coverage.
for i,l in lessons.items():
 sections=l.get('sections',[]);kinds={s['kind'] for s in sections}
 outlines=[s['id'] for s in sections if s.get('proofStatus')=='outline']
 conditional=[s['id'] for s in sections if s.get('proofStatus')=='conditional']
 theoremids=study[i]['theoremIds']
 quality=dict(problem=bool(l.get('question')),prerequisites=all(x in lessons for x in pr[i]),objectives=bool(l.get('objectives')),geometricExplanation=bool(l.get('body') and sections),definitions='definition' in kinds,propositions=bool(theoremids or 'theorem' in kinds),naturalProofOrMarkedGap='proof' in kinds or bool(outlines),leanOrExplicitGap=bool(l.get('evidence',{}).get('scope')),workedExample=len(l.get('workedExample',{}).get('steps',[]))>=3,modifiableExperiment=bool(study[i]['experimentHref']),hintedExercises=all(x.get('hint') and x.get('answer') for x in l.get('exercises',[])) and bool(l.get('exercises')),pitfalls=bool(l.get('pitfall')),nodesAndPreciseReferences=bool(l.get('node') and l.get('references')),nextStep=bool(study[i]['nextLesson']) or i==route[-1])
 study[i]['completion']=dict(lectureKind='continuous-lecture' if sections else 'short-practice',structuralChecks=quality,structuralChecksSatisfied=sum(quality.values()),structuralChecksTotal=len(quality),lectureCharacters=sum(len(s['body']) for s in sections),sectionCount=len(sections),markedOutlineSections=outlines,markedConditionalSections=conditional,assessment='十四项结构检查只验证教学内容入口与证据存在；不认证所有数学证明完整，也不代表真人教学效果已验证。',reviewedIteration=4)
 study[i]['remainingGap']='正文含明确的证明提纲：'+ '、'.join(outlines)+'；相关一般拓扑识别与形式化义务见统一定理页。' if outlines else '完整推导依赖列明的经典输入：'+ '、'.join(conditional)+'；这些输入尚未全部形式化。' if conditional else '本节局部定义、推导和案例已连通；全部引用定理的形式化覆盖以统一注册表为准，尚无真人教学试用证据。'
write('course-study.json',dict(version=1,lessons=study))
# Current source map retains all real per-section locators and the current exact Lean references.
maps=[]
for l in lessons.values():
 refs=l.get('references',[])+[r for s in l.get('sections',[]) for r in s.get('references',[])]+[r for s in l.get('workedExample',{}).get('steps',[]) for r in s.get('references',[])]
 for sid in dict.fromkeys(r['sourceId'] for r in refs):
  ss=[s for s in l.get('sections',[]) if any(r['sourceId']==sid for r in s.get('references',[]))]
  maps.append(dict(type='supported-by-source',sourceId=sid,lessonId=l['id'],nodeId=l['node'],locators=list(dict.fromkeys(r['locator'] for r in refs if r['sourceId']==sid)),workedExampleSteps=[s['title'] for s in l.get('workedExample',{}).get('steps',[]) if any(r['sourceId']==sid for r in s.get('references',[]))],theoremIds=sorted({s['theoremId'] for s in ss if s.get('theoremId')}),definitionSections=[s['id'] for s in ss if s['kind']=='definition'],theoremSections=[s['id'] for s in ss if s['kind']=='theorem'],proofSections=[s['id'] for s in ss if s['kind']=='proof'],experiment=l.get('experiment',{}).get('kind','alexander' if l['id'] in stages[4]['lessons'] else 'states'),experimentHref=study[l['id']]['experimentHref'],exerciseQuestions=[e['question'] for e in l.get('exercises',[])],formalDeclarations=sorted({n for s in ss for n in s.get('lean',[])}),supportScope='只记录逐段实际引用。学习实验与练习为原创组织，Lean列表只覆盖各声明类型；文献支持不等于形式化依赖。'))
write('source-map.json',maps)
# Structured quality audit is conservative; it is not an automatic proof of pedagogy.
baseline=read('iteration-04/baseline-course-audit.json')
quality=[]
for b in baseline:
 l=lessons[b['id']]; n=len(l.get('sections',[]));chars=sum(len(s['body']) for s in l.get('sections',[]))
 quality.append(dict(**b,currentSectionCount=n,currentLectureCharacters=chars,change=study[l['id']]['delivery'],remainingGap=study[l['id']]['remainingGap']))
write('iteration-04/course-gap-audit.json',quality)
write('iteration-04/course-completion.json',dict(baselineLessonCount=len(baseline),currentLessonCount=len(lessons),newLessonIds=newids,substantivelyExpandedOriginalIds=deepids,retainedOriginalIds=[i for i in lessons if i not in newids+deepids],continuousLectureCount=sum(bool(l.get('sections')) for l in lessons.values()),shortPracticeCount=sum(not bool(l.get('sections')) for l in lessons.values()),lessons=[dict(lessonId=i,title=lessons[i]['title'],delivery=v['delivery'],remainingGap=v['remainingGap'],**v['completion']) for i,v in study.items()]))
write('iteration-04/course-proof-index.json',[dict(lessonId=l['id'],sectionId=s['id'],kind=s['kind'],theoremId=s.get('theoremId'),proofStatus=s.get('proofStatus','not-reviewed-at-theorem-level'),statement=s['body'],formula=s.get('formula'),lean=s.get('lean',[])) for l in lessons.values() for s in l.get('sections',[]) if s['kind'] in ['theorem','proof']])
print('six stages',len(route),'lessons; current source mappings',len(maps))
