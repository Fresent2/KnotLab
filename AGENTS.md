# KnotLab 开发指令

## 使命

建立可复用的纽结理论形式化知识库和本地交互实验室。几何、精确代数和 Lean 定理必须经由有明确语义的共同对象联动。教学解释和可维护性服务于数学正确性。

开始改动前先读 `README.md`、`ARCHITECTURE.md`、`conventions.md`、`REQUIREMENTS.md`、`ROADMAP.md`、`PROGRESS.md`、`FORMALIZATION_STATUS.md` 和 `docs/limitations.md`。检查 Git 状态并保留已有工作。

## 目录与代码

- `packages/knot-model` 定义闭辫、定向端口和弧。`geometry-engine` 专注分段线性嵌入和数值投影。`diagram-engine` 负责闭包、旋转系统和平滑。
- `packages/math-core` 提供精确稀疏 Laurent 整数运算。`polynomial-engine` 从图或辫词计算。保留 `BigInt` 系数和内部 A 整数指数。
- `packages/certificate-engine` 检查组合重写。`formalization` 用固定 Lean/Mathlib 构建定理和可执行检查器。`packages/knowledge-engine` 将实际声明接入 `data`。
- `apps/web` 维护中文工作台。视图使用同一数据源，仅在确有几何对应时联动。数学计算放在 Worker 中。
- 模块和导入尽量具体，公开数学声明写文档说明定义域、约定和证明作用。按需求添加模块，保留可读命名。

## 数学约定与证明

`conventions.md` 是端口、交叉符号、A/B、writhe、镜像和归一化的唯一规范。修改约定必须同步 TypeScript、Lean、数学参考测试与教学说明。严格检查合法编码、定向边界和局部重写。数值投影的退化必须显式反馈。

正式模块禁止未完成证明、项目自定义公理，以及掩饰未证明结论的不透明声明。禁止把不变量相等写成重写的合法判据。核心证明的公理白名单为 `propext`、`Classical.choice`、`Quot.sound`。使用确实存在的 Mathlib API。中文直观说明应与定理实际适用范围一致。

应用状态使用未验证、数值检查通过、组合算法检查通过、Lean 已验证当前证书、验证失败、当前操作不支持等文字。已编译和审计过的定理可以独立显示。具体操作需要已构建的 Lean 检查器实际返回接受，才能显示当前证书已验证。前端输入始终按不可信 JSON 处理。

## 验证与交接

运行 `npm test`、`npm run build`、`npm run data:validate`。变更 Lean 后运行 `npm run formal:verify` 与 `npm run data:export`。影响交互时执行 `npm run test:e2e`，核对涉及的真实浏览器流程。算法预期值用独立文献、可信数据库或独立实现核对。

交接时更新进度、验收证据、声明状态、已知风险与下一项优先任务。测试失败、环境阻塞、缺少用户试用和未审计定理需要如实记录。禁止虚构证明、运行结果、测试人数或技术就绪度。
