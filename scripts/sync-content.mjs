import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const siteRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const reposRoot = path.resolve(siteRoot, '..');
const docsRoot = path.join(siteRoot, 'src', 'content', 'docs');
const imagesRoot = path.join(siteRoot, 'public', 'images');
const ORG = 'roost-qq';

const PROJECTS = [
  {
    id: 'framework',
    repo: 'bot',
    label: 'qq-bot-roost',
    files: [
      'README.md', 'RELEASE_NOTES.md', 'CONTRIBUTING.md', 'SECURITY.md', 'CODE_OF_CONDUCT.md',
      ...listDir('bot/docs').filter((f) => f.endsWith('.md')).map((f) => `docs/${f}`),
    ],
  },
  {
    id: 'host',
    repo: 'dsh-roost',
    label: 'dsh-roost',
    files: [
      'README.md', 'RELEASE_NOTES.md', 'CONTRIBUTING.md', 'THIRD-PARTY-NOTICES.md',
      ...listDir('dsh-roost/docs').filter((f) => f.endsWith('.md')).map((f) => `docs/${f}`),
    ],
  },
  {
    id: 'plugin-dev',
    repo: 'qq-bot-roost-plugins',
    label: 'qq-bot-roost-plugins',
    files: [
      'README.md',
      ...listDir('qq-bot-roost-plugins/docs').filter((f) => f.endsWith('.md')).map((f) => `docs/${f}`),
    ],
  },
  {
    id: 'personas-repo',
    repo: 'dsh-roost-personas',
    label: 'dsh-roost-personas',
    files: ['README.md'],
  },
];

const SLUGS = {
  'README.md': 'overview',
  'RELEASE_NOTES.md': 'release-notes',
  'CONTRIBUTING.md': 'contributing',
  'SECURITY.md': 'security',
  'CODE_OF_CONDUCT.md': 'code-of-conduct',
  'THIRD-PARTY-NOTICES.md': 'third-party-notices',
  'AI宿主接入.md': 'ai-host-integration',
  'DSH接入.md': 'dsh-integration',
  '发版清单.md': 'release-checklist',
  '回滚预案.md': 'rollback-plan',
  '官方接口限制.md': 'official-api-limits',
  '宿主协议v1.md': 'host-protocol-v1',
  '常见问题.md': 'faq',
  '开放平台接口.md': 'open-platform-api',
  '插件协议.md': 'plugin-protocol',
  '插件开发规范.md': 'plugin-development',
  '权限模型.md': 'permissions',
  '架构说明.md': 'architecture',
  '真机联调.md': 'device-debugging',
  '配置参考.md': 'configuration',
  'AI宿主插件方案.md': 'ai-host-plugin-design',
  '插件更新规范.md': 'plugin-update-spec',
  'API.md': 'api',
  'USER-MANUAL.md': 'user-manual',
  '上下文分层.md': 'context-layering',
  '写一个扩展.md': 'writing-an-extension',
  '接入说明.md': 'getting-started',
  '聊天内切人格指令.md': 'persona-switching',
  '自驱引擎.md': 'autotelic-engine',
};

function listDir(rel) {
  const dir = path.join(reposRoot, rel);
  return fs.existsSync(dir) ? fs.readdirSync(dir) : [];
}

function slugFor(rel) {
  const base = path.basename(rel);
  if (SLUGS[base]) return SLUGS[base];
  const stem = base.replace(/\.mdx?$/, '');
  const ascii = stem.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  return ascii || `doc-${stem.length}`;
}

