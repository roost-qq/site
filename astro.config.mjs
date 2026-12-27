// @ts-check
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

// GitHub Pages 镜像站：ROOST_SITE_MIRROR=1 时以 /site 为基路径构建到 dist
const isMirror = process.env.ROOST_SITE_MIRROR === '1';
const MIRROR_BASE = '/site';

// Astro 的 base 只作用于组件生成的链接，手写绝对路径（head 图标、MDX/同步文档内的站内链接）与 Pagefind 结果 URL 需补前缀
function mirrorAbsolutePaths() {
	return {
		name: 'roost-mirror-absolute-paths',
		hooks: {
			'astro:build:done': async ({ dir }) => {
				const root = fileURLToPath(dir);
				const walk = (folder) => {
					for (const entry of fs.readdirSync(folder, { withFileTypes: true })) {
						const full = path.join(folder, entry.name);
						if (entry.isDirectory()) {
							walk(full);
						} else if (entry.isFile() && entry.name.endsWith('.html')) {
							const html = fs.readFileSync(full, 'utf8');
							// 只处理真实开始标签内的属性，避免误改转义后的代码示例（&lt;script src="/app.js"&gt;）
							const fixed = html.replace(/<([a-zA-Z][\w:-]*)([^>]*)>/g, (tag, name, attrs) => {
								const next = attrs.replace(/\b(href|src)="\/([^"]*)"/g, (match, attr, rest) => {
									if (rest.startsWith('/') || rest === 'site' || rest.startsWith('site/')) return match;
									return `${attr}="${MIRROR_BASE}/${rest}"`;
								});
								return next === attrs ? tag : `<${name}${next}>`;
							});
							if (fixed !== html) fs.writeFileSync(full, fixed, 'utf8');
						}
					}
				};
				walk(root);

				const fragments = path.join(root, 'pagefind', 'fragment');
				if (fs.existsSync(fragments)) {
					for (const name of fs.readdirSync(fragments)) {
						if (!name.endsWith('.pf_fragment')) continue;
						const full = path.join(fragments, name);
						const raw = zlib.gunzipSync(fs.readFileSync(full)).toString('utf8');
						const fixed = raw.replace(/("url":")(\/(?!\/|site\/|site"))/g, `$1${MIRROR_BASE}/`);
						if (fixed !== raw) fs.writeFileSync(full, zlib.gzipSync(fixed));
					}
				}
			},
		},
	};
}

// https://astro.build/config
export default defineConfig({
	site: isMirror ? 'https://roost-qq.github.io' : 'https://roost.jfzn.me',
	base: isMirror ? MIRROR_BASE : undefined,
	integrations: [
		starlight({
			title: '栖 Roost',
			locales: { root: { label: '简体中文', lang: 'zh-CN' } },
			logo: { src: './src/assets/roost.svg', alt: 'Roost 鸟巢标志' },
			head: [
				{ tag: 'link', attrs: { rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' } },
				{ tag: 'link', attrs: { rel: 'alternate icon', href: '/favicon.ico', sizes: 'any' } },
				{ tag: 'link', attrs: { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' } },
				{ tag: 'link', attrs: { rel: 'icon', href: '/icon-192.png', sizes: '192x192', type: 'image/png' } },
				{ tag: 'link', attrs: { rel: 'icon', href: '/icon-512.png', sizes: '512x512', type: 'image/png' } },
			],
			customCss: ['./src/styles/custom.css'],
			components: {
				MarkdownContent: './src/components/MarkdownContent.astro',
				ThemeSelect: './src/components/ThemeSelect.astro',
			},
			social: [{ icon: 'github', label: 'GitHub', href: 'https://github.com/roost-qq' }],
			sidebar: [
				{ label: '面板预览', link: '/preview/' },
				{ label: '开源协议', link: '/license/' },
				{
					label: '市场目录',
					items: [
						{ label: '插件市场', slug: 'market/plugins' },
						{ label: '人格市场', slug: 'market/personas' },
					],
				},
				{
					label: '项目文档',
					items: [
						{ label: 'qq-bot-roost 框架', items: [{ autogenerate: { directory: 'projects/framework' } }] },
						{ label: 'dsh-roost 宿主', items: [{ autogenerate: { directory: 'projects/host' } }] },
						{ label: '插件开发', items: [{ autogenerate: { directory: 'projects/plugin-dev' } }] },
						{ label: '人格仓', items: [{ autogenerate: { directory: 'projects/personas-repo' } }] },
					],
				},
			],
		}),
		// 放在 Starlight 之后，确保 Pagefind 索引生成后再补 /site 前缀
		...(isMirror ? [mirrorAbsolutePaths()] : []),
	],
});
