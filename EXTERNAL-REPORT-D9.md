# EXTERNAL-REPORT-D9 · 官网交互与内容体验

## 返工复验 · 2026-12-27

**CodeHealth 待验。** 本地未提供 CodeScene MCP。下文先列修订结论，后附首轮报告供对照。

R1 和 R6 对应提交 `d66b9e73`。市场拆出控件初始化、筛选、显示和地址状态管理，保留原表格降级。练习拆分身份、进程、权限和配置检查。站内链接检查分开收集与验证，即使解析失败也关闭检查页。

`.github/workflows/pages-mirror.yml` 未改动。该流程沿用 Node 24、`npm ci`、`ROOST_SITE_MIRROR=1 npm run build`，构建完成后写禁止索引的 robots.txt，并只上传 dist。生产构建读取随仓内容，不运行 sync、preview:build 或 qa:*。主站基路径为 /，镜像基路径为 /site。独立的 site-quality.yml 在 PR 或手动触发时检查两种构建。qa:unit 用 Node 内置测试。qa:install 将 playwright-core 1.58.2 与 axe-core 4.11.1 装到 .cache/qa，qa:site 使用已有 Chrome。不会增加发布依赖、改锁文件、上传检查缓存或改变 Pages 部署权限。

本机复用已安装依赖，离线执行 `npm run qa:unit` 7/7。分别设置 ROOST_SITE_MIRROR 为 0、1，各自执行 `npm run build` 后立即执行 `npm run qa:site`。主站 32,735,519 字节，镜像 32,748,276 字节，均为 191 文件、40 个 Astro 页面及 2 份静态预览 HTML。两份 HTML 相对路径清单完全相同。各站 12/12 通过，6,305 个引用和 39 个索引片段、零断链。合计 16 次 axe 扫描零违规。回执在 `evidence/rework/`。首轮同步四个上游产生的 43 份 HTML 另见第 9 节，与镜像直接使用的随仓快照分开统计。未触发远程工作流和发布。

---

## 首轮记录

> **CodeHealth / CodeScene 待验。** 当前未提供 MCP，不登录、不安装全局服务。改前与改后评分、提交保护和改动集分析均未运行，不能判定 degraded。请验收方补跑。
>
> **上游重生成已补验。** 首轮单仓检查后，在隔离副本中使用四仓实际输入完成同步、双预览重建、主站和镜像构建及浏览器验收。第 9 节列出这轮复验。第 4 至 7 节保留原始随仓内容的测试结果。

## 1. 基本信息

