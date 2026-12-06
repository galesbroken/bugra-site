import { getCollection } from 'astro:content';
import { csvOku } from './csv';
import kelimeHam from '../data/kelimeler.csv?raw';
import altyapiHam from '../data/altyapilar.json';

export type Kelime = {
  kelime: string; video: string; durum: string; ad: string; baslik: string; ozet: string;
  hedef: string; hedef_etiket: string; komut: string; ic_yazi: string;
  kategori: string; girdi: string; cikti: string; adimlar: string;
};

// Kök yolda sayfa olan adlar: DM kelimesi bunlarla çakışamaz.
export const AYRILMIS = new Set([
  'araclar', 'skiller', 'siteler', 'altyapilar', 'hakkimda', 'iletisim', 'gizlilik', 'demo', 'paket', 'odev', 'ara', 'surum', '404',
  'sitemap', 'robots', 'fonts', 'img', '_astro', 'favicon', 'og', 'index',
]);

export function kelimeler(): Kelime[] {
  const liste = csvOku(kelimeHam) as unknown as Kelime[];
  const gorulen = new Set<string>();
  for (const k of liste) {
    if (!/^[a-z0-9-]+$/.test(k.kelime)) throw new Error(`kelimeler.csv: "${k.kelime}" yalnız küçük harf, rakam ve tire olmalı`);
    if (AYRILMIS.has(k.kelime)) throw new Error(`kelimeler.csv: "${k.kelime}" bir sayfa yoluyla çakışıyor`);
    if (gorulen.has(k.kelime)) throw new Error(`kelimeler.csv: "${k.kelime}" iki kez yazılmış`);
    gorulen.add(k.kelime);
  }
  return liste;
}

export type Altyapi = {
  ad: string; slug: string; baslik: string; seoBaslik?: string; seoAciklama?: string; onkosul?: string[]; programlamaDili?: string; dilGoster?: string; ozet: string; aciklama: string; teknoloji: string[];
  kurulum: { baslik: string; komut: string }[]; video: string | null; demo: string | null; gizle?: boolean; yerel?: boolean; github: string | null;
  api_aciklama: string; dil: string | null; lisans: string | null; konular: string[]; guncelleme: string;
  yildiz?: number; onizleme?: { src: string; alt: string } | null;
};

export function altyapilar(): Altyapi[] {
  return (altyapiHam as Altyapi[]).filter((r) => !r.gizle);
}

export async function yazilar() {
  const [sk, si] = await Promise.all([getCollection('skiller'), getCollection('siteler')]);
  return [
    ...sk.map((y) => ({ tur: 'skill' as const, yol: `/skiller/${y.id}`, ...y.data })),
    ...si.map((y) => ({ tur: 'site' as const, yol: `/siteler/${y.id}`, ...y.data })),
  ].sort((a, b) => b.tarih.getTime() - a.tarih.getTime());
}

export function tarihYaz(t: Date | string) {
  return new Date(t).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });
}

// Vitrin: skill yazıları + videolardaki açık kaynak araçlar (kelimeler.csv'de girdi/çıktısı yazılı olanlar).
// Terminal komutları, skill vitrini ve arama dizini bu tek listeden beslenir.
export type VitrinOge = {
  id: string; ad: string; ozet: string; tur: 'skill' | 'arac'; kategori: string;
  girdi: string; islem: string; cikti: string; adimlar: string[]; komut: string; repo: string; yol: string; kelime: string; lisans: string;
};
const kimlik = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export async function vitrin(): Promise<VitrinOge[]> {
  const sk = (await getCollection('skiller')).sort((a, b) => a.id.localeCompare(b.id));
  const kl = kelimeler();
  const kelimeYazi = new Map(kl.filter((k) => k.ic_yazi).map((k) => [k.ic_yazi, k.kelime]));
  const skiller: VitrinOge[] = sk.map((y) => ({
    id: y.id,
    ad: y.data.baslik.split(':')[0],
    ozet: y.data.ozet,
    tur: 'skill',
    kategori: y.data.kategori,
    girdi: y.data.akis.girdi, islem: y.data.akis.islem, cikti: y.data.akis.cikti, adimlar: y.data.akis.adimlar,
    komut: y.data.kurulum.filter((k) => k.komut.startsWith('/plugin')).slice(0, 2).map((k) => k.komut).join('\n'),
    repo: y.data.repo,
    yol: `/skiller/${y.id}`,
    kelime: y.data.kelime ?? kelimeYazi.get(`/skiller/${y.id}`) ?? '',
    lisans: y.data.lisans.length < 12 ? y.data.lisans : '',
  }));
  const araclar: VitrinOge[] = kl.filter((k) => !k.ic_yazi && k.hedef && k.girdi && k.cikti).map((k) => ({
    id: kimlik(k.ad), ad: k.ad, ozet: k.ozet, tur: 'arac', kategori: k.kategori,
    girdi: k.girdi, islem: k.ad, cikti: k.cikti, adimlar: (k.adimlar ?? '').split('|').map((a) => a.trim()).filter(Boolean), komut: k.komut, repo: k.hedef, yol: `/${k.kelime}`, kelime: k.kelime, lisans: '',
  }));
  return [...skiller, ...araclar];
}

// Kendi sayfası olan DM kelimeleri (kelimeler.csv dışında): /odev = "Son gece kiti"
export const DM_SAYFALARI = [{ kelime: 'odev', ad: 'Son gece kiti' }];

// Sitedeki gerçek sayılar (sayaçlar ve terminal). Hepsi içerik dosyalarından sayılır; elle yazılmaz.
export async function sayilar() {
  const [sk, si] = await Promise.all([getCollection('skiller'), getCollection('siteler')]);
  const ay = altyapilar();
  const teknoloji = new Set(ay.flatMap((r) => r.teknoloji ?? []).map((t) => t.replace(/\s*\(.*\)$/, '').replace(/\s+[\d.]+\+?$/, '').trim()));
  return {
    kelime: kelimeler().length + DM_SAYFALARI.length,
    skill: sk.length,
    site: si.length,
    proje: ay.length,
    teknoloji: teknoloji.size,
    yildiz: ay.reduce((t, r) => t + (r.yildiz ?? 0), 0),
  };
}
