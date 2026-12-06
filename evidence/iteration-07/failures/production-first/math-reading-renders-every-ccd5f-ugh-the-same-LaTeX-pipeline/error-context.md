# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: math-reading.spec.ts >> renders every registered statement, hypothesis and proof step through the same LaTeX pipeline
- Location: tests/e2e/math-reading.spec.ts:42:1

# Error details

```
Error: expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 6

- Array []
+ Array [
+   Object {
+     "id": "alexander-cofactor-theorem",
+     "text": "只有补完这些步骤，才能从任意删行列呈示推出行列式相差±t^k；当前保持D，不能以Λ上的任意Smith断言或固定实例代替。",
+   },
+ ]
```

# Page snapshot

```yaml
- generic [ref=e3]:
  - banner [ref=e4]:
    - generic [ref=e13]:
      - strong [ref=e14]: KnotLab
      - generic [ref=e15]: 纽结理论实验室
    - navigation "工作区" [ref=e16]:
      - button "课程学院" [ref=e17] [cursor=pointer]
      - button "图与几何" [ref=e20] [cursor=pointer]
      - button "知识图谱" [ref=e24] [cursor=pointer]
      - button "文献图书馆" [ref=e30] [cursor=pointer]
    - generic [ref=e33]:
      - button "导入工作文件" [ref=e34] [cursor=pointer]:
        - generic [ref=e38]: 导入
      - button "导出当前闭辫" [ref=e39] [cursor=pointer]:
        - generic [ref=e43]: 导出
      - button "显示设置" [ref=e45] [cursor=pointer]
      - button "切换深色主题" [ref=e49] [cursor=pointer]
  - main [ref=e53]:
    - navigation [ref=e54]:
      - button "返回工作台" [ref=e55] [cursor=pointer]
      - link "继续绘制纽结" [ref=e56] [cursor=pointer]:
        - /url: "#draw"
      - link "全库证明状态" [ref=e57] [cursor=pointer]:
        - /url: "#proofs"
      - link "学习路线" [ref=e58] [cursor=pointer]:
        - /url: "#academy"
    - article [ref=e60]:
      - link "全部定理与覆盖率" [ref=e61] [cursor=pointer]:
        - /url: "#proofs"
      - generic [ref=e64]:
        - generic [ref=e65]: 课程内命题 · Abelianization of a one-component Wirtinger presentation
        - heading "单分支 Wirtinger 表示的交换化" [level=1] [ref=e66]
        - generic [ref=e67]: B · 部分形式化
        - paragraph [ref=e68]: 正式代码仅覆盖明确列出的中间结论。
      - navigation "定理页内导航" [ref=e69]:
        - button "陈述与假设" [ref=e70] [cursor=pointer]
        - button "自然语言证明" [ref=e71] [cursor=pointer]
        - button "证明依赖" [ref=e72] [cursor=pointer]
        - button "Lean 代码" [ref=e73] [cursor=pointer]
        - button "文献来源" [ref=e74] [cursor=pointer]
      - region "数学陈述" [ref=e75]:
        - heading "数学陈述" [level=2] [ref=e76]
        - paragraph [ref=e77]:
          - text: 单分支有向结图的标准 Wirtinger 表示，其交换化为无限循环群
          - generic [ref=e79]:
            - math [ref=e81]:
              - generic [ref=e82]: Z
            - generic [ref=e86]: Z
          - text: ；同构把每个正经线生成元送到1。零交叉时仍保留一个生成元。
        - generic [ref=e90]:
          - math [ref=e92]:
            - generic [ref=e94]:
              - generic [ref=e95]: ⟨
              - generic [ref=e96]:
                - generic [ref=e97]: x
                - generic [ref=e98]: "1"
              - generic [ref=e99]: ","
              - generic [ref=e100]: …
              - generic [ref=e101]: ","
              - generic [ref=e102]:
                - generic [ref=e103]: x
                - generic [ref=e104]: "n"
              - generic [ref=e105]: ∣
              - generic [ref=e106]:
                - generic [ref=e107]: r
                - generic [ref=e108]: c
              - generic [ref=e109]:
                - generic [ref=e110]: ⟩
                - generic [ref=e111]:
                  - generic [ref=e112]: a
                  - generic [ref=e113]: b
              - generic [ref=e114]: ≅
              - generic [ref=e115]: Z
          - generic [aria-hidden] [ref=e116]:
            - generic [ref=e117]:
              - text: ⟨
              - generic [ref=e118]:
                - text: x
                - generic [ref=e119]: "1"
              - text: ", … ,"
              - generic [ref=e127]:
                - text: x
                - generic [ref=e128]: "n"
              - text: ∣
            - generic [ref=e136]:
              - generic [ref=e137]:
                - text: r
                - generic [ref=e138]: c
              - generic [ref=e146]:
                - text: ⟩
                - generic [ref=e147]: ab
              - text: ≅
            - generic [ref=e154]: Z
        - heading "对象与假设" [level=3] [ref=e155]
        - list [ref=e156]:
          - listitem [ref=e157]: 单分支有向图的标准经线Wirtinger表示；零交叉时保留一个生成元。
      - generic [ref=e158]:
        - generic [ref=e159]:
          - heading "自然语言证明" [level=2] [ref=e160]
          - button "对照 Lean 步骤" [ref=e161] [cursor=pointer]
        - paragraph [ref=e162]:
          - strong [ref=e163]: 思路：
          - text: 完整证明：单分支把所有经线交换化为同一生成元 → 正经线版本与当前程序字母的字典
        - generic [ref=e165]:
          - heading "完整证明：单分支把所有经线交换化为同一生成元" [level=3] [ref=e166]: 01完整证明：单分支把所有经线交换化为同一生成元
          - paragraph [ref=e167]:
            - text: 每个关系在交换化中成为
            - generic [ref=e169]:
              - math [ref=e171]:
                - generic [ref=e173]:
                  - generic [ref=e174]: "["
                  - generic [ref=e175]: u
                  - generic [ref=e176]: "]"
                  - generic [ref=e177]: =
                  - generic [ref=e178]: "["
                  - generic [ref=e179]: v
                  - generic [ref=e180]: "]"
              - generic [aria-hidden] [ref=e181]:
                - generic [ref=e182]: "[u] ="
                - generic [ref=e183]: "[v]"
            - text: ，因为
            - generic [ref=e185]:
              - math [ref=e187]:
                - generic [ref=e189]:
                  - generic [ref=e190]: "["
                  - generic [ref=e191]: o
                  - generic [ref=e192]: "]"
              - generic [ref=e194]: "[o]"
            - text: 与
            - generic [ref=e196]:
              - math [ref=e198]:
                - generic [ref=e200]:
                  - generic [ref=e201]: −
                  - generic [ref=e202]: "["
                  - generic [ref=e203]: o
                  - generic [ref=e204]: "]"
              - generic [ref=e206]: −[o]
            - text: 抵消。沿唯一结分支依次经过全部下穿事件，这些等式把所有最大弧的类连成一个循环，于是交换化由一个类
            - generic [ref=e208]:
              - math [ref=e210]:
                - generic [ref=e211]: m
              - generic [ref=e215]: m
            - text: 生成。还要排除有限阶关系：把每个经线送到整数1，每个关系的指数总和
            - generic [ref=e217]:
              - math [ref=e219]:
                - generic [ref=e221]:
                  - generic [ref=e222]: ε
                  - generic [ref=e223]: +
                  - generic [ref=e224]: "1"
                  - generic [ref=e225]: −
                  - generic [ref=e226]: ε
                  - generic [ref=e227]: −
                  - generic [ref=e228]: "1"
                  - generic [ref=e229]: =
                  - generic [ref=e230]: "0"
              - generic [aria-hidden] [ref=e231]:
                - generic [ref=e232]: ε +
                - generic [ref=e233]: 1 −
                - generic [ref=e234]: ε −
                - generic [ref=e235]: 1 =
                - generic [ref=e236]: "0"
            - text: ，所以得到到
            - generic [ref=e238]:
              - math [ref=e240]:
                - generic [ref=e241]: Z
              - generic [ref=e245]: Z
            - text: 的同态。反向把1送到
            - generic [ref=e247]:
              - math [ref=e249]:
                - generic [ref=e250]: m
              - generic [ref=e254]: m
            - text: ，两复合均为恒等，故交换化为
            - generic [ref=e256]:
              - math [ref=e258]:
                - generic [ref=e259]: Z
              - generic [ref=e263]: Z
            - text: 。
            - generic [ref=e265]:
              - math [ref=e267]:
                - generic [ref=e269]:
                  - generic [ref=e270]: "n"
                  - generic [ref=e271]: =
                  - generic [ref=e272]: "0"
              - generic [aria-hidden] [ref=e273]:
                - generic [ref=e274]: n =
                - generic [ref=e275]: "0"
            - text: 时本来就是单生成元自由群，结论相同。
          - generic [ref=e279]:
            - math [ref=e281]:
              - generic [ref=e283]:
                - generic [ref=e284]: ⟨
                - generic [ref=e285]:
                  - generic [ref=e286]: x
                  - generic [ref=e287]: "1"
                - generic [ref=e288]: ","
                - generic [ref=e289]: …
                - generic [ref=e290]: ","
                - generic [ref=e291]:
                  - generic [ref=e292]: x
                  - generic [ref=e293]: "n"
                - generic [ref=e294]: ∣
                - generic [ref=e295]:
                  - generic [ref=e296]: r
                  - generic [ref=e297]: c
                - generic [ref=e298]:
                  - generic [ref=e299]: ⟩
                  - generic [ref=e300]:
                    - generic [ref=e301]: a
                    - generic [ref=e302]: b
                - generic [ref=e303]: ≅
                - generic [ref=e304]: Z
            - generic [aria-hidden] [ref=e305]:
              - generic [ref=e306]:
                - text: ⟨
                - generic [ref=e307]:
                  - text: x
                  - generic [ref=e308]: "1"
                - text: ", … ,"
                - generic [ref=e316]:
                  - text: x
                  - generic [ref=e317]: "n"
                - text: ∣
              - generic [ref=e325]:
                - generic [ref=e326]:
                  - text: r
                  - generic [ref=e327]: c
                - generic [ref=e335]:
                  - text: ⟩
                  - generic [ref=e336]: ab
                - text: ≅
              - generic [ref=e343]: Z
        - generic [ref=e345]:
          - heading "正经线版本与当前程序字母的字典" [level=3] [ref=e346]: 02正经线版本与当前程序字母的字典
          - paragraph [ref=e347]:
            - text: 本条陈述中的“正经线”按链接数
            - generic [ref=e349]:
              - math [ref=e351]:
                - generic [ref=e353]:
                  - generic [ref=e354]: +
                  - generic [ref=e355]: "1"
              - generic [ref=e357]: "+1"
            - text: 解释，上述整数同态就是
            - generic [ref=e359]:
              - math [ref=e361]:
                - generic [ref=e363]:
                  - generic [ref=e364]: lk
                  - generic: ⁡
              - generic [ref=e366]: lk
            - text: 。若用几何正经线
            - generic [ref=e369]:
              - math [ref=e371]:
                - generic [ref=e374]:
                  - generic [ref=e375]: μ
                  - generic [ref=e376]: j
              - generic [ref=e379]:
                - text: μ
                - generic [ref=e380]: j
            - text: 作生成元，交叉共轭指数与当前程序相反，但交换化时共轭仍全部抵消，刚才论证逐字适用。当前Diagram使用
            - generic [ref=e389]:
              - math [ref=e391]:
                - generic [ref=e393]:
                  - generic [ref=e394]:
                    - generic [ref=e395]: x
                    - generic [ref=e396]: j
                  - generic [ref=e397]: =
                  - generic [ref=e398]:
                    - generic [ref=e399]: μ
                    - generic [ref=e400]: j
                    - generic [ref=e401]:
                      - generic [ref=e402]: −
                      - generic [ref=e403]: "1"
              - generic [aria-hidden] [ref=e404]:
                - generic [ref=e405]:
                  - generic [ref=e406]:
                    - text: x
                    - generic [ref=e407]: j
                  - text: =
                - generic [ref=e416]:
                  - text: μ
                  - generic [ref=e420]:
                    - generic [ref=e421]: j
                    - generic [ref=e422]: −1
            - text: ；此时把程序正字母
            - generic [ref=e428]:
              - math [ref=e430]:
                - generic [ref=e433]:
                  - generic [ref=e434]: x
                  - generic [ref=e435]: j
              - generic [ref=e438]:
                - text: x
                - generic [ref=e439]: j
            - text: 送到
            - generic [ref=e448]:
              - math [ref=e450]:
                - generic [ref=e451]: "1"
              - generic [ref=e455]: "1"
            - text: 得到的是
            - generic [ref=e457]:
              - math [ref=e459]:
                - generic [ref=e461]:
                  - generic [ref=e462]: −
                  - generic [ref=e463]: lk
                  - generic: ⁡
              - generic [ref=e465]:
                - text: −
                - generic [ref=e466]: lk
            - text: ，它也为同构，却须再取整数群的负号同构才恢复本条所述
            - generic [ref=e468]:
              - math [ref=e470]:
                - generic [ref=e472]:
                  - generic [ref=e473]:
                    - generic [ref=e474]: μ
                    - generic [ref=e475]: j
                  - generic [ref=e476]: ↦
                  - generic [ref=e477]: "1"
              - generic [aria-hidden] [ref=e478]:
                - generic [ref=e479]:
                  - generic [ref=e480]:
                    - text: μ
                    - generic [ref=e481]: j
                  - text: ↦
                - generic [ref=e489]: "1"
            - text: 。不改变本条原陈述。
        - paragraph [ref=e490]: 以上论证只给出陈述中列出的结论；其假设与对象范围须一并保留。
      - generic [ref=e494]:
        - heading "正式代码与实际审计" [level=2] [ref=e495]
        - paragraph [ref=e496]: Lean 4.24.0 / Mathlib 4.24.0。以下类型、imports、源码位置和公理来自当前发布源码的实际构建与导出。它们不等于当前绘图结果的实时证书。
        - group [ref=e497]:
          - generic "KnotLab.Surgery.conjugation_abelianizes 展开类型、imports 与完整模块" [ref=e498] [cursor=pointer]:
            - code [ref=e499]: KnotLab.Surgery.conjugation_abelianizes
            - generic [ref=e500]: 展开类型、imports 与完整模块
        - group [ref=e501]:
          - generic "KnotLab.Surgery.wirtinger_abelianizes 展开类型、imports 与完整模块" [ref=e502] [cursor=pointer]:
            - code [ref=e503]: KnotLab.Surgery.wirtinger_abelianizes
            - generic [ref=e504]: 展开类型、imports 与完整模块
        - group [ref=e505]:
          - generic "当前构建依据与源码哈希" [ref=e506] [cursor=pointer]
      - generic [ref=e507]:
        - heading "证明依赖" [level=2] [ref=e508]
        - heading "人工整理的数学依赖" [level=3] [ref=e509]
        - list [ref=e510]:
          - listitem [ref=e511]:
            - link "有限表示的交换化指数矩阵" [ref=e512] [cursor=pointer]:
              - /url: "#theorem/integer-presentation-abelianization"
            - generic [ref=e513]: C · 尚待形式化
        - heading "学习前置知识" [level=3] [ref=e514]
        - generic [ref=e515]:
          - link "群表示与正规闭包" [ref=e516] [cursor=pointer]:
            - /url: "#knowledge/group-presentation"
          - link "平面图编码" [ref=e517] [cursor=pointer]:
            - /url: "#knowledge/pd"
          - link "紧纽结外部与补空间" [ref=e518] [cursor=pointer]:
            - /url: "#knowledge/knot-exterior"
        - group [ref=e519]:
          - generic "Lean 实际直接证明依赖 · 38 个" [ref=e520] [cursor=pointer]
      - generic [ref=e521]:
        - heading "尚未完成的证明义务" [level=2] [ref=e522]
        - list [ref=e523]:
          - listitem [ref=e524]: Lean覆盖每条共轭关系的交换化；一般单分支的弧循环传播和全呈示商同构尚未整体形式化。
      - generic [ref=e525]:
        - heading "文献与课程位置" [level=2] [ref=e526]
        - generic "本段文献依据" [ref=e527]:
          - group [ref=e528]:
            - generic "来源 Knots Knotes §8.4，Theorem 8.4.4 与证明，pp.125–126；Iteration03 已核读" [ref=e529] [cursor=pointer]:
              - text: 来源 Knots Knotes
              - generic [ref=e530]: §8.4，Theorem 8.4.4 与证明，pp.125–126；Iteration03 已核读
        - link "从任意有效单结图读 Wirtinger 表示" [ref=e532] [cursor=pointer]:
          - /url: "#course/diagram-wirtinger"
        - paragraph [ref=e533]:
          - text: 唯一 ID：
          - code [ref=e534]: wirtinger-abelianization
          - text: 。课程中的重复引用归并到本记录，不重复计数。
  - contentinfo [ref=e535]:
    - generic [ref=e536]: 浏览器内精确计算
    - link "第三方许可" [ref=e538] [cursor=pointer]:
      - /url: ./THIRD_PARTY_NOTICES.md
    - generic [ref=e539]:
      - text: Lean 4.24
      - generic [ref=e540]: ·
      - text: 静态声明审计已保存 · 实时核验需本机服务
```

