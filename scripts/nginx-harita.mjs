// Büyük/küçük harf duyarsız 301 haritası üretir (nginx map). Kaynak: kök sayfa yolları + kelimeler.csv.
// /AJAN, /Ajan, /aJaN -> /ajan ; /Skiller -> /skiller ; /CLAUDE/ -> /claude (tek sıçrama).
// Kullanım (Dockerfile): node scripts/nginx-harita.mjs > /etc/nginx/conf.d/00-harita.conf
//
// Neden yalnız regex: nginx map'te düz metin anahtarlar küçük harfe çevrilerek aranır
// (ngx_hash_strlow), yani "/CLAUDE|/claude" ile "/claude|/claude" aynı anahtara düşer ve
// "doğru yazım" satırı büyük harfli isteği de yutar (1 Ara 2026: /CLAUDE 404 dönüyordu).
// Regex'ler yazıldıkları sırayla denenir; ilk eşleşen kazanır:
//   1) yol zaten tamamen küçük harfse boş değer (yönlendirme yok),
//   2) harf duyarsız eşleşen bilinen yol küçük harfli hedefe gider.
import { readFile } from 'node:fs/promises';

const csv = await readFile(new URL('../src/data/kelimeler.csv', import.meta.url), 'utf8');
const kelimeler = csv.replace(/^\uFEFF/, '').split(/\r?\n/).slice(1)
  .map((s) => s.split(',')[0].trim()).filter((k) => /^[a-z0-9-]+$/.test(k));
const yollar = [...new Set(['araclar', 'skiller', 'siteler', 'altyapilar', 'hakkimda', 'iletisim', 'gizlilik', 'demo', 'paket', 'odev', ...kelimeler])];

const satirlar = yollar.map((y) => `  "~*^/${y}/?$" /${y};`).join('\n');

process.stdout.write(`# Otomatik üretildi (scripts/nginx-harita.mjs). Elle düzenleme.
map $uri $kucuk_yonlendir {
  default "";
  "~^/[a-z0-9-]*$" "";
${satirlar}
}
`);
