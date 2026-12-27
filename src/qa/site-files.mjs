import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { gunzipSync, gzipSync } from 'node:zlib';
import { base, files, localFile, origin, root } from './browser.mjs';

const read = file => readFileSync(join(root, file), 'utf8');
const urlFor = file => origin + base + '/' + file.replace(/index\.html$/, '');

async function parse(page, html) {
  return page.evaluate(source => {
    // template 内容保持惰性，避免运行待检查页面中的内联脚本。
    const template = document.createElement('template');
    template.innerHTML = source;
    const all = selector => Array.from(template.content.querySelectorAll(selector));
    return {
      ids: all('[id]').map(node => node.id),
      links: all('[href], [src]').flatMap(node =>
        ['href', 'src'].map(attr => node.getAttribute(attr)).filter(Boolean)),
    };
  }, html);
}

function cssResources(file, links) {
  for (const [, link] of read(file).matchAll(/url\(\s*["']?([^"'\s)]+)/g)) {
    if (!link.startsWith('#')) links.push([file, link]);
  }
}

function fragmentLink(file) {
  const payload = gunzipSync(readFileSync(join(root, file))).toString();
  const { url } = JSON.parse(payload.slice(payload.indexOf('{')));
  return base + url;
}

async function indexSite(page) {
  const ids = new Map();
  const links = [];
  let fragments = 0;
  for (const file of files) {
    if (file.endsWith('.html')) {
      const doc = await parse(page, read(file));
      ids.set(file, new Set(doc.ids));
      for (const link of doc.links) links.push([file, link]);
    } else if (file.endsWith('.css')) {
      cssResources(file, links);
    } else if (file.endsWith('.pf_fragment')) {
      links.push([file, fragmentLink(file)]);
      fragments++;
    }
  }
  return { ids, links, fragments };
}

function linkBroken(target, hash, ids) {
  if (!target) return true;
  if (!hash) return false;
  if (!ids.has(target)) return false;
  return !ids.get(target).has(hash);
}

function validateLinks({ ids, links, fragments }) {
  const broken = new Set();
  let internal = 0;
  for (const [file, link] of links) {
    // 上游教程有占位地址，仅检查站内目标。
    if (/^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(link)) continue;
    const url = new URL(link, urlFor(file));
    if (url.origin !== origin) continue;
    internal++;
    const target = localFile(url.pathname);
    const hash = decodeURIComponent(url.hash.slice(1));
    if (linkBroken(target, hash, ids)) {
      broken.add(file + ' -> ' + link);
    }
  }
  console.log({ html: ids.size, internal, fragments, broken: broken.size });
  assert.ok(ids.size >= 42 && fragments >= 39, '缺少站点页面或 Pagefind 索引');
  assert.deepEqual([...broken], []);
}

export async function checkLinks(context) {
  const page = await context.newPage();
  try {
    validateLinks(await indexSite(page));
  } finally {
    await page.close();
  }
}

export function checkBudget() {
  const bytes = [...files].reduce((sum, file) => sum + statSync(join(root, file)).size, 0);
  const limits = {
    'index.html': 12,
    'market/plugins/index.html': 20,
    'market/personas/index.html': 36,
    'projects/host/writing-an-extension/index.html': 28,
  };
  console.log('dist bytes:', bytes);
  assert.ok(bytes <= 36 * 1024 ** 2, '静态产物超过 36 MiB');
  for (const [file, kib] of Object.entries(limits)) {
    const compressed = gzipSync(read(file)).length;
    console.log(file, compressed, 'gzip bytes');
    assert.ok(compressed <= kib * 1024, file + ' 超出 ' + kib + ' KiB gzip 预算');
  }
}
