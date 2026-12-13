/* BugraLogs Business Explorer · bugra.site statik demo katmanı.
 * Sunucu yok: /api/* çağrıları bu dosyada taklit edilir, CRM değişiklikleri localStorage'da tutulur.
 * Gerçek Apify/Gemini çağrısı yapılmaz; tüm işletmeler örnek (uydurma) veridir. */
(function () {
  'use strict';

  // Demo kök yolu (…/demo/business-explorer/): bu betiğin adresinden çıkarılır.
  const me = document.currentScript && document.currentScript.src;
  window.DEMO_ROOT = me ? me.replace(/js\/demo\.js(\?.*)?$/, '') : './';

  const KEY = 'bbe_demo_v1';
  function load() {
    try { return Object.assign({ ov: {}, found: [] }, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { return { ov: {}, found: [] }; }
  }
  function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { /* gizli mod */ } }

  const ILK = window.DEMO_ILK || [];
  const HAVUZ = window.DEMO_HAVUZ || [];

  function merge(b, s) {
    const o = s.ov[b.placeId];
    return o ? Object.assign({}, b, o) : Object.assign({}, b);
  }
  /** Bu tarayıcıda bilinen tüm işletmeler (ilk kayıtlar + demo taramasında bulunanlar), CRM durumlarıyla. */
  function known() {
    const s = load();
    const list = ILK.concat(HAVUZ.filter((b) => s.found.indexOf(b.placeId) >= 0));
    return list.map((b) => merge(b, s));
  }
  function byId(id) {
    return known().find((b) => b.placeId === id) || HAVUZ.concat(ILK).find((b) => b.placeId === id);
  }
  function patch(id, fn) {
    const s = load();
    const base = HAVUZ.concat(ILK).find((b) => b.placeId === id);
    if (!base) return null;
    const cur = Object.assign({ notes: (base.notes || []).slice() }, s.ov[id] || {});
    fn(cur);
    s.ov[id] = cur;
    save(s);
    return merge(base, s);
  }

  // ---------- gömülü veri bloklarını yerel durumla birleştir ----------
  const origRead = window.readJsonBlock;
  window.readJsonBlock = function (id, fallback) {
    const data = origRead ? origRead(id, fallback) : fallback;
    if (id !== 'initialBusinessesData' && id !== 'historyBusinessesData') return data;
    const list = known();
    return id === 'initialBusinessesData' ? list.filter((b) => !b.hidden) : list;
  };

  // ---------- /api taklidi ----------
  function json(obj, status) {
    return new Response(JSON.stringify(obj), { status: status || 200, headers: { 'Content-Type': 'application/json' } });
  }
  function trLower(s) { return String(s || '').toLocaleLowerCase('tr-TR').trim(); }
  function mesafe(a, b, c, d) {
    const R = 6371000, r = Math.PI / 180;
    const x = Math.sin((c - a) * r / 2) ** 2 + Math.cos(a * r) * Math.cos(c * r) * Math.sin((d - b) * r / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(x));
  }
  const runs = {};

  function discover(body) {
    const lat = Number(body.lat), lng = Number(body.lng), radius = Math.min(Number(body.radius) || 1000, 20000);
    const kat = trLower(body.category);
    const s = load();
    const hepsi = ILK.concat(HAVUZ);
    const bulunan = hepsi.filter((b) => {
      if (mesafe(lat, lng, b.latitude, b.longitude) > radius) return false;
      if (kat && !(b.categories || []).concat([b.name]).some((c) => trLower(c).indexOf(kat) >= 0)) return false;
      if (body.websiteFilter === 'no_website' && b.website) return false;
      return true;
    });
    let yeni = 0;
    bulunan.forEach((b) => {
      const zaten = ILK.some((x) => x.placeId === b.placeId) || s.found.indexOf(b.placeId) >= 0;
      if (!zaten) { s.found.push(b.placeId); yeni++; }
    });
    save(s);
    const processedList = bulunan.map((b) => merge(b, load()));
    const id = 'demo_run_' + Date.now();
    runs[id] = { polls: 0, outcome: { processedList, meta: { total: bulunan.length, newItems: yeni, existingItems: bulunan.length - yeni } } };
    if (!bulunan.length) {
      setTimeout(function () {
        window.showToast("Demo verisi yalnız Ankara'da Keçiören, Çankaya ve Yenimahalle çevresinde. Haritada bu bölgelere tıklayın ya da yarıçapı büyütün.", 'info');
      }, 6500);
    }
    return { success: true, runId: id, status: 'RUNNING' };
  }

  function route(method, url, body) {
    let m;
    if (method === 'POST' && url === '/api/discover') return json(discover(body || {}));
    if ((m = url.match(/^\/api\/discover\/status\/(.+)$/))) {
      const r = runs[decodeURIComponent(m[1])];
      if (!r) return json({ error: 'Demo taraması bulunamadı.' }, 404);
      r.polls++;
      return json(r.polls < 2 ? { success: true, status: 'RUNNING' } : { success: true, status: 'SUCCEEDED', outcome: r.outcome });
    }
    if (method === 'GET' && url.indexOf('/api/businesses') === 0 && !/\/api\/businesses\/./.test(url)) {
      return json({ success: true, businesses: known() });
    }
    if ((m = url.match(/^\/api\/businesses\/([^/]+)\/(status|favorite|hide|notes)(?:\/([^/]+))?$/))) {
      const id = decodeURIComponent(m[1]);
      let b;
      if (m[2] === 'status' && method === 'PATCH') {
        const ok = ['new', 'interested', 'contacted', 'proposal_offered', 'negative', 'archived'];
        if (ok.indexOf(body.status) < 0) return json({ error: 'Geçersiz durum.' }, 400);
        b = patch(id, (o) => { o.status = body.status; });
      } else if (m[2] === 'favorite') b = patch(id, (o) => { o.favorite = !!body.favorite; });
      else if (m[2] === 'hide') b = patch(id, (o) => { o.hidden = !!body.hidden; });
      else if (m[2] === 'notes' && method === 'POST') {
        const text = String(body.text || '').trim().slice(0, 2000);
        if (!text) return json({ error: 'Not içeriği boş olamaz.' }, 400);
        b = patch(id, (o) => { o.notes.push({ id: 'note_' + Date.now(), text: text, createdAt: new Date().toISOString() }); });
      } else if (m[2] === 'notes' && method === 'DELETE' && m[3]) {
        const nid = decodeURIComponent(m[3]);
        b = patch(id, (o) => { o.notes = o.notes.filter((n) => n.id !== nid); });
      }
      if (!b) return json({ error: 'İşletme bulunamadı.' }, 404);
      return json({ success: true, business: b });
    }
    if (/\/ai-analysis/.test(url)) {
      return json({ error: 'Demoda Gemini kapalı. Kendi kurulumunuzda GEMINI_API_KEY ile site fikri ve mesaj taslağı üretir.' }, 503);
    }
    if (url.indexOf('/api/data/') === 0) return json({ error: 'Demoda yedek/temizlik kapalı (veri yalnız bu tarayıcıda).' }, 503);
    return json({ error: 'Demoda bu işlem yok.' }, 404);
  }

  const realFetch = window.fetch.bind(window);
  window.fetch = function (input, init) {
    const raw = typeof input === 'string' ? input : (input && input.url) || '';
    let u;
    try { u = new URL(raw, window.location.href); } catch (e) { return realFetch(input, init); }
    const i = u.pathname.indexOf('/api/');
    const yerel = u.origin === window.location.origin && raw.charAt(0) === '/' && i >= 0;
    if (!yerel) return realFetch(input, init);
    const method = ((init && init.method) || 'GET').toUpperCase();
    let body = {};
    try { body = init && init.body ? JSON.parse(init.body) : {}; } catch (e) { body = {}; }
    return new Promise((res) => setTimeout(() => res(route(method, u.pathname.slice(i) + u.search.replace(/^\?.*/, ''), body)), 120));
  };

  // ---------- CSV / JSON indirme (sunucudaki exportService ile aynı sütunlar) ----------
  function cell(v) {
    if (v === null || v === undefined) return '""';
    if (Array.isArray(v)) v = v.join(', ');
    let s = String(v);
    if (/^[=@\t\r]/.test(s) || /^[+-](?![\d\s(])/.test(s)) s = "'" + s;
    return '"' + s.replace(/"/g, '""') + '"';
  }
  function indir(ad, icerik, tur) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([icerik], { type: tur }));
    a.download = ad;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }
  function csv(list) {
    const h = ['Place ID', 'İşletme Adı', 'Kategoriler', 'Telefon', 'Web Sitesi', 'Adres', 'Şehir', 'İlçe', 'Mahalle',
      'Google Maps URL', 'Puan', 'Yorum Sayısı', 'CRM Durumu', 'Favori', 'Gizli', 'İlk Keşif Tarihi', 'Son Keşif Tarihi', 'Keşfedilme Sayısı'];
    const rows = [h.join(',')];
    list.forEach((b) => rows.push([b.placeId, b.name, b.categories, b.phone, b.website, b.address, b.city, b.district,
      b.neighborhood, b.googleMapsUrl, b.rating, b.reviewCount, b.status, b.favorite ? 'Evet' : 'Hayır', b.hidden ? 'Evet' : 'Hayır',
      b.firstDiscoveredAt, b.lastDiscoveredAt, b.discoveryCount].map(cell).join(',')));
    return '﻿' + rows.join('\r\n');
  }
  window.demoExport = function (tur, list) {
    list = list || known();
    if (tur === 'json') indir('bugralogs_businesses_ornek.json', JSON.stringify(list, null, 2), 'application/json');
    else indir('bugralogs_businesses_ornek.csv', csv(list), 'text/csv;charset=utf-8');
    window.showToast(list.length + ' örnek işletme indirildi.', 'success');
  };

  // ---------- sayfa açılışı ----------
  document.addEventListener('click', function (e) {
    const a = e.target.closest && e.target.closest('[data-demo-export]');
    if (!a) return;
    e.preventDefault();
    window.demoExport(a.getAttribute('data-demo-export'));
  });

  document.addEventListener('DOMContentLoaded', function () {
    const btn = document.getElementById('demoHelpBtn');
    const help = document.getElementById('demoHelp');
    if (btn && help) {
      btn.addEventListener('click', function () {
        help.hidden = !help.hidden;
        btn.setAttribute('aria-expanded', String(!help.hidden));
        if (window.map && window.map.invalidateSize) setTimeout(function () { window.map.invalidateSize(); }, 50);
      });
      if (document.getElementById('initialBusinessesData') && window.innerWidth > 768 && !localStorage.getItem('bbe_demo_ipucu')) {
        help.hidden = false; btn.setAttribute('aria-expanded', 'true');
        try { localStorage.setItem('bbe_demo_ipucu', '1'); } catch (e) { /* */ }
      }
    }

    // Geçmiş ekranı: filtrelenen listeyi CSV indirme düğmesi
    const sayac = document.querySelector('.quick-filter-count');
    if (sayac && document.getElementById('businessesTableBody')) {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'btn btn-primary'; b.id = 'demoCsvBtn';
      b.innerHTML = '<i data-lucide="download"></i> Filtrelenenleri CSV indir';
      b.title = 'Tablodaki (filtrelenmiş) kayıtları CSV olarak indir';
      sayac.appendChild(b);
      b.addEventListener('click', function () {
        const ids = [].map.call(document.querySelectorAll('#businessesTableBody a[href*="isletme/"]'), function (a) {
          const m = a.getAttribute('href').match(/isletme\/([^/]+)\.html/);
          return m ? decodeURIComponent(m[1]) : '';
        });
        window.demoExport('csv', known().filter(function (x) { return ids.indexOf(x.placeId) >= 0; }));
      });
    }
    // Harita filtresi: CSV düğmesi
    const panel = document.getElementById('mapFilterPanel');
    if (panel) {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'btn btn-secondary btn-xs'; b.id = 'demoMapCsvBtn';
      b.innerHTML = '<i data-lucide="download"></i> CSV indir';
      panel.appendChild(b);
      b.addEventListener('click', function () { window.demoExport('csv'); });
    }

    // Detay sayfası: yerel CRM durumunu yansıt
    const root = document.getElementById('detailsRoot');
    if (root) {
      const id = root.dataset.placeId;
      const b = byId(id);
      if (!b) return;
      const s = load().ov[id];
      const sel = document.getElementById('crmStatusSelect');
      if (sel && b.status) sel.value = b.status;
      const fav = document.getElementById('favoriteToggleBtn');
      if (fav) fav.dataset.value = b.favorite ? 'false' : 'true';
      const hide = document.getElementById('hideToggleBtn');
      if (hide) { hide.dataset.value = b.hidden ? 'false' : 'true'; hide.title = b.hidden ? 'İşletmeyi Göster' : 'İşletmeyi Gizle'; }
      if (s && s.notes) {
        const box = document.getElementById('notesListContainer');
        if (box) {
          box.innerHTML = '';
          if (!s.notes.length) {
            const d = document.createElement('div');
            d.id = 'noNotesMessage'; d.className = 'empty-notes';
            d.textContent = 'Bu işletmeye eklenmiş bir not bulunmamaktadır.';
            box.appendChild(d);
          }
          s.notes.slice().reverse().forEach(function (n) {
            const item = document.createElement('div');
            item.className = 'note-item'; item.dataset.noteId = n.id;
            const body = document.createElement('div');
            const t = document.createElement('div'); t.className = 'note-text'; t.textContent = n.text;
            const meta = document.createElement('div'); meta.className = 'note-meta';
            meta.textContent = n.createdAt ? new Date(n.createdAt).toLocaleString('tr-TR') : '';
            body.appendChild(t); body.appendChild(meta);
            const del = document.createElement('button');
            del.type = 'button'; del.className = 'delete-note-btn'; del.dataset.noteId = n.id; del.title = 'Notu Sil';
            const ic = document.createElement('i'); ic.setAttribute('data-lucide', 'trash-2'); del.appendChild(ic);
            item.appendChild(body); item.appendChild(del);
            box.appendChild(item);
          });
        }
      }
    }
    window.refreshIcons();
  });
})();
