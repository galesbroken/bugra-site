import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const ortak = {
  baslik: z.string(),
  // <title> için; verilmezse baslik kullanılır
  seoBaslik: z.string().optional(),
  aciklama: z.string().max(165),
  ozet: z.string(),
  tarih: z.coerce.date(),
  guncelleme: z.coerce.date().optional(),
  kelime: z.string().optional(),
  taslak: z.boolean().default(false),
  // Deneyim alanları: kullanıcı kendi denemesini yazar. Boşsa sayfada "yazılacak" kutusu çıkar (yalnız taslakta).
  neIseYaradi: z.string().optional(),
  hata: z.object({ belirti: z.string(), cozum: z.string() }).optional(),
  ekranlar: z.array(z.object({ src: z.string(), alt: z.string() })).default([]),
  video: z.string().url().optional(),
};

const skiller = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/skiller' }),
  schema: z.object({
    ...ortak,
    repo: z.string().url(),
    lisans: z.string(),
    onkosul: z.string().optional(),
    gelistirici: z.string(),
    kurulum: z.array(z.object({ baslik: z.string(), komut: z.string() })),
    // Vitrin ve terminal: kategori filtresi + "girdi, skill, çıktı" önizlemesi.
    kategori: z.string(),
    akis: z.object({ girdi: z.string(), islem: z.string(), cikti: z.string(), adimlar: z.array(z.string()).default([]) }),
  }),
});

const siteler = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/siteler' }),
  schema: z.object({
    ...ortak,
    link: z.string().url(),
    ucret: z.string(),
    adimlar: z.array(z.string()).default([]),
  }),
});

export const collections = { skiller, siteler };