# Test source

```ts
  1  | import { mkdirSync, writeFileSync } from 'node:fs';
  2  | import { expect, test, type Locator, type Page } from '@playwright/test';
  3  | import nodes from '../../data/knowledge/nodes.json' with { type:'json' };
  4  | import chapters from '../../data/knowledge/curriculum.json' with { type:'json' };
  5  | import registry from '../../data/knowledge/theorems.json' with { type:'json' };
  6  | import { readingTokens } from '../../packages/knowledge-engine/reading-math';
  7  | 
  8  | const evidence='evidence/iteration-05/latex';
  9  | async function inspect(root: Locator) {
  10 |   return root.evaluate(element=>{
  11 |     const fragments=element.querySelectorAll('[data-math-source]');
  12 |     const raw:string[]=[];const walker=document.createTreeWalker(element,NodeFilter.SHOW_TEXT);
  13 |     while(walker.nextNode()) {
  14 |       const node=walker.currentNode as Text;const parent=node.parentElement;
  15 |       // This audit targets explanatory prose. Navigation labels, diagram labels,
  16 |       // heading identifiers and literal Lean/source code keep their own notation.
  17 |       if(!parent||parent.closest('.math,code,pre,svg,textarea,input,h1,h2,h3,h4,h5,h6,button,nav,a,select,summary,.teaching-panel > strong,.source-reference,.source-path'))continue;
  18 |       const value=node.textContent??'';
  19 |       if(/\$[^$\n]+\$|\\(?:frac|mathbb|begin|operatorname|varepsilon|alpha|pi)\b|\b[A-Za-z](?:\^|_[A-Za-z])|[A-Za-zα-ωℤ][⁰¹²³⁴⁵⁶⁷⁸⁹⁻₀₁₂₃₄₅₆₇₈₉]/u.test(value))raw.push(value.trim());
  20 |     }
  21 |     return {mathFragments:fragments.length,katexErrors:element.querySelectorAll('.katex-error').length,raw:[...new Set(raw)]};
  22 |   });
  23 | }
  24 | async function changeHash(page:Page,hash:string) {await page.evaluate(value=>{location.hash=value;},hash);}
  25 | function save(name:string,value:unknown){mkdirSync(evidence,{recursive:true});writeFileSync(`${evidence}/${name}.json`,JSON.stringify(value,null,2)+'\n');}
  26 | 
  27 | test('renders LaTeX throughout all 85 knowledge bodies without raw authored formula delimiters',async({page})=>{
  28 |   test.setTimeout(180_000);const rows=[];
  29 |   await page.goto('/#knowledge/'+nodes[0].id);
  30 |   for(const node of nodes){
  31 |     await changeHash(page,'#knowledge/'+node.id);
  32 |     const article=page.locator('.node-detail');await expect(article.locator('h2').first()).toHaveText(node.name);
  33 |     await expect(article.locator('.teaching-steps')).toHaveCount(1);
  34 |     rows.push({id:node.id,...await inspect(article)});
  35 |   }
  36 |   save('knowledge-dom-audit',rows);
  37 |   expect(rows.flatMap(r=>r.katexErrors?[r.id]:[])).toEqual([]);
  38 |   expect(rows.flatMap(r=>r.raw.map(text=>({id:r.id,text})))).toEqual([]);
  39 |   expect(rows.reduce((sum,r)=>sum+r.mathFragments,0)).toBeGreaterThan(800);
  40 | });
  41 | 
  42 | test('renders every registered statement, hypothesis and proof step through the same LaTeX pipeline',async({page})=>{
  43 |   test.setTimeout(180_000);const rows=[];
  44 |   await page.goto('/#theorem/'+registry.records[0].id);
  45 |   for(const record of registry.records){
  46 |     await changeHash(page,'#theorem/'+record.id);
  47 |     const article=page.locator('.proof-article');await expect(article.locator('h1')).toHaveText(record.name);
  48 |     rows.push({id:record.id,status:record.status,...await inspect(article)});
  49 |   }
  50 |   save('theorem-dom-audit',rows);
  51 |   expect(rows).toHaveLength(registry.records.length);
  52 |   expect(rows.flatMap(r=>r.katexErrors?[r.id]:[])).toEqual([]);
> 53 |   expect(rows.flatMap(r=>r.raw.map(text=>({id:r.id,text})))).toEqual([]);
     |                                                              ^ Error: expect(received).toEqual(expected) // deep equality
  54 | });
  55 | 
  56 | test('keeps all continuous courses and exercises free of exposed TeX and unsupported superscript notation',async({page})=>{
  57 |   test.setTimeout(180_000);const lessons=(chapters as {lessons:{id:string;title:string}[]}[]).flatMap(c=>c.lessons),rows=[];
  58 |   await page.goto('/#course/'+lessons[0].id);
  59 |   for(const lesson of lessons){
  60 |     await changeHash(page,'#course/'+lesson.id);
  61 |     const article=page.locator('.course-article');await expect(article.locator('.course-heading h2')).toHaveText(lesson.title);
  62 |     rows.push({id:lesson.id,...await inspect(article)});
  63 |   }
  64 |   save('course-dom-audit',rows);
  65 |   expect(rows.flatMap(r=>r.katexErrors?[r.id]:[])).toEqual([]);
  66 |   expect(rows.flatMap(r=>r.raw.map(text=>({id:r.id,text})))).toEqual([]);
  67 | });
  68 | 
  69 | for(const width of [1440,390])test(`preserves native reading and horizontally scrollable long mathematics at ${width}px`,async({page})=>{
  70 |   await page.setViewportSize({width,height:width===390?844:1000});
  71 |   await page.goto('/#theorem/trefoil-presentation-equivalence');
  72 |   const article=page.locator('.proof-article');await expect(article.locator('h1')).toHaveText('三叶三元与二元呈示群的具体同构');
  73 |   await expect(article.locator('.math-inline').first()).toBeVisible();
  74 |   expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width+1);
  75 |   const position=()=>page.getByTestId('proof-workspace').evaluate(e=>e.scrollTop+(document.scrollingElement?.scrollTop??0));
  76 |   const before=await position();await page.mouse.move(width/2,500);await page.mouse.wheel(0,680);
  77 |   await expect.poll(position).toBeGreaterThan(before+150);
  78 |   if(width===390){await page.evaluate(()=>document.documentElement.dataset.theme='dark');await expect(page.locator('html')).toHaveAttribute('data-theme','dark');}
  79 |   await article.locator('.proof-formal > summary').first().click();
  80 |   await expect(article.locator('.proof-formal .lean-source pre').first()).toBeVisible();
  81 |   expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width+1);
  82 |   await changeHash(page,'#knowledge/fox-wirtinger-row');
  83 |   const selected=nodes.find(n=>n.id==='fox-wirtinger-row')!;
  84 |   const node=page.locator('.node-detail');await expect(node.locator('h2')).toHaveText(selected.name);
  85 |   await expect(node.locator('.statement-card .katex')).toHaveCount(readingTokens(selected.statement).filter(t=>t.kind==='math').length);
  86 |   const reader=page.getByTestId('knowledge-reader');const top=await reader.evaluate(e=>e.scrollTop);
  87 |   await page.mouse.move(width/2,500);await page.mouse.wheel(0,420);await expect.poll(()=>reader.evaluate(e=>e.scrollTop)).toBeGreaterThan(top+100);
  88 |   await node.locator('.statement-card').scrollIntoViewIfNeeded();
  89 |   mkdirSync(evidence,{recursive:true});await page.screenshot({path:`${evidence}/knowledge-fox-${width}${width===390?'-dark':''}.png`});
  90 |   await changeHash(page,'#course/alex-unit');await page.locator('[data-lecture-section="iteration05-seifert-circle-band-theorem"]').scrollIntoViewIfNeeded();
  91 |   await expect(page.locator('.course-article .katex-error')).toHaveCount(0);
  92 |   expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width+1);
  93 |   await page.screenshot({path:`${evidence}/seifert-reading-${width}${width===390?'-dark':''}.png`});
  94 | });
  95 | 
```