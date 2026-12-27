import { createRequire } from 'node:module';
import { readdirSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const qa = createRequire(new URL('../../.cache/qa/package.json', import.meta.url));
const { chromium } = qa('playwright-core');
const axe = qa('axe-core');
export const base = process.env.ROOST_SITE_MIRROR === '1' ? '/site' : '';
export const origin = 'https://site.invalid';
export const root = process.env.QA_DIST || 'dist';
export const files = new Set(readdirSync(root, { recursive: true, withFileTypes: true })
  .filter(entry => entry.isFile())
  .map(entry => relative(root, join(entry.parentPath, entry.name)).split(sep).join('/')));

export function localFile(pathname) {
  if (!pathname.startsWith(base + '/')) return;
  const relative = decodeURIComponent(pathname.slice(base.length + 1));
  const file = !relative || relative.endsWith('/') ? relative + 'index.html' : relative;
  if (files.has(file)) return file;
}

// 只从 dist 回放，既不启动服务，也不允许浏览器发出站外请求。
export async function localContext(browser, errors, options) {
  const context = await browser.newContext({ serviceWorkers: 'block', reducedMotion: 'reduce', ...options });
  context.setDefaultTimeout(15000);
  context.on('page', page => page.on('pageerror', err => errors.push(err.message)));
  await context.route('**/*', route => {
    const url = new URL(route.request().url());
    const file = url.origin === origin && localFile(url.pathname);
    if (file) return route.fulfill({ path: join(root, file) });
    errors.push('未加载 ' + url.origin + url.pathname);
    return route.abort();
  });
  return context;
}

export async function openSite(options = {}) {
  const browser = await chromium.launch({ channel: 'chrome' });
  const errors = [];
  const context = await localContext(browser, errors, options);
  return { browser, context, errors, url: path => origin + base + path };
}

export async function audit(page) {
  await page.addScriptTag({ content: axe.source });
  return page.evaluate(async () => {
    const report = await window.axe.run(document, {
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] },
    });
    return report.violations.map(({ id, nodes }) => [id, nodes.length, nodes[0].target, nodes[0].failureSummary]);
  });
}
