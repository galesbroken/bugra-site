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
| Demo | `src/pages/demo/<ad>.astro`, düzen `src/layouts/Demo.astro`, durum `src/lib/demo-durum.ts` (yalnız tarayıcı: localStorage + URL #) |

Taslak yazı (`taslak: true`): sayfası açılır ama `noindex` ve sitemap dışıdır. Deneyim alanları (`neIseYaradi`, `hata`, `ekranlar`) dolunca `taslak: false` yapılır.

## Yayın

- `Dockerfile`: Astro build, sonra nginx (`deploy/nginx.conf`). Büyük harfli kelime yolları (`/AJAN`) build sırasında üretilen haritayla küçük harfe 301 olur (`scripts/nginx-harita.mjs`).
- Ölçüm: Cloudflare Web Analytics (çerezsiz). Token `PUBLIC_CF_BEACON_TOKEN` build değişkeni; boşsa betik basılmaz.
- Favicon ve OG görseli: `python scripts/gorseller.py <profil_resmi.png>`.

## Lisans

Kod MIT. Fontlar: Archivo Black ve Inter, SIL Open Font License (`public/fonts/OFL-*.txt`). Karakter çizimleri (Bugi) bugralogs'a aittir.

Deploy kontrolü: `https://bugra.site/surum.txt` son push edilen sürümün tarihini gösterir.
