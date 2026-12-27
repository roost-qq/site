# 栖 Roost 官网

站点使用 Node.js 24、Astro 与 Starlight。独立检出即可构建，仓库包含同步文档、市场目录和两套静态预览。

## 本地构建与检查

```sh
npm ci
npm run qa:unit
npm run qa:install
npm run build
npm run qa:site
ROOST_SITE_MIRROR=1 npm run build
ROOST_SITE_MIRROR=1 npm run qa:site
```

PowerShell 下先设置 `$env:ROOST_SITE_MIRROR='1'`，然后依次执行构建和站点检查。切回主站时设置为 `'0'`。两次构建共用 `dist/`，每次检查都要与最近一次构建的模式一致。

- `qa:unit` 在临时目录验证生成逻辑，并检查扩展清单练习。无需浏览器。
- `qa:install` 只把固定版本的 Playwright Core 和 axe-core 放入忽略的 `.cache/qa/`。站点检查使用本机 Chrome 稳定版，GitHub 托管的 Ubuntu runner 已预装。不会复用用户的浏览器资料。
- `qa:site` 用隔离上下文从 `dist/` 回放请求。检查静态站内链接和锚点、Pagefind、无脚本目录、市场交互、离线练习、双预览联动和明暗布局。对首页、两份市场和教程做 WCAG 2.1 A/AA 自动抽检。断链检查不访问外链。
- 体积预算见 `src/qa/site-files.mjs`。全站最多 36 MiB，首页、插件、人格、教程 HTML 的 gzip 上限分别为 12、20、36、28 KiB。
- `.github/workflows/site-quality.yml` 仅做 PR 与手动检查，不部署。镜像由现有 Pages 工作流发布。

## 更新内容与预览

仅在拥有上游检出时运行。与本仓同级需要 `bot/`、`dsh-roost/`、`qq-bot-roost-plugins/`、`dsh-roost-personas/`。先执行 `npm run sync`，再执行 `npm run preview:build`。后者依赖真实 `bot/web/` 与预编译的 `dsh-roost/client/client.js`。提交前复核生成差异、预览演示版本和两种构建。缺少输入时保留现有副本并报错。

市场基于生成的 Markdown 表格渐进增强。复制地址栏链接即可分享关键词 `q`、标签或分类 `tag`、分级或包号 `group`、排序 `sort` 和页码 `page`。停用脚本仍可看完整表格。扩展练习嵌在原教程页，示例取自 §3.2，权限名取自 API §5。练习只检查示例相关字段，不执行输入。

## 常用入口

- `npm run dev` 启动开发站，`npm run preview` 预览已构建的静态文件。全站搜索需要先构建索引。
- `src/content/docs/` 内的 Markdown 和 MDX 对应站点页面。不要手改 `projects/`、`market/` 生成物。
- `src/components/MarkdownContent.astro` 在原页面插入交互组件。导航和镜像配置见 `astro.config.mjs`。
- 参考 [Starlight 文档](https://starlight.astro.build/) 和 [Astro 文档](https://docs.astro.build/)。
