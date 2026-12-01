# bugra.site

@bugralogs videolarında geçen araçların, skill yazılarının ve açık kaynak altyapıların sitesi. Astro ile statik üretilir, nginx konteynerinde Coolify'da yayınlanır.

## Komutlar

```bash
npm install
npm run dev        # http://localhost:4321
npm run build      # dist/
npm run repolar    # github.com/bugrahvn açık repolarını src/data/altyapilar.json'a çeker (elle alanlar korunur)
```

## İçerik nereye eklenir

| Ne | Dosya |
|---|---|
| DM kelimesi (bugra.site/<kelime>) | `src/data/kelimeler.csv` (tek satır). Yalnız küçük harf, rakam, tire. Sayfa yoluyla çakışırsa build durur. Ek metin gerekirse `src/kelime-ekleri/<kelime>.md` |
| Skill yazısı | `src/content/skiller/<slug>.md` (alanlar `src/content.config.ts`) |
| Site yazısı | `src/content/siteler/<slug>.md` |
| Altyapı (repo) | `npm run repolar`, sonra `src/data/altyapilar.json` içinde `ozet`, `aciklama`, `kurulum`, `video`, `demo` |
| Skill vitrini kartı | Skill yazısının frontmatter'ı: `kategori` + `akis` (girdi, islem, cikti). Videodaki araç için `kelimeler.csv` sütunları `kategori, girdi, cikti` |
| Ücretsiz skill paketi | Dosyayı `public/indir/` altına koy, `src/lib/paket.ts` içinde `dosya` alanını doldur (boşken /paket "hazırlanıyor" gösterir, noindex) |
| Altyapı kartı önizlemesi | `altyapilar.json` içinde `onizleme: { src, alt }` (yoksa kurulum komutundan yer tutucu) |
| Avatar pozları | `public/img/avatar/` + `src/site.ts` içindeki `AVATAR` |
| Son gece kiti (/odev) | `src/data/odev.ts` (dört araç, ücretsiz sınırları resmî sayfadan; `ODEV_DOGRULAMA` tarihini güncelle). Sayfa, terminaldeki `odev` komutu ve arama dizini buradan beslenir |
| Demo | `src/pages/demo/<ad>.astro`, düzen `src/layouts/Demo.astro`, durum `src/lib/demo-durum.ts` (yalnız tarayıcı: localStorage + URL #) |

Taslak yazı (`taslak: true`): sayfası açılır ama `noindex` ve sitemap dışıdır. Deneyim alanları (`neIseYaradi`, `hata`, `ekranlar`) dolunca `taslak: false` yapılır.

## Etkileşim katmanı (v2)

- **Skill terminali** (`src/components/Terminal.astro`, `src/scripts/terminal.ts`): yalnız tarayıcıda çalışır. Komut verisi build sırasında içerik koleksiyonlarından üretilip sayfaya gömülür; elle liste tutulmaz. Komutlar: `help`, `skill list`, `skill info <ad>`, `demo <ad>`, `kur <ad>`, `ac <ad>`, `kelime`, `altyapi`, `site`, `ajans`, `say`, `whoami`, `ara <kelime>`, `ls`, `cd <bölüm>`, `clear`. Tab tamamlar, ok tuşları geçmişte gezer.
- **Komut paleti** (Ctrl/Cmd+K): `<dialog>` + statik `/ara.json` (`src/pages/ara.json.ts`), ilk açılışta yüklenir.
- **GSAP** npm'den paketlenir (CDN yok) ve yalnız ilgili bölüm ekrana yaklaşınca dinamik `import()` ile yüklenir (`src/scripts/vitrin.ts`, `src/scripts/ajans.ts`).
- Scroll ile açılma ve sayfa geçişleri saf CSS (`animation-timeline: view()`, `@view-transition`); desteklemeyen tarayıcıda içerik olduğu gibi durur. `prefers-reduced-motion` açıkken hareket kapanır, JS yoksa içerik görünür kalır.
- Tasarım denetimi: Hallmark `sloplint` (CSS'in ilk satırındaki damga silinmez).

- **İlk boyama:** bölüm betikleri (terminal, vitrin, ajans) `Base.astro` içinden ilk boyamadan sonra dinamik yüklenir; katlama altındaki `.bolum` bölümleri `content-visibility: auto`. Yeni bölüm betiği eklerken sayfaya doğrudan `<script>` koyma, aynı yere ekle.

## Yayın

- `Dockerfile`: Astro build, sonra nginx (`deploy/nginx.conf`). Büyük harfli kelime ve sayfa yolları (`/AJAN`, `/Skiller`) build sırasında üretilen haritayla küçük harfe 301 olur (`scripts/nginx-harita.mjs`; yalnız regex kullanır, çünkü nginx map düz metin anahtarları küçük harfe çevirerek arar).
- Ölçüm: Cloudflare Web Analytics (çerezsiz). Token `PUBLIC_CF_BEACON_TOKEN` build değişkeni; boşsa betik basılmaz.
- Favicon ve OG görseli: `python scripts/gorseller.py <profil_resmi.png>`.

## Lisans

Kod MIT. Fontlar: Archivo Black ve Inter, SIL Open Font License (`public/fonts/OFL-*.txt`). Karakter çizimleri (Buğra avatarı, `public/img/avatar/`) bugralogs'a aittir.

Deploy kontrolü: `https://bugra.site/surum.txt` son push edilen sürümün tarihini gösterir.
