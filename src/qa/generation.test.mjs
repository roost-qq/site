import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

// 在忽略的目录下复制脚本，用独立的兄弟目录模拟检出，不读写实际生成物。
function fixture(t) {
  mkdirSync('.cache', { recursive: true });
  const root = mkdtempSync('.cache/generation-');
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const site = join(root, 'site');
  cpSync('scripts', join(site, 'scripts'), { recursive: true });
  function put(file, content) {
    const target = join(root, file);
    mkdirSync(join(target, '..'), { recursive: true });
    writeFileSync(target, content);
  }
  function run(script) {
    return spawnSync(process.execPath, ['scripts/' + script + '.mjs'], { cwd: site, encoding: 'utf8' });
  }
  return { put, run, read: file => readFileSync(join(site, file), 'utf8') };
}

for (const [script, output] of [
  ['sync-content', 'src/content/docs/market/plugins.md'],
  ['build-preview', 'public/preview/framework/index.html'],
]) {
  test(script + ' 缺少兄弟仓时保留旧产物', t => {
    const { put, run, read } = fixture(t);
    put('site/' + output, 'frozen');
    const result = run(script);
    assert.notEqual(result.status, 0);
    assert.equal(read(output), 'frozen');
    assert.match(result.stderr, /缺少/);
  });
}

test('重复生成市场保持 LF、标签与转义，坏索引不覆盖上次成功结果', t => {
  const { put, run, read } = fixture(t);
  for (const repo of ['bot', 'dsh-roost', 'dsh-roost-personas', 'qq-bot-roost-plugins']) {
    put(repo + '/README.md', '# 项目\r\n');
    if (repo !== 'dsh-roost-personas') put(repo + '/docs/API.md', '# 文档\r\n');
  }
  put('qq-bot-roost-plugins/categories.json', '{"dev":"开发"}');
  put('qq-bot-roost-plugins/index.json', JSON.stringify({
    plugins: [{ id: 'demo', name: 'a|b', category: 'dev', path: 'demo' }],
  }));
  put('dsh-roost-personas/index.json', JSON.stringify({
    personas: [{ id: 'bird', tags: ['日常', '温和'], file: 'bird.md', pack: 0 }],
  }));
  const files = ['market/plugins', 'market/personas', 'projects/framework/overview'];
  const contents = () => files.map(file => read('src/content/docs/' + file + '.md'));
  assert.equal(run('sync-content').status, 0);
  const first = contents();
  assert.ok(first[0].includes('a\\|b') && first[0].includes('开发'));
  assert.ok(first[1].includes('日常、温和'));
  assert.ok(first.every(text => !text.includes('\r')));
  assert.equal(run('sync-content').status, 0);
  assert.deepEqual(contents(), first);
  put('dsh-roost-personas/index.json', '{');
  assert.notEqual(run('sync-content').status, 0);
  assert.deepEqual(contents(), first);
});

test('模块入口之前只注入一次联动、数据与 mock', t => {
  const { put, run, read } = fixture(t);
  put('bot/web/index.html', '<script type="module" src="/app.js"></script>');
  put('bot/web/app.js', '// module');
  put('dsh-roost/client/client.js', '// client');
  const result = run('build-preview');
  assert.equal(result.status, 0, result.stderr);
  const html = read('public/preview/framework/index.html');
  assert.match(html, /preview-link\.js.*demo-data\.js.*demo-mock\.js.*type="module" src="\.\/app\.js"/s);
  assert.equal(html.match(/demo-mock\.js/g).length, 1);
});
