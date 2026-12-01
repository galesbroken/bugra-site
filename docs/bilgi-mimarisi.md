# bugra.site bilgi mimarisi (v1)

Marka: @bugralogs (Instagram + TikTok, yüzsüz teknoloji hesabı; karakter: Buğra avatarı, v2; eski "Bugi" emekli). GitHub: github.com/bugrahvn.
Site amacı: (1) Instagram DM'lerinden gelen trafiğin tek adresi (videolarda "yorumlara KELİME yaz -> DM'den bugra.site/<kelime> linki"),
(2) Google'dan arama trafiği (skill ve site yazıları), (3) ileride tarayıcıda çalışan demolar.
Teknoloji: Astro (statik çıktı), nginx konteyner, Coolify. Fontlar yerelde (Archivo Black başlık, Inter gövde, sistem mono). Ölçüm: Cloudflare Web Analytics (çerezsiz).
Palet: koyu terminal (#0D1117 zemin, yeşil #39E58C, sarı #FFD84D).

## Sayfalar
| Yol | Amaç | İçerik | İndeks |
|---|---|---|---|
| / | Giriş, DM'den gelen ziyaretçiyi yönlendirmek | Canlı skill terminali + avatar, DM kelimeleri, sayaçlar, skill vitrini, ajans diyagramı (#ajans), altyapı kartları, son yazılar, skill paketi duyurusu | evet |
| /skiller | Claude/ajan skill yazıları listesi | Kartlar: ad, tek cümle fayda, etiket | evet |
| /skiller/<slug> | Tek skill yazısı (SEO) | Ne işe yarar, kurulum (komut), bizdeki kullanım/ne işe yaradı, karşılaşılan hata + çözüm, ekran görüntüsü, "Skill'e git" (GitHub) düğmesi, ilgili DM kelimesi | yazı tamamlanınca (taslakta noindex) |
| /siteler | Ücretsiz faydalı web siteleri/araçlar yazıları | Kartlar | evet |
| /siteler/<slug> | Tek site yazısı | Ne işe yarar, nasıl kullanılır (adımlar), bakılacak değerler, ekran görüntüsü, "Siteye git" | taslakta noindex |
| /altyapilar | bugrahvn'ın açık kaynak repoları (özgün içerik) | Kart: ad, açıklama, dil, lisans, "GitHub'da gör", ileride "Demoyu dene" | evet |
| /altyapilar/<repo> | Ayrı sayfa yalnız beyaz listedeki repolara (veride `sayfa: true`, özgün Türkçe anlatım + kurulum yazılmışsa); diğerleri listeden doğrudan GitHub'a gider | Ne yapar, teknoloji, kurulum, video yeri, demo yeri, GitHub düğmesi; SoftwareSourceCode şeması | evet |
| /<kelime> | DM linki iniş sayfası (ör. /ajan, /claude, /kuma, /reels, /kod, /google, /pdf). Kök yol kullanıcının kararı (videolarda söylenen kısa link). Build, kelime bir sayfa yoluyla çakışırsa hata verir (ayrılmış adlar listesi). | Ana düğme en üstte (tek dokunuş: GitHub/site), aracın adı + 1-2 cümle, varsa kurulum komutu (kopyala düğmesi), ilgili yazı, tüm araç dizini | Hepsi noindex, follow; self-canonical; sitemap dışı. Link değeri iç yazıya ve repoya akar |
| /araclar | Dizin: her araç tek kart (tekil varlık: yazısı varsa yazıya, yoksa kelime sayfasına bağlanır; DM kelimesi kartta etiket olarak durur), sayfa içi filtre | Profil linkinden gelen için arşiv | evet |
| /hakkimda | Hesap kim, ne yapıyor | Kısa metin, hesaplar, GitHub | evet |
| /iletisim | İletişim | Instagram DM, GitHub; form yok | evet |
| /gizlilik | Gizlilik | Çerez yok, Cloudflare Web Analytics, demolar veriyi yalnız tarayıcıda tutar | evet |
| /demo | Demo listesi (breadcrumb kökü) | Şimdilik boş durum: "ilk demo yakında" yerine altyapılara link | evet (demo eklenince) |
| /demo/<ad> | Tarayıcıda çalışan demo | Veri localStorage / URL # parçası; sunucu/veritabanı yok. Gerçek demolar indekslenir; örnek şablon (/demo/ornek) noindex | demo başına |
| 404 | Bulunamadı (HTTP 404) | Ana sayfa + araç dizini linki | - |

Büyük harf ve Türkçe harf varyantları (/AJAN, /Ajan) nginx'te 301 ile küçük harfe gider: harita build sırasında kelimeler.csv'den üretilir.

## Gezinme
Üst menü: Skiller, Siteler, Altyapılar, Hakkımda; en sağda ayrı olarak "Dizin" (/araclar, tüm türlerin üst listesi). Etiket sayfası yok (yazı sayısı azken boş hub üretmemek için); etiketler 10+ yazıda konu sayfasına dönüşür. Alt bilgi: İletişim, Gizlilik, GitHub, Instagram, TikTok (hesap doğrulanınca), "Web tasarım: Armes Bilişim" (ajans imzası, sabit kural).
Ana sayfa: son DM kelimesi kısa yolu en üstte, sonra son yazılar, sonra altyapılar; tüm iç sayfalar birbirine "ilgili" bağlantı verir (kelime -> yazı -> repo).
Breadcrumb: tüm alt sayfalarda (görünür + BreadcrumbList JSON-LD).

## Veri
- src/data/kelimeler.csv: DM kelimeleri (kelime, başlık, özet, hedef link, iç yazı). Yeni video -> tek satır.
- src/data/altyapilar.json: GitHub API'den üretilir (scripts/github-repolar.mjs), elle alanlar: video, demo.
- src/content/skiller/*.md, src/content/siteler/*.md: yazılar (frontmatter: başlık, açıklama, link, kurulum, taslak).

## SEO
Her sayfa benzersiz title + fayda+eylem açıklaması, canonical, OG 1200x630, WebSite (site adı) + Person + BreadcrumbList; yazılarda TechArticle.
Person şemasında sameAs: GitHub, Instagram, TikTok. sitemap.xml (taslak ve canonical'ı başka sayfaya giden kelime sayfaları hariç), robots.txt. Taslak yazı: hiçbir listede, menüde ve sitemap'te yok; URL yalnız gözden geçirme için açık ve noindex. Deneyim bölümleri dolunca `taslak: false` ile yayına girer.
Ölçüm notu: Cloudflare Web Analytics dış tıklamayı ölçmez; dönüşüm göstergesi olarak kelime sayfası görüntülenmesi kullanılır (ileride gerekirse çerezsiz olay ölçümü). Favicon ico+png+apple-touch.

URL standardı: sonda eğik çizgi yok (/skiller); /skiller/ 301 ile /skiller'e gider. DM kelimeleri yalnız küçük ASCII harf, rakam ve tire (Türkçe harf yok: İ/I sorunu baştan yok); büyük harf varyantları nginx 301.
