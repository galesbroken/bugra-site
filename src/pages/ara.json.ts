// Komut paletinin arama dizini (statik). Palet ilk açıldığında indirilir.
// b: başlık, o: özet, u: adres, t: tür, a: ek arama metni (görünmez)
import type { APIRoute } from 'astro';
import { kelimeler, altyapilar, yazilar } from '../lib/veri';
import { ODEV } from '../data/odev';

export const GET: APIRoute = async () => {
  const yz = await yazilar();
  const kl = kelimeler();
  const kelimeYazi = new Map(kl.filter((k) => k.ic_yazi).map((k) => [k.ic_yazi, k.kelime]));
  const kayitlar = [
    { b: 'Skill vitrini', o: 'Girdi ve çıktısıyla skill ve araç kartları', u: '/#vitrin', t: 'bölüm' },
    { b: 'Skill terminali', o: 'Komut yazarak sitede gez', u: '/#terminal', t: 'bölüm' },
    { b: 'Ajans diyagramı', o: 'Bir ajansı 12 Claude oturumuyla yönetmek', u: '/#ajans', t: 'bölüm', a: 'oturum müdür alt ajan' },
    { b: 'Son gece kiti', o: 'Sunum ve rapor için dört ücretsiz site', u: '/odev', t: 'sayfa', a: `ödev odev sunum rapor ${ODEV.map((a) => `${a.ad} ${a.eskiAd ?? ''}`).join(' ')}` },
    { b: 'Skiller', o: 'Claude skill yazıları, kurulumuyla', u: '/skiller', t: 'sayfa' },
    { b: 'Siteler', o: 'Kurulum gerektirmeyen ücretsiz siteler', u: '/siteler', t: 'sayfa' },
    { b: 'Altyapılar', o: 'Açık kaynak projelerim', u: '/altyapilar', t: 'sayfa', a: 'repo github' },
    { b: 'Araç dizini', o: 'Videolardaki tüm araçlar tek listede', u: '/araclar', t: 'sayfa' },
    { b: 'Ücretsiz skill paketi', o: 'Hazırlanıyor', u: '/paket', t: 'sayfa', a: 'indir' },
    { b: 'Hakkımda', o: 'bugralogs kim, ne paylaşıyor', u: '/hakkimda', t: 'sayfa' },
    { b: 'İletişim', o: 'Instagram ve GitHub', u: '/iletisim', t: 'sayfa' },
    { b: 'Demolar', o: 'Tarayıcıda çalışan demolar', u: '/demo', t: 'sayfa' },
    { b: 'Fiyat takip botu demosu', o: 'Fiyat düşünce Telegram bildirimi, tarayıcıda dene', u: '/demo/fiyat-takip', t: 'demo', a: 'bot fiyat takip telegram indirim' },
    { b: 'Business Explorer demosu', o: 'Web sitesi olmayan işletmeleri haritada bul, tarayıcıda dene', u: '/demo/business-explorer/', t: 'demo', a: 'scraper kazıyıcı google haritalar işletme crm müşteri adayı lead' },
    { b: 'Gizlilik', o: 'Çerez yok, veri tarayıcıda kalır', u: '/gizlilik', t: 'sayfa' },
    ...yz.map((y) => ({ b: y.baslik, o: y.ozet, u: y.yol, t: y.tur, a: y.kelime ?? kelimeYazi.get(y.yol) ?? '' })),
    ...kl.map((k) => ({ b: `/${k.kelime}`, o: k.baslik, u: `/${k.kelime}`, t: 'kelime', a: `${k.ad} ${k.ozet}` })),
    ...altyapilar().map((r) => ({ b: r.baslik, o: r.ozet, u: `/altyapilar/${r.slug}`, t: 'altyapı', a: (r.teknoloji ?? []).join(' ') })),
  ];
  return new Response(JSON.stringify(kayitlar), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
};
