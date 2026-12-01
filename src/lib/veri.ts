import { getCollection } from 'astro:content';
import { csvOku } from './csv';
import kelimeHam from '../data/kelimeler.csv?raw';
import altyapiHam from '../data/altyapilar.json';

export type Kelime = {
  kelime: string; video: string; durum: string; ad: string; baslik: string; ozet: string;
  hedef: string; hedef_etiket: string; komut: string; ic_yazi: string;
};

// Kök yolda sayfa olan adlar: DM kelimesi bunlarla çakışamaz.
export const AYRILMIS = new Set([
  'araclar', 'skiller', 'siteler', 'altyapilar', 'hakkimda', 'iletisim', 'gizlilik', 'demo', '404',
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
  kurulum: { baslik: string; komut: string }[]; video: string | null; demo: string | null; gizle?: boolean; github: string;
  api_aciklama: string; dil: string | null; lisans: string | null; konular: string[]; guncelleme: string;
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