function titleFrom(md, rel) {
  const body = stripFrontmatter(md);
  const line = body.split(/\r?\n/).find((l) => /^#\s+/.test(l));
  if (line) {
    const cleaned = line.replace(/^#\s+/, '')
      .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
      .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
      .replace(/[`*_]/g, '')
      .trim();
    if (cleaned) return cleaned.slice(0, 120);
  }
  return path.basename(rel).replace(/\.mdx?$/, '');
}

function stripFrontmatter(md) {
  const text = md.replace(/^\uFEFF/, '');
  if (!text.startsWith('---')) return text;
  const end = text.search(/\r?\n---\s*(?:\r?\n|$)/);
  if (end < 0) return text;
  return text.slice(text.indexOf('\n', 3) >= 0 ? end + 4 : end + 3).replace(/^\r?\n/, '');
}

function yamlScalar(value) {
  return JSON.stringify(String(value));
}

function escapeCell(value) {
  return String(value ?? '').replace(/\|/g, '\\|').replace(/\r?\n/g, ' ').trim();
}

function urlPath(relFromImagesRoot) {
  return '/' + relFromImagesRoot.split(path.sep).map(encodeURIComponent).join('/');
}

const urlsBySource = new Map();
for (const project of PROJECTS) {
  for (const rel of project.files) {
    const source = path.join(reposRoot, project.repo, rel);
    if (fs.existsSync(source)) {
      urlsBySource.set(source, `/projects/${project.id}/${slugFor(rel)}/`);
    }
  }
}

function copyAsset(candidate, repoDir, projectId) {
  if (!fs.existsSync(candidate) || !fs.statSync(candidate).isFile()) return null;
  const relFromRepo = path.relative(repoDir, candidate);
  const dest = path.join(imagesRoot, projectId, relFromRepo);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.copyFileSync(candidate, dest);
  return urlPath(path.join('images', projectId, relFromRepo));
}

const PREVIEW_OF = { framework: '/preview/framework/', host: '/preview/host/' };
const previewLink = (projectId) => PREVIEW_OF[projectId]
  ? `[查看${projectId === 'framework' ? '框架' : '宿主'}面板实时预览（真实前端）](${PREVIEW_OF[projectId]})`
  : null;

function rewriteHtmlImages(segment, sourceFile, repoDir, projectId) {
  return segment.replace(/<img\b[^>]*\bsrc="([^"]+)"[^>]*>/gi, (full, src, offset, whole) => {
    if (/^(?:[a-z]+:)?\/\//i.test(src) || src.startsWith('/') || src.startsWith('data:')) return full;
    const candidate = path.resolve(path.dirname(sourceFile), src);
    if (!candidate.startsWith(repoDir)) return full;
    const lineStart = whole.lastIndexOf('\n', offset) + 1;
    const before = whole.slice(lineStart, offset);
    const link = previewLink(projectId);
    if (link && /^\s*(?:<p[^>]*>|<\/?div[^>]*>|\s)*$/.test(before)) return link;
    const url = copyAsset(candidate, repoDir, projectId);
    return url ? `<img src="${url}" alt="文档配图">` : full;
  });
}

function rewriteSegment(segment, sourceFile, repoDir, projectId, repoName) {
  const out = rewriteHtmlImages(segment, sourceFile, repoDir, projectId);
  const pattern = /(!?)\[([^\]]*)\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g;
  return out.replace(pattern, (full, isImage, label, target, offset, whole) => {
    if (/^(?:[a-z]+:)?\/\//i.test(target) || target.startsWith('#') || target.startsWith('data:')) return full;
    const [rawPath] = target.split('#');
    if (!rawPath || rawPath.includes('${') || rawPath.includes('…')) return full;
    let decoded;
    try { decoded = decodeURIComponent(rawPath); } catch { return full; }
    const candidate = path.resolve(path.dirname(sourceFile), decoded);
    if (!candidate.startsWith(repoDir)) return full;

    if (isImage || /\.(?:png|jpe?g|gif|webp|svg|avif)$/i.test(decoded)) {
      if (!fs.existsSync(candidate) || !fs.statSync(candidate).isFile()) return full;
      const lineStart = whole.lastIndexOf('\n', offset) + 1;
      const before = whole.slice(lineStart, offset);
      const link = previewLink(projectId);
      if (link && /^\s*(?:<\/?div[^>]*>|>\s*)*$/.test(before)) return link;
      const url = copyAsset(candidate, repoDir, projectId);
      return url ? `${isImage}[${label}](${url})` : full;
    }

    if (/\.mdx?$/i.test(decoded) && urlsBySource.has(candidate)) {
      return `[${label}](${urlsBySource.get(candidate)})`;
    }
    if (fs.existsSync(candidate)) {
      const relFromRepo = path.relative(repoDir, candidate).split(path.sep).map(encodeURIComponent).join('/');
      return `[${label}](https://github.com/${ORG}/${repoName}/blob/main/${relFromRepo})`;
    }
    return full;
  });
}

function rewriteLinks(md, sourceFile, repoDir, projectId, repoName) {
  return md.split(/(```[\s\S]*?```)/g).map((part) =>
    part.startsWith('```') ? part : rewriteSegment(part, sourceFile, repoDir, projectId, repoName),
  ).join('');
}

function removeGenerated() {
  for (const id of [...PROJECTS.map((p) => p.id), 'market']) {
    fs.rmSync(path.join(docsRoot, 'projects', id), { recursive: true, force: true });
    fs.rmSync(path.join(docsRoot, 'market', id), { recursive: true, force: true });
  }
  fs.rmSync(path.join(docsRoot, 'projects'), { recursive: true, force: true });
  fs.rmSync(path.join(docsRoot, 'market'), { recursive: true, force: true });
  fs.rmSync(imagesRoot, { recursive: true, force: true });
}

function syncDocs() {
  let count = 0;
  for (const project of PROJECTS) {
    const repoDir = path.join(reposRoot, project.repo);
    const outDir = path.join(docsRoot, 'projects', project.id);
    fs.mkdirSync(outDir, { recursive: true });
    for (const rel of project.files) {
      const source = path.join(repoDir, rel);
      if (!fs.existsSync(source)) continue;
      const raw = fs.readFileSync(source, 'utf8').replace(/\r\n?/g, '\n');
      // 去掉框架 README 自带的 slogan（仅站点副本，不修改上游仓库）
      const body = stripFrontmatter(raw)
        .replace(/^[ \t]*>[ \t]*`qq-bot-roost`[ \t]*·[ \t]*倦飞之鸟，终有一栖[ \t]*\n\n?/m, '')
        .replace(/倦飞之鸟，终有一栖\s*[·—-]\s*/g, '');
      const title = titleFrom(raw, rel);
      const content = rewriteLinks(body, source, repoDir, project.id, project.repo).replace(/\r\n?/g, '\n');
      const dest = path.join(outDir, `${slugFor(rel)}.md`);
      fs.writeFileSync(dest, `---\ntitle: ${yamlScalar(title)}\n---\n\n${content.trim()}\n`, 'utf8');
      count += 1;
    }
  }
  return count;
}

function syncPluginsMarket(data, categories) {
  const plugins = data.plugins ?? [];
  const lines = [
    '---',
    'title: 插件市场',
    'description: qq-bot-roost-plugins 官方插件目录，随仓库 index.json 同步',
    '---',
    '',
    `共 ${plugins.length} 个插件，全部由 roost-qq 维护发布。数据来源：\`index.json\`（schema ${data.schema}，更新于 ${data.updated ?? '—'}）。`,
    '',
    '| 插件 | ID | 分类 | 版本 | 分级 | 说明 |',
    '| --- | --- | --- | --- | --- | --- |',
  ];
  for (const p of plugins) {
    const name = `[${escapeCell(p.name)}](https://github.com/${ORG}/qq-bot-roost-plugins/tree/main/${escapeCell(p.path)})`;
    lines.push(`| ${name} | \`${escapeCell(p.id)}\` | ${escapeCell(categories[p.category] ?? p.category ?? p.tags?.[0] ?? '—')} | ${escapeCell(p.version)} | ${escapeCell(p.verified ?? '—')} | ${escapeCell(p.description)} |`);
  }
  lines.push('', '## 分级说明', '', '- `official`：官方维护', '- `reviewed`：复核通过', '- `self`：作者自证', '');
  fs.mkdirSync(path.join(docsRoot, 'market'), { recursive: true });
  fs.writeFileSync(path.join(docsRoot, 'market', 'plugins.md'), lines.join('\n'), 'utf8');
  return plugins.length;
}

function syncPersonasMarket(data) {
  const personas = data.personas ?? [];
  const packs = data.packs ?? [];
  const lines = [
    '---',
    'title: 人格市场',
    'description: dsh-roost-personas 人格目录，随仓库 index.json 同步',
    '---',
    '',
    `共 ${personas.length} 个人格、${packs.length} 个合集包。数据来源：\`index.json\`（schema ${data.schema}）。`,
    '',
    '| 人格 | ID | 标签 | 字数 | 包 |',
    '| --- | --- | --- | --- | --- |',
  ];
  for (const p of personas) {
    const name = `[${escapeCell(p.label || p.name || p.id)}](https://github.com/${ORG}/dsh-roost-personas/blob/main/${escapeCell(p.file)})`;
    lines.push(`| ${name} | \`${escapeCell(p.id)}\` | ${escapeCell((p.tags ?? []).join('、'))} | ${escapeCell(p.chars)} | ${escapeCell(p.pack)} |`);
  }
  lines.push('');
  fs.mkdirSync(path.join(docsRoot, 'market'), { recursive: true });
  fs.writeFileSync(path.join(docsRoot, 'market', 'personas.md'), lines.join('\n'), 'utf8');
  return personas.length;
}

// 站点可独立检出。先确认源仓与市场索引可用，再清理上一次同步的副本。
const required = PROJECTS.flatMap(({ repo, id }) => [
  repo + '/README.md',
  ...(id === 'personas-repo' ? [] : [repo + '/docs']),
]);
const missing = required.filter(rel => !fs.existsSync(path.join(reposRoot, rel)));
if (missing.length) throw new Error('缺少同步源，已保留站点副本：' + missing.join(', '));
const readIndex = rel => JSON.parse(fs.readFileSync(path.join(reposRoot, rel), 'utf8'));
const plugins = readIndex('qq-bot-roost-plugins/index.json');
const categories = readIndex('qq-bot-roost-plugins/categories.json');
const personas = readIndex('dsh-roost-personas/index.json');
if (!Array.isArray(plugins.plugins) || !Array.isArray(personas.personas) || !categories) {
  throw new Error('市场索引结构异常，已保留站点副本');
}

removeGenerated();
const docCount = syncDocs();
const pluginCount = syncPluginsMarket(plugins, categories);
const personaCount = syncPersonasMarket(personas);
console.log(`synced ${docCount} docs, ${pluginCount} plugins, ${personaCount} personas -> ${docsRoot}`);
