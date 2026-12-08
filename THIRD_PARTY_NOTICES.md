# KnotLab 第三方许可、字体与引用声明

审核日期：2026-12-03。适用范围：本次 KnotLab 源码与静态网页发布候选版本；以下版本来自本项目实际安装的 `node_modules/*/package.json` 和锁文件，许可来自相同安装包中的 LICENSE 文件。本文完整附上本次网页运行时使用的 MIT、ISC 与字体 OFL 声明，复制静态 `dist` 时也应一并保留本文件。

## 1. 实际运行时组件

| 组件 | 本次安装版本 | 用途 | 随包许可原文 |
| --- | --- | --- | --- |
| React | 19.3.1 | 组件运行时 | MIT；下文 §4.1 |
| ReactDOM | 19.3.1 | 浏览器 DOM 渲染 | MIT；下文 §4.1 |
| Scheduler | 0.28.0 | ReactDOM 的运行时依赖 | MIT；下文 §4.1 |
| Three.js | 0.181.1 | 三维几何与 `OrbitControls` | MIT；下文 §4.2 |
| KaTeX 代码 | 0.19.1 | 本地公式排版 | MIT；下文 §4.3 |
| Lucide React 图标 | 0.553.0 | 界面操作图标 | ISC，并保留 Feather 部分的 MIT；下文 §4.4 |
| KaTeX 字体 | 随 KaTeX 0.19.1；字体内部版本 1.1 | 数学字形，20 个字面、三种格式 | SIL Open Font License 1.1；下文 §4.5 |
| Vite 核心 | 8.4.1 | 构建时生成的模块预加载辅助代码 | MIT；下文 §4.6 |
| Commander | 15.1.0 | KaTeX 的命令行依赖；本网页不调用其 CLI | MIT，作为依赖安装声明保留；下文 §4.7 |

核查位置为各包的 `package.json`、`LICENSE`（Vite 为 `LICENSE.md`），以及 `apps/web/src/main.tsx`、网页源代码的实际 import。React、ReactDOM 与 Scheduler 此版本的 LICENSE 内容完全相同；§4.1 对这三个组件分别适用。Lucide 自身 LICENSE 中列出的两份声明均完整保留。

本声明覆盖当前浏览器运行时组件、随网页输出的字体以及列出的构建辅助代码；开发工具、测试工具或未来新增依赖仍保有其各自安装包中的许可证。`package-lock.json` 保留精确依赖版本。KnotLab 自身的 MIT 标识不替换第三方代码、图标或字体的原许可。

## 2. 数学字体与系统字体

KaTeX **代码**的 MIT 许可和 KaTeX **字体**的 OFL 许可须分别保留。本轮读取了 20 个 TTF 字面的 OpenType name 表中版权、版本、许可和许可 URL 字段；同名字面的 WOFF 与 WOFF2 作为随包对应格式登记。未声称在当前 Python 环境逐个解码 WOFF2 的元数据。

这 20 个字面共有 60 个原始字体文件（TTF、WOFF、WOFF2 各 20）。本轮生产构建输出 59 个独立字体文件，另一个 `KaTeX_Size3-Regular.woff2` 由 Vite 原样以 base64 内联进 CSS。对 59 个文件和解码后的 1 个内联文件逐个计算 SHA-256，均与安装包原始字节相同，60 个文件全部覆盖。本项目未编辑、裁剪、重绘或转换这些字体；构建文件名的内容散列不改变字体内部主名称。

字体实际元数据列出的版权人为 Design Science, Inc.（2009–2010）与 Khan Academy（2014–2018）；保留字体名如下，拼写包括原文件中的 `Caligraphic`：

`KaTeX_AMS`、`KaTeX_Caligraphic`、`KaTeX_Fraktur`、`KaTeX_Main`、`KaTeX_Math`、`KaTeX_SansSerif`、`KaTeX_Script`、`KaTeX_Size1`、`KaTeX_Size2`、`KaTeX_Size3`、`KaTeX_Size4`、`KaTeX_Typewriter`。

