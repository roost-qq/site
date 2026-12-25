/* 宿主真实前端 client.js 的静态运行垫片
 * 提供 __ModuleLoader__ / React / DSH 主题令牌 / /roost/api/* 演示数据，
 * 不修改 client.js 一行代码。
 */
(function () {
  'use strict';

  const DATA = (window.ROOST_DEMO && window.ROOST_DEMO.HOST) || {};
  const nativeFetch = window.fetch.bind(window);

  function showError(err) {
    let box = document.getElementById('roost-preview-error');
    if (!box) {
      box = document.createElement('pre');
      box.id = 'roost-preview-error';
      box.style.cssText = 'margin:0;padding:16px;background:#3a1f24;color:#ffd9dd;font:12px/1.6 monospace;white-space:pre-wrap;';
      document.body.appendChild(box);
    }
    box.textContent += (err && (err.stack || err.message)) + '\n';
  }
  window.addEventListener('error', (e) => showError(e.error || e.message));
  window.addEventListener('unhandledrejection', (e) => showError(e.reason));

  /* 1. DSH 主题令牌（深色仪表盘，对应 client.ts 里的 --dsw-alias-*） */
  const style = document.createElement('style');
  style.id = 'roost-preview-tokens';
  style.textContent = `
    :root {
      color-scheme: dark;
      --dsw-alias-bg-base: #14171c;
      --dsw-alias-bg-l1: #1a1e25;
      --dsw-alias-bg-layer-1: #1c2028;
      --dsw-alias-bg-layer-2: #232833;
      --dsw-alias-border-l1: #2e3440;
      --dsw-alias-border-l2: #3a4150;
      --dsw-alias-border-secondary: #323946;
      --dsw-alias-brand-primary: #6fa8dc;
      --dsw-alias-button-primary-fill: #3b7fc4;
      --dsw-alias-fill-l1: #242a35;
      --dsw-alias-fill-l2: #2b3240;
      --dsw-alias-fill-secondary: #313949;
      --dsw-alias-interactive-bg-hover: #2d3543;
      --dsw-alias-label-primary: #e8ecf3;
      --dsw-alias-label-primary-foreground: #14171c;
      --dsw-alias-label-secondary: #aab4c4;
      --dsw-alias-label-tertiary: #7c8799;
      --dsw-alias-markdown-code-block: #1b2029;
      --dsw-alias-state-danger: #e26d6d;
      --dsw-alias-state-error-primary: #e26d6d;
      --dsw-alias-state-success: #5cb88a;
      --dsw-alias-state-success-primary: #5cb88a;
      --dsw-alias-state-warn-primary: #dfa75a;
      --dsw-alias-toast-bg: #2b3240;
      --dsw-alias-toast-label: #e8ecf3;
      --surface: #1c2028;
      --border: #2e3440;
      --text: #e8ecf3;
      --muted: #aab4c4;
      --accent: #6fa8dc;
    }
    html, body { margin: 0; padding: 0; background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-primary); }
    .roost-scroll-body { min-height: 100vh; }
    #roost-root { min-height: 100vh; }
  `;
  document.head.appendChild(style);

  /* 2. fetch 垫片：把 /roost/api/* 映射到演示数据 */
  function makeResponse(body) {
    if (typeof body === 'string') {
      return new Response(body, { status: 200, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
    }
    return new Response(JSON.stringify(body), {
      status: 200,
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
    });
  }

  const Link = window.RoostPreviewLink;
  const online = () => (Link ? Link.isOnline() : true);

  function lookup(path) {
    const base = Object.prototype.hasOwnProperty.call(DATA, path) ? DATA[path] : undefined;
    const onlineNow = online();
    // 接入状态与框架预览共享：一边关闭/启动 Roost，另一边状态同步
    if (path === '/setup' && base) {
      return { ...base, running: onlineNow, webui: onlineNow ? '../framework/?from=host' : '' };
    }
    if (path === '/status' && base) {
      return {
        ...base,
        connected: onlineNow,
        listening: onlineNow,
        status: onlineNow ? base.status : 'stopped',
        roost: { ...(base.roost || {}), state: onlineNow ? 'online' : 'offline' },
      };
    }
    if (base !== undefined) return base;
    const parts = path.split('/');
    while (parts.length > 2) {
      parts.pop();
      const parent = parts.join('/');
      if (Object.prototype.hasOwnProperty.call(DATA, parent)) {
        const val = DATA[parent];
        if (parent === '/setup') return { ...val, running: onlineNow, webui: onlineNow ? '../framework/?from=host' : '' };
        if (parent === '/status') {
          return {
            ...val,
            connected: onlineNow,
            listening: onlineNow,
            status: onlineNow ? val.status : 'stopped',
            roost: { ...(val.roost || {}), state: onlineNow ? 'online' : 'offline' },
          };
        }
        return val;
      }
    }
    return undefined;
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
    const marker = '/roost/api/';
    const idx = path.indexOf(marker);
    if (idx < 0) return nativeFetch(input, init);
    const key = '/' + path.slice(idx + marker.length).replace(/\/+$/, '');
    const method = ((init && init.method) || (input && input.method) || 'GET').toUpperCase();
    if (key === '/setup/webui' && method !== 'POST') {
      return Promise.resolve(makeResponse({ ok: true, url: '../framework/?from=host' }));
    }
    if (key === '/setup/stop' && method === 'POST') {
      if (Link) Link.setOnline(false);
      return Promise.resolve(makeResponse({ ok: true, message: 'Roost 已关闭' }));
    }
    if (key === '/setup/start' && method === 'POST') {
      if (Link) Link.setOnline(true);
      return Promise.resolve(makeResponse({ ok: true, message: 'Roost 已启动' }));
    }
    const body = lookup(key);
    if (body !== undefined) return Promise.resolve(makeResponse(body));
    if (method === 'GET' || method === 'HEAD') {
      return Promise.resolve(makeResponse({
        ok: true, items: [], list: [], rows: [], chats: [], people: [], personas: [],
        tasks: [], extensions: [], facts: [], nodes: [], edges: [], total: 0,
      }));
    }
    return Promise.resolve(makeResponse({ ok: true, message: '演示模式：操作仅在本地展示，不会写入真实数据' }));
  };

  /* 3. __ModuleLoader__ + React 注入 */
  window.__ModuleLoader__ = {
    load(mod) {
      if (!mod || typeof mod.factory !== 'function') return;
      const requireShim = (name) => {
        if (name === 'react') return window.React;
        if (name === 'react-dom' || name === 'react-dom/client') return window.ReactDOM;
        return {};
      };
      window.__ROOST_PREVIEW_MODULE__ = mod.factory(requireShim);
    },
  };

  window.__ROOST_PREVIEW_MODE__ = 'host';
  window.__ROOST_PREVIEW_READY__ = false;

  function mount() {
    const mod = window.__ROOST_PREVIEW_MODULE__;
    const rootEl = document.getElementById('roost-root');
    if (!mod || !rootEl || !window.React || !window.ReactDOM) {
      console.error('[roost-preview] 运行时未就绪', { mod: !!mod, root: !!rootEl, react: !!window.React, reactDOM: !!window.ReactDOM });
      return;
    }
    rootEl.classList.add('roost-scroll-body');
    try {
      const Comp = mod.RoostPage || mod.ConfigTab;
      window.ReactDOM.createRoot(rootEl).render(window.React.createElement(Comp));
      window.__ROOST_PREVIEW_READY__ = true;
    } catch (err) {
      console.error('[roost-preview] 挂载失败', err);
      rootEl.textContent = '预览挂载失败：' + (err && err.message ? err.message : String(err));
    }
  }

  function mountLinkBar() {
    if (!Link) return;
    Link.mountBar({
      href: '../framework/?from=host',
      label: '切到框架面板',
      from: new URLSearchParams(location.search).get('from') === 'framework',
    });
  }

  mountLinkBar();
  // 另一边上下线时同步刷新宿主主界面（本标签点击启停由 client.js 自己 reload）
  if (Link) {
    Link.onChange(function (_online, origin) {
      if (origin === 'storage') location.reload();
    });
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => setTimeout(mount, 0));
  } else {
    setTimeout(mount, 0);
  }
})();
