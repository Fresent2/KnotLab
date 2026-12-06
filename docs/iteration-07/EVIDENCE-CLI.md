# 在浏览器之外复核空间证据

在项目根安装锁定 npm 依赖后，可直接运行 Node 检查器；不需要浏览器、WebGL、生产 dist 或 Lean 进程：

```sh
npm ci
node scripts/check-spatial-evidence.mjs data/spatial/iteration-07/motion-safe.json
node scripts/check-spatial-evidence.mjs data/spatial/iteration-07/projection-trefoil.json
```

脚本按文件 format 自动选择运动或投影复核器，用 Vite 的源码模块加载功能读取当前 TypeScript，然后从原坐标重新计算全部谓词。它不是读取历史接受日志。

## 状态和退出码

JSON 输出给出 accepted、positive、status、精确 scope、问题、枚举统计或碰撞时间。默认退出码 0 表示**报告与完整重算相符**；一个正确的 blocked 或 uncertain 运动报告也会返回 0。它们没有应用变形的许可。

只允许正面结果时，使用：

```sh
node scripts/check-spatial-evidence.mjs data/spatial/iteration-07/motion-safe.json --require-positive
node scripts/check-spatial-evidence.mjs data/spatial/iteration-07/motion-blocked.json --require-positive
```

后一条应返回非零退出码，即使报告自身正确。伪造、缺交叉、非法输入、错误版本、复核失败及当前对象不匹配均返回非零退出码。

```sh
node scripts/check-spatial-evidence.mjs data/spatial/iteration-07/projection-omission.invalid.json
```

这份故意删除一个交叉并修改统计的反例必须拒绝。

## 绑定当前模型

可额外指定一个普通 `knotlab-spatial` 模型：

```sh
node scripts/check-spatial-evidence.mjs my-motion.json --current current-model.spatial.json
node scripts/check-spatial-evidence.mjs my-projection.json --current current-model.spatial.json
```

运动报告可在起点或终点对象上复核，输出 matchesCurrent 明确是哪一种；真正应用请求还必须检查当前对象等于起点。投影证据需要当前 xyz、方向与数学投影全部匹配。运动身份排除相机/投影/颜色/显隐；投影身份只排除纯显示字段。

文件上限为真实 UTF-8 字节数 2,000,000。大运动证据应使用**紧凑 JSON**：160 点固定圆的完整报告约 1.33 MB，额外两空格格式化空白会增至约 2.02 MB。界面下载使用紧凑序列化；插入任意空白不会提高导入预算。

## 可复现生成物

```sh
node scripts/export-spatial-witnesses.mjs
node scripts/export-spatial-witnesses.mjs --check
npx vitest run tests/unit/spatial-witness-iteration07.test.ts
```

生成器重算三种运动状态、完整三叶投影、故意遗漏交叉的拒绝例以及九个固定角度的小扰动实验。九个有效角度不是所有中间角度的邻域证书。原始 CLI 执行输出在 `evidence/iteration-07/spatial-evidence-cli.log`，结构化退出码在同名 JSON；3 种运动报告和正投影的实际退出码为 0，遗漏反例为 1。真人参与数为 0。
