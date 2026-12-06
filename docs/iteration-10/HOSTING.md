# Iteration10 · 实际站点部署

原有站点现已更新为 **KnotLab Iteration10 · 课程与结理论历史**，平台版本 **4**。Sites 返回的发布状态为 **succeeded**，完成时间为 **2026-12-06T07:01:47.835497+00:00**。沿用仅所有者可见的权限，允许用户1、群组0、外部访客0；没有将私有站点称为公共发布。

- [结理论历史](https://knotlab-proof-routes-iteration08.wiry-chair-0826.chatgpt.site/#history)
- [课程学院](https://knotlab-proof-routes-iteration08.wiry-chair-0826.chatgpt.site/#academy)
- [同图不变量脉络](https://knotlab-proof-routes-iteration08.wiry-chair-0826.chatgpt.site/#invariants)
- [Fox证书可靠性](https://knotlab-proof-routes-iteration08.wiry-chair-0826.chatgpt.site/#theorem/fox-certificate-soundness)
- [一般Alexander余子式](https://knotlab-proof-routes-iteration08.wiry-chair-0826.chatgpt.site/#theorem/alexander-cofactor-theorem)

URL保留原有iteration08字样以维持既有入口；应用内容和站点标题已经更新为Iteration10。私有页面需使用有权访问的账号打开。

## 部署身份与核对

源提交：`2e771073484c236735482a1852bbdf1c4e81b8ef`。

部署ID：`appgdep_6b1508555d688191bf3a45f81a747f17`。

部署tar大小2,401,787字节，SHA-256：`e6b23cffcd80e7fdd84f698957652482c355fea1c25fe9a82058b5e12715ea3e`。

待部署tar中的194份应用dist文件、7,978,023字节与冻结清单逐字节一致；Sites打包器仅另加其hosting manifest。该dist已经在独立目录重新构建并通过202项生产、36项普通静态根／子路径及8项Firefox测试。部署成功来自服务端实际回执；没有把本地截图冒充账号登录后的在线页面复测。

这是静态教学站：可阅读课程／历史、运行浏览器代数、追溯证明并下载Lean模块；真实本机Lean核验仍需按根START-HERE启动完整项目。静态页面会明确显示本机核验不可用。

原始部署字段及权限不变核对见[deployment-receipt.json](../../evidence/iteration-10/hosting/deployment-receipt.json)，tar字节对照见[deployment-archive-comparison.json](../../evidence/iteration-10/hosting/deployment-archive-comparison.json)。凭据未写入交付文件。
