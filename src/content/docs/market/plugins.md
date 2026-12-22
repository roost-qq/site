---
title: 插件市场
description: qq-bot-roost-plugins 官方插件目录，随仓库 index.json 同步
---

共 32 个插件，全部由 roost-qq 维护发布。数据来源：`index.json`（schema 4，更新于 2026-12-19）。

| 插件 | ID | 分类 | 版本 | 分级 | 说明 |
| --- | --- | --- | --- | --- | --- |
| [AI 原生对话](https://github.com/roost-qq/qq-bot-roost-plugins/tree/main/plugins/ai-native) | `ai-native` | AI 对话 | 0.8.1 | official | 直连模型（OpenAI 兼容），带人格、多话题、记忆检索、知识库与工具调用；不依赖 DSH |
| [二次元图](https://github.com/roost-qq/qq-bot-roost-plugins/tree/main/plugins/anime-img) | `anime-img` | 绘图与生图 | 2.0.2 | official | 来张二次元图：夜轻图源拉取 → 本地缓存 → 图文同一条发到群里 |
| [刷 B 站](https://github.com/roost-qq/qq-bot-roost-plugins/tree/main/plugins/bili) | `bili` | 媒体与内容 | 0.12.0 | official | 给模型一双能看 B 站的眼睛：搜视频、看榜单、读字幕与热评、看 UP 主；可填 Cookie 登录、定时刷热门、分享成官方卡片、抽帧。0.5 起「刷 B 站」页就是完整控制台：登录、27 项开关、刷新 / 刷一轮 / 查登录按钮都在页面里；可选把刷到的好视频主动推给主人 / 群，评论 / 点赞 / 弹幕默认试运行。 |
| [本地绘图 (ComfyUI)](https://github.com/roost-qq/qq-bot-roost-plugins/tree/main/plugins/comfy-draw) | `comfy-draw` | 绘图与生图 | 1.0.4 | official | 发「ai绘图+一只猫」，它就用你电脑上的 ComfyUI 画出来并直接发到会话 |
| [演示扩展](https://github.com/roost-qq/qq-bot-roost-plugins/tree/main/plugins/demo-ext) | `demo-ext` | 开发示例 | 0.1.1 | official | 读完 server.mjs 就能写扩展：最小工具、参数校验、调宿主 /v1、输出收口——五个工具各示范一件事。 |
| [演示插件](https://github.com/roost-qq/qq-bot-roost-plugins/tree/main/plugins/demo-x) | `demo-x` | 开发示例 | 0.3.1 | official | 读完源码就能写插件：分步教程、可复制骨架、全接口可运行示例 |
| [掷骰子](https://github.com/roost-qq/qq-bot-roost-plugins/tree/main/plugins/dice) | `dice` | 游戏与娱乐 | 1.2.2 | official | 演示参数解析、玩家数据持久化与关键词被动触发 |
| [斗罗大陆](https://github.com/roost-qq/qq-bot-roost-plugins/tree/main/plugins/douluo) | `douluo` | 游戏与娱乐 | 0.2.3 | official | 斗罗大陆文字游戏：内容全部在面板可编辑，数据用 SQLite |
| [刷抖音](https://github.com/roost-qq/qq-bot-roost-plugins/tree/main/plugins/douyin) | `douyin` | 媒体与内容 | 1.1.0 | — | 用专用浏览器刷抖音：看推荐、点赞评论，把好玩的视频分享给主人，也能看别人发来的抖音链接。 |
| [回声](https://github.com/roost-qq/qq-bot-roost-plugins/tree/main/plugins/echo) | `echo` | 开发示例 | 1.1.1 | official | 复读机，演示命令、消息监听与面板运行数据 |
| [群管](https://github.com/roost-qq/qq-bot-roost-plugins/tree/main/plugins/group-admin) | `group-admin` | 群管与效率 | 1.1.2 | official | 禁言、解禁、踢人、群信息（需要机器人是群管理员） |
| [Python 示例](https://github.com/roost-qq/qq-bot-roost-plugins/tree/main/plugins/hello-py) | `hello-py` | 开发示例 | 1.0.0 | official | 演示用 Python 写插件：命令、参数、权限等级、被动关键词 |
| [让ta画图](https://github.com/roost-qq/qq-bot-roost-plugins/tree/main/plugins/imagegen) | `imagegen` | 绘图与生图 | 0.2.0 | official | 给模型一支笔：调生图接口画图，存进自己的画作库，再把图发进聊天。支持 OpenAI 兼容接口、自定义接口和备用接口链。 |
| [图床](https://github.com/roost-qq/qq-bot-roost-plugins/tree/main/plugins/imgbed) | `imgbed` | 媒体与内容 | 0.1.1 | official | 把图片转存到自己的图床，支持 base64 / multipart 两种上传方式 |
| [禁漫下载](https://github.com/roost-qq/qq-bot-roost-plugins/tree/main/plugins/jm-comic) | `jm-comic` | 媒体与内容 | 1.0.1 | official | 群里发禁漫 ID（jm123456 / 18comic 链接），后台下载整本、还原竖切打乱、合成 PDF 并发回会话 |
| [本地知识库](https://github.com/roost-qq/qq-bot-roost-plugins/tree/main/plugins/knowledge) | `knowledge` | AI 对话 | 0.1.0 | — | 把一个 md / txt / html 文件丢进它自己的数据目录，机器人就学会了：回答前先翻本地，翻不到才上网。纯本地检索，不花 token 也不联网；文件全是明文，随时可以打开看、改、删。 |
| [养鲲](https://github.com/roost-qq/qq-bot-roost-plugins/tree/main/plugins/kun) | `kun` | 游戏与娱乐 | 4.1.5 | official | 开局一条鲲，进化全靠吞：养成、道具、拍卖行、BOSS、群主互动（24 个命令）；玩法设计来自 Agam《简单的养鲲游戏》(CQP, 2020) |
| [流媒体聚合解析](https://github.com/roost-qq/qq-bot-roost-plugins/tree/main/plugins/media-parser) | `media-parser` | 媒体与内容 | 0.8.0 | official | 自动解析分享链接，支持B站与抖音互动通知、B站/小黑盒/抖音私信提醒 |
| [识图与看视频](https://github.com/roost-qq/qq-bot-roost-plugins/tree/main/plugins/media-vision) | `media-vision` | 媒体与内容 | 1.0.2 | official | 视频抽帧、大图压小，让会回话的 AI 真能看清消息里的图和视频 |
| [小说对话](https://github.com/roost-qq/qq-bot-roost-plugins/tree/main/plugins/novel-chat) | `novel-chat` | AI 对话 | 1.1.1 | — | 注册统一 /小说 命令，通过本机认证传输传递真实消息身份并接收小说扩展生成的 TXT 与 MP3 |
| [小说/人设卡创作](https://github.com/roost-qq/qq-bot-roost-plugins/tree/main/plugins/novel-writer) | `novel-writer` | 人格与人设 | 1.2.2 | — | 个人小说书库、人设卡、章节版本、后台续写、TXT 交付、长文 MP3 朗读与任务恢复 |
| [人设生长](https://github.com/roost-qq/qq-bot-roost-plugins/tree/main/plugins/persona-grow) | `persona-grow` | 人格与人设 | 0.5.0 | official | 按真实 QQ 会话慢慢积累有证据的行为习惯，写成一份「成长人格」并切到那个会话；宿主删了内置生长后由扩展自己实现 |
| [rp人设](https://github.com/roost-qq/qq-bot-roost-plugins/tree/main/plugins/persona-scope) | `persona-scope` | 人格与人设 | 1.3.2 | official | 给指定的人（如主人）单独换一套人设卡，支持正则条件分支；其他人仍是原人设 |
| [专属人设](https://github.com/roost-qq/qq-bot-roost-plugins/tree/main/plugins/persona-scope-ext) | `persona-scope-ext` | 人格与人设 | 0.8.3 | official | 给某个人绑定专属人设卡；可叠加该群的人设成长条目，与 Roost 插件互通 |
| [Pixiv 发图](https://github.com/roost-qq/qq-bot-roost-plugins/tree/main/plugins/pixiv-pid) | `pixiv-pid` | 绘图与生图 | 1.0.2 | official | 群里出现「pid 12345678」就把那张 Pixiv 插画取回来发到会话，带缓存防重 |
| [图片渲染](https://github.com/roost-qq/qq-bot-roost-plugins/tree/main/plugins/render) | `render` | 媒体与内容 | 0.1.1 | official | 把文字画成图片（需要可选依赖 @napi-rs/canvas） |
| [翻唱](https://github.com/roost-qq/qq-bot-roost-plugins/tree/main/plugins/song-cover) | `song-cover` | 媒体与内容 | 0.1.0 | — | 点歌翻唱：搜歌、截段、人声分离、RVC/SVC 换声、混音编码成语音条发回会话。依赖本机 Python 环境，首次使用需一键安装。 |
| [表情标注](https://github.com/roost-qq/qq-bot-roost-plugins/tree/main/plugins/sticker-reply) | `sticker-reply` | 媒体与内容 | 0.2.10 | official | 管理表情库与逐张标注，导出带标签的图库给宿主内置表情功能发图；可用一次独立模型判断这一轮是否只发图 |
| [跑团转发器](https://github.com/roost-qq/qq-bot-roost-plugins/tree/main/plugins/trpg-forwarder) | `trpg-forwarder` | 游戏与娱乐 | 0.6.6 | official | 把群消息桥给本机 dsh-trpg，再把骰点与剧情直发回群；单独装它不会回复 |
| [语音回复](https://github.com/roost-qq/qq-bot-roost-plugins/tree/main/plugins/voice-reply) | `voice-reply` | 人格与人设 | 1.1.8 | official | 角色语音合成、台词库与试听；依赖 GPT-SoVITS v2 服务和角色模型，由聊天工具触发 |
| [天气播报](https://github.com/roost-qq/qq-bot-roost-plugins/tree/main/plugins/weather-card) | `weather-card` | 群管与效率 | 1.0.4 | official | 问「上海天气」「今天天气怎么样」就回一张天气卡图片，支持多地区、四大天气源与每日定时播报 |
| [Yunzai 兼容层](https://github.com/roost-qq/qq-bot-roost-plugins/tree/main/plugins/yunzai-compat) | `yunzai-compat` | 开发示例 | 0.4.0 | — | 直接运行原版 Yunzai 插件（miao-plugin / ZZZ-Plugin 等），带插件管理页面 |

## 分级说明

- `official`：官方维护
- `reviewed`：复核通过
- `self`：作者自证
