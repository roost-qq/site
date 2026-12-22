/* 框架真实前端 /api/* 静态测试数据垫片
 * 不修改 app.js 的任何逻辑，只在真实前端加载前接管 fetch。
 */
(function () {
  'use strict';
  const nativeFetch = window.fetch.bind(window);
  const DATA = (window.ROOST_DEMO && window.ROOST_DEMO.FRAMEWORK) || {};

  function lookup(path) {
    if (Object.prototype.hasOwnProperty.call(DATA, path)) return DATA[path];
    // 去掉尾部 id / 查询前缀，尽量命中最近的一条演示数据
    const parts = path.split('/');
    while (parts.length > 2) {
      parts.pop();
      const parent = parts.join('/');
      if (Object.prototype.hasOwnProperty.call(DATA, parent)) return DATA[parent];
    }
    return undefined;
  }

  function makeResponse(body, status) {
    if (typeof body === 'string') {
      return new Response(body, { status: status || 200, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
    }
    return new Response(JSON.stringify(body), {
      status: status || 200,
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
    });
  }

  window.fetch = function (input, init) {
    const url = typeof input === 'string' ? input : (input && input.url) || '';
    if (!url) return nativeFetch(input, init);
    let path = '';
    try {
      const parsed = new URL(url, location.href);
      if (parsed.origin !== location.origin) return nativeFetch(input, init);
      path = parsed.pathname;
    } catch {
      return nativeFetch(input, init);
    }
    if (!path.startsWith('/api/')) return nativeFetch(input, init);
    const method = ((init && init.method) || (input && input.method) || 'GET').toUpperCase();
    const body = lookup(path);
    if (body !== undefined) return Promise.resolve(makeResponse(body, 200));
    if (method === 'GET' || method === 'HEAD') {
      return Promise.resolve(makeResponse({ ok: true, items: [], rows: [], list: [], total: 0 }, 200));
    }
    return Promise.resolve(makeResponse({ ok: true, message: '演示模式：操作仅在本地展示，不会写入真实数据' }, 200));
  };

  window.__ROOST_PREVIEW_MODE__ = 'framework';
})();