- 任务为 D9，执行日期为 2026-12-27（UTC+8）。
- 仓库为 [roost-qq/site](https://github.com/roost-qq/site)，冻结基线为 `ff2e85387d6b6eb4c6152649bf5083abad4bf77b`。独立浅克隆核验了提交、117 个文件对象和 `git fsck --full`。
- 仅有本地分支 `external/d9-site-experience`，未推送，没有远端分支 URL。回执位于仓库同级 `evidence/`。本报告仅随交付分支保存。

| 提交 | 切片 |
| --- | --- |
| `9e48cb4` | 在清理生成物前检查同步源、市场索引和预览入口 |
| `fee9bec` | 在原市场路径增加可分享的检索、筛选、排序和分页 |
| `11ff3fa` | 修复页面语言、文字对比度与减少动效偏好 |
| `cd0b0b2` | 修复镜像搜索结果双前缀 |
| `3f64a82` | 在原扩展教程中加入离线练习及校验测试 |
| `2637e20` | 修复宿主概览徽章相对路径 |
| `0a85458` | 加入独立质量检查工作流、测试脚本、浏览器和体积检查及说明 |
| `1036851` | 初版报告，核对记录见 `evidence/git.log` |
| 后续文档提交 | 补录四仓重生成结果，最终提交号见交回清单 |

## 2. 边界声明

报告前相对基线 17 个文件，增加 1,073 行、删除 71 行。报告为第 18 个文件。以下均在任务允许范围内。

| 文件 | 用途 |
| --- | --- |
| `astro.config.mjs` | Starlight 组件注册、中文根语言、镜像路径处理 |
| `src/components/MarkdownContent.astro` | 按原文档 ID 插入市场或教程，定向修正宿主概览徽章 |
| `src/components/Market.astro`、`src/components/market.ts` | 目录界面、表格增强和 URL 状态 |
| `src/components/ExtensionPractice.astro`、`src/components/extension-practice.mjs` | 从原文取样、练习流程和清单提示 |
| `src/styles/custom.css` | 主题对比、导航、窄屏表格和减少动效 |
| `scripts/sync-content.mjs`、`scripts/build-preview.mjs` | 缺源保护 |
| `src/qa/generation.test.mjs`、`src/qa/extension.test.mjs` | 隔离生成与清单单测 |
| `src/qa/browser.mjs`、`src/qa/site-files.mjs`、`src/qa/site.spec.mjs` | 本地产物回放、链接、预算、交互和 axe |
| `.github/workflows/site-quality.yml`、`package.json`、`README.md` | PR 和手动检查矩阵、脚本与复现说明 |

新增 `qa:unit`、`qa:install`、`qa:site`。检查专用的 `playwright-core@1.58.2` 与 `axe-core@4.11.1` 固定安装到忽略目录 `.cache/qa/`，使用已装 Chrome。没有新运行时依赖、路由或服务。未改 package 版本、锁文件、发布文件、校验清单、Pages 发布工作流、预览垫片、图标、字体及生成文档。未提交 dist、依赖、缓存和日志。未连接真实 QQ 或模型，未访问用户运行数据。

## 3. 设计与关键取舍

选择市场、扩展教程和质量门禁三项。目录已有 381 条，复用原表格能保留全文检索与无脚本浏览，也免去第二份数据同步。市场每页 12 项，以浏览器历史保存筛选，输入时替换当前记录，选择与翻页可后退。未知筛选值回退，越界页夹到有效范围，其他查询参数与锚点保留。表格格式不匹配时保留原表格。

扩展练习嵌入原文，构建时读取教程 §3.2 的 JSON 和 API §5 的权限名。只验证 stdio 示例的常见错误。用户输入留在页面内，天气按 §3.3 固定演示，不执行命令。保留原 URL、原代码示例和 Starlight 目录。未另做整站导航重构或品牌改版。

质量门禁与发布分离。浏览器在全新上下文中拦截请求并匹配本地 dist 文件，站外请求不放行。无需数据迁移。整体撤回可依提交表逆序 revert，单独撤回交互时需同步移除相应新增测试和组件注册。

## 4. 改动与实测证据

| 问题或功能 | 实测与回执 |
| --- | --- |
| 插件与人格市场 | 全角与多词、分类和分级交集、空态和重置、按标签与包号筛选、字数排序、分页、分享重载、前进后退均通过。遍历 30 页得到 349 个唯一人格 ID。禁用脚本时 32 与 349 条链接仍齐全。见 `qa-main.log` 和 `qa-mirror.log`。 |
| 练习 | 检查目录、id、serverName、命令参数、env、scope、secret 类型与 default。浏览器改名后得到 `mcp__weather-lite__forecast`，错误异步答案无法继续，同步答案通过后模拟杭州天气。见 `unit.log` 与两份站点回执。 |
| 缺源时误删旧产物 | 原脚本先清理再读取输入。隔离测试修前 1 过 3 败，缺源和损坏索引导致 ENOENT。增加前置检查后 4/4。见 `synthetic-red.log`、`synthetic-green.log`。真实缺源命令与生成物零差异见 `upstream.log`。 |
| 语言与对比度 | 原根语言为英文，浅色当前项白字对蓝底仅 4.12∶1，原 Sidebar 选择器未匹配。设简中根语言并用现有高对比色，四页抽检均通过。见 `baseline-axe.log`、`contrast-green.log`。 |
| 镜像搜索 | 原构建重写索引，Starlight 再拼 BASE_URL。基线首批 14/14 链接含双前缀。取消重复改写后复测 20 条中 0 条异常，正式检查还实际点击搜索结果。见 `pagefind-red.log`、`pagefind-green.log`。 |
| 徽章断链 | 嵌套 Markdown 徽章的外层链接未被同步正则改写。仅对宿主概览渲染结果补源仓路径。冻结版 package.json 与 LICENSE 共 2 条失效，现为 0。见 `links-red.log` 与两份站点回执。 |
| 预览联动 | 两个 iframe 均加载，再用独立标签页点击框架下线、宿主一键启动，验证双方状态与 `roost-preview-online` 从 0 到 1。链接及宿主 1.5.0、框架 1.2.8 保持。 |
| 代码块焦点 | 首轮镜像移动端 axe 在 4 个溢出块上报错。Expressive Code 异步设置 tabindex，新增等待真实可聚焦条件，超时仍失败。镜像 12/12。主站生产验收早于新增等待条件，随后只在主站开发模式定向补验。两宽度各有 5 个代码块，溢出 1 和 4 个，均可聚焦。见 `axe-timing-red.log`、`focus-main.log`。 |

改坏反证使用隔离副本禁用 secret 的 default 禁令，对应测试失败，2 过 1 败。恢复后 3/3，见 `mutation.log`。未改弱已有断言。测试直接检查生成物、用户操作与结果，教程约束对照随仓源文档。

## 5. 验证数字

Windows，Node 24.20.0，npm 11.19.0，Chrome 159.0.8154.113。表中耗时为本次本地测量，测试按通过、失败、跳过列出。

| 命令 | 结果 | 回执 |
| --- | --- | --- |
| `npm ci` | 退出 0，73.12 秒 | `install.log` |
| `npm run sync`、`npm run preview:build` | 初次缺少同级目录，均退出 1；补验均退出 0 | `upstream.log`、`verified-*.log` |
| `npm run qa:unit` | 7 / 0 / 0，1.44 秒 | `unit.log` |
| `npm run build` | 40 页，11.81 秒 | `build-main.log` |
| 主站 `npm run qa:site` | 12 / 0 / 0，54.54 秒 | `qa-main.log` |
| `ROOST_SITE_MIRROR=1 npm run build` | 40 页，8.75 秒 | `build-mirror.log` |
| 镜像 `ROOST_SITE_MIRROR=1 npm run qa:site` | 12 / 0 / 0，35.52 秒 | `qa-mirror.log` |
| 单独回放 `preview:build` | 从随仓已注入的框架前端和宿主 client.js 回放，40 个文件字节一致。首次模块注入由合成用例覆盖 | `preview-replay.log` |
| `git diff --check`、LF、BOM、范围与工作树 | 交付核查记录见同级回执 | `git.log` |

复现按 README 顺序运行。用 `npm run qa:install` 安装检查工具，构建与检查须使用相同的镜像环境变量。具备四仓时先执行同步与预览重建。模板中的宿主专用构建、同步门禁、全量并行测试脚本不属于 site，未执行。

## 6. CodeHealth / CodeScene 结果

**待验，未提供 MCP。** `code_health_score` 前后分数、`pre_commit_code_health_safeguard` 和 `analyze_change_set` 均无结果。需在冻结提交与本分支之间补跑。静态站检查不计作 CodeHealth 分数。

## 7. 关键数字与前后对比

| 构建 | 基线字节 | 本次字节 | 增量 | HTML 数量 |
| --- | ---: | ---: | ---: | ---: |
| 主站 | 32,498,745 | 32,734,455 | 235,710 | 42 → 42 |
| 镜像 | 32,526,183 | 32,747,212 | 221,029 | 42 → 42 |

两站均为 40 个 Astro 页面加 2 份静态预览。基线见 `baseline.log`、`baseline-mirror.log`。每站检查 6,305 个站内引用，包含 39 个 Pagefind 片段，失效 0。每站对首页、两市场和教程各测 1440 浅色与 375 暗色，合计 16 次 axe WCAG 2.1 A/AA 自动扫描，最终违规 0。两站均低于 36 MiB，四个关键页的 gzip 预算全部通过。主站插件和人格 HTML 分别从 50,082、123,224 增至 55,616、128,907 字节。

## 8. 残余与未做

- 重生成依赖具体版本的上游仓库。下列验证记录只适用于列明的输入。
- 未运行远端 GitHub Actions、生产部署、外部链接联网检查、真实设备或其他浏览器。框架接入文档含示意地址 `http://…`，未改上游。自动扫描只覆盖上述页面与布局，未对两套预览内部执行全量 axe。
- 新门禁依赖 Chrome 稳定版。预算针对静态体积，不代表真实网络加载时间。未推送、未发版。

## 9. 四仓输入复验

基于 1036851 的独立导出，保持交付分支的生成文件不变。输入版本为 qq-bot-roost 8e2cda2379003c1643760fe8b0b3b476e3318803、dsh-roost 1bea63693d6c952b4e73742b583e44b3d69ad324、qq-bot-roost-plugins ad417bbe4ce0a09203a5833c00fa92b7acc05334、dsh-roost-personas 4cc4b538528c5e5ff765b2c63c85c88c7ffcb6d9。人格仓直接读取所需的 README.md、index.json 和引用图片，分别核对 Git blob d3e5919f、e743521a、ae27792b。首次只提供两份文本时，主站与镜像均检测到 README 引用的 docs/images/qq-group.jpg 不存在。补齐同一文件对象后重新运行完整流程。

| 检查 | 实际结果 |
| --- | --- |
| npm run sync | 35 份文档，31 个插件，349 个人格，退出 0 |
| npm run preview:build | 框架 34 个文件，宿主 4 个文件，退出 0 |
| 主站构建及 qa:site | 41 个 Astro 页面，43 份 HTML，32,883,703 字节，12/12，零跳过 |
| 镜像构建及 qa:site | 41 个 Astro 页面，43 份 HTML，32,896,980 字节，12/12，零跳过 |
| 站内检查 | 每站 6,438 个引用、40 个索引片段，零断链。两站共 16 次 axe 自动扫描，零违规 |

插件冻结版包含 31 个插件，site 随附页面有 32 个。两种数据分别检查，未人为补齐数据或提交重生成产物。主站与镜像均在 npm 离线模式下运行无头 Chrome，站外请求被拦截。对应日志以 verified- 开头，初次缺图失败保留在 upstream-main-qa-site 和 upstream-mirror-qa-site 中。
