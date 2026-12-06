# 可打开的页面入口与实际访问状态

## 私人教学站

本轮生产静态资源已部署到：

**https://knotlab-proof-routes-iteration08.wiry-chair-0826.chatgpt.site/#invariants**

原生发布状态为 `succeeded`，回执时间为 **2026-12-05T07:44:53.946359+00:00**。这是仅当前所有者可访问的私人站点；没有增加外部读者、团队成员或公开访问权限。评审可使用完整 ZIP 在本机独立启动。

| 页面 | 入口 |
|---|---|
| 不变量脉络、同图 Jones / Alexander、二元 Kauffman与历史 | [打开工作台](https://knotlab-proof-routes-iteration08.wiry-chair-0826.chatgpt.site/#invariants) |
| Fox 检查器可靠性 | [打开命题页](https://knotlab-proof-routes-iteration08.wiry-chair-0826.chatgpt.site/#theorem/fox-certificate-soundness) |
| 二元 Kauffman 知识条目 | [打开知识条目](https://knotlab-proof-routes-iteration08.wiry-chair-0826.chatgpt.site/#knowledge/kauffman-two) |
| 有条件的二元卷曲校正 | [打开命题页](https://knotlab-proof-routes-iteration08.wiry-chair-0826.chatgpt.site/#theorem/kauffman-ri-normalization) |
| 全部注册命题 | [打开证明总览](https://knotlab-proof-routes-iteration08.wiry-chair-0826.chatgpt.site/#proofs) |
| 保留的38课 | [打开课程学院](https://knotlab-proof-routes-iteration08.wiry-chair-0826.chatgpt.site/#academy) |

路由格式来自实际 App，所有对应入口经过本机生产或静态浏览器测试。工作台的 Jones、Alexander、二元 Kauffman、历史由页内按钮切换，没有虚构 `#invariants/<route>` 子路由。

## 线上观察与限制

本地执行环境访问已发布地址时得到 `net::ERR_EMPTY_RESPONSE`，实际检查数为0；原始失败记录保留在 `evidence/iteration-08/live-site/live-verification.json`。随后通过另一个实际浏览器打开上面的完整 `#invariants` 地址，页面标题为 **Sign in required**，可见 **Log in to access** 与 **Continue with ChatGPT**。这证实入口可达并受登录保护；没有把登录页面算作应用页面检查通过。

当前云浏览器没有该私人站点的登录会话。本轮没有要求读者提供凭据，也没有改变访问控制。**登录后的线上应用 UI 未在该浏览器中复核**。部署成功与本机生产测试通过分别由不同证据支持；不能互相替代。

发布使用冻结后的185个生产资源；部署源码提交为 `85632c1a96e2ee11acb97aca936de70f9379d7cc`。独立重建对这些资源逐字节比较通过。发布回执和公开程度经筛选后保存于 `evidence/iteration-08/live-site/deployment.json`，不保存凭据或验证用令牌。

## 静态版与本机核验版

私人教学站及普通 `serve-static.mjs` 都是静态教学版：可以阅读、计算、下载账本、浏览实际 Lean 类型/源码和审计；**不能在浏览器中执行本机 Lean 检查器**。页面明确显示核验不可用，错误证书提交按钮不会虚构回执。

本机完整重建后执行 `npm run preview -- --port 4173`，可使用原 Vite 桥接启动真正的 `knotcheck`，取得当次接受与拒绝回执。随包网页无需 npm 安装即可运行：

```sh
node scripts/serve-static.mjs
```

访问 `http://127.0.0.1:4173/#invariants`。详细工具链与命令见 [START-HERE](../../START-HERE.md)，实际验收见 [VALIDATION](VALIDATION.md)。
