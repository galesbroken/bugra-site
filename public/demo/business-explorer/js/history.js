/* Geçmiş & CRM listesi: filtreler. Veri kaynaklı her alan kaçışlı basılır. */
(function () {
  'use strict';

  const crmLabels = {
    new: 'Yeni', interested: 'İlgilenilecek', contacted: 'İletişime Geçildi',
    proposal_offered: 'Teklif Verildi', negative: 'Olumsuz / İlgilenmiyor', archived: 'Arşiv'
  };
  const esc = window.escapeHtml;
  const lower = (s) => String(s || '').toLocaleLowerCase('tr-TR').trim();

  let allBusinesses = [];
  let filtered = [];

  const val = (id) => { const el = document.getElementById(id); return el ? el.value : ''; };

  function applyFilters() {
    const keyword = lower(val('filterKeyword'));
    const status = val('filterStatus');
    const favorite = val('filterFavorite');
    const website = val('filterWebsite');
    const aiStatus = val('filterAi');
    const location = lower(val('filterLocation'));
    const hidden = val('filterHidden');
    const webYokTelVar = document.getElementById('filterWebYokTelVar').checked;
    const kategori = lower(val('filterKategori'));
    const ilce = lower(val('filterIlce'));

    return allBusinesses.filter(function (b) {
      if (keyword && ![b.name, b.phone, b.address].some((x) => lower(x).includes(keyword))) return false;
      if (status === 'all') { if (b.status === 'archived') return false; }
      else if (status !== 'all_with_archived' && b.status !== status) return false;
      if (favorite === 'favorite' && !b.favorite) return false;
      if (website === 'no_website' && !b.webYok) return false;
      if (aiStatus === 'has_ai' && !b.aiAnalysis) return false;
      if (aiStatus === 'no_ai' && b.aiAnalysis) return false;
      if (location && ![b.city, b.district, b.address, b.ilceTahmini].some((x) => lower(x).includes(location))) return false;
      if (hidden === 'unhidden' && b.hidden) return false;
      if (hidden === 'hidden' && !b.hidden) return false;
      // Hızlı filtreler (sunucudaki filterBusinesses ile aynı kurallar)
      if (webYokTelVar && !(b.webYok && b.telefonVar)) return false;
      if (kategori && !(b.categories || []).some((c) => lower(c) === kategori)) return false;
      if (ilce && lower(b.ilceTahmini) !== ilce) return false;
      return true;
    });
  }

  function row(b) {
    const tr = document.createElement('tr');
    const url = window.safeUrl(b.website);
    const websiteHtml = url
      ? '<a href="' + esc(url) + '" target="_blank" rel="noopener noreferrer" class="link-accent" title="' + esc(url) + '">Websitesi var</a>'
      : '<span class="text-danger">Websitesi yok</span>';
    const rating = Number(b.rating) || 0;
    const ratingHtml = rating
      ? '<span class="rating-badge">★ ' + rating.toFixed(1) + '</span> <span class="text-muted-sm">(' + (Number(b.reviewCount) || 0) + ')</span>'
      : '<span class="text-muted">-</span>';
    const fav = b.favorite ? '<i data-lucide="star" class="icon-fav"></i>' : '';
    const statusKey = /^[a-z_]+$/.test(b.status || '') ? b.status : 'new';
    tr.innerHTML =
      '<td class="cell-name">' + fav + esc(b.name) + '</td>' +
      '<td><span class="text-secondary-sm">' + esc((b.categories || []).slice(0, 2).join(', ') || 'Belirtilmemiş') + '</span></td>' +
      '<td>' + ratingHtml + '</td>' +
      '<td class="cell-mono">' + esc(b.phone || '-') + '</td>' +
      '<td>' + websiteHtml + '</td>' +
      '<td>' + esc(b.ilceTahmini || '-') + '</td>' +
      '<td><span class="status-badge status-' + statusKey + '">' + esc(crmLabels[b.status] || b.status || '') + '</span></td>' +
      '<td class="cell-actions"><a href="' + window.DEMO_ROOT + 'isletme/' + encodeURIComponent(b.placeId) + '.html" class="btn btn-secondary btn-xs"><i data-lucide="edit-3"></i> Detay & Notlar</a></td>';
    return tr;
  }

  function render() {
    const tbody = document.getElementById('businessesTableBody');
    const empty = document.getElementById('noBusinessesMessage');
    if (!tbody) return;
    filtered = applyFilters();
    tbody.innerHTML = '';
    document.getElementById('filterCount').textContent = filtered.length + ' işletme';
    if (!filtered.length) { empty.style.display = 'block'; return; }
    empty.style.display = 'none';
    const frag = document.createDocumentFragment();
    filtered.forEach((b) => frag.appendChild(row(b)));
    tbody.appendChild(frag);
    window.refreshIcons();
  }

  function switchTab(name) {
    document.getElementById('tabBtnBusinesses').classList.toggle('active', name === 'businesses');
    document.getElementById('paneBusinesses').classList.toggle('active', name === 'businesses');
    document.getElementById('tabBtnSearches').classList.toggle('active', name !== 'businesses');
    document.getElementById('paneSearches').classList.toggle('active', name !== 'businesses');
  }

  document.addEventListener('DOMContentLoaded', function () {
    allBusinesses = window.readJsonBlock('historyBusinessesData', []) || [];

    ['filterKeyword', 'filterLocation'].forEach((id) => document.getElementById(id).addEventListener('input', render));
    ['filterStatus', 'filterFavorite', 'filterWebsite', 'filterAi', 'filterHidden', 'filterWebYokTelVar', 'filterKategori', 'filterIlce']
      .forEach((id) => document.getElementById(id).addEventListener('change', render));

    document.querySelectorAll('.tab-btn[data-tab]').forEach((b) => b.addEventListener('click', () => switchTab(b.dataset.tab)));

    render();
  });
})();
