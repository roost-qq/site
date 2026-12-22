// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

// https://astro.build/config
export default defineConfig({
	site: 'https://roost.jfzn.me',
	integrations: [
		starlight({
			title: '栖 Roost',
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
	],
});
