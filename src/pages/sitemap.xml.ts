// sitemap.xml: yalnız indekslenen (index, follow + 200) sayfalar.
// Hariç: taslak yazılar, DM kelime sayfaları (noindex), demo şablonu, 404.
import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { altyapilar } from '../lib/veri';
import { SITE } from '../site';

export const GET: APIRoute = async () => {
  const [sk, si] = await Promise.all([getCollection('skiller'), getCollection('siteler')]);
  const bugun = new Date().toISOString().slice(0, 10);
  const urller: { loc: string; lastmod?: string }[] = [
    { loc: '/' }, { loc: '/araclar' }, { loc: '/skiller' }, { loc: '/siteler' }, { loc: '/altyapilar' },
    { loc: '/hakkimda' }, { loc: '/iletisim' }, { loc: '/gizlilik' },
    ...sk.filter((y) => !y.data.taslak).map((y) => ({ loc: `/skiller/${y.id}`, lastmod: (y.data.guncelleme ?? y.data.tarih).toISOString().slice(0, 10) })),
    ...si.filter((y) => !y.data.taslak).map((y) => ({ loc: `/siteler/${y.id}`, lastmod: (y.data.guncelleme ?? y.data.tarih).toISOString().slice(0, 10) })),
    ...altyapilar().filter((r) => r.aciklama).map((r) => ({ loc: `/altyapilar/${r.slug}`, lastmod: r.guncelleme.slice(0, 10) })),
  ];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urller.map((u) => `  <url><loc>${SITE.url}${u.loc === '/' ? '/' : u.loc}</loc><lastmod>${u.lastmod ?? bugun}</lastmod></url>`).join('\n')}
</urlset>
`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
