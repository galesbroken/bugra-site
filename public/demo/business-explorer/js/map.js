// Global map state variables
let map;
let clickMarker = null;
let radiusCircle = null;
let selectedLatLng = null;
let searchTargetMarker = null;
let activeMarkers = [];
let allBusinesses = [];
const esc = window.escapeHtml;
const lowerTr = (x) => String(x || '').toLocaleLowerCase('tr-TR').trim();

// Category color configurations from backend constants
const CATEGORY_COLORS = {
  'petshop': '#10b981',        // green
  'restoran': '#f97316',       // orange
  'kuaför': '#a855f7',         // purple
  'oto yıkama': '#06b6d4',      // cyan
  'güzellik salonu': '#ec4899', // pink
  'veteriner': '#3b82f6',       // blue
};

document.addEventListener('DOMContentLoaded', () => {
  initMap();
  loadExistingMarkers();
  initMapSearch();
  initDiscoveryHandlers();
  initMapFilters();
  applyUrlCenter();
});

/** Geçmişten "Haritada Gör" ile gelinirse merkeze git. */
function applyUrlCenter() {
  const q = new URLSearchParams(window.location.search);
  const lat = parseFloat(q.get('lat'));
  const lng = parseFloat(q.get('lng'));
  if (isFinite(lat) && isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180) map.setView([lat, lng], 14);
}

/** Hızlı filtreler: haritadaki işaretleri süzer. */
function currentFiltered() {
  const webYokTelVar = document.getElementById('mapFilterWebYokTelVar').checked;
  const kategori = lowerTr(document.getElementById('mapFilterKategori').value);
  const ilce = lowerTr(document.getElementById('mapFilterIlce').value);
  return allBusinesses.filter((b) => {
    if (webYokTelVar && !(b.webYok && b.telefonVar)) return false;
    if (kategori && !(b.categories || []).some((c) => lowerTr(c) === kategori)) return false;
    if (ilce && lowerTr(b.ilceTahmini) !== ilce) return false;
    return true;
  });
}

function renderFilteredMarkers() {
  activeMarkers.forEach((m) => map.removeLayer(m.marker));
  activeMarkers = [];
  const list = currentFiltered();
  list.forEach(addBusinessMarker);
  document.getElementById('mapFilterCount').textContent = list.length + ' / ' + allBusinesses.length + ' işletme';
  return list;
}

function initMapFilters() {
  ['mapFilterWebYokTelVar', 'mapFilterKategori', 'mapFilterIlce'].forEach((id) =>
    document.getElementById(id).addEventListener('change', renderFilteredMarkers));
  document.querySelectorAll('[data-close-modal]').forEach((b) => b.addEventListener('click', () => window.closeDiscoveryModal()));
  document.getElementById('discoveryRadiusSelect').addEventListener('change', (e) => window.toggleCustomRadiusField(e.target.value));
  renderFilteredMarkers();
}

/**
 * Initializes the Leaflet map with dark theme and custom presets.
 */
function initMap() {
  // Default coordinates: Pursaklar, Ankara
  const defaultCoords = [40.0381, 32.8983];
  
  map = L.map('map', {
    zoomControl: false // Position zoom control elsewhere for cleaner UI
  }).setView(defaultCoords, 13);
  window.map = map;

  // Re-add zoom control to bottom right
  L.control.zoom({ position: 'bottomright' }).addTo(map);

  // Premium Dark Matter Tiles from CartoDB
  // OpenStreetMap karoları (anahtarsız); koyu görünüm CSS filtresiyle (.leaflet-tile-pane)
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> katkıcıları',
    maxZoom: 19
  }).addTo(map);

  // Attach click listener for discovery triggering
  map.on('click', (e) => {
    // Prevent trigger when clicking on marker popups
    if (e.originalEvent.target.closest('.leaflet-popup')) return;
    
    handleMapClick(e.latlng);
  });
}

/**
 * Handles map click, positions target pins and opens configuration.
 */
