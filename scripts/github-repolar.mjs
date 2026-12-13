// bugrahvn'ın açık repolarını GitHub API'den okuyup src/data/altyapilar.json'u günceller.
// Elle yazılan alanlar (baslik, ozet, kurulum, video, demo, gizle) korunur; API alanları yenilenir.
// Kullanım: npm run repolar   (token gerekmez; saatte 60 istek sınırı)
import { readFile, writeFile } from 'node:fs/promises';

const KULLANICI = 'bugrahvn';
const DOSYA = new URL('../src/data/altyapilar.json', import.meta.url);
const ELLE = ['slug', 'baslik', 'seoBaslik', 'seoAciklama', 'onkosul', 'programlamaDili', 'dilGoster', 'ozet', 'aciklama', 'teknoloji', 'kurulum', 'video', 'demo', 'gizle'];

const yanit = await fetch(`https://api.github.com/users/${KULLANICI}/repos?per_page=100&sort=pushed`, {
  headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'bugra-site-build' },
});
if (!yanit.ok) throw new Error(`GitHub API ${yanit.status}`);
const repolar = await yanit.json();

let eski = [];
try { eski = JSON.parse(await readFile(DOSYA, 'utf8')); } catch {}
const eskiAd = new Map(eski.map((r) => [r.ad, r]));

const yeni = repolar
  .filter((r) => !r.fork && !r.archived && r.name !== KULLANICI)
  // Elle eklenmiş (yerel) kaydı olan depo iki kez listelenmesin.
  .filter((r) => !eski.some((e) => e.yerel && e.ad === r.name))
  .map((r) => {
    const onceki = eskiAd.get(r.name) ?? {};
    const elle = Object.fromEntries(ELLE.filter((k) => k in onceki).map((k) => [k, onceki[k]]));
    return {
      ad: r.name,
      slug: r.name.toLowerCase(),
      baslik: r.name,
      ozet: '',
      video: null,
      demo: null,
      ...elle,
      github: r.html_url,
      api_aciklama: r.description ?? '',
      dil: r.language,
      lisans: r.license?.spdx_id ?? null,
      konular: r.topics ?? [],
      yildiz: r.stargazers_count ?? 0,
      guncelleme: r.pushed_at,
    };
  });

// Depo karşılığı olmayan elle eklenen kayıtlar (yerel: true) korunur.
yeni.unshift(...eski.filter((r) => r.yerel));
await writeFile(DOSYA, JSON.stringify(yeni, null, 2) + '\n', 'utf8');
console.log(`${yeni.length} repo yazıldı -> src/data/altyapilar.json`);
