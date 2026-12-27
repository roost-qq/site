import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { checkManifest } from '../components/extension-practice.mjs';

const read = file => readFileSync('src/content/docs/projects/host/' + file + '.md', 'utf8');
const guide = read('writing-an-extension');
const example = JSON.parse(guide.split('```json\n')[1].split('```')[0]);
const scopes = ['state:read', 'memory:write'];
const check = (changes, dir = example.id) =>
  checkManifest(JSON.stringify({ ...example, ...changes }), dir, scopes);

test('随仓天气示例与 API 权限', () => {
  assert.match(guide, /mcp__weather__forecast/);
  assert.match(guide, /晴，20℃/);
  for (const scope of scopes) assert.ok(read('api').includes('- `' + scope + '`'));
  assert.equal(check({}), '');
  assert.equal(check({ scopes: undefined }), '');
  assert.equal(check({ scopes: ['memory:write'] }), '');
  assert.match(check({ scopes: ['message:read'] }), /scopes/);
  assert.match(check({ scopes: 'state:read' }), /scopes/);
});

test('清单结构、目录与传输错误逐项提示', () => {
  for (const text of ['{', '[]', 'null', '123']) assert.ok(checkManifest(text, '', scopes));
  for (const id of ['x', 'A1', 'a_b', 'x'.repeat(33), 42]) assert.match(check({ id }), /id/);
  for (const id of ['a0', 'x'.repeat(32)]) assert.equal(check({ id, serverName: id }, id), '');
  assert.match(check({}, 'other'), /目录名/);
  assert.match(check({ serverName: 'wrong' }), /serverName/);
  assert.match(check({ kind: 'plugin' }), /kind/);
  assert.match(check({ name: '   ' }), /name/);
  assert.match(check({ description: 8 }), /description/);
  assert.match(check({ env: null }), /env/);
  assert.match(check({ transport: 'streamable-http' }), /stdio/);
  assert.match(check({ command: '' }), /command/);
  assert.match(check({ args: [1] }), /args/);
});

test('secret 限顶层字符串且 default 不能是任何值', () => {
  const field = { type: 'string', label: '示例', secret: true };
  assert.equal(check({ config: { key: field } }), '');
  for (const value of [null, '', 0, false, 'sample']) {
    assert.match(check({ config: { key: { ...field, default: value } } }), /default/);
  }
  assert.match(check({ config: { key: { ...field, type: 'number' } } }), /顶层 string/);
  assert.match(check({ config: { outer: { type: 'object', properties: { key: field } } } }), /顶层 string/);
  assert.ok(check({ config: null }));
});