function handleMapClick(latlng) {
  selectedLatLng = latlng;
  
  // Position clicked target pin
  if (clickMarker) {
    clickMarker.setLatLng(latlng);
  } else {
    const targetIcon = L.divIcon({
      html: '<div class="pin pin-accent pin-18 pin-pulse"></div>',
      className: 'target-pin',
      iconSize: [18, 18],
      iconAnchor: [9, 9]
    });
    clickMarker = L.marker(latlng, { icon: targetIcon }).addTo(map);
  }

  // Draw semi-transparent search radius circle
  updateRadiusCircle();

  // Open modal
  openDiscoveryModal(latlng.lat, latlng.lng);
}

/**
 * Updates the circle overlay representing the search radius.
 */
function updateRadiusCircle() {
  if (!selectedLatLng) return;

  const radius = getSelectedRadius();

  if (radiusCircle) {
    radiusCircle.setLatLng(selectedLatLng);
    radiusCircle.setRadius(radius);
  } else {
    radiusCircle = L.circle(selectedLatLng, {
      radius: radius,
      color: '#00ff66',
      weight: 1,
      fillColor: '#00ff66',
      fillOpacity: 0.08,
      dashArray: '4, 4'
    }).addTo(map);
  }
}

/**
 * Reads radius value from controls.
 */
function getSelectedRadius() {
  const select = document.getElementById('discoveryRadiusSelect');
  if (select.value === 'custom') {
    const customInput = document.getElementById('discoveryRadiusCustomInput');
    return parseInt(customInput.value, 10) || 1000;
  }
  return parseInt(select.value, 10);
}

/**
 * Shows/hides custom radius field.
 */
window.toggleCustomRadiusField = function(value) {
  const group = document.getElementById('customRadiusInputGroup');
  group.style.display = value === 'custom' ? 'block' : 'none';
  updateRadiusCircle();
};

// Update circle on input change
document.getElementById('discoveryRadiusCustomInput').addEventListener('input', updateRadiusCircle);
document.getElementById('discoveryRadiusSelect').addEventListener('change', updateRadiusCircle);

/**
 * Modal handlers
 */
