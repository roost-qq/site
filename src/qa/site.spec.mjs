import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { after, before, test } from 'node:test';
import { audit, base, localContext, localFile, openSite, origin } from './browser.mjs';
import { checkBudget, checkLinks } from './site-files.mjs';

const guide = '/projects/host/writing-an-extension/';
let site;
before(async () => {
  site = await openSite({ viewport: { width: 1440, height: 900 }, colorScheme: 'light' });
  console.log('Chrome', site.browser.version(), 'base', base || '/');
});
after(async () => {
  if (!site) return;
  await site.browser.close();
  assert.deepEqual(site.errors, [], '存在脚本异常或未匹配本地产物的请求');
});

async function visit(t, path) {
  const page = await site.context.newPage();
  t.after(() => page.close());
  await page.goto(site.url(path));
  return page;
}

test('全站 HTML、锚点、样式资源与 Pagefind 索引', () => checkLinks(site.context));
test('产物与关键页压缩体积预算', checkBudget);

test('实际搜索中文并点击镜像或主站结果', async t => {
  const page = await visit(t, '/');
  await page.locator('site-search [data-open-modal]').click();
  await page.locator('.pagefind-ui__search-input').fill('插件市场');
  const links = page.locator('.pagefind-ui__result-link');
  await links.first().waitFor();
  const urls = await links.evaluateAll(nodes => nodes.map(node => node.href));
  assert.ok(urls.length);
  for (const href of urls) {
    const target = new URL(href);
    assert.equal(target.origin, origin);
    assert.ok(localFile(target.pathname), target.pathname);
  }
  console.log('Pagefind links:', urls.length);
  await links.first().click();
  await page.waitForURL(urls[0]);
  await page.locator('h1').first().waitFor();
});

function sourceCount(kind) {
  const md = readFileSync('src/content/docs/market/' + kind + '.md', 'utf8');
  return md.split('\n').filter(line => line.startsWith('| [')).length;
}

test('无 JS 时保留完整目录和原文链接', async () => {
  const context = await localContext(site.browser, site.errors, { javaScriptEnabled: false });
  try {
    const page = await context.newPage();
    for (const kind of ['plugins', 'personas']) {
      await page.goto(site.url('/market/' + kind + '/'));
      assert.equal(await page.locator('tbody tr a:visible').count(), sourceCount(kind));
      assert.equal(await page.locator('#market').isVisible(), false);
    }
  } finally {
    await context.close();
  }
});

test('插件多词检索、交集筛选、空状态与清空', async t => {
  const page = await visit(t, '/market/plugins/?src=qa#market');
  const market = page.locator('#market');
  const text = market.locator('input');
  const status = market.getByRole('status');
  assert.ok((await status.innerText()).includes('共 ' + sourceCount('plugins') + ' 项'));
  await text.fill('ＡＩ-NATIVE  模型');
  await market.locator('[name=tag]').selectOption('AI 对话');
  await market.locator('[name=group]').selectOption('official');
  assert.equal(await market.locator('li').count(), 1);
  assert.match(await market.locator('li a').getAttribute('href'), /\/plugins\/ai-native$/);
  await market.locator('[name=tag]').selectOption('开发示例');
  assert.match(await status.innerText(), /没有匹配/);
  assert.equal(await market.locator('nav').isVisible(), false);
  await market.locator('[data-reset]').click();
  assert.equal(await market.locator('li').count(), 12);
  assert.equal(page.url(), site.url('/market/plugins/?src=qa#market'));
  assert.equal(await text.evaluate(el => document.activeElement === el), true);
});

test('按标签、字数排序和翻页，分享重载与历史恢复', async t => {
  const page = await visit(t, '/market/personas/');
  const market = page.locator('#market');
  const status = market.getByRole('status');
  const ids = () => market.locator('li code').allTextContents();
  assert.ok((await status.innerText()).includes('共 ' + sourceCount('personas') + ' 项'));
  await market.locator('[name=tag]').selectOption('温柔');
  await market.locator('[name=sort]').selectOption('long');
  const lengths = (await market.locator('li p').allTextContents()).map(value => parseInt(value, 10));
  assert.deepEqual(lengths, [...lengths].sort((a, b) => b - a));
  assert.equal(await market.getByText('温柔', { exact: true }).count(), 12);
  const first = await ids();
  await market.locator('[data-next]').click();
  const second = await ids();
  assert.notDeepEqual(first, second);
  assert.equal(new URL(page.url()).searchParams.get('page'), '2');
  await page.goBack();
  assert.deepEqual(await ids(), first);
  await page.goForward();
  await page.reload();
  assert.deepEqual(await ids(), second);
  await market.locator('[name=group]').selectOption('0');
  assert.equal(new URL(page.url()).searchParams.has('page'), false);
  assert.ok(await market.locator('li p').count());
  assert.ok((await market.locator('li p').allTextContents()).every(text => text.endsWith('合集包 0')));
  await market.locator('[data-reset]').click();
  await market.locator('[name=page]').selectOption('3');
  await market.locator('[data-prev]').click();
  assert.equal(await market.locator('[name=page]').inputValue(), '2');
});

