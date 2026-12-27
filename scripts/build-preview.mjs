/**
 * 用两仓真实前端代码构建官网静态面板预览。
 *
 * - 框架：直接复制 bot/web/ 全部真实静态资源，只把部署绝对路径改为相对路径，
 *   并在 app.js 前注入演示数据垫片；app.js / style.css 等真实代码不改一行。
 * - 宿主：直接复制 dsh-roost/client/client.js（真实前端编译产物），配
 *   __ModuleLoader__ / React / DSH 主题令牌 / 演示数据垫片渲染 RoostPage。
 * - 不使用任何界面截图。
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build as esbuild } from 'esbuild';

const SITE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DOULUO = path.resolve(SITE, '..');
const FW_SRC = path.join(DOULUO, 'bot', 'web');
const HOST_SRC = path.join(DOULUO, 'dsh-roost', 'client', 'client.js');
const SRC = path.join(SITE, 'scripts', 'preview-src');
const OUT = path.join(SITE, 'public', 'preview');

function copyDir(src, dst) {
  fs.rmSync(dst, { recursive: true, force: true });
  fs.cpSync(src, dst, { recursive: true });
}

function copyFile(src, dst) {
  fs.mkdirSync(path.dirname(dst), { recursive: true });
  fs.copyFileSync(src, dst);
}

// 在覆盖任何一个预览之前检查两套输入，允许站点单独检出后直接 build。
const missing = [path.join(FW_SRC, 'index.html'), path.join(FW_SRC, 'app.js'), HOST_SRC]
  .filter(file => !fs.existsSync(file)).map(file => path.relative(DOULUO, file));
if (missing.length) throw new Error('缺少预览源，已保留站点副本：' + missing.join(', '));

/* 1. 共享编造测试数据与两套面板联动垫片 */
fs.mkdirSync(OUT, { recursive: true });
copyFile(path.join(SRC, 'demo-data.js'), path.join(OUT, 'demo-data.js'));
copyFile(path.join(SRC, 'preview-link.js'), path.join(OUT, 'preview-link.js'));

/* 2. 框架真实前端 */
const fwOut = path.join(OUT, 'framework');
copyDir(FW_SRC, fwOut);
const indexPath = path.join(fwOut, 'index.html');
let html = fs.readFileSync(indexPath, 'utf8');
html = html.replace(/(src|href)="\/([^"]+)"/g, '$1="./$2"');
// 移除框架自带的 slogan（不修改上游仓库，仅处理站点预览副本）
html = html.replace(/\s*·\s*倦飞之鸟，终有一栖/g, '');
html = html.replace(/倦飞之鸟，终有一栖\s*·\s*/g, '');
const inject = '  <script src="../preview-link.js"></script>\n  <script src="../demo-data.js"></script>\n  <script src="./demo-mock.js"></script>\n';
if (!html.includes('src="./demo-mock.js"')) {
  // 框架 1.2.8 起入口改为 <script type="module" src="./app.js"></script>
  html = html.replace(/(<script\b[^>]*\bsrc="\.\/app\.js"[^>]*>)/, inject + '$1');
}
fs.writeFileSync(indexPath, html, 'utf8');
copyFile(path.join(SRC, 'framework-mock.js'), path.join(fwOut, 'demo-mock.js'));

/* 3. 宿主真实前端 */
const hostOut = path.join(OUT, 'host');
fs.mkdirSync(hostOut, { recursive: true });
copyFile(HOST_SRC, path.join(hostOut, 'client.js'));
copyFile(path.join(SRC, 'host-runtime.js'), path.join(hostOut, 'demo-runtime.js'));
await esbuild({
  entryPoints: [path.join(SRC, 'react-entry.js')],
  bundle: true,
  format: 'iife',
  platform: 'browser',
  target: 'es2020',
  minify: true,
  define: { 'process.env.NODE_ENV': '"production"' },
  outfile: path.join(hostOut, 'vendor', 'react.js'),
});
fs.writeFileSync(path.join(hostOut, 'index.html'), `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Roost 宿主面板 · 演示预览</title>
</head>
<body>
<div id="roost-root"></div>
<script src="../preview-link.js"></script>
<script src="../demo-data.js"></script>
<script src="./vendor/react.js"></script>
<script src="./demo-runtime.js"></script>
<script src="./client.js"></script>
</body>
</html>
`, 'utf8');

const files = (dir) => fs.readdirSync(dir, { recursive: true }).filter((f) => fs.statSync(path.join(dir, f)).isFile()).length;
console.log('[preview] framework files:', files(fwOut));
console.log('[preview] host files:', files(hostOut));
console.log('[preview] output:', OUT);
