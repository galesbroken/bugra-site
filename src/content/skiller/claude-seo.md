---
baslik: "claude-seo: Claude Code ile SEO denetimi"
seoBaslik: "claude-seo: Claude Code ile SEO denetimi"
aciklama: "Claude Code'a teknik SEO, şema, site haritası ve yapay zekâ araması denetimi ekleyen açık kaynak skill seti. Kurulumu ve ilk denetimi gör."
ozet: "Teknik SEO, şema, sitemap ve yapay zekâ araması denetimini Claude Code'a ekleyen açık kaynak skill seti."
tarih: 2026-12-01
taslak: true
kategori: "SEO"
akis:
  girdi: "/seo audit https://siten.com"
  islem: "claude-seo"
  cikti: "aynı kontrol listesinden geçen denetim raporu"
  adimlar:
    - "taranabilirlik ve dizine eklenme kontrolü"
    - "site haritası ve şema kontrolü"
    - "yapay zekâ araması (GEO) kontrolü"
repo: https://github.com/AgriciDaniel/claude-seo
gelistirici: "AgriciDaniel (GitHub)"
lisans: "MIT"
onkosul: "Bilgisayarında Claude Code kurulu olmalı. Aşağıdaki / ile başlayan komutlar terminale değil, Claude Code sohbet kutusuna yazılır."
kurulum:
  - baslik: "Claude Code içinde eklenti pazarını ekle"
    komut: "/plugin marketplace add AgriciDaniel/claude-seo"
  - baslik: "Eklentiyi kur"
    komut: "/plugin install claude-seo@agricidaniel-claude-seo"
  - baslik: "Tarayıcı ve Python ortamını hazırla, sonra ilk denetimi başlat"
    komut: "/seo setup\n/seo audit https://siten.com"
neIseYaradi: "Repodan teknik SEO, şema, site haritası ve yapay zekâ araması (GEO) parçalarını kendi haftalık site kontrolüme aldım. Her denetim aynı kontrol listesinden geçtiği için iki hafta arasındaki farkı görmek kolaylaştı."
---

claude-seo, Claude Code için yazılmış bir SEO skill ve komut seti. Siteni Claude'a "SEO'ma bak" diye sormak yerine, her seferinde aynı kontrol listesinden geçen komutlar verir.

Komutlar altı grupta toplanıyor:

- **Denetim ve plan:** `/seo audit` ile tam site denetimi.
- **Teknik SEO:** taranabilirlik, dizine eklenme, site haritası (`/seo sitemap`), görseller.
- **İçerik:** E-E-A-T ve içerik kalitesi, içerik planı.
- **Şema ve yapay zekâ araması:** `/seo schema` ile yapılandırılmış veri, `/seo geo` ile AI Overviews görünürlüğü.
- **Yerel SEO ve bağlantılar:** Google İşletme Profili, harita paketi, backlink.
- **Eklentiler:** bazıları ayrı ücretli servis ister; temel denetim için gerekmez.

Denetim senin bilgisayarında çalışır, rapor Markdown, PDF ve JSON olarak klasörüne yazılır.