test('非法参数回退，末页不重不漏', async t => {
  const page = await visit(t, '/market/personas/?page=9999&tag=unknown&sort=bad&group=-1');
  const list = page.locator('#market li code');
  const count = sourceCount('personas');
  assert.equal(page.url(), site.url('/market/personas/?page=' + Math.ceil(count / 12)));
  assert.equal(await list.count(), count % 12 || 12);
  assert.ok(await page.locator('#market [data-next]').isDisabled());
  const found = new Set();
  for (let i = 1; i <= Math.ceil(count / 12); i++) {
    await page.locator('#market [name=page]').selectOption(String(i));
    for (const id of await list.allTextContents()) found.add(id);
  }
  assert.equal(found.size, count);
  console.log('unique personas:', found.size);
});

test('教程错误反馈、重置、投影与离线模拟', async t => {
  const page = await visit(t, guide);
  const lab = page.locator('#practice');
  const input = lab.locator('textarea');
  const example = JSON.parse(await input.inputValue());
  await input.fill(JSON.stringify({ ...example, config: { key: { type: 'string', secret: true, default: '' } } }));
  await lab.locator('[data-check]').click();
  assert.match(await lab.getByRole('alert').innerText(), /default/);
  await lab.locator('[data-reset]').click();
  await lab.locator('[name=directory]').fill('weather-lite');
  await lab.locator('[data-check]').click();
  assert.match(await lab.getByRole('alert').innerText(), /目录名/);
  await input.fill(JSON.stringify({ ...example, id: 'weather-lite', serverName: 'weather-lite' }));
  await lab.locator('[data-check]').click();
  assert.equal(await lab.locator('code').innerText(), 'mcp__weather-lite__forecast');
  await lab.locator('[data-async]').click();
  assert.ok(await lab.locator('[data-next]').isDisabled());
  await lab.locator('[data-sync]').click();
  await lab.locator('[data-next]').click();
  await lab.locator('[name=city]').fill('杭州');
  assert.equal(await lab.locator('output').innerText(), '杭州：晴，20℃');
  await lab.locator('[data-again]').click();
  assert.equal(await lab.locator('[name=directory]').inputValue(), 'weather-lite');
});

test('双预览 iframe 入口与两标签页双向联动', async t => {
  const preview = await visit(t, '/preview/');
  for (const kind of ['host', 'framework']) {
    const frame = preview.frameLocator('iframe[src="' + base + '/preview/' + kind + '/"]');
    await frame.locator('#roost-link-bar').waitFor();
  }
  const framework = await visit(t, '/preview/framework/');
  const host = await visit(t, '/preview/host/');
  const bar = '#roost-link-bar';
  await host.locator(bar).waitFor();
  assert.match(await host.locator(bar).getAttribute('title'), /v1\.5\.0.*v1\.2\.8/);
  assert.equal(await framework.locator(bar + ' a').evaluate(a => a.href), site.url('/preview/host/?from=framework'));
  assert.equal(await host.locator(bar + ' a').evaluate(a => a.href), site.url('/preview/framework/?from=host'));
  await framework.locator('#connPill').click();
  await host.locator(bar + '.offline').waitFor();
  assert.equal(await host.evaluate(() => localStorage.getItem('roost-preview-online')), '0');
  await host.getByRole('button', { name: '一键启动 Roost' }).click();
  await framework.locator(bar + ':not(.offline)').waitFor();
  await framework.locator('#connText:text-is("在线")').waitFor();
  assert.equal(await framework.evaluate(() => localStorage.getItem('roost-preview-online')), '1');
});

test('主题切换在导航后保持', async t => {
  const page = await visit(t, '/market/plugins/');
  const toggle = page.locator('.roost-theme-trigger:visible');
  await toggle.click();
  await page.locator('[data-roost-option=dark]:visible').click();
  await page.goto(site.url('/market/personas/'));
  assert.equal(await page.locator('html').getAttribute('data-theme'), 'dark');
  await toggle.click();
  await page.locator('[data-roost-option=auto]:visible').click();
  assert.equal(await page.locator('html').getAttribute('data-theme'), 'light');
});

for (const [width, scheme] of [[1440, 'light'], [375, 'dark']]) {
  test('布局与 axe WCAG 2.1 A/AA · ' + width + ' ' + scheme, async t => {
    const page = await site.context.newPage();
    t.after(() => page.close());
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' });
    for (const path of ['/', '/market/plugins/', '/market/personas/', guide]) {
      await page.goto(site.url(path));
      await page.evaluate(() => document.fonts.ready);
      // Expressive Code 在布局测量后异步标记可横向滚动的代码块。
      // 等待真实焦点条件，未添加键盘入口时应超时失败。
      if (path === guide) {
        await page.waitForFunction(() => {
          const blocks = [...document.querySelectorAll('.expressive-code pre')];
          return blocks.length > 0 && blocks.every(el => el.scrollWidth <= el.clientWidth || el.tabIndex >= 0);
        });
      }
      assert.equal(await page.locator('html').getAttribute('data-theme'), scheme);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width, path);
      if (path.startsWith('/market/')) {
        await page.locator('#market input').fill('demo');
        await page.locator('#market [data-reset]').click();
      }
      const violations = await audit(page);
      console.log('axe', path, width, scheme, 'violations:', violations.length);
      assert.deepEqual(violations, []);
    }
  });
}
