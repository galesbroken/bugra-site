/* Ortak yardımcılar: tüm sayfalarda yüklenir (inline script yok; CSP script-src 'self'). */
(function () {
  'use strict';

  /** HTML kaçışı: veri kaynaklı her metin innerHTML'e bununla girer. */
  window.escapeHtml = function (value) {
    return String(value === null || value === undefined ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  };

  /** Yalnız http(s) bağlantısı; aksi hâlde boş. */
  window.safeUrl = function (u) {
    try {
      let s = String(u || '').trim();
      if (!s) return '';
      if (!/^[a-z][a-z0-9+.-]*:/i.test(s)) s = 'https://' + s.replace(/^\/+/, '');
      const url = new URL(s);
      return url.protocol === 'http:' || url.protocol === 'https:' ? url.href : '';
    } catch (e) {
      return '';
    }
  };

  window.refreshIcons = function () {
    if (window.lucide && typeof window.lucide.createIcons === 'function') window.lucide.createIcons();
  };

  /** JSON API çağrısı; hata mesajını Error olarak fırlatır. */
  window.apiFetch = async function (url, options) {
    const opts = Object.assign({ headers: {} }, options || {});
    if (opts.body && typeof opts.body !== 'string') {
      opts.body = JSON.stringify(opts.body);
      opts.headers['Content-Type'] = 'application/json';
    }
    const res = await fetch(url, opts);
    let data = {};
    try { data = await res.json(); } catch (e) { data = {}; }
    if (!res.ok || data.error) throw new Error(data.error || ('İstek başarısız (HTTP ' + res.status + ').'));
    return data;
  };

  window.showToast = function (message, type) {
    const container = document.getElementById('toastContainer');
    if (!container) return;
    const toast = document.createElement('div');
    toast.className = 'toast' + (type === 'error' ? ' toast-error' : type === 'info' ? ' toast-info' : '');
    const icon = document.createElement('i');
    icon.setAttribute('data-lucide', type === 'error' ? 'alert-octagon' : type === 'info' ? 'info' : 'check-circle');
    icon.className = 'toast-icon';
    const span = document.createElement('span');
    span.className = 'toast-text';
    span.textContent = String(message || '');
    toast.appendChild(icon);
    toast.appendChild(span);
    container.appendChild(toast);
    window.refreshIcons();
    setTimeout(function () { toast.classList.add('show'); }, 10);
    setTimeout(function () {
      toast.classList.remove('show');
      setTimeout(function () { toast.remove(); }, 300);
    }, type === 'error' ? 6000 : 3500);
  };

  /** <script type="application/json" id=...> içeriğini okur. */
  window.readJsonBlock = function (id, fallback) {
    const el = document.getElementById(id);
    if (!el) return fallback;
    try { return JSON.parse(el.textContent); } catch (e) { return fallback; }
  };

  document.addEventListener('DOMContentLoaded', function () {
    window.refreshIcons();
    const sidebar = document.getElementById('sidebar');
    const toggleBtn = document.getElementById('sidebarToggleBtn');
    if (toggleBtn && sidebar) {
      toggleBtn.addEventListener('click', function () {
        sidebar.classList.toggle('collapsed');
        const icon = toggleBtn.querySelector('[data-lucide], svg');
        const yeni = document.createElement('i');
        yeni.setAttribute('data-lucide', sidebar.classList.contains('collapsed') ? 'chevron-right' : 'chevron-left');
        if (icon) icon.replaceWith(yeni); else toggleBtn.appendChild(yeni);
        window.refreshIcons();
        if (window.map && typeof window.map.invalidateSize === 'function') {
          setTimeout(function () { window.map.invalidateSize(); }, 200);
        }
      });
    }
  });
})();
