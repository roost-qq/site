/* 官网两套面板预览的联动垫片
 * 宿主 ↔ 框架共用同一份演示机器人与在线状态（localStorage），
 * 支持跨标签 storage 事件同步；不修改任何真实前端代码。
 */
(function () {
  'use strict';
  var KEY = 'roost-preview-online';
  var listeners = new Set();

  function isOnline() {
    try {
      var v = localStorage.getItem(KEY);
      return v === null ? true : v === '1';
    } catch {
      return true;
    }
  }

  function emit(origin) {
    var online = isOnline();
    listeners.forEach(function (fn) { try { fn(online, origin); } catch {} });
  }

  function setOnline(v) {
    try {
      localStorage.setItem(KEY, v ? '1' : '0');
    } catch {}
    emit('self');
  }

  function onChange(fn) {
    listeners.add(fn);
    return function () { listeners.delete(fn); };
  }

  window.addEventListener('storage', function (e) {
    if (e.key === KEY) emit('storage');
  });

  var STYLE = [
    '#roost-link-bar{position:fixed;right:14px;bottom:14px;z-index:2147483000;display:flex;align-items:center;gap:8px;',
    'padding:7px 11px;border-radius:999px;background:rgba(28,32,40,.94);border:1px solid #3a4150;',
    'box-shadow:0 6px 20px rgba(0,0,0,.35);color:#e8ecf3;font:12px/1.2 system-ui,-apple-system,sans-serif;',
    'backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px)}',
    '#roost-link-bar .dot{width:7px;height:7px;border-radius:50%;background:#5cb88a;box-shadow:0 0 0 3px rgba(92,184,138,.16);flex:none}',
    '#roost-link-bar.offline .dot{background:#e26d6d;box-shadow:0 0 0 3px rgba(226,109,109,.16)}',
    '#roost-link-bar .txt{opacity:.86;white-space:nowrap}',
    '#roost-link-bar a{color:#8ec5ff;text-decoration:none;font-weight:600;white-space:nowrap}',
    '#roost-link-bar a:hover{text-decoration:underline}',
  ].join('');

  function mountBar(opts) {
    if (document.getElementById('roost-link-bar')) return;
    var style = document.createElement('style');
    style.textContent = STYLE;
    document.head.appendChild(style);
    var bar = document.createElement('div');
    bar.id = 'roost-link-bar';
    bar.title = '官网演示：宿主面板与框架面板共用同一只机器人「栖·小雀」(宿主 v1.5.0 / 框架 v1.2.8)';
    var dot = document.createElement('span');
    dot.className = 'dot';
    var txt = document.createElement('span');
    txt.className = 'txt';
    var a = document.createElement('a');
    a.href = opts.href;
    a.textContent = opts.label + ' ↗';
    bar.append(dot, txt, a);
    function sync() {
      bar.classList.toggle('offline', !isOnline());
      txt.textContent = (opts.from ? '已连入 · ' : '联动 · ') + (isOnline() ? '在线' : '已关闭');
    }
    onChange(sync);
    sync();
    document.body.appendChild(bar);
  }

  window.RoostPreviewLink = {
    isOnline: isOnline,
    setOnline: setOnline,
    onChange: onChange,
    mountBar: mountBar,
  };
})();