function openDiscoveryModal(lat, lng) {
  document.getElementById('modalCoordsText').textContent = `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
  document.getElementById('discoveryModal').classList.add('open');
}

window.closeDiscoveryModal = function() {
  document.getElementById('discoveryModal').classList.remove('open');
  // Remove temporary click markers if cancelled
  if (clickMarker) {
    map.removeLayer(clickMarker);
    clickMarker = null;
  }
  if (radiusCircle) {
    map.removeLayer(radiusCircle);
    radiusCircle = null;
  }
};

/**
 * Renders markers for pre-existing database listings.
 */
function loadExistingMarkers() {
  const dataElement = document.getElementById('initialBusinessesData');
  if (!dataElement) return;

  allBusinesses = window.readJsonBlock('initialBusinessesData', []) || [];
}

/**
 * Creates and plots standard custom markers for businesses.
 */
function addBusinessMarker(b) {
  const lat = Number(b.latitude);
  const lng = Number(b.longitude);
  if (!lat || !lng) return;

  // Determine marker color based on first category match
  let markerColor = '#9ca3af'; // gray fallback
  if (b.categories && b.categories.length > 0) {
    for (const cat of b.categories) {
      const lowerCat = cat.toLowerCase();
      const match = Object.keys(CATEGORY_COLORS).find(k => lowerCat.includes(k));
      if (match) {
        markerColor = CATEGORY_COLORS[match];
        break;
      }
    }
  }

  const customIcon = L.divIcon({
    html: '<div class="pin pin-14" style="background-color: ' + markerColor + ';"></div>',
    className: 'business-marker',
    iconSize: [14, 14],
    iconAnchor: [7, 7]
  });

  const marker = L.marker([lat, lng], { icon: customIcon }).addTo(map);

  // Popup: veri kaynaklı tüm alanlar kaçışlı
  const url = window.safeUrl(b.website);
  const websiteText = url
    ? '<a href="' + esc(url) + '" target="_blank" rel="noopener noreferrer" class="link-accent text-xs">Websitesi var</a>'
    : '<span class="text-danger text-xs">Websitesi yok</span>';
  const popupHtml =
    '<div class="map-popup">' +
      '<div class="map-popup-title">' + esc(b.name) + '</div>' +
      '<div class="map-popup-category">' + esc((b.categories || []).slice(0, 2).join(', ') || 'İşletme') + '</div>' +
      '<div class="map-popup-meta"><span class="rating-badge">★ ' + esc(Number(b.rating) || 0) + '</span> <span>(' + esc(Number(b.reviewCount) || 0) + ' yorum)</span></div>' +
      '<div class="map-popup-phone">' + esc(b.phone || 'Telefon yok') + (b.ilceTahmini ? ' · ' + esc(b.ilceTahmini) : '') + '</div>' +
      '<div>' + websiteText + '</div>' +
      '<div class="map-popup-actions"><a href="' + window.DEMO_ROOT + 'isletme/' + encodeURIComponent(b.placeId) + '.html" class="btn btn-primary btn-xs">Detayları Gör</a></div>' +
    '</div>';

  marker.bindPopup(popupHtml);
  activeMarkers.push({ placeId: b.placeId, marker });
}

/**
 * Autocomplete Search logic (OSM Nominatim API)
 */
function initMapSearch() {
  const searchInput = document.getElementById('mapSearchInput');
  const clearBtn = document.getElementById('mapSearchClearBtn');
  const resultsList = document.getElementById('mapSearchResultsList');
  let debounceTimeout = null;

  searchInput.addEventListener('input', () => {
    const query = searchInput.value.trim();
    
    if (query.length > 0) {
      clearBtn.style.display = 'block';
    } else {
      clearBtn.style.display = 'none';
      resultsList.innerHTML = '';
      return;
    }

    clearTimeout(debounceTimeout);
    debounceTimeout = setTimeout(() => {
      fetchNominatimResults(query);
    }, 400);
  });

  clearBtn.addEventListener('click', () => {
    searchInput.value = '';
    clearBtn.style.display = 'none';
    resultsList.innerHTML = '';
    if (searchTargetMarker) {
      map.removeLayer(searchTargetMarker);
      searchTargetMarker = null;
    }
  });

  async function fetchNominatimResults(query) {
    try {
      const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=5&addressdetails=1`);
      if (!response.ok) throw new Error('Nominatim search error');
      
      const data = await response.json();
      renderSearchResults(data);
    } catch (err) {
      console.error('Nominatim query error:', err);
    }
  }

  function renderSearchResults(results) {
    resultsList.innerHTML = '';
    if (!results || results.length === 0) {
      const li = document.createElement('li');
      li.textContent = 'Sonuç bulunamadı';
      resultsList.appendChild(li);
      return;
    }

    results.forEach(item => {
      const li = document.createElement('li');
      li.textContent = item.display_name;
      li.addEventListener('click', () => {
        const lat = parseFloat(item.lat);
        const lon = parseFloat(item.lon);
        
        // Pan map
        map.setView([lat, lon], 14);
        
        // Draw search location target marker
        if (searchTargetMarker) {
          searchTargetMarker.setLatLng([lat, lon]);
        } else {
          const searchIcon = L.divIcon({
            html: '<div class="pin pin-blue pin-20"></div>',
            className: 'search-target-pin',
            iconSize: [20, 20],
            iconAnchor: [10, 10]
          });
          searchTargetMarker = L.marker([lat, lon], { icon: searchIcon }).addTo(map);
        }

        // Close dropdown
        resultsList.innerHTML = '';
        searchInput.value = item.display_name;

        // Auto trigger map click action at search coordinates
        handleMapClick(L.latLng(lat, lon));
      });
      resultsList.appendChild(li);
    });
  }

  // Close suggestions when clicking outside
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.map-search-container')) {
      resultsList.innerHTML = '';
    }
  });
}

/**
 * Handlers for Crawling triggering and Polling status checks.
 */
