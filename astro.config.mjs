// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

// https://astro.build/config
export default defineConfig({
	site: 'https://roost.jfzn.me',
	integrations: [
		starlight({
			title: '栖 Roost',
			customCss: ['./src/styles/custom.css'],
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