字体版权与 OFL 1.1 全文见 §4.5；每个字面的原始 name 表摘录及 60 个字体文件的 SHA-256 见源码包 `docs/licenses/KaTeX-fonts-NOTICES.txt`。OFL 英文正文来自 SIL 的[官方许可文本](https://openfontlicense.org/documents/OFL.txt)，并核对[官方说明页面](https://openfontlicense.org/open-font-license-official-text/)；元数据中原有的 `http://scripts.sil.org/OFL` 指向该许可证。本文中文段落仅解释本项目使用情况，许可证适用文本为所附英文原文。

网页正文 CSS 选择设备已有的 Segoe UI、Microsoft YaHei、PingFang SC 与通用系统字体。本项目未附带、下载或再分发这些系统字体的二进制文件。

## 3. 教学内容、图示与学术来源

课程中的中文讲解、习题、逐步手算和数学教学 SVG 为本项目编写、绘制。图示用来表达已经明确说明的数学对象与约定；引用既有数学结论不表示对这些结论主张原创权利。界面中的 Lucide 功能图标属于 §4.4 的第三方图标库，不计入原创数学图。

文献目录保存作者、标题、年份、URL/DOI、实际核读定位、支持范围及许可说明。项目仅提供外部原文链接和原创中文解释，**不随包再分发第三方论文 PDF、论文截图、书籍扫描页或原文插图**。学术材料的版权与其自身许可仍归原作者、出版方或其他权利人所有；可公开阅读不自动意味着可重新分发全文。目录中的题录、阅读状态与定位以 `data/knowledge/sources.json` 及研究记录为准。本许可审核不把仅检查 HTTP 响应或题录的操作增加到正文核读数量。

## 4. 完整许可文本

以下英文文本保留相应上游版权和许可条件；源码包另在 `docs/licenses/` 保存独立文件，便于逐字审计。

### 4.1 React 19.3.1、ReactDOM 19.3.1 与 Scheduler 0.28.0

独立副本：`docs/licenses/react-19.3.1-LICENSE.txt`。

```text
MIT License

Copyright (c) Meta Platforms, Inc. and affiliates.

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

### 4.2 Three.js 0.181.1

独立副本：`docs/licenses/three-0.181.1-LICENSE.txt`。

```text
The MIT License

Copyright © 2010-2025 three.js authors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.
```

### 4.3 KaTeX 0.19.1 代码

独立副本：`docs/licenses/katex-0.19.1-LICENSE.txt`。

```text
The MIT License (MIT)

Copyright (c) 2013-2020 Khan Academy and other contributors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

### 4.4 Lucide React 0.553.0（含 Feather 继承声明）

独立副本：`docs/licenses/lucide-react-0.553.0-LICENSE.txt`。

```text
ISC License

Copyright (c) for portions of Lucide are held by Cole Bemis 2013-2023 as part of Feather (MIT). All other copyright (c) for Lucide are held by Lucide Contributors 2025.

Permission to use, copy, modify, and/or distribute this software for any
purpose with or without fee is hereby granted, provided that the above
copyright notice and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES
WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF
MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR
ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES
WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN
ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF
OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.

---

The MIT License (MIT) (for portions derived from Feather)

Copyright (c) 2013-2023 Cole Bemis

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

### 4.5 KaTeX 字体：实际版权、保留字体名与 SIL OFL 1.1

独立副本：`docs/licenses/KaTeX-fonts-OFL-1.1.txt`。

```text
Copyright (c) 2009-2010 Design Science, Inc. (<www.mathjax.org>)
Copyright (c) 2014-2018 Khan Academy (<www.khanacademy.org>)
with Reserved Font Names:
KaTeX_AMS, KaTeX_Caligraphic, KaTeX_Fraktur, KaTeX_Main, KaTeX_Math, KaTeX_SansSerif, KaTeX_Script, KaTeX_Size1, KaTeX_Size2, KaTeX_Size3, KaTeX_Size4, KaTeX_Typewriter.

This Font Software is licensed under the SIL Open Font License, Version 1.1.
This license is copied below, and is also available with a FAQ at:
https://openfontlicense.org

SIL OPEN FONT LICENSE Version 1.1 - 26 February 2007
-----------------------------------------------------------

PREAMBLE
The goals of the Open Font License (OFL) are to stimulate worldwide
development of collaborative font projects, to support the font creation
efforts of academic and linguistic communities, and to provide a free and
open framework in which fonts may be shared and improved in partnership
with others.
The OFL allows the licensed fonts to be used, studied, modified and
redistributed freely as long as they are not sold by themselves. The
fonts, including any derivative works, can be bundled, embedded,
redistributed and/or sold with any software provided that any reserved
names are not used by derivative works. The fonts and derivatives,
however, cannot be released under any other type of license. The
requirement for fonts to remain under this license does not apply
to any document created using the fonts or their derivatives.
DEFINITIONS
"Font Software" refers to the set of files released by the Copyright
Holder(s) under this license and clearly marked as such. This may
include source files, build scripts and documentation.

"Reserved Font Name" refers to any names specified as such after the
copyright statement(s).

"Original Version" refers to the collection of Font Software components as
distributed by the Copyright Holder(s).
"Modified Version" refers to any derivative made by adding to, deleting,
or substituting -- in part or in whole -- any of the components of the
Original Version, by changing formats or by porting the Font Software to a
new environment.

"Author" refers to any designer, engineer, programmer, technical
writer or other person who contributed to the Font Software.
PERMISSION & CONDITIONS
Permission is hereby granted, free of charge, to any person obtaining
a copy of the Font Software, to use, study, copy, merge, embed, modify,
redistribute, and sell modified and unmodified copies of the Font
Software, subject to the following conditions:

1) Neither the Font Software nor any of its individual components,
in Original or Modified Versions, may be sold by itself.
2) Original or Modified Versions of the Font Software may be bundled,
redistributed and/or sold with any software, provided that each copy
contains the above copyright notice and this license. These can be
included either as stand-alone text files, human-readable headers or
in the appropriate machine-readable metadata fields within text or
binary files as long as those fields can be easily viewed by the user.
3) No Modified Version of the Font Software may use the Reserved Font
Name(s) unless explicit written permission is granted by the corresponding
Copyright Holder. This restriction only applies to the primary font name as
presented to the users.
4) The name(s) of the Copyright Holder(s) or the Author(s) of the Font
Software shall not be used to promote, endorse or advertise any
Modified Version, except to acknowledge the contribution(s) of the
Copyright Holder(s) and the Author(s) or with their explicit written
permission.
5) The Font Software, modified or unmodified, in part or in whole,
must be distributed entirely under this license, and must not be
distributed under any other license. The requirement for fonts to
remain under this license does not apply to any document created
using the Font Software.

