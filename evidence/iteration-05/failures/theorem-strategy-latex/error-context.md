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
+     "id": "alexander-cover-chain-model",
+     "text": "为何呈示复形足以计算这一个 H₁",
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
      - region "数学陈述" [ref=e69]:
        - heading "数学陈述" [level=2] [ref=e70]
        - paragraph [ref=e71]:
          - text: 单分支有向结图的标准 Wirtinger 表示，其交换化为无限循环群
          - generic [ref=e73]:
            - math [ref=e75]:
              - generic [ref=e76]: Z
            - generic [ref=e80]: Z
          - text: ；同构把每个正经线生成元送到1。零交叉时仍保留一个生成元。
        - generic [ref=e84]:
          - math [ref=e86]:
            - generic [ref=e88]:
              - generic [ref=e89]: ⟨
              - generic [ref=e90]:
                - generic [ref=e91]: x
                - generic [ref=e92]: "1"
              - generic [ref=e93]: ","
              - generic [ref=e94]: …
              - generic [ref=e95]: ","
              - generic [ref=e96]:
                - generic [ref=e97]: x
                - generic [ref=e98]: "n"
              - generic [ref=e99]: ∣
              - generic [ref=e100]:
                - generic [ref=e101]: r
                - generic [ref=e102]: c
              - generic [ref=e103]:
                - generic [ref=e104]: ⟩
                - generic [ref=e105]:
                  - generic [ref=e106]: a
                  - generic [ref=e107]: b
              - generic [ref=e108]: ≅
              - generic [ref=e109]: Z
          - generic [aria-hidden] [ref=e110]:
            - generic [ref=e111]:
              - text: ⟨
              - generic [ref=e112]:
                - text: x
                - generic [ref=e113]: "1"
              - text: ", … ,"
              - generic [ref=e121]:
                - text: x
                - generic [ref=e122]: "n"
              - text: ∣
            - generic [ref=e130]:
              - generic [ref=e131]:
                - text: r
                - generic [ref=e132]: c
              - generic [ref=e140]:
                - text: ⟩
                - generic [ref=e141]: ab
              - text: ≅
            - generic [ref=e148]: Z
        - heading "对象与假设" [level=3] [ref=e149]
        - list [ref=e150]:
          - listitem [ref=e151]: 单分支有向图的标准经线Wirtinger表示；零交叉时保留一个生成元。
      - generic [ref=e152]:
        - generic [ref=e153]:
          - heading "自然语言证明" [level=2] [ref=e154]
          - button "对照 Lean 步骤" [ref=e155] [cursor=pointer]
        - paragraph [ref=e156]:
          - strong [ref=e157]: 思路：
          - text: 完整证明：单分支把所有经线交换化为同一生成元
        - generic [ref=e159]:
          - heading "完整证明：单分支把所有经线交换化为同一生成元" [level=3] [ref=e160]: 01完整证明：单分支把所有经线交换化为同一生成元
          - paragraph [ref=e161]:
            - text: 每个关系在交换化中成为
            - generic [ref=e163]:
              - math [ref=e165]:
                - generic [ref=e167]:
                  - generic [ref=e168]: "["
                  - generic [ref=e169]: u
                  - generic [ref=e170]: "]"
                  - generic [ref=e171]: =
                  - generic [ref=e172]: "["
                  - generic [ref=e173]: v
                  - generic [ref=e174]: "]"
              - generic [aria-hidden] [ref=e175]:
                - generic [ref=e176]: "[u] ="
                - generic [ref=e177]: "[v]"
            - text: ，因为
            - generic [ref=e179]:
              - math [ref=e181]:
                - generic [ref=e183]:
                  - generic [ref=e184]: "["
                  - generic [ref=e185]: o
                  - generic [ref=e186]: "]"
              - generic [ref=e188]: "[o]"
            - text: 与
            - generic [ref=e190]:
              - math [ref=e192]:
                - generic [ref=e194]:
                  - generic [ref=e195]: −
                  - generic [ref=e196]: "["
                  - generic [ref=e197]: o
                  - generic [ref=e198]: "]"
              - generic [ref=e200]: −[o]
            - text: 抵消。沿唯一结分支依次经过全部下穿事件，这些等式把所有最大弧的类连成一个循环，于是交换化由一个类
            - generic [ref=e202]:
              - math [ref=e204]:
                - generic [ref=e205]: m
              - generic [ref=e209]: m
            - text: 生成。还要排除有限阶关系：把每个经线送到整数1，每个关系的指数总和
            - generic [ref=e211]:
              - math [ref=e213]:
                - generic [ref=e215]:
                  - generic [ref=e216]: ε
                  - generic [ref=e217]: +
                  - generic [ref=e218]: "1"
                  - generic [ref=e219]: −
                  - generic [ref=e220]: ε
                  - generic [ref=e221]: −
                  - generic [ref=e222]: "1"
                  - generic [ref=e223]: =
                  - generic [ref=e224]: "0"
              - generic [aria-hidden] [ref=e225]:
                - generic [ref=e226]: ε +
                - generic [ref=e227]: 1 −
                - generic [ref=e228]: ε −
                - generic [ref=e229]: 1 =
                - generic [ref=e230]: "0"
            - text: ，所以得到到
            - generic [ref=e232]:
              - math [ref=e234]:
                - generic [ref=e235]: Z
              - generic [ref=e239]: Z
            - text: 的同态。反向把1送到
            - generic [ref=e241]:
              - math [ref=e243]:
                - generic [ref=e244]: m
              - generic [ref=e248]: m
            - text: ，两复合均为恒等，故交换化为
            - generic [ref=e250]:
              - math [ref=e252]:
                - generic [ref=e253]: Z
              - generic [ref=e257]: Z
            - text: 。
            - generic [ref=e259]:
              - math [ref=e261]:
                - generic [ref=e263]:
                  - generic [ref=e264]: "n"
                  - generic [ref=e265]: =
                  - generic [ref=e266]: "0"
              - generic [aria-hidden] [ref=e267]:
                - generic [ref=e268]: n =
                - generic [ref=e269]: "0"
            - text: 时本来就是单生成元自由群，结论相同。
          - generic [ref=e273]:
            - math [ref=e275]:
              - generic [ref=e277]:
                - generic [ref=e278]: ⟨
                - generic [ref=e279]:
                  - generic [ref=e280]: x
                  - generic [ref=e281]: "1"
                - generic [ref=e282]: ","
                - generic [ref=e283]: …
                - generic [ref=e284]: ","
                - generic [ref=e285]:
                  - generic [ref=e286]: x
                  - generic [ref=e287]: "n"
                - generic [ref=e288]: ∣
                - generic [ref=e289]:
                  - generic [ref=e290]: r
                  - generic [ref=e291]: c
                - generic [ref=e292]:
                  - generic [ref=e293]: ⟩
                  - generic [ref=e294]:
                    - generic [ref=e295]: a
                    - generic [ref=e296]: b
                - generic [ref=e297]: ≅
                - generic [ref=e298]: Z
            - generic [aria-hidden] [ref=e299]:
              - generic [ref=e300]:
                - text: ⟨
                - generic [ref=e301]:
                  - text: x
                  - generic [ref=e302]: "1"
                - text: ", … ,"
                - generic [ref=e310]:
                  - text: x
                  - generic [ref=e311]: "n"
                - text: ∣
              - generic [ref=e319]:
                - generic [ref=e320]:
                  - text: r
                  - generic [ref=e321]: c
                - generic [ref=e329]:
                  - text: ⟩
                  - generic [ref=e330]: ab
                - text: ≅
              - generic [ref=e337]: Z
        - paragraph [ref=e338]: 以上论证只给出陈述中列出的结论；其假设与对象范围须一并保留。
      - generic [ref=e342]:
        - heading "正式代码与实际审计" [level=2] [ref=e343]
        - paragraph [ref=e344]: Lean 4.24.0 / Mathlib 4.24.0。以下类型、imports、源码位置和公理来自当前发布源码的实际构建与导出。它们不等于当前绘图结果的实时证书。
        - group [ref=e345]:
          - generic "KnotLab.Surgery.conjugation_abelianizes 展开类型、imports 与完整模块" [ref=e346] [cursor=pointer]:
            - code [ref=e347]: KnotLab.Surgery.conjugation_abelianizes
            - generic [ref=e348]: 展开类型、imports 与完整模块
        - group [ref=e349]:
          - generic "KnotLab.Surgery.wirtinger_abelianizes 展开类型、imports 与完整模块" [ref=e350] [cursor=pointer]:
            - code [ref=e351]: KnotLab.Surgery.wirtinger_abelianizes
            - generic [ref=e352]: 展开类型、imports 与完整模块
        - group [ref=e353]:
          - generic "当前构建依据与源码哈希" [ref=e354] [cursor=pointer]
      - generic [ref=e355]:
        - heading "证明依赖" [level=2] [ref=e356]
        - heading "人工整理的数学依赖" [level=3] [ref=e357]
        - list [ref=e358]:
          - listitem [ref=e359]:
            - link "有限表示的交换化指数矩阵" [ref=e360] [cursor=pointer]:
              - /url: "#theorem/integer-presentation-abelianization"
        - heading "学习前置知识" [level=3] [ref=e361]
        - generic [ref=e362]:
          - link "群表示与正规闭包" [ref=e363] [cursor=pointer]:
            - /url: "#knowledge/group-presentation"
          - link "平面图编码" [ref=e364] [cursor=pointer]:
            - /url: "#knowledge/pd"
          - link "紧纽结外部与补空间" [ref=e365] [cursor=pointer]:
            - /url: "#knowledge/knot-exterior"
        - group [ref=e366]:
          - generic "Lean 实际直接证明依赖 · 38 个" [ref=e367] [cursor=pointer]
      - generic [ref=e368]:
        - heading "尚未完成的证明义务" [level=2] [ref=e369]
        - list [ref=e370]:
          - listitem [ref=e371]: Lean覆盖每条共轭关系的交换化；一般单分支的弧循环传播和全呈示商同构尚未整体形式化。
      - generic [ref=e372]:
        - heading "文献与课程位置" [level=2] [ref=e373]
        - generic "本段文献依据" [ref=e374]:
          - group [ref=e375]:
            - generic "来源 Knots Knotes §8.4，Theorem 8.4.4 与证明，pp.125–126；Iteration03 已核读" [ref=e376] [cursor=pointer]:
              - text: 来源 Knots Knotes
              - generic [ref=e377]: §8.4，Theorem 8.4.4 与证明，pp.125–126；Iteration03 已核读
        - link "从任意有效单结图读 Wirtinger 表示" [ref=e379] [cursor=pointer]:
          - /url: "#course/diagram-wirtinger"
        - paragraph [ref=e380]:
          - text: 唯一 ID：
          - code [ref=e381]: wirtinger-abelianization
          - text: 。课程中的重复引用归并到本记录，不重复计数。
  - contentinfo [ref=e382]:
    - generic [ref=e383]: 浏览器内精确计算
    - link "第三方许可" [ref=e385] [cursor=pointer]:
      - /url: ./THIRD_PARTY_NOTICES.md
    - generic [ref=e386]:
      - text: Lean 4.24
      - generic [ref=e387]: ·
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