function initDiscoveryHandlers() {
  const startBtn = document.getElementById('startDiscoveryBtn');
  
  if (startBtn) {
    startBtn.addEventListener('click', async () => {
      if (!selectedLatLng) return;

      const radius = getSelectedRadius();
      const category = document.getElementById('discoveryCategoryInput').value.trim();
      const websiteFilter = document.getElementById('discoveryWebsiteFilterSelect').value;

      document.getElementById('discoveryModal').classList.remove('open');
      showDiscoveryLoading(true);

      updateLoadingSteps('prepare');

      try {
        // Trigger discover request
        const res = await fetch('/api/discover', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            lat: selectedLatLng.lat,
            lng: selectedLatLng.lng,
            radius,
            category,
            websiteFilter
          })
        });

        const data = await res.json();

        if (data.error) {
          throw new Error(data.error);
        }

        // Started successfully, initialize polling
        updateLoadingSteps('query');
        pollDiscoveryStatus(data.runId);

      } catch (error) {
        showDiscoveryLoading(false);
        showToast(error.message || 'Keşif başlatılamadı.', 'error');
        // Clear pins
        closeDiscoveryModal();
      }
    });
  }

  // Close results panel
  document.getElementById('closeResultsPanelBtn').addEventListener('click', () => {
    document.getElementById('mapResultsPanel').classList.add('hidden');
    document.getElementById('mapResultsPanel').classList.remove('show-mobile');
  });
}

function showDiscoveryLoading(show) {
  const overlay = document.getElementById('discoveryLoadingOverlay');
  if (show) {
    overlay.classList.add('active');
  } else {
    overlay.classList.remove('active');
  }
}

/**
 * Updates status list highlights in loading screen
 */
function updateLoadingSteps(activeStep) {
  const steps = ['prepare', 'query', 'crawling', 'processing', 'done'];
  const activeIndex = steps.indexOf(activeStep);

  steps.forEach((step, idx) => {
    const el = document.getElementById(`step-${step}`);
    if (!el) return;
    
    el.classList.remove('active', 'success');
    if (idx < activeIndex) {
      el.classList.add('success');
    } else if (idx === activeIndex) {
      el.classList.add('active');
    }
  });

  const header = document.getElementById('loadingStatusHeader');
  const desc = document.getElementById('loadingStatusDescription');

  if (activeStep === 'prepare') {
    header.textContent = 'Bölge Hazırlanıyor';
    desc.textContent = 'Arama koordinatları ve parametreler yapılandırılıyor...';
  } else if (activeStep === 'query') {
    header.textContent = 'Tarama Başlatılıyor';
    desc.textContent = 'Apify sunucularına bağlantı kuruluyor ve Google Places crawler tetikleniyor...';
  } else if (activeStep === 'crawling') {
    header.textContent = 'Google Maps Taranıyor';
    desc.textContent = 'İlgili alandaki potansiyel işletmeler Google Haritalar üzerinden çekiliyor (Bu işlem 30-90 sn. sürebilir)...';
  } else if (activeStep === 'processing') {
    header.textContent = 'Veriler Düzenleniyor';
    desc.textContent = 'Toplanan sonuçlar normalize ediliyor, mükerrer kayıtlar ayrıştırılıyor ve filtreleniyor...';
  } else if (activeStep === 'done') {
    header.textContent = 'Keşif Tamamlandı!';
    desc.textContent = 'Yeni bulunan potansiyel müşteriler haritaya yüklendi.';
  }
}

/**
 * Polls backend status of active run.
 */
async function pollDiscoveryStatus(runId) {
  let attempts = 0;
  
  const interval = setInterval(async () => {
    attempts++;
    
    // Safety timeout check (max 10 minutes)
    if (attempts > 200) {
      clearInterval(interval);
      showDiscoveryLoading(false);
      showToast('Arama zaman aşımına uğradı.', 'error');
      closeDiscoveryModal();
      return;
    }

    try {
      const res = await fetch('/api/discover/status/' + encodeURIComponent(runId));
      const data = await res.json();

      if (data.error) {
        clearInterval(interval);
        showDiscoveryLoading(false);
        showToast(data.error, 'error');
        closeDiscoveryModal();
        return;
      }

      if (data.status === 'RUNNING' || data.status === 'READY') {
        updateLoadingSteps('crawling');
      } else if (data.status === 'SUCCEEDED') {
        clearInterval(interval);
        updateLoadingSteps('processing');
        
        setTimeout(() => {
          updateLoadingSteps('done');
          setTimeout(() => {
            showDiscoveryLoading(false);
            displayDiscoveryResults(data.outcome);
            closeDiscoveryModal();
          }, 1000);
        }, 1000);

      } else if (data.status === 'FAILED') {
        clearInterval(interval);
        showDiscoveryLoading(false);
        showToast('Keşif başarısız oldu. API limitlerinizi kontrol edin.', 'error');
        closeDiscoveryModal();
      }
    } catch (err) {
      console.error('Polling error:', err);
    }
  }, 3000);
}

