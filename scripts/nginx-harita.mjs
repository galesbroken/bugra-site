// Büyük/küçük harf duyarsız 301 haritası üretir (nginx map). Kaynak: kök sayfa yolları + kelimeler.csv.
// /AJAN, /Ajan, /aJaN -> /ajan ; /Skiller -> /skiller. Doğru yazım için boş değer döner (yönlendirme yok).
// Kullanım (Dockerfile): node scripts/nginx-harita.mjs > /etc/nginx/conf.d/00-harita.conf
import { readFile } from 'node:fs/promises';

const csv = await readFile(new URL('../src/data/kelimeler.csv', import.meta.url), 'utf8');
const kelimeler = csv.replace(/^﻿/, '').split(/\r?\n/).slice(1)
  .map((s) => s.split(',')[0].trim()).filter((k) => /^[a-z0-9-]+$/.test(k));
const yollar = [...new Set(['araclar', 'skiller', 'siteler', 'altyapilar', 'hakkimda', 'iletisim', 'gizlilik', 'demo', ...kelimeler])];

const bs = String.fromCharCode(92); // ters eğik çizgi (kabuk/heredoc kaçış sorunlarından bağımsız)
const harita1 = yollar.map((y) => `  "~*^/${y}$" /${y};`).join('\n');
const harita2 = yollar.map((y) => `  "/${y}|/${y}" "";`).join('\n');

process.stdout.write(`# Otomatik üretildi (scripts/nginx-harita.mjs). Elle düzenleme.
map $uri $kucuk_hedef {
  default "";
${harita1}
}
map "$uri|$kucuk_hedef" $kucuk_yonlendir {
  default "";
${harita2}
  "~^[^|]*${bs}|(?<h>/.+)$" $h;
}
`);
