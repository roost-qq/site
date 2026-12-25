/* 栖 Roost 官网面板预览 · 演示数据
 * 全部为虚构示例，仅用于展示真实前端界面的渲染效果；
 * 不含任何真实凭证、真实用户或特定作品/IP 内容。
 */
(function (global) {
  'use strict';

  const now = Date.now();
  const day = 86400000;
  const t = (offsetMin) => now - offsetMin * 60000;
  const d = (offsetDay) => new Date(now - offsetDay * day).toISOString().slice(0, 10);

  const BOTS = [
    { id: 'main', name: '栖·小雀', state: 'online', online: true, appId: '1020****8842', plugins: 4, enabled: true, error: '' },
    { id: 'owl', name: '栖·夜鸮', state: 'online', online: true, appId: '1020****3176', plugins: 2, enabled: true, error: '' },
    { id: 'crane', name: '栖·纸鹤', state: 'offline', online: false, appId: '1020****5091', plugins: 1, enabled: false, error: '网关未连接' },
  ];

  const GROUPS = [
    { group_openid: 'grp_morning', name: '晨光技术茶话会', members: 42, botRole: 'admin', lastActiveAt: t(6), messages: 318, quiet: false },
    { group_openid: 'grp_trail', name: '周末徒步组队', members: 28, botRole: 'member', lastActiveAt: t(95), messages: 146, quiet: false },
    { group_openid: 'grp_oss', name: '开源协作小屋', members: 65, botRole: 'admin', lastActiveAt: t(240), messages: 502, quiet: true },
  ];

  const USERS = [
    { openid: 'usr_azhi', name: '阿枝', alias: '阿枝', level: 5, messages: 184, lastAt: t(8) },
    { openid: 'usr_beiyu', name: '北屿', alias: '北屿', level: 4, messages: 127, lastAt: t(21) },
    { openid: 'usr_yuntun', name: '云吞', alias: '云吞', level: 3, messages: 96, lastAt: t(54) },
    { openid: 'usr_xiaoman', name: '小满', alias: '小满', level: 2, messages: 41, lastAt: t(180) },
  ];

  /** 账本条目：chatId 与 GROUPS 对齐，字段按后端 /api/ledger/chat 原样提供 */
  const LEDGER = [
    { seq: 1248, msgId: 'demo-1248', msgIdx: '1248', kind: 'group', chatId: 'grp_morning', userId: 'usr_azhi', userName: '阿枝', card: '阿枝', at: t(6), content: '这个周末有人一起去图书馆那边坐坐吗？顺便把 CI 的小问题收个尾。', source: 'group', self: false, chat: '晨光技术茶话会', type: 'message', sender: '阿枝', plugin: '', text: '这个周末有人一起去图书馆那边坐坐吗？顺便把 CI 的小问题收个尾。' },
    { seq: 1247, msgId: 'demo-1247', msgIdx: '1247', kind: 'group', chatId: 'grp_morning', userId: '', userName: '', nickname: '栖·小雀', at: t(8), content: '我记下了～ 周六上午十点，地点默认上次那家靠窗的咖啡角。', source: 'active', self: true, chat: '晨光技术茶话会', type: 'reply', sender: '栖·小雀', plugin: 'core', text: '我记下了～ 周六上午十点，地点默认上次那家靠窗的咖啡角。' },
    { seq: 1246, msgId: 'demo-1246', msgIdx: '1246', kind: 'group', chatId: 'grp_morning', userId: 'usr_beiyu', userName: '北屿', card: '北屿', at: t(21), content: '刚把依赖镜像的回退逻辑补了个单测，本地 8 个检查全绿。', source: 'group', self: false, chat: '晨光技术茶话会', type: 'message', sender: '北屿', plugin: '', text: '刚把依赖镜像的回退逻辑补了个单测，本地 8 个检查全绿。' },
    { seq: 1245, msgId: 'demo-1245', msgIdx: '1245', kind: 'group', chatId: 'grp_oss', userId: 'usr_yuntun', userName: '云吞', card: '云吞', at: t(54), content: '/rank 本周', source: 'command', self: false, chat: '开源协作小屋', type: 'command', sender: '云吞', plugin: 'group-admin', text: '/rank 本周' },
    { seq: 1244, msgId: 'demo-1244', msgIdx: '1244', kind: 'group', chatId: 'grp_trail', userId: 'usr_xiaoman', userName: '小满', card: '小满', at: t(95), content: '路线图已经放到群文件了，这次全程大概 8 公里，难度不大。', source: 'group', self: false, chat: '周末徒步组队', type: 'message', sender: '小满', plugin: '', text: '路线图已经放到群文件了，这次全程大概 8 公里，难度不大。' },
    { seq: 1243, msgId: 'demo-1243', msgIdx: '1243', kind: 'group', chatId: 'grp_morning', userId: '', userName: '', nickname: '栖·小雀', at: t(142), content: '提醒一下：上次说的接口文档整理，截止日是这周五下午。', source: 'active', self: true, chat: '晨光技术茶话会', type: 'reply', sender: '栖·小雀', plugin: 'knowledge', text: '提醒一下：上次说的接口文档整理，截止日是这周五下午。' },
  ];

  /** 插件：取自 qq-bot-roost-plugins/index.json 的真实条目（id / name / version / description 对齐仓库） */
  const PLUGIN_SEED = [
    ['ai-native', 'AI 原生对话', '0.8.1', '直连模型（OpenAI 兼容），带人格、多话题、记忆检索、知识库与工具调用；不依赖 DSH', ['/ai'], ['ai.chat']],
    ['group-admin', '群管', '1.1.2', '禁言、解禁、踢人、群信息（需要机器人是群管理员）', ['/ban', '/unban', '/kick'], []],
    ['media-parser', '流媒体聚合解析', '0.8.0', '自动解析分享链接，支持 B 站与抖音互动通知、私信提醒', [], ['media.parse']],
    ['weather-card', '天气播报', '1.0.4', '问「上海天气」就回一张天气卡图片，支持多地区与每日定时播报', ['/weather'], []],
  ];
  const PLUGINS = PLUGIN_SEED.map(([id, name, version, description, commands, tools], i) => ({
    id, name, version, description, shortDesc: description.slice(0, 28), icon: '',
    repo: 'roost-qq/qq-bot-roost-plugins', supportPlatforms: ['qq'], frameworkVersion: '>=1.2.0',
    provides: { commands, tools, hooks: [] }, engines: {}, enginesOk: true,
    enabled: i < 3, loaded: i < 3, kind: 'market', runtime: 'node',
    processState: i < 3 ? 'running' : 'stopped', updatedAt: now - (3 + i * 6) * day,
  }));

  const LOGS = [
    { t: t(1), level: 'info', tag: 'gateway', msg: '网关心跳正常，会话保持中', time: new Date(t(1)).toLocaleTimeString('zh-CN', { hour12: false }) },
    { t: t(6), level: 'info', tag: 'plugin', msg: '[群管] 入群申请已通过：云吞', time: new Date(t(6)).toLocaleTimeString('zh-CN', { hour12: false }) },
    { t: t(19), level: 'info', tag: 'ledger', msg: '账本写入 1 条消息，累计 1248 条', time: new Date(t(19)).toLocaleTimeString('zh-CN', { hour12: false }) },
    { t: t(44), level: 'warn', tag: 'rate', msg: '「开源协作小屋」触发限频，已按 30 条/分钟放行', time: new Date(t(44)).toLocaleTimeString('zh-CN', { hour12: false }) },
    { t: t(88), level: 'info', tag: 'deps', msg: '依赖检查完成，4 个插件均满足版本要求', time: new Date(t(88)).toLocaleTimeString('zh-CN', { hour12: false }) },
    { t: t(140), level: 'info', tag: 'services', msg: '健康巡检结束：文件清理 0 项，统计库正常', time: new Date(t(140)).toLocaleTimeString('zh-CN', { hour12: false }) },
  ];

  const SERIES = [6, 5, 4, 3, 2, 1, 0].map((i) => ({
    day: d(i),
    messages: [128, 164, 143, 201, 176, 232, 187][6 - i],
    commands: [12, 18, 15, 22, 19, 27, 21][6 - i],
  }));

  /* ---------------- 框架侧 /api/* ---------------- */
  const FRAMEWORK = {
    '/api/bots': { bots: BOTS, current: 'main' },
    '/api/config': {
      name: '栖·小雀', enabled: true, appId: '1020****8842', appSecret: '********',
      baseUrl: 'https://api.bot.qq.com', intents: 33554432, commandPrefix: '/',
      owners: ['usr_azhi'], whitelist: { enabled: false, groups: [], users: [] },
      rateLimit: { enabled: true, perChatPerMinute: 30 }, connection: { mode: 'websocket' },
      dedupWindowSec: 120, messageLog: { enabled: true, retentionDays: 30 },
      webui: { host: '127.0.0.1', port: 15207, openBrowser: true },
    },
    '/api/status': {
      connected: true, state: 'online', botName: '栖·小雀', botId: 'main',
      gatewayUrl: 'wss://gateway.bot.qq.com/v2', sessionId: 'demo-session-01',
      uptimeMs: 1000 * 60 * 184, startedAt: now - 184 * 60000,
      memoryMB: 86, credentialExpiresIn: 3420,
      lastHeartbeatAt: t(1), lastEventAt: t(6), reconnectCount: 1,
      counters: { recv: 1248, sent: 312, commands: 128, errors: 2, dedup: 5, limited: 3, rejected: 0, gated: 1, ignored: 14 },
      chats: GROUPS.map((g) => ({ id: g.group_openid, name: g.name, type: 'group', lastAt: g.lastActiveAt })),
    },
    '/api/stats': { available: true, total: 1248, today: { messages: 187, commands: 21, users: 14 }, series: SERIES },
    '/api/stats/recent': LEDGER.slice(0, 6),
    '/api/stats/export': '# 栖 Roost 统计导出（最近 30 天）\n\n日期,消息数,命令数,活跃会话\n' + SERIES.map((s) => `${s.day},${s.messages},${s.commands},4`).join('\n') + '\n',
    '/api/events': {
      intents: 33554432, enabled: ['GROUP_AND_C2C_EVENT', 'GUILDS', 'DIRECT_MESSAGE'],
      intentsMeta: {
        GUILDS: { name: '频道基础', bit: 0, need: '默认可用' },
        GUILD_MEMBERS: { name: '频道成员', bit: 1, need: '默认可用' },
        GROUP_AND_C2C_EVENT: { name: '群聊与私聊事件', bit: 25, need: '默认可用' },
        DIRECT_MESSAGE: { name: '私聊消息', bit: 12, need: '默认可用' },
      },
      stats: { total: 1248, groups: 3, c2c: 42, guild: 18 },
    },
    '/api/logs': LOGS,
    '/api/groups': GROUPS,
    '/api/plugins': PLUGINS,
    '/api/plugins/dashboard': { tabs: [{ id: 'group-admin', label: '群管' }, { id: 'ai-native', label: 'AI 原生对话' }] },
    '/api/ledger/stats': { available: true, total: 1248, rows: 1248, oldestAt: now - 30 * day, newestAt: t(6), seqMax: 1248, unresolvedRefs: 2, retentionDays: 30, bytes: 4216832, file: 'data/bots/main/events.db', byChat: GROUPS.map((g) => ({ chatId: g.group_openid, kind: 'group', name: g.name, rows: g.messages, newestAt: g.lastActiveAt, lastContent: LEDGER.find((l) => l.chatId === g.group_openid)?.content || '' })), mediaRows: 18, saveImages: false, imageMaxKb: 20480 },
    '/api/ledger/chat': { available: true, items: LEDGER, total: 1248, hasMore: true },
    '/api/ledger/search': { items: LEDGER, total: LEDGER.length, q: '' },
    '/api/ledger/emoji': { items: [{ id: 'e1', name: '点头', count: 46 }, { id: 'e2', name: '咖啡', count: 31 }, { id: 'e3', name: '收工', count: 22 }] },
    '/api/ledger/export': 'seq,时间,会话,类型,发送者,插件,来源,正文\n' + LEDGER.map((l) => `${l.seq},${new Date(l.ts).toLocaleString('zh-CN')},${l.chat},${l.type},${l.sender},${l.plugin},${l.source},"${l.text}"`).join('\n') + '\n',
    '/api/people/search': { items: USERS, q: '' },
    '/api/roles': { owners: ['usr_azhi'], rows: USERS.map((u) => ({ openid: u.openid, name: u.name, level: u.level, role: u.level >= 4 ? 'admin' : 'member' })) },
    '/api/roles/candidates': USERS,
    '/api/reach': { users: USERS.map((u) => u.name), groups: GROUPS.map((g) => g.name) },
    '/api/identity': { available: true, bot: 'main', botName: '栖·小雀', users: USERS.map((u) => ({ openid: u.openid, qid: '1000' + u.openid.length, name: u.name })), groups: GROUPS.map((g) => ({ openid: g.group_openid, gid: '2000' + g.group_openid.length, name: g.name })), unresolved: { users: [], groups: [] }, limits: { limit: 60, detail: 30 } },
    '/api/gate': { ok: true, global: { paused: false, at: 0, by: '', reason: '' }, bots: [{ id: 'main', name: '栖·小雀', state: 'online', paused: false, pausedAt: 0, pausedBy: '', reason: '', chats: [], silence: [], canSpeak: true }] },
    '/api/doctor': { items: [
      { id: 'credential', level: 'ok', title: '机器人凭证已配置', detail: 'AppID 与 AppSecret 均已就位。', fix: '' },
      { id: 'connection', level: 'ok', title: '网关连接正常', detail: 'WebSocket 长连接在线，心跳正常。', fix: '' },
      { id: 'intent-group', level: 'ok', title: '群聊事件已订阅', detail: '当前 intents = 33554432', fix: '' },
      { id: 'deps', level: 'ok', title: '依赖检查通过', detail: '4 个插件版本均满足要求。', fix: '' },
    ] },
    '/api/services': { services: [
      { name: 'health', label: '健康巡检', state: 'running', detail: 'RSS 86MB · 堆 22MB' },
      { name: 'cleanup', label: '文件清理', state: 'running', detail: '无过期文件' },
      { name: 'configWatch', label: '配置热加载', state: 'running', detail: '监视 5 个配置文件' },
      { name: 'autoUpdate', label: '检查更新', state: 'running', detail: '当前已是最新' },
      { name: 'stats', label: '统计归档', state: 'running', detail: '近 30 天 1248 条' },
    ] },
    '/api/instances': { instances: [{ id: 'main', pid: 24680, startedAt: now - 184 * 60000, port: 15207 }], pid: 24680, file: 'data/instances.json' },
    '/api/deps/overview': { ok: true, dirs: { root: 'data/deps', store: 'data/deps/pnpm-store', npmCache: 'data/deps/npm-cache' }, status: 'ready', packages: 32 },
    '/api/deps/plugins': { ok: true, plugins: PLUGINS.map((p) => ({ id: p.id, name: p.name, deps: ['@roost/sdk'] })), pluginsDir: 'plugins' },
    '/api/dev/status': { ok: true, bound: { id: 'main', name: '栖·小雀', appid: '1020****8842' }, loggedIn: true, hasPskey: true, hasTicket: true, hasQuid: true, hasDeveloperId: true, updatedAt: t(120), expired: false, cooldownMs: 0, remembered: true, profile: true, lastWrite: '开放平台已登录', browserPath: '', scan: { state: 'idle', message: '', startedAt: 0, botCount: 3, error: '', browser: '', alive: false } },
    '/api/dev/session': { ok: true, loggedIn: true, hasPskey: true, hasTicket: true, hasQuid: true, hasDeveloperId: true, updatedAt: t(120), expired: false, remembered: true, profile: true, lastWrite: '开放平台已登录', scan: { state: 'idle', botCount: 3 } },
    '/api/dev/login/scan': { ok: true, loggedIn: true, scan: { state: 'done', botCount: 3, message: '已获取 3 只机器人' } },
    '/api/dev/methods': { ok: true, methods: [
      { name: 'status', scope: 'read', desc: '开放平台登录状态', args: [] },
      { name: 'bots', scope: 'read', desc: '列出账号下的机器人', args: [] },
      { name: 'session.remember', scope: 'manage', desc: '记住登录态', args: ['remember'] },
    ] },
    '/api/dev/errors': { ok: true, errors: [{ code: 'TICKET_EXPIRED', http: 401, hint: '票据过期时重新扫码即可。' }] },
    '/api/faces/status': { total: 293, downloaded: 293, bytes: 1048576, ready: true, running: false, done: 293, ok: 293, failed: 0, error: '', at: now },
    '/api/media-images': { ok: true, images: [], nextCursor: '', total: 0, quota: 100 },
    '/api/notify': { enabled: true, host: 'smtp.example.com', port: 587, security: 'starttls', user: 'demo@example.com', from: 'Roost <demo@example.com>', ownerEmail: 'owner@example.com', timeoutMs: 15000, rejectUnauthorized: true, maxPerMinute: 5, dailyLimit: 50, passSet: true, resolvedSecurity: 'starttls', lastResult: null },
    '/api/mirror': { current: { id: 'auto', custom: '', giteeToken: '', preset: { id: 'auto', name: '自动（直连优先，失败切 Gitee）', kind: 'auto', note: '推荐。GitHub 能用就用，连不上自动换 Gitee 镜像' } }, presets: [{ id: 'auto', name: '自动（直连优先，失败切 Gitee）', kind: 'auto', note: '推荐' }, { id: 'github', name: 'GitHub 官方', kind: 'none', note: '直连官方源' }, { id: 'gitee', name: 'Gitee 镜像', kind: 'gitee', note: '国内镜像' }] },
    '/api/qq/capabilities': { ok: true, items: [
      { api: 'sendC2C', http: ['POST /v2/users/{user_openid}/messages'], group: '消息·单聊', risk: 'write', note: '' },
      { api: 'sendGroupMessage', http: ['POST /v2/groups/{group_openid}/messages'], group: '消息·群聊', risk: 'write', note: '' },
      { api: 'getGroupInfo', http: ['GET /v2/groups/{group_openid}'], group: '群聊', risk: 'read', note: '' },
    ] },
    '/api/onebot': { cfg: { enabled: false, host: '127.0.0.1', port: 6700, tokenSet: false, selfUin: '', mode: 'exclusive', forwardAll: true, http: true, voice: 'auto', unboundPolicy: 'warn', historyCache: 100, allowRemote: false }, deps: { installed: true }, status: { state: 'stopped' } },
    '/api/host': { cfg: { enabled: false, host: '127.0.0.1', port: 0, tokenSet: false, scopes: ['read', 'message'], allowManage: false, forwardAll: true, allowRemote: false, maxConnections: 4 }, deps: { installed: true }, status: { state: 'stopped' } },
    '/api/delivery': { ok: true, items: LEDGER.slice(0, 4).map((l) => ({ seq: l.seq, chat: l.chat, at: l.ts, state: 'sent' })), stats: { available: true, by: { sent: 312, failed: 2 }, total: 314 } },
    '/api/sandbox/messages': { messages: LEDGER.slice(0, 4), max: 300 },
    '/api/pages': [],
    '/api/ledger/emoji/file': { ok: true },
    '/api/stats/export': '# 栖 Roost 统计导出（最近 30 天）\n\n日期,消息数,命令数,活跃会话\n' + SERIES.map((s) => `${s.day},${s.messages},${s.commands},4`).join('\n') + '\n',
  };

  /* ---------------- 宿主侧 /roost/api/* ---------------- */
  const HOST_REPORT = {
    ok: true, bot: { name: '栖·小雀', id: 'main', appId: '1020****8842', state: 'online' },
    owner: { name: '阿枝', bound: true },
    connected: true, status: 'ready', mode: 'direct',
    listening: true, port: 15207, fenceDegraded: false, pathErrorCount: 0,
    chats: 3, waiting: 0, capabilitiesEnabled: true,
    roost: { state: 'online', name: '栖·小雀', version: '1.2.8' },
    wizard: { completed: true },
    queue: { busy: 0, pending: 0, lanes: 2 },
    lastTurn: { ok: true, len: 128, at: t(6), chat: '晨光技术茶话会' },
    today: { uncached: 18200, cacheRead: 96400, cacheWrite: 4100, output: 9800, cacheHit: 0.8, turns: 26 },
    version: '1.5.0', frameworkVersion: '1.2.8',
    startedAt: now - 184 * 60000, uptime: '3 小时 4 分',
    counts: { chats: 3, messages: 1248, commands: 128, people: 4, personas: 6, memories: 24, extensions: 4 },
    steps: [
      { id: 'framework', title: 'Roost 内核已就绪', done: true, detail: '框架 1.2.8 · 网关在线' },
      { id: 'owner', title: '主人身份已绑定', done: true, detail: '阿枝 · 管理权限已生效' },
      { id: 'persona', title: '人格已装载', done: true, detail: '「小雀」· 稳定度 92%' },
      { id: 'memory', title: '记忆库已初始化', done: true, detail: '24 条事实 · 3 本日记 · 星图 18 节点' },
    ],
  };

  const HOST = {
    '/setup': { ok: true, ...HOST_REPORT, state: 'ready', step: 'done', installed: true, hasCreds: true, running: true, wizard: { completed: true } },
    '/status': { ok: true, ...HOST_REPORT, online: true, gateway: 'connected' },
    '/config': { ok: true, config: {
      name: '栖·小雀', owner: '阿枝', model: 'demo-model', temperature: 0.7,
      wakeup: { enabled: true, intervalMin: 120 }, proactive: { enabled: true, quota: 6 },
      ignoreWords: ['/'], groupPolicy: { allowAll: false, whitelist: ['晨光技术茶话会', '开源协作小屋'] },
      memory: { facts: true, diary: true, graph: true }, tts: { enabled: false },
    } },
    '/chats': { ok: true, chats: GROUPS.map((g) => ({ chatId: g.group_openid, id: g.group_openid, title: g.name, name: g.name, kind: 'group', type: 'group', messages: g.messages, count: g.messages, lastAt: g.lastActiveAt, newestAt: g.lastActiveAt, members: g.members })) },
    '/usage': {
      ok: true, days: SERIES.map((s, i) => ({
        day: s.day, messages: s.messages, commands: s.commands,
        uncached: s.messages * 80, cacheRead: s.messages * 420,
        cacheWrite: s.messages * 22, output: s.messages * 44,
        turns: s.commands * 2,
        cost: { priced: true, yuan: Number((s.messages * 0.051).toFixed(2)), unpricedTokens: i === 0 ? 1200 : 0 },
      })),
      summary: { total: { uncached: 99840, cacheRead: 524160, cacheWrite: 27456, output: 54912, cacheHit: 0.79 } },
      total: { messages: 1248, tokens: 706368, cost: 12.6 },
    },
    '/mood': { ok: true, mood: '平和', score: 78, energy: 84, updatedAt: t(12), history: [{ at: t(180), mood: '轻快', score: 82 }, { at: t(60), mood: '专注', score: 76 }, { at: t(12), mood: '平和', score: 78 }] },
    '/awake': { ok: true, enabled: true, lastWakeAt: t(48), nextWakeAt: t(72), streak: 6, entries: [{ at: t(48), topic: '晨间问候', chat: '晨光技术茶话会' }] },
    '/speakup': { ok: true, enabled: true, quota: 6, used: 2, recent: [{ at: t(142), chat: '晨光技术茶话会', reason: '待办提醒' }] },
    '/closing': { ok: true, enabled: true, lastAt: t(300), count: 24 },
    '/compact': { ok: true, enabled: true, threshold: 12000, lastAt: t(420) },
    '/mind': { ok: true, nodes: 18, edges: 27, top: ['周末出行', '接口文档', '依赖镜像', '群内约定', '咖啡角'] },
    '/memory': { ok: true, facts: [
      { id: 'f1', text: '阿枝喜欢靠窗的位置，周末常去图书馆附近咖啡角。', at: now - 9 * day, confidence: 0.96 },
      { id: 'f2', text: '每周五下午整理接口文档，周六上午固定徒步或读书。', at: now - 6 * day, confidence: 0.93 },
      { id: 'f3', text: '北屿负责依赖镜像与回退逻辑，偏好先补单测再合并。', at: now - 4 * day, confidence: 0.91 },
      { id: 'f4', text: '开源协作小屋开启安静模式，非 @ 不主动回复。', at: now - 2 * day, confidence: 0.98 },
    ], total: 24, diaries: 3 },
    '/memory/browse': { ok: true, items: [
      { id: 'f1', text: '阿枝喜欢靠窗的位置，周末常去图书馆附近咖啡角。', kind: 'fact', at: now - 9 * day },
      { id: 'f2', text: '每周五下午整理接口文档，周六上午固定徒步或读书。', kind: 'fact', at: now - 6 * day },
      { id: 'd1', text: '今天群里聊了依赖镜像的回退策略，北屿补了单测。', kind: 'diary', at: now - 1 * day },
    ], total: 24 },
    '/graph': { ok: true, nodes: [
      { id: 'n1', label: '周末出行', size: 3 }, { id: 'n2', label: '接口文档', size: 2 },
      { id: 'n3', label: '依赖镜像', size: 2 }, { id: 'n4', label: '群内约定', size: 3 },
      { id: 'n5', label: '咖啡角', size: 1 }, { id: 'n6', label: '单测', size: 2 },
      { id: 'n7', label: '晨光技术茶话会', size: 3 }, { id: 'n8', label: '开源协作小屋', size: 2 },
    ], edges: [
      { source: 'n1', target: 'n5' }, { source: 'n1', target: 'n7' },
      { source: 'n2', target: 'n7' }, { source: 'n3', target: 'n6' },
      { source: 'n4', target: 'n8' }, { source: 'n7', target: 'n8' },
    ] },
    '/personas': { ok: true, personas: [
      { id: 'sparrow', name: '小雀', desc: '轻快、克制、记得住细节的群内搭档。', active: true, stability: 92, tags: ['日常', '技术'], updatedAt: now - 3 * day },
      { id: 'owl', name: '夜鸮', desc: '深夜安静、偏理性，擅长整理长讨论。', active: false, stability: 88, tags: ['夜聊', '整理'], updatedAt: now - 12 * day },
      { id: 'crane', name: '纸鹤', desc: '简洁、守时，负责提醒与通知。', active: false, stability: 95, tags: ['提醒'], updatedAt: now - 18 * day },
    ], total: 6, active: 'sparrow' },
    '/personas/repo': { ok: true, packs: [
      { id: 'daily', name: '日常陪伴包', count: 12, installed: true },
      { id: 'desk', name: '桌面协作包', count: 8, installed: false },
    ], total: 349 },
    '/person': { ok: true, people: USERS.map((u) => ({ ...u, persona: u.level >= 4 ? '技术同好' : '新朋友', affinity: 40 + u.level * 8 })), total: 4 },
    '/affinity': { ok: true, items: USERS.map((u) => ({ name: u.name, score: 40 + u.level * 8, chats: u.messages })) },
    '/logs': { ok: true, items: LOGS.map((l) => ({ ...l, time: new Date(l.t).toLocaleTimeString('zh-CN', { hour12: false }) })), total: LOGS.length },
    '/review/log': { ok: true, items: [
      { id: 'r1', at: t(30), action: 'release', by: '阿枝', target: '群管', result: 'approved', note: '白名单复核通过' },
      { id: 'r2', at: t(190), action: 'diffGuard', by: 'system', target: 'AI 原生对话', result: 'passed', note: '无敏感路径写入' },
    ], total: 2 },
    '/group/decisions': { ok: true, items: [
      { id: 'g1', at: t(6), group: '晨光技术茶话会', action: 'approve', target: '云吞', result: 'done', reason: '入群申请通过' },
      { id: 'g2', at: t(210), group: '开源协作小屋', action: 'silence', target: '全场', result: 'done', reason: '夜间安静时段' },
    ], total: 2 },
    '/group/strategies': { ok: true, items: GROUPS.map((g) => ({ group: g.name, ignoreNonMention: g.quiet, whitelist: ['阿枝', '北屿'], rateLimit: 30 })) },
    '/registrations': { ok: true, items: PLUGINS.map((p) => ({ id: p.id, name: p.name, version: p.version, state: p.enabled ? 'active' : 'disabled' })) },
    '/extensions/ui': { ok: true, pages: [], extensions: PLUGINS.map((p) => ({ id: p.id, name: p.name, version: p.version, enabled: p.enabled })), total: 4 },
    '/extensions/ui/data': { ok: true, pages: [], extensions: PLUGINS.map((p) => ({ id: p.id, name: p.name, version: p.version, enabled: p.enabled })), total: 4 },
    '/tasks': { ok: true, tasks: [
      { id: 'task1', title: '整理周五接口文档', state: 'running', progress: 60, owner: '小雀', at: t(15) },
      { id: 'task2', title: '汇总本周群内待办', state: 'done', progress: 100, owner: '小雀', at: t(120) },
    ], total: 2 },
    '/background/tasks': { ok: true, items: [{ id: 'bg1', name: '每日记忆归档', state: 'idle', lastAt: t(600) }], total: 1 },
    '/subscriptions/board': { ok: true, items: [{ id: 's1', name: '晨光技术茶话会', active: true }, { id: 's2', name: '开源协作小屋', active: true }] },
    '/stickers': { ok: true, items: [{ id: 'st1', name: '点头', tags: ['常用'], count: 46 }, { id: 'st2', name: '咖啡', tags: ['日常'], count: 31 }, { id: 'st3', name: '收工', tags: ['常用'], count: 22 }], total: 3 },
    '/gallery': { ok: true, items: [{ id: 'g1', name: '点头', count: 46 }, { id: 'g2', name: '咖啡', count: 31 }], total: 2 },
    '/backup/status': { ok: true, enabled: true, lastAt: t(600), nextAt: t(840), snapshots: 7, size: '18.4 MB' },
    '/backup/snapshots': { ok: true, items: [6, 5, 4, 3, 2, 1, 0].map((i) => ({ id: 'snap' + i, at: now - (i + 1) * day, size: (17 + i * 0.3).toFixed(1) + ' MB', ok: true })) },
    '/update/notes': { ok: true, version: '1.5.0', notes: '发送前审核默认开启\n后台子会话委派\n混合式记忆整理\n敏感操作授权中继' },
    '/update/check': { ok: true, upToDate: true, own: '1.5.0', installed: '1.5.0', current: '1.5.0', latest: '1.5.0', hasUpdate: false, pending: false },
    '/support/info': { ok: true, version: '1.5.0', node: 'v22', platform: 'linux' },
    '/support/faq': { ok: true, items: [{ q: '如何绑定机器人？', a: '在「接入」页扫码并确认主人身份。' }, { q: '记忆存在哪里？', a: '默认保存在本机数据目录，可在「备份」页导出。' }] },
    '/workspace': { ok: true, name: '栖·小雀', path: 'data/bots/main', bots: BOTS.length },
    '/tts-status': { ok: true, enabled: false, voices: ['小雀', '夜鸮'] },
    '/wakeup/status': { ok: true, enabled: true, lastAt: t(48) },
  };

  global.ROOST_DEMO = { BOTS, GROUPS, USERS, LEDGER, PLUGINS, LOGS, SERIES, FRAMEWORK, HOST, now };
})(typeof window !== 'undefined' ? window : globalThis);