/**
 * Updates UI and shows results sidecard lists.
 */
function displayDiscoveryResults(outcome) {
  const panel = document.getElementById('mapResultsPanel');
  const subtitle = document.getElementById('resultsMetaSubtitle');
  const list = document.getElementById('mapResultsList');

  // Set header metadata
  subtitle.textContent = 'Toplam: ' + outcome.meta.total + ' | Yeni: ' + outcome.meta.newItems + ' | Mevcut: ' + outcome.meta.existingItems;

  list.innerHTML = '';

  if (!outcome.processedList || outcome.processedList.length === 0) {
    list.innerHTML = '<div class="empty-results"><i data-lucide="info"></i><p>Seçilen kriterlere uygun yeni işletme bulunamadı.</p></div>';
    lucide.createIcons();
    panel.classList.remove('hidden');
    panel.classList.add('show-mobile');
    return;
  }

  // Clear existing temporary markers
  activeMarkers.forEach(m => map.removeLayer(m.marker));
  activeMarkers = [];

  // Plot results list and markers
  outcome.processedList.forEach(b => {
    // Only display markers/list cards if not hidden
    if (b.hidden) return;

    b.webYok = !(b.website && String(b.website).trim());
    b.telefonVar = String(b.phone || '').replace(/\D/g, '').length >= 10;
    if (!allBusinesses.some((x) => x.placeId === b.placeId)) allBusinesses.push(b);
    addBusinessMarker(b);

    const card = document.createElement('div');
    card.className = `business-card`;
    card.addEventListener('click', () => {
      map.setView([Number(b.latitude), Number(b.longitude)], 16);
      // Find matching marker and trigger open popup
      const activeObj = activeMarkers.find(m => m.placeId === b.placeId);
      if (activeObj) activeObj.marker.openPopup();
    });

    const url = window.safeUrl(b.website);
    const websiteBadge = url
      ? '<span class="badge-web ok"><i data-lucide="globe"></i> ' + esc(url) + '</span>'
      : '<span class="badge-web yok"><i data-lucide="globe"></i> Websitesi Yok</span>';
    const statusKey = /^[a-z_]+$/.test(b.status || '') ? b.status : 'new';

    card.innerHTML =
      '<div class="business-card-header">' +
        '<div class="business-card-title">' + esc(b.name) + '</div>' +
        '<span class="status-badge status-' + statusKey + '">' + esc(b.status === 'new' ? 'Yeni' : b.status) + '</span>' +
      '</div>' +
      '<div class="business-card-category">' + esc((b.categories || []).slice(0, 2).join(', ') || 'Kategori yok') + '</div>' +
      '<div class="business-card-meta"><span class="rating-badge">★ ' + esc(Number(b.rating) || 0) + '</span><span>(' + esc(Number(b.reviewCount) || 0) + ' yorum)</span></div>' +
      '<div class="card-web">' + websiteBadge + '</div>' +
      '<div class="business-card-address"><i data-lucide="map-pin"></i> ' + esc(b.address || 'Adres belirtilmemiş') + '</div>' +
      '<div class="card-actions"><a href="' + window.DEMO_ROOT + 'isletme/' + encodeURIComponent(b.placeId) + '.html" class="btn btn-secondary btn-xs"><i data-lucide="edit-3"></i> İncele & CRM</a></div>';

    list.appendChild(card);
  });

  lucide.createIcons();
  panel.classList.remove('hidden');
  panel.classList.add('show-mobile');

  showToast(outcome.meta.newItems + ' adet yeni işletme keşfedildi.', 'success');
}
