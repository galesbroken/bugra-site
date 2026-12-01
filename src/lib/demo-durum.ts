// Demo durumu yalnız tarayıcıda tutulur: localStorage (kalıcı) ve URL # parçası (paylaşılabilir).
// Sunucu ya da veritabanı yok. Her demo kendi anahtarını kullanır: demoDurum('ornek').

export function demoDurum<T>(ad: string, varsayilan: T) {
  const anahtar = `bugra-demo:${ad}`;

  function hashtenOku(): T | null {
    const h = location.hash.slice(1);
    if (!h) return null;
    try {
      return JSON.parse(decodeURIComponent(escape(atob(h.replace(/-/g, '+').replace(/_/g, '/'))))) as T;
    } catch {
      return null;
    }
  }

  function depodanOku(): T | null {
    try {
      const v = localStorage.getItem(anahtar);
      return v ? (JSON.parse(v) as T) : null;
    } catch {
      return null; // gizli pencere ya da engellenmiş depolama
    }
  }

  return {
    oku(): T {
      return hashtenOku() ?? depodanOku() ?? varsayilan;
    },
    kaydet(deger: T) {
      try { localStorage.setItem(anahtar, JSON.stringify(deger)); } catch { /* depolama yoksa sessiz geç */ }
    },
    paylasimLinki(deger: T): string {
      const kod = btoa(unescape(encodeURIComponent(JSON.stringify(deger)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
      return `${location.origin}${location.pathname}#${kod}`;
    },
    temizle() {
      try { localStorage.removeItem(anahtar); } catch { /* yok say */ }
      history.replaceState(null, '', location.pathname);
    },
  };
}