TERMINATION
This license becomes null and void if any of the above conditions are
not met.
DISCLAIMER
THE FONT SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO ANY WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT
OF COPYRIGHT, PATENT, TRADEMARK, OR OTHER RIGHT. IN NO EVENT SHALL THE
COPYRIGHT HOLDER BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY,
INCLUDING ANY GENERAL, SPECIAL, INDIRECT, INCIDENTAL, OR CONSEQUENTIAL
DAMAGES, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING
FROM, OUT OF THE USE OR INABILITY TO USE THE FONT SOFTWARE OR FROM
OTHER DEALINGS IN THE FONT SOFTWARE.
```

### 4.6 Vite 8.4.1 核心辅助代码

独立副本：`docs/licenses/vite-core-8.4.1-LICENSE.txt`。

```text
MIT License

Copyright (c) 2019-present, VoidZero Inc. and Vite contributors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

### 4.7 Commander 15.1.0（命令行依赖）

独立副本：`docs/licenses/commander-15.1.0-LICENSE.txt`。

```text
(The MIT License)

Copyright (c) 2011 TJ Holowaychuk <tj@vision-media.ca>

Permission is hereby granted, free of charge, to any person obtaining
a copy of this software and associated documentation files (the
'Software'), to deal in the Software without restriction, including
without limitation the rights to use, copy, modify, merge, publish,
distribute, sublicense, and/or sell copies of the Software, and to
permit persons to whom the Software is furnished to do so, subject to
the following conditions:

The above copyright notice and this permission notice shall be
included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED 'AS IS', WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT.
IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY
CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT,
TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE
SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
```

## 5. 引用链接与 DOI 元数据审核记录

以下是 2026-12-03 的访问快照，不是永久可用性承诺。对合并目录的 32 个来源主 URL 发出 HTTP HEAD 请求：31 个返回 200；Przytycki 1998 的原 PDF 直链返回 403，而其 DOI 重定向到出版机构的作品页面并返回 200。该记录的主链接应使用下表所列的出版机构页面；正文阅读记录保留实际取得的原 PDF 和核读位置，不把改换落地页写成重新通读原文。

