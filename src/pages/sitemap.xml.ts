// sitemap.xml: yalnız indekslenen (index, follow + 200) sayfalar.
// Hariç: taslak yazılar, yayında yazısı olmayan hub'lar, DM kelime sayfaları (noindex), demo şablonu, 404.
import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { altyapilar } from '../lib/veri';
import { SITE } from '../site';
import { PAKET } from '../lib/paket';

export const GET: APIRoute = async () => {
  const [sk, si] = await Promise.all([getCollection('skiller'), getCollection('siteler')]);
  // Sabit sayfaların son içerik değişikliği (build tarihi değil; içerik değişince elle güncellenir).
  const SABIT_GUNCELLEME = '2026-12-01';
  const yayindaSk = sk.filter((y) => !y.data.taslak);
  const yayindaSi = si.filter((y) => !y.data.taslak);
  const urller: { loc: string; lastmod?: string }[] = [
    { loc: '/' }, { loc: '/araclar' }, { loc: '/odev' },
    ...(yayindaSk.length ? [{ loc: '/skiller' }] : []),
    ...(yayindaSi.length ? [{ loc: '/siteler' }] : []),
    { loc: '/altyapilar' },
    { loc: '/demo' }, { loc: '/demo/fiyat-takip', lastmod: '2026-12-06' }, { loc: '/demo/business-explorer/', lastmod: '2026-12-13' },
    { loc: '/hakkimda' }, { loc: '/iletisim' }, { loc: '/gizlilik' },
    ...(PAKET.dosya ? [{ loc: '/paket' }] : []),
    ...yayindaSk.map((y) => ({ loc: `/skiller/${y.id}`, lastmod: (y.data.guncelleme ?? y.data.tarih).toISOString().slice(0, 10) })),
    ...yayindaSi.map((y) => ({ loc: `/siteler/${y.id}`, lastmod: (y.data.guncelleme ?? y.data.tarih).toISOString().slice(0, 10) })),
    ...altyapilar().filter((r) => r.aciklama).map((r) => ({ loc: `/altyapilar/${r.slug}`, lastmod: r.guncelleme.slice(0, 10) })),
  ];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urller.map((u) => `  <url><loc>${SITE.url}${u.loc === '/' ? '/' : u.loc}</loc><lastmod>${u.lastmod ?? SABIT_GUNCELLEME}</lastmod></url>`).join('\n')}
</urlset>
`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
