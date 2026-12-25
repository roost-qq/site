/* 框架真实前端 /api/* 静态测试数据垫片
 * 不修改 app.js 的任何逻辑，只在真实前端加载前接管 fetch。
 */
(function () {
  'use strict';
  const nativeFetch = window.fetch.bind(window);
  const DATA = (window.ROOST_DEMO && window.ROOST_DEMO.FRAMEWORK) || {};
  const Link = window.RoostPreviewLink;
  const online = () => (Link ? Link.isOnline() : true);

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
    // 框架的上下线按钮与宿主面板共享同一状态
    if (method === 'POST' && /^\/api\/bots\/[^/]+\/(offline|online)$/.test(path)) {
      const next = path.endsWith('/online');
      if (Link) Link.setOnline(next);
      return Promise.resolve(makeResponse({ ok: true, state: next ? 'online' : 'offline' }, 200));
    }
    const body = lookup(path);
    if (body !== undefined) {
      // 与宿主预览共享在线状态
      if (path === '/api/status' && body) {
        return Promise.resolve(makeResponse({
          ...body,
          connected: online(),
          state: online() ? body.state : 'offline',
        }, 200));
      }
      return Promise.resolve(makeResponse(body, 200));
    }
    if (method === 'GET' || method === 'HEAD') {
      return Promise.resolve(makeResponse({ ok: true, items: [], rows: [], list: [], total: 0 }, 200));
    }
    return Promise.resolve(makeResponse({ ok: true, message: '演示模式：操作仅在本地展示，不会写入真实数据' }, 200));
  };

  /* 演示模式下模拟 SSE 长连接：/api/stream 打开即成功，周期推 status，
   * 让「实时连接断开，正在重连…」横幅不出现，概览状态保持在线。 */
  const STATUS = (window.ROOST_DEMO && window.ROOST_DEMO.FRAMEWORK && window.ROOST_DEMO.FRAMEWORK['/api/status']) || {};
  class DemoEventSource {
    constructor(url) {
      this.url = String(url);
      this.readyState = 1;
      this.listeners = {};
      this.__url = this.url;
      // 异步触发 open 与首帧 status，避免构造期回调早于监听器注册
      const frame = () => Object.assign({}, STATUS, {
        connected: online(),
        state: online() ? (STATUS.state || 'online') : 'offline',
      });
      setTimeout(() => {
        this.onopen && this.onopen({ target: this });
        this.emit('status', frame());
      }, 0);
      this._timer = setInterval(() => this.emit('status', frame()), 30000);
      if (Link) Link.onChange(() => this.emit('status', frame()));
    }
    addEventListener(type, fn) { (this.listeners[type] ||= []).push(fn); }
    emit(type, data) {
      const ev = { data: typeof data === 'string' ? data : JSON.stringify(data), type };
      (this.listeners[type] || []).forEach((fn) => { try { fn(ev); } catch {} });
      const handler = this['on' + type];
      if (typeof handler === 'function') { try { handler(ev); } catch {} }
    }
    close() { this.readyState = 2; clearInterval(this._timer); }
  }
  DemoEventSource.CONNECTING = 0;
  DemoEventSource.OPEN = 1;
  DemoEventSource.CLOSED = 2;
  window.EventSource = DemoEventSource;

  window.__ROOST_PREVIEW_MODE__ = 'framework';

  if (Link && document.body) {
    Link.mountBar({
      href: '../host/?from=framework',
      label: '切到宿主面板',
      from: new URLSearchParams(location.search).get('from') === 'host',
    });
  }
})();