12 个登记 DOI 中，7 个解析后返回 200；5 个被出版服务器对自动请求返回 403。403 只说明本次访问受到限制，并不等于 DOI 不存在。另查询 11 个期刊/书章 DOI 的 Crossref 元数据：9 个成功返回；Bae–Morton 与 Birman–Brendle 的 API 请求返回 429，改用作者机构、arXiv 与出版方检索题录核对。另一个 arXiv DOI 直接与对应 arXiv 作品页核对。未发现 DOI 与标题、作者、出版作品明显错配。

### 5.1 主链接访问快照

“200”仅记录这次 HTTP 响应；正文核读的范围见独立的 `locators` 与 `readNote` 字段。

| 来源 ID | 检查 URL | HTTP 结果 |
| --- | --- | --- |
| `roberts-knotes-2015` | [原文或作品页](https://mathweb.ucsd.edu/~justin/Papers/knotes.pdf) | 200 |
| `kauffman-state-models-1987` | [原文或作品页](https://webhomes.maths.ed.ac.uk/~v1ranick/papers/kauffmanjones.pdf) | 200 |
| `calegari-knot-theory-2025` | [原文或作品页](https://math.uchicago.edu/~dannyc/notes/knot_theory.pdf) | 200 |
| `radko-knot-course-2005` | [原文或作品页](https://www.math.ucla.edu/~radko/191.1.05w/index.html) | 200 |
| `bar-natan-topics-2020` | [原文或作品页](https://www.math.utoronto.ca/~drorbn/classes/20-1350-KnotTheory/) | 200 |
| `kauffman-knots-essay` | [原文或作品页](https://homepages.math.uic.edu/~kauffman/Tots/Knots.htm) | 200 |
| `kauffman-tl-notes` | [原文或作品页](https://homepages.math.uic.edu/~kauffman/TLCat.pdf) | 200 |
| `kauffman-new-invariants-1988` | [原文或作品页](https://webhomes.maths.ed.ac.uk/~v1ranick/papers/kauffmannew.pdf) | 200 |
| `kauffman-diagrammatics-2004` | [原文或作品页](https://homepages.math.uic.edu/~kauffman/Diagram.pdf) | 200 |
| `henrich-kauffman-unknotting-2014` | [原文或作品页](https://homepages.math.uic.edu/~kauffman/henrichkauffman.pdf) | 200 |
| `eliahou-kauffman-thistlethwaite-2003` | [原文或作品页](https://homepages.math.uic.edu/~kauffman/ekt.pdf) | 200 |
| `polyak-reidemeister-2010` | [原文或作品页](https://polyak.net.technion.ac.il/files/2021/05/Minimal-generating-sets-of-Reidemeister-moves.pdf) | 200 |
| `lackenby-elementary-2017` | [原文或作品页](https://people.maths.ox.ac.uk/lackenby/ekt11214.pdf) | 200 |
| `przytycki-elementary-1998` | [原文或作品页](https://www.impan.pl/pl/wydawnictwa/banach-center-publications/all/42/1/110285/3-coloring-and-other-elementary-invariants-of-knots) | 出版机构页面 200；原 PDF 403 |
| `kauffman-regular-isotopy-1990` | [原文或作品页](https://homepages.math.uic.edu/~kauffman/IRH.pdf) | 200 |
| `bae-morton-extreme-2003` | [原文或作品页](https://arxiv.org/pdf/math/0012089v2) | 200 |
| `jones-original-1985` | [原文或作品页](https://metaphor.ethz.ch/x/2019/fs/401-3574-61L/files/Jones_original_1985.pdf) | 200 |
| `jones-hecke-1987` | [原文或作品页](https://ymsc.tsinghua.edu.cn/__local/3/3F/62/1293A0A1D1BE2BC710A48385251_F41A5764_34E7A6.pdf) | 200 |
| `jones-survey-2005` | [原文或作品页](https://math.berkeley.edu/~vfr/jones.pdf) | 200 |
| `bnv-polynomial-time-2019` | [原文或作品页](https://arxiv.org/pdf/1708.04853) | 200 |
| `birman-brendle-braids-2005` | [原文或作品页](https://arxiv.org/pdf/math/0409205) | 200 |
| `morton-alexander-1998` | [原文或作品页](https://arxiv.org/pdf/math/9803138) | 200 |
| `rolfsen-braids-2010` | [原文或作品页](https://arxiv.org/pdf/1010.4051) | 200 |
| `collins-seifert-2007` | [原文或作品页](https://webhomes.maths.ed.ac.uk/~v1ranick/julia/SeifertMatrix.pdf) | 200 |
| `akveld-eth-2019` | [原文或作品页](https://metaphor.ethz.ch/x/2019/fs/401-3574-61L/) | 200 |
| `watson-ubc-2023` | [原文或作品页](https://personal.math.ubc.ca/~liam/Courses/2022/Math309/) | 200 |
| `gardner-seifert-notes` | [原文或作品页](https://faculty.etsu.edu/gardnerr/Knot-Theory/Notes-Livingston.htm) | 200 |
| `sage-knots-reference` | [原文或作品页](https://doc.sagemath.org/html/en/reference/knots/sage/knots/link.html) | 200 |
| `spherogram-reference` | [原文或作品页](https://snappy.computop.org/spherogram.html) | 200 |
| `alexander-invariants-1928` | [原文或作品页](https://homepages.math.uic.edu/~kauffman/Alex.pdf) | 200 |
| `ramadevi-chirality-1994` | [原文或作品页](https://arxiv.org/pdf/hep-th/9401095) | 200 |
| `cimasoni-seifert-2004` | [原文或作品页](https://arxiv.org/pdf/math/0406150) | 200 |

Przytycki 的原直链为 `https://matwbn.icm.edu.pl/ksiazki/bcp/bcp42/bcp42120.pdf`；替代页面来自 DOI 的实际重定向，未寻找或分发非授权副本。

### 5.2 DOI 与年份核对

| 来源 | DOI | 元数据核对依据与结果 |
| --- | --- | --- |
| `kauffman-state-models-1987` | [10.1016/0040-9383(87)90009-7](https://doi.org/10.1016/0040-9383(87)90009-7) | Crossref：Kauffman；Topology；1987；标题相符。DOI 页面本次 403。 |
| `kauffman-diagrammatics-2004` | [10.48550/arXiv.math/0410329](https://doi.org/10.48550/arXiv.math/0410329) | arXiv math/0410329：Kauffman；首次提交及最后修订均在 2004 年；标题及 arXiv DOI 相符。作者网页 PDF 可有另一个排版日期。 |
| `henrich-kauffman-unknotting-2014` | [10.4169/amer.math.monthly.121.05.379](https://doi.org/10.4169/amer.math.monthly.121.05.379) | Crossref：Henrich、Kauffman；American Mathematical Monthly；2014；标题相符。DOI 页面本次 403。 |
| `eliahou-kauffman-thistlethwaite-2003` | [10.1016/S0040-9383(02)00012-5](https://doi.org/10.1016/S0040-9383(02)00012-5) | Crossref：Eliahou、Kauffman、Thistlethwaite；Topology；2003；标题相符。DOI 页面本次 403。 |
| `polyak-reidemeister-2010` | [10.4171/QT/10](https://doi.org/10.4171/QT/10) | Crossref：Polyak；Quantum Topology；2010；标题相符。 |
| `przytycki-elementary-1998` | [10.4064/-42-1-275-295](https://doi.org/10.4064/-42-1-275-295) | Crossref 及出版机构落地页：Przytycki；Banach Center Publications 42；1998；pp.275–295；标题相符。 |
| `bae-morton-extreme-2003` | [10.1142/S0218216503002512](https://doi.org/10.1142/S0218216503002512) | Liverpool 作者研究成果页列明此 DOI、两位作者、2003 年、12(3):359–373；arXiv v2 为 2001 年，记录按期刊发表年 2003。Crossref 本次 429；DOI 页面 403。 |
| `jones-original-1985` | [10.1090/S0273-0979-1985-15304-2](https://doi.org/10.1090/S0273-0979-1985-15304-2) | Crossref：Jones；Bulletin of the AMS；1985；pp.103–111；标题相符。 |
| `jones-hecke-1987` | [10.2307/1971403](https://doi.org/10.2307/1971403) | Crossref：Jones；Annals of Mathematics；1987；标题相符。 |
| `bnv-polynomial-time-2019` | [10.1090/proc/14166](https://doi.org/10.1090/proc/14166) | Crossref 在线发表日为 2018-10-18；arXiv 的期刊信息为 Proc. AMS 147 (2019),377–397，并列明此 DOI。目录 year=2019 为卷年；预印本始于 2017。 |
| `birman-brendle-braids-2005` | [10.1016/B978-044451452-3/50003-4](https://doi.org/10.1016/B978-044451452-3/50003-4) | arXiv v2 于 2005 年修订，作者与标题相符；Elsevier/ScienceDirect 检索题录明确 Handbook of Knot Theory,2005,pp.19–103 与此 DOI。出版页直开受限，未据此声称新核读全文；Crossref 本次 429。 |
| `alexander-invariants-1928` | [10.1090/S0002-9947-1928-1501429-1](https://doi.org/10.1090/S0002-9947-1928-1501429-1) | Crossref：Alexander；Transactions of the AMS；1928；pp.275–306；标题相符。 |

本表的外部核对入口为 [Crossref REST Works API](https://api.crossref.org/works)、[Morton 的大学研究成果页](https://www.liverpool.ac.uk/people/hugh-morton/research-outputs)、[Bae–Morton arXiv 作品页](https://arxiv.org/abs/math/0012089)、[Birman–Brendle arXiv 作品页](https://arxiv.org/abs/math/0409205)、[Elsevier 书章题录](https://www.sciencedirect.com/science/article/pii/B9780444514523500034)、[Kauffman Diagrammatics arXiv 作品页](https://arxiv.org/abs/math/0410329)、[Bar-Natan–van der Veen arXiv 作品页](https://arxiv.org/abs/1708.04853)。这些题录检查仅核对引用标识，不替代课程研究记录中的小节阅读与数学审核。

## 6. 独立许可文件清单

除字体 OFL 汇总头根据实际字体元数据列出各保留名外，代码许可文件均保留当前安装包的原文；Vite 文件只提取其核心 MIT 段落，并未把整个构建工具的全部打包依赖声明冒充浏览器运行时声明。字体 OFL 正文使用官方英文原文，逐字保留许可条件。

| 文件（位于 `docs/licenses/`） | SHA-256 |
| --- | --- |
| `KaTeX-fonts-NOTICES.txt` | `f7cf779f932608a6cecd222c114aaaae29b60b2d0eef2b776a55f0254add8646` |
| `KaTeX-fonts-OFL-1.1.txt` | `eca3967215ee83cb3c01590e48db17455e529bc904ca0189e859907bc2de4c50` |
| `commander-15.1.0-LICENSE.txt` | `04512a63dce4d2d506ad612dc0bd7681ccf6e3655f7b6eaef7dfac8323d1ec0b` |
| `katex-0.19.1-LICENSE.txt` | `766ccc1f306c885aa45542a9846bbd0a505b27a0374f146778171c2254ce18e3` |
| `lucide-react-0.553.0-LICENSE.txt` | `3c57143f22dac950efebf84002e360bba5458c7b90fe583b0667aaaef1a7256e` |
| `react-19.3.1-LICENSE.txt` | `da6d3703ed11cbe42bd212c725957c98da23cbff1998c05fa4b3d976d1a58e93` |
| `react-dom-19.3.1-LICENSE.txt` | `da6d3703ed11cbe42bd212c725957c98da23cbff1998c05fa4b3d976d1a58e93` |
| `scheduler-0.28.0-LICENSE.txt` | `da6d3703ed11cbe42bd212c725957c98da23cbff1998c05fa4b3d976d1a58e93` |
| `three-0.181.1-LICENSE.txt` | `bfe119ea4fd413f5f7ca3fcd63adb0c4a073ed39daa2fe7d3e6b769e21272601` |
| `vite-core-8.4.1-LICENSE.txt` | `692057af3d664cbb79ac38293eb50aa3c4987f8182e2a440136e59e08f1b4a54` |

## 《一根绳的历史》图像

马拉岩棚石片及绳段图像出自 Hardy、Moncel、Kerfant 等于 2020 年发表的研究。石片摄影 M.-H. Moncel，旋向示意图 C. Kerfant，Hirox 图像 C2RMF / N. Mélard。网页按所列文件原样展示，在不同屏幕上等比缩放。[研究原文](https://doi.org/10.1038/s41598-020-61839-w) · [石片图](https://commons.wikimedia.org/wiki/File:Abri_du_Maras_cord_a.jpg) · [显微图](https://commons.wikimedia.org/wiki/File:Abri_du_Maras_cord_b.jpg) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)
