/* İşletme detay sayfası (inline handler yok; olaylar burada bağlanır). */
(function () {
  'use strict';

  const TILE_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
  let root;
  let placeId;

  const api = (suffix) => '/api/businesses/' + encodeURIComponent(placeId) + suffix;

  function initMiniMap() {
    const lat = parseFloat(root.dataset.lat);
    const lng = parseFloat(root.dataset.lng);
    const mapDiv = document.getElementById('miniMap');
    if (!mapDiv || !lat || !lng || !window.L) return;
    const miniMap = L.map('miniMap', {
      zoomControl: false, attributionControl: false, scrollWheelZoom: false,
      doubleClickZoom: false, boxZoom: false, dragging: false
    }).setView([lat, lng], 15);
    L.tileLayer(TILE_URL, { maxZoom: 19 }).addTo(miniMap);
    const icon = L.divIcon({ html: '<div class="pin pin-accent pin-14"></div>', className: 'mini-marker', iconSize: [14, 14], iconAnchor: [7, 7] });
    L.marker([lat, lng], { icon: icon }).addTo(miniMap);
  }

  function setIcon(btn, name, color) {
    const old = btn.querySelector('[data-lucide], svg');
    const i = document.createElement('i');
    i.setAttribute('data-lucide', name);
    if (color) i.style.color = color;
    if (old) old.replaceWith(i); else btn.appendChild(i);
    window.refreshIcons();
  }

  async function toggleFavorite(btn) {
    const favorite = btn.dataset.value === 'true';
    try {
      await window.apiFetch(api('/favorite'), { method: 'POST', body: { favorite: favorite } });
      btn.dataset.value = favorite ? 'false' : 'true';
      setIcon(btn, 'star', favorite ? '#fbbf24' : '');
      const svg = btn.querySelector('svg');
      if (svg) svg.style.fill = favorite ? '#fbbf24' : 'none';
      window.showToast(favorite ? 'Favorilere eklendi.' : 'Favorilerden çıkarıldı.', favorite ? 'success' : 'info');
    } catch (e) {
      window.showToast('Favori güncellenemedi.', 'error');
    }
  }

  async function toggleHide(btn) {
    const hidden = btn.dataset.value === 'true';
    try {
      await window.apiFetch(api('/hide'), { method: 'POST', body: { hidden: hidden } });
      btn.dataset.value = hidden ? 'false' : 'true';
      btn.title = hidden ? 'İşletmeyi Göster' : 'İşletmeyi Gizle';
      setIcon(btn, hidden ? 'eye' : 'eye-off', hidden ? '#ef4444' : '');
      window.showToast(hidden ? 'İşletme gizlendi, keşif haritasında gösterilmeyecek.' : 'İşletme tekrar görünür yapıldı.', hidden ? 'info' : 'success');
    } catch (e) {
      window.showToast('Gizlilik durumu güncellenemedi.', 'error');
    }
  }

  function noteElement(note) {
    const item = document.createElement('div');
    item.className = 'note-item';
    item.dataset.noteId = note.id;
    const body = document.createElement('div');
    const text = document.createElement('div');
    text.className = 'note-text';
    text.textContent = note.text;
    const meta = document.createElement('div');
    meta.className = 'note-meta';
    meta.textContent = note.createdAt ? new Date(note.createdAt).toLocaleString('tr-TR') : '';
    body.appendChild(text);
    body.appendChild(meta);
    const del = document.createElement('button');
    del.type = 'button';
    del.className = 'delete-note-btn';
    del.dataset.noteId = note.id;
    del.title = 'Notu Sil';
    const icon = document.createElement('i');
    icon.setAttribute('data-lucide', 'trash-2');
    del.appendChild(icon);
    item.appendChild(body);
    item.appendChild(del);
    return item;
  }

  function emptyNotes() {
    const d = document.createElement('div');
    d.id = 'noNotesMessage';
    d.className = 'empty-notes';
    d.textContent = 'Bu işletmeye eklenmiş bir not bulunmamaktadır.';
    return d;
  }

  async function addNote() {
    const input = document.getElementById('newNoteInput');
    const text = input.value.trim();
    if (!text) { window.showToast('Not içeriği boş olamaz.', 'error'); return; }
    try {
      const data = await window.apiFetch(api('/notes'), { method: 'POST', body: { text: text } });
      input.value = '';
      const container = document.getElementById('notesListContainer');
      const empty = document.getElementById('noNotesMessage');
      if (empty) empty.remove();
      const note = data.business.notes[data.business.notes.length - 1];
      container.insertBefore(noteElement(note), container.firstChild);
      window.refreshIcons();
      window.showToast('Not başarıyla eklendi.', 'success');
    } catch (e) {
      window.showToast(e.message || 'Not eklenemedi.', 'error');
    }
  }

  async function deleteNote(noteId) {
    if (!window.confirm('Bu notu silmek istediğinize emin misiniz?')) return;
    try {
      await window.apiFetch(api('/notes/' + encodeURIComponent(noteId)), { method: 'DELETE' });
      const container = document.getElementById('notesListContainer');
      container.querySelectorAll('.note-item').forEach(function (el) { if (el.dataset.noteId === noteId) el.remove(); });
      if (!container.querySelector('.note-item')) { container.innerHTML = ''; container.appendChild(emptyNotes()); }
      window.showToast('Not silindi.', 'info');
    } catch (e) {
      window.showToast(e.message || 'Not silinemedi.', 'error');
    }
  }

  function switchAiTab(name) {
    document.querySelectorAll('.gemini-tab').forEach(function (t) { t.classList.toggle('active', t.dataset.tab === name); });
    document.querySelectorAll('.gemini-pane').forEach(function (p) { p.classList.toggle('active', p.id === 'pane-' + name); });
  }

  function copyText(id) {
    const el = document.getElementById(id);
    if (!el) return;
    navigator.clipboard.writeText(el.innerText || el.textContent).then(function () {
      window.showToast('Panoya kopyalandı.', 'success');
    }).catch(function () {
      window.showToast('Kopyalama başarısız.', 'error');
    });
  }

  async function runAi(isRefresh) {
    const area = document.getElementById('aiContentArea');
    const wrap = document.getElementById('aiConsoleActionBtnWrapper');
    area.innerHTML = '<div class="ai-loading"><div class="loading-spinner"></div>' +
      '<h4>Gemini işletmeyi analiz ediyor...</h4>' +
      '<p>Fiyatlar ve şablonlar satış kaynak dosyalarından alınarak metinler hazırlanıyor.</p></div>';
    if (wrap) wrap.innerHTML = '';
    try {
      await window.apiFetch(api(isRefresh ? '/ai-analysis/refresh' : '/ai-analysis'), { method: 'POST' });
      window.location.reload();
    } catch (e) {
      window.showToast(e.message || 'AI analizi başarısız oldu.', 'error');
      setTimeout(function () { window.location.reload(); }, 2500);
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    root = document.getElementById('detailsRoot');
    if (!root) return;
    placeId = root.dataset.placeId;
    initMiniMap();

    const fav = document.getElementById('favoriteToggleBtn');
    if (fav) {
      fav.addEventListener('click', function () { toggleFavorite(fav); });
      if (fav.dataset.value === 'false') { const svg = fav.querySelector('svg'); if (svg) { svg.style.fill = '#fbbf24'; svg.style.color = '#fbbf24'; } }
    }
    const hide = document.getElementById('hideToggleBtn');
    if (hide) hide.addEventListener('click', function () { toggleHide(hide); });

    const status = document.getElementById('crmStatusSelect');
    if (status) status.addEventListener('change', async function () {
      try {
        await window.apiFetch(api('/status'), { method: 'PATCH', body: { status: status.value } });
        window.showToast('CRM durumu başarıyla güncellendi.', 'success');
      } catch (e) {
        window.showToast(e.message || 'CRM durumu güncellenemedi.', 'error');
      }
    });

    const addBtn = document.getElementById('addNoteBtn');
    if (addBtn) addBtn.addEventListener('click', addNote);
    const input = document.getElementById('newNoteInput');
    if (input) input.addEventListener('keydown', function (e) { if (e.key === 'Enter') addNote(); });

    document.addEventListener('click', function (e) {
      const del = e.target.closest('.delete-note-btn');
      if (del) return deleteNote(del.dataset.noteId);
      const tab = e.target.closest('.gemini-tab');
      if (tab) return switchAiTab(tab.dataset.tab);
      const copy = e.target.closest('.copy-btn');
      if (copy) return copyText(copy.dataset.copy);
      const ai = e.target.closest('.ai-run-btn');
      if (ai) return runAi(ai.dataset.refresh === 'true');
    });
  });
})();